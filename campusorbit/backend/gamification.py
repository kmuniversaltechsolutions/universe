import sqlite3
from datetime import datetime, timezone, timedelta
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from auth import get_current_user, require_role
from database import get_db

IST = timezone(timedelta(hours=5, minutes=30))

LEVELS = [
    {"level": 1, "title": "New Explorer", "min_xp": 0, "max_xp": 99},
    {"level": 2, "title": "Knowledge Seeker", "min_xp": 100, "max_xp": 299},
    {"level": 3, "title": "Skill Builder", "min_xp": 300, "max_xp": 599},
    {"level": 4, "title": "Rising Achiever", "min_xp": 600, "max_xp": 999},
    {"level": 5, "title": "Expert Learner", "min_xp": 1000, "max_xp": 1999},
    {"level": 6, "title": "Elite Performer", "min_xp": 2000, "max_xp": 3999},
    {"level": 7, "title": "UniVers Legend", "min_xp": 4000, "max_xp": None},
]


def calculate_level(total_xp: int) -> dict:
    """Return level info and progress toward next level for a given lifetime XP."""
    current = LEVELS[0]
    next_level = LEVELS[1]
    for idx, lvl in enumerate(LEVELS):
        if total_xp >= lvl["min_xp"]:
            current = lvl
            next_level = LEVELS[idx + 1] if idx + 1 < len(LEVELS) else None

    if next_level is None:
        return {
            "level": current["level"],
            "title": current["title"],
            "min_xp": current["min_xp"],
            "next_level_xp": None,
            "remaining_xp": 0,
            "progress_percent": 100.0,
        }

    span = next_level["min_xp"] - current["min_xp"]
    gained = total_xp - current["min_xp"]
    progress = round(min(100.0, max(0.0, (gained / span) * 100)), 1) if span > 0 else 100.0
    return {
        "level": current["level"],
        "title": current["title"],
        "min_xp": current["min_xp"],
        "next_level_xp": next_level["min_xp"],
        "remaining_xp": max(0, next_level["min_xp"] - total_xp),
        "progress_percent": progress,
    }


def ensure_xp_profile(conn: sqlite3.Connection, user_id: int) -> None:
    conn.execute("INSERT OR IGNORE INTO student_xp_profiles (user_id) VALUES (?)", (user_id,))


def award_xp(
    conn: sqlite3.Connection,
    user_id: int,
    activity_type: str,
    event_ref_id: str,
    description: str,
) -> Optional[dict]:
    """
    Atomically award XP for an eligible activity.
    - Respects gamification_settings.enabled and daily_limit.
    - Prevents duplicate event_ref_id transactions.
    - Updates student_xp_profiles and recalculates level.
    Returns transaction dict if awarded, or None if skipped/duplicate/disabled.
    """
    row = conn.execute(
        "SELECT xp_amount, enabled, daily_limit FROM gamification_settings WHERE activity_type = ?",
        (activity_type,),
    ).fetchone()
    if not row or not row["enabled"] or row["xp_amount"] <= 0:
        return None

    xp_amount = int(row["xp_amount"])
    daily_limit = row["daily_limit"]

    # Check duplicate event_ref_id
    existing = conn.execute(
        "SELECT id FROM xp_transactions WHERE event_ref_id = ?", (event_ref_id,)
    ).fetchone()
    if existing:
        return None

    # Check daily limit in IST
    today_ist = datetime.now(IST).strftime("%Y-%m-%d")
    if daily_limit is not None:
        count_row = conn.execute(
            """
            SELECT COUNT(*) AS cnt FROM xp_transactions
            WHERE user_id = ? AND activity_type = ? AND status = 'Completed'
              AND date(created_at, '+5 hours', '+30 minutes') = ?
            """,
            (user_id, activity_type, today_ist),
        ).fetchone()
        if count_row and count_row["cnt"] >= daily_limit:
            return None

    ensure_xp_profile(conn, user_id)

    conn.execute(
        """
        INSERT INTO xp_transactions (user_id, activity_type, xp_awarded, event_ref_id, status, description)
        VALUES (?, ?, ?, ?, 'Completed', ?)
        """,
        (user_id, activity_type, xp_amount, event_ref_id, description),
    )

    conn.execute(
        """
        UPDATE student_xp_profiles
        SET total_xp = total_xp + ?,
            weekly_xp = weekly_xp + ?,
            monthly_xp = monthly_xp + ?,
            updated_at = datetime('now')
        WHERE user_id = ?
        """,
        (xp_amount, xp_amount, xp_amount, user_id),
    )

    profile = conn.execute(
        "SELECT total_xp FROM student_xp_profiles WHERE user_id = ?", (user_id,)
    ).fetchone()
    lvl_info = calculate_level(profile["total_xp"])
    conn.execute(
        "UPDATE student_xp_profiles SET current_level = ? WHERE user_id = ?",
        (lvl_info["level"], user_id),
    )

    if not activity_type.startswith("streak_"):
        record_streak_activity(conn, user_id, activity_type)
    check_and_award_badges(conn, user_id)

    return {
        "activity_type": activity_type,
        "xp_awarded": xp_amount,
        "event_ref_id": event_ref_id,
        "new_total_xp": profile["total_xp"],
        "new_level": lvl_info["level"],
    }


