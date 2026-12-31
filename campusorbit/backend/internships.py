from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from auth import get_current_user, require_role
from database import get_db

router = APIRouter(prefix="/api/internships", tags=["Internships"])


class DomainCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)


class DomainUpdateRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    active: Optional[bool] = None


class InternshipCreateRequest(BaseModel):
    title: str = Field(..., min_length=3)
    domain_id: int
    description: str = Field(..., min_length=5)
    overview: str = ""
    skills_required: str = ""
    learning_objectives: str = ""
    duration: str = "4 Weeks"
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    reg_open_date: Optional[str] = None
    reg_close_date: Optional[str] = None
    seats: int = Field(50, ge=1)
    fee: float = Field(0, ge=0)
    mode: str = Field("Online", pattern="^(Online|Offline|Hybrid)$")
    status: str = Field(
        "Draft",
        pattern="^(Draft|Published|Registration Open|Ongoing|Completed|Archived)$",
    )
    eligibility: str = ""
    mentor_id: Optional[int] = None


class InternshipUpdateRequest(BaseModel):
    title: Optional[str] = Field(None, min_length=3)
    domain_id: Optional[int] = None
    description: Optional[str] = None
    overview: Optional[str] = None
    skills_required: Optional[str] = None
    learning_objectives: Optional[str] = None
    duration: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    reg_open_date: Optional[str] = None
    reg_close_date: Optional[str] = None
    seats: Optional[int] = Field(None, ge=1)
    fee: Optional[float] = Field(None, ge=0)
    mode: Optional[str] = Field(None, pattern="^(Online|Offline|Hybrid)$")
    status: Optional[str] = Field(
        None,
        pattern="^(Draft|Published|Registration Open|Ongoing|Completed|Archived)$",
    )
    eligibility: Optional[str] = None
    mentor_id: Optional[int] = None


class BatchCreateRequest(BaseModel):
    batch_name: str = Field(..., min_length=2)
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    mentor_id: Optional[int] = None
    status: str = Field("Upcoming", pattern="^(Upcoming|Active|Completed)$")


@router.get("/domains")
def list_domains(include_inactive: bool = False):
    conn = get_db()
    if include_inactive:
        rows = conn.execute("SELECT * FROM internship_domains ORDER BY name").fetchall()
    else:
        rows = conn.execute(
            "SELECT * FROM internship_domains WHERE active = 1 ORDER BY name"
        ).fetchall()
    conn.close()
    return {"domains": [dict(r) for r in rows]}


@router.post("/domains")
def create_domain(req: DomainCreateRequest, user=Depends(require_role("Admin"))):
    conn = get_db()
    try:
        cur = conn.execute(
            "INSERT INTO internship_domains (name) VALUES (?)", (req.name.strip(),)
        )
        conn.commit()
        domain_id = cur.lastrowid
    except Exception:
        conn.close()
        raise HTTPException(status_code=409, detail="Domain already exists")
    row = conn.execute(
        "SELECT * FROM internship_domains WHERE id = ?", (domain_id,)
    ).fetchone()
    conn.close()
    return {"domain": dict(row)}


@router.patch("/domains/{domain_id}")
def update_domain(
    domain_id: int, req: DomainUpdateRequest, user=Depends(require_role("Admin"))
):
    conn = get_db()
    existing = conn.execute(
        "SELECT * FROM internship_domains WHERE id = ?", (domain_id,)
    ).fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="Domain not found")

    new_name = req.name.strip() if req.name is not None else existing["name"]
    new_active = int(req.active) if req.active is not None else existing["active"]
    conn.execute(
        "UPDATE internship_domains SET name = ?, active = ? WHERE id = ?",
        (new_name, new_active, domain_id),
    )
    conn.commit()
    row = conn.execute(
        "SELECT * FROM internship_domains WHERE id = ?", (domain_id,)
    ).fetchone()
    conn.close()
    return {"domain": dict(row)}


@router.get("")
def list_internships(
    domain_id: Optional[int] = None,
    status: Optional[str] = None,
    include_drafts: bool = False,
):
    conn = get_db()
    query = """
        SELECT i.*, d.name AS domain_name, u.name AS mentor_name,
               (SELECT COUNT(*) FROM internship_registrations r WHERE r.internship_id = i.id AND r.status != 'Withdrawn') AS enrolled_count
        FROM internships i
        JOIN internship_domains d ON d.id = i.domain_id
        LEFT JOIN users u ON u.id = i.mentor_id
        WHERE 1=1
    """
    params: list = []
    if not include_drafts:
        query += " AND i.status != 'Draft' AND i.status != 'Archived'"
    if domain_id is not None:
        query += " AND i.domain_id = ?"
        params.append(domain_id)
    if status is not None:
        query += " AND i.status = ?"
        params.append(status)
    query += " ORDER BY i.id DESC"

    rows = conn.execute(query, params).fetchall()
    conn.close()
    return {"internships": [dict(r) for r in rows]}