def record_streak_activity(conn: sqlite3.Connection, user_id: int, activity_type: str) -> dict:
    """Record a qualifying daily learning activity in IST and update streak + milestone XP."""
    now_ist = datetime.now(IST)
    today_str = now_ist.strftime("%Y-%m-%d")
    yesterday_str = (now_ist - timedelta(days=1)).strftime("%Y-%m-%d")

    ensure_xp_profile(conn, user_id)
    cur = conn.execute(
        """
        INSERT OR IGNORE INTO student_streak_logs (user_id, activity_date, activity_type)
        VALUES (?, ?, ?)
        """,
        (user_id, today_str, activity_type),
    )

    profile = conn.execute(
        "SELECT current_streak, longest_streak, last_activity_date FROM student_xp_profiles WHERE user_id = ?",
        (user_id,),
    ).fetchone()

    if cur.rowcount == 0:
        return {
            "current_streak": profile["current_streak"],
            "longest_streak": profile["longest_streak"],
            "last_activity_date": profile["last_activity_date"],
        }

    new_streak = (profile["current_streak"] + 1) if profile["last_activity_date"] == yesterday_str else 1
    new_longest = max(profile["longest_streak"], new_streak)

    conn.execute(
        """
        UPDATE student_xp_profiles
        SET current_streak = ?, longest_streak = ?, last_activity_date = ?, updated_at = datetime('now')
        WHERE user_id = ?
        """,
        (new_streak, new_longest, today_str, user_id),
    )

    for milestone in (3, 7, 15, 30, 60, 100):
        if new_streak >= milestone:
            award_xp(
                conn,
                user_id,
                f"streak_{milestone}",
                f"streak:{user_id}:{milestone}",
                f"Reached {milestone}-day learning streak",
            )

    return {
        "current_streak": new_streak,
        "longest_streak": new_longest,
        "last_activity_date": today_str,
    }


def check_and_award_badges(conn: sqlite3.Connection, user_id: int) -> list[str]:
    """Evaluate achievement conditions for a student and award any newly unlocked badges."""
    profile = conn.execute(
        "SELECT current_level, longest_streak FROM student_xp_profiles WHERE user_id = ?",
        (user_id,),
    ).fetchone()
    if not profile:
        return []

    marks_90 = conn.execute(
        "SELECT COUNT(*) AS cnt FROM marks WHERE student_id = ? AND max_score > 0 AND (score * 100.0 / max_score) >= 90",
        (user_id,),
    ).fetchone()["cnt"]
    marks_100 = conn.execute(
        "SELECT COUNT(*) AS cnt FROM marks WHERE student_id = ? AND max_score > 0 AND (score * 100.0 / max_score) >= 100",
        (user_id,),
    ).fetchone()["cnt"]

    to_unlock = []
    if marks_90 >= 5:
        to_unlock.append("assessment_pro")
    if marks_100 >= 1:
        to_unlock.append("perfect_mind")
    if profile["longest_streak"] >= 7:
        to_unlock.append("consistent_learner")
    if profile["longest_streak"] >= 30:
        to_unlock.append("consistency_king")
    if profile["current_level"] >= 5:
        to_unlock.append("rising_star")
    if profile["current_level"] >= 7:
        to_unlock.append("univers_legend")

    newly_unlocked = []
    for badge_id in to_unlock:
        cur = conn.execute(
            "INSERT OR IGNORE INTO student_achievements (user_id, achievement_id) VALUES (?, ?)",
            (user_id, badge_id),
        )
        if cur.rowcount > 0:
            newly_unlocked.append(badge_id)
    return newly_unlocked


router = APIRouter(prefix="/api/gamification", tags=["Gamification"])


class IQArenaCompleteRequest(BaseModel):
    test_id: str = Field(..., min_length=2)
    score_percent: float = Field(..., ge=0, le=100)