@router.post("")
def create_internship(
    req: InternshipCreateRequest, user=Depends(require_role("Admin"))
):
    conn = get_db()
    dom = conn.execute(
        "SELECT id FROM internship_domains WHERE id = ?", (req.domain_id,)
    ).fetchone()
    if not dom:
        conn.close()
        raise HTTPException(status_code=404, detail="Domain not found")

    cur = conn.execute(
        """
        INSERT INTO internships (
            title, domain_id, description, overview, skills_required, learning_objectives,
            duration, start_date, end_date, reg_open_date, reg_close_date,
            seats, fee, mode, status, eligibility, mentor_id, created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            req.title.strip(),
            req.domain_id,
            req.description.strip(),
            req.overview,
            req.skills_required,
            req.learning_objectives,
            req.duration,
            req.start_date,
            req.end_date,
            req.reg_open_date,
            req.reg_close_date,
            req.seats,
            req.fee,
            req.mode,
            req.status,
            req.eligibility,
            req.mentor_id,
            user["id"],
        ),
    )
    conn.commit()
    row = conn.execute(
        "SELECT * FROM internships WHERE id = ?", (cur.lastrowid,)
    ).fetchone()
    conn.close()
    return {"internship": dict(row)}


@router.patch("/{internship_id}")
def update_internship(
    internship_id: int,
    req: InternshipUpdateRequest,
    user=Depends(require_role("Admin")),
):
    conn = get_db()
    existing = conn.execute(
        "SELECT * FROM internships WHERE id = ?", (internship_id,)
    ).fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="Internship not found")

    updates = req.model_dump(exclude_unset=True)
    if updates:
        set_clause = ", ".join(f"{k} = ?" for k in updates.keys())
        conn.execute(
            f"UPDATE internships SET {set_clause} WHERE id = ?",
            [*updates.values(), internship_id],
        )
        conn.commit()

    row = conn.execute(
        "SELECT * FROM internships WHERE id = ?", (internship_id,)
    ).fetchone()
    conn.close()
    return {"internship": dict(row)}


@router.get("/{internship_id}/batches")
def list_batches(internship_id: int):
    conn = get_db()
    rows = conn.execute(
        """
        SELECT b.*, u.name AS mentor_name
        FROM internship_batches b
        LEFT JOIN users u ON u.id = b.mentor_id
        WHERE b.internship_id = ?
        ORDER BY b.id DESC
        """,
        (internship_id,),
    ).fetchall()
    conn.close()
    return {"batches": [dict(r) for r in rows]}


@router.post("/{internship_id}/batches")
def create_batch(
    internship_id: int,
    req: BatchCreateRequest,
    user=Depends(require_role("Admin")),
):
    conn = get_db()
    if not conn.execute(
        "SELECT id FROM internships WHERE id = ?", (internship_id,)
    ).fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Internship not found")

    cur = conn.execute(
        """
        INSERT INTO internship_batches (internship_id, batch_name, start_date, end_date, mentor_id, status)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            internship_id,
            req.batch_name.strip(),
            req.start_date,
            req.end_date,
            req.mentor_id,
            req.status,
        ),
    )
    conn.commit()
    row = conn.execute(
        "SELECT * FROM internship_batches WHERE id = ?", (cur.lastrowid,)
    ).fetchone()
    conn.close()
    return {"batch": dict(row)}


@router.post("/{internship_id}/register")
def register_for_internship(
    internship_id: int,
    batch_id: Optional[int] = None,
    user=Depends(require_role("Student")),
):
    conn = get_db()
    internship = conn.execute(
        "SELECT * FROM internships WHERE id = ?", (internship_id,)
    ).fetchone()
    if not internship:
        conn.close()
        raise HTTPException(status_code=404, detail="Internship not found")
    if internship["status"] not in ("Published", "Registration Open", "Ongoing"):
        conn.close()
        raise HTTPException(
            status_code=400, detail="Internship is not open for registration"
        )

    enrolled = conn.execute(
        "SELECT COUNT(*) FROM internship_registrations WHERE internship_id = ? AND status != 'Withdrawn'",
        (internship_id,),
    ).fetchone()[0]
    if enrolled >= internship["seats"]:
        conn.close()
        raise HTTPException(status_code=400, detail="No seats available")

    try:
        cur = conn.execute(
            """
            INSERT INTO internship_registrations (internship_id, batch_id, student_id, status)
            VALUES (?, ?, ?, 'Registered')
            """,
            (internship_id, batch_id, user["id"]),
        )
        conn.commit()
        reg_id = cur.lastrowid
    except Exception:
        conn.close()
        raise HTTPException(
            status_code=409, detail="Already registered for this internship"
        )

    row = conn.execute(
        "SELECT * FROM internship_registrations WHERE id = ?", (reg_id,)
    ).fetchone()
    conn.close()
    return {"registration": dict(row)}


@router.get("/my")
def my_internships(user=Depends(require_role("Student"))):
    conn = get_db()
    rows = conn.execute(
        """
        SELECT r.id AS registration_id, r.status AS registration_status, r.registered_at,
               i.*, d.name AS domain_name, u.name AS mentor_name
        FROM internship_registrations r
        JOIN internships i ON i.id = r.internship_id
        JOIN internship_domains d ON d.id = i.domain_id
        LEFT JOIN users u ON u.id = i.mentor_id
        WHERE r.student_id = ?
        ORDER BY r.id DESC
        """,
        (user["id"],),
    ).fetchall()
    conn.close()
    return {"internships": [dict(r) for r in rows]}