@router.get("/levels")
def get_levels():
    return {"levels": LEVELS}


@router.get("/profile")
def get_my_xp_profile(user=Depends(require_role("Student"))):
    conn = get_db()
    ensure_xp_profile(conn, user["id"])
    conn.commit()
    profile = conn.execute(
        "SELECT * FROM student_xp_profiles WHERE user_id = ?", (user["id"],)
    ).fetchone()
    conn.close()

    lvl = calculate_level(profile["total_xp"])
    return {
        "user_id": user["id"],
        "total_xp": profile["total_xp"],
        "weekly_xp": profile["weekly_xp"],
        "monthly_xp": profile["monthly_xp"],
        "current_streak": profile["current_streak"],
        "longest_streak": profile["longest_streak"],
        "last_activity_date": profile["last_activity_date"],
        "level_info": lvl,
    }


@router.get("/transactions")
def get_my_xp_transactions(limit: int = 50, user=Depends(require_role("Student"))):
    conn = get_db()
    rows = conn.execute(
        """
        SELECT id, activity_type, xp_awarded, event_ref_id, status, description, created_at
        FROM xp_transactions
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT ?
        """,
        (user["id"], min(max(limit, 1), 200)),
    ).fetchall()
    conn.close()
    return {"transactions": [dict(r) for r in rows]}


@router.post("/iq-arena/complete")
def complete_iq_arena(req: IQArenaCompleteRequest, user=Depends(require_role("Student"))):
    conn = get_db()
    today_ist = datetime.now(IST).strftime("%Y-%m-%d")
    base_ref = f"iq_arena:{user['id']}:{req.test_id}:{today_ist}"
    awarded = []

    res = award_xp(
        conn, user["id"], "iq_arena_complete", f"{base_ref}:complete",
        f"Completed IQ Arena test {req.test_id}",
    )
    if res:
        awarded.append(res)

    bonus_type = None
    if req.score_percent >= 90:
        bonus_type = "iq_arena_bonus_90"
    elif req.score_percent >= 80:
        bonus_type = "iq_arena_bonus_80"
    elif req.score_percent >= 70:
        bonus_type = "iq_arena_bonus_70"

    if bonus_type:
        b_res = award_xp(
            conn, user["id"], bonus_type, f"{base_ref}:bonus",
            f"IQ Arena {req.score_percent:.0f}% performance bonus ({req.test_id})",
        )
        if b_res:
            awarded.append(b_res)

    conn.commit()
    conn.close()
    return {"awarded": awarded}


@router.post("/daily-challenge/complete")
def complete_daily_challenge(user=Depends(require_role("Student"))):
    conn = get_db()
    today_ist = datetime.now(IST).strftime("%Y-%m-%d")
    ref = f"daily_challenge:{user['id']}:{today_ist}"
    res = award_xp(
        conn, user["id"], "daily_challenge", ref,
        f"Completed daily challenge ({today_ist})",
    )
    conn.commit()
    conn.close()
    if not res:
        raise HTTPException(status_code=409, detail="Daily challenge XP already claimed today")
    return {"awarded": res}


@router.get("/streak")
def get_my_streak(user=Depends(require_role("Student"))):
    conn = get_db()
    ensure_xp_profile(conn, user["id"])
    profile = conn.execute(
        "SELECT current_streak, longest_streak, last_activity_date FROM student_xp_profiles WHERE user_id = ?",
        (user["id"],),
    ).fetchone()
    logs = conn.execute(
        """
        SELECT activity_date, activity_type
        FROM student_streak_logs
        WHERE user_id = ?
        ORDER BY activity_date DESC
        LIMIT 30
        """,
        (user["id"],),
    ).fetchall()
    conn.close()
    return {
        "current_streak": profile["current_streak"],
        "longest_streak": profile["longest_streak"],
        "last_activity_date": profile["last_activity_date"],
        "calendar": [dict(r) for r in logs],
    }


@router.get("/achievements")
def get_my_achievements(user=Depends(require_role("Student"))):
    conn = get_db()
    rows = conn.execute(
        """
        SELECT d.id, d.name, d.description, d.category, d.unlock_condition, d.icon,
               sa.unlocked_at
        FROM achievement_definitions d
        LEFT JOIN student_achievements sa
          ON sa.achievement_id = d.id AND sa.user_id = ?
        WHERE d.active = 1
        ORDER BY sa.unlocked_at IS NULL, d.category, d.name
        """,
        (user["id"],),
    ).fetchall()
    conn.close()
    return {"achievements": [dict(r) for r in rows]}
