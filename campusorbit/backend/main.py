import os
import random
import smtplib
from email.message import EmailMessage
from datetime import datetime
from typing import Optional
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from auth import create_access_token, get_current_user, require_role
from database import get_db, hash_password, init_db, verify_password
from gamification import award_xp, router as gamification_router
from internships import router as internships_router
from selflearn import router as selflearn_router
from payments import router as payments_router

app = FastAPI(title="CampusOrbit API", version="1.0.0")
app.include_router(gamification_router)
app.include_router(internships_router)
app.include_router(selflearn_router)
app.include_router(payments_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event():
    init_db()


# ---------- Schemas ----------
class LoginRequest(BaseModel):
    email: str = Field(..., min_length=3)
    password: str = Field(..., min_length=4)


class SendOtpRequest(BaseModel):
    email: str = Field(..., min_length=3)


@app.post("/api/auth/send-otp")
def send_otp(payload: SendOtpRequest):
    code = str(random.randint(100000, 999999))
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USER")
    smtp_pass = os.getenv("SMTP_PASS")

    if smtp_host and smtp_user and smtp_pass:
        msg = EmailMessage()
        msg["Subject"] = "Your UniVerse Verification Code"
        msg["From"] = smtp_user
        msg["To"] = payload.email
        msg.set_content(f"Your UniVerse 6-digit verification code is: {code}")
        with smtplib.SMTP(smtp_host, smtp_port) as server:
            server.starttls()
            server.login(smtp_user, smtp_pass)
            server.send_message(msg)
        return {"sent": True, "mode": "smtp"}

    return {"sent": True, "mode": "dev", "code": code}


class SubmitAssignmentRequest(BaseModel):
    content: str = Field(..., min_length=3)


class AttendanceMarkRequest(BaseModel):
    student_id: int
    course_id: int
    date: str = Field(..., min_length=8)
    status: str = Field(..., pattern="^(Present|Absent|Late)$")


class MarksEntryRequest(BaseModel):
    student_id: int
    course_id: int
    assessment: str = Field(..., min_length=2)
    score: float = Field(..., ge=0)
    max_score: float = Field(50, gt=0)


class AssignmentCreateRequest(BaseModel):
    course_id: int
    title: str = Field(..., min_length=3)
    description: str = Field(..., min_length=5)
    due_date: str = Field(..., min_length=8)


class SubmissionReviewRequest(BaseModel):
    status: str = Field(..., pattern="^(Reviewed|Needs Revision)$")
    grade: str = Field(..., min_length=1)
    feedback: str = Field("", max_length=500)


class UserCreateRequest(BaseModel):
    name: str = Field(..., min_length=2)
    email: str = Field(..., min_length=4)
    password: str = Field("Campus@123", min_length=6)
    role: str = Field(..., pattern="^(Student|Faculty|Admin)$")
    department_id: Optional[int] = None
    roll_or_emp_id: str = Field(..., min_length=2)
    semester: int = Field(1, ge=1, le=8)


class DepartmentCreateRequest(BaseModel):
    code: str = Field(..., min_length=2, max_length=10)
    name: str = Field(..., min_length=3)
    head: str = Field(..., min_length=3)


class CourseCreateRequest(BaseModel):
    code: str = Field(..., min_length=2, max_length=12)
    title: str = Field(..., min_length=3)
    department_id: int
    faculty_id: Optional[int] = None
    credits: int = Field(3, ge=1, le=6)
    semester: int = Field(1, ge=1, le=8)


class AnnouncementCreateRequest(BaseModel):
    title: str = Field(..., min_length=3)
    body: str = Field(..., min_length=5)
    audience: str = Field("All", pattern="^(All|Student|Faculty)$")


# ---------- Health & Auth ----------
@app.get("/api/health")
def health():
    return {"status": "ok", "service": "CampusOrbit API"}


@app.post("/api/auth/login")
def login(payload: LoginRequest):
    conn = get_db()
    user = conn.execute(
        """
        SELECT u.*, d.name AS department_name, d.code AS department_code
        FROM users u
        LEFT JOIN departments d ON u.department_id = d.id
        WHERE lower(u.email) = lower(?)
        """,
        (payload.email.strip(),),
    ).fetchone()
    conn.close()

    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    token = create_access_token(user["id"], user["email"], user["role"])
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "role": user["role"],
            "department_id": user["department_id"],
            "department_name": user["department_name"],
            "department_code": user["department_code"],
            "roll_or_emp_id": user["roll_or_emp_id"],
            "semester": user["semester"],
        },
    }


@app.get("/api/auth/me")
def me(current_user: dict = Depends(get_current_user)):
    return current_user


# ---------- Student Routes ----------
@app.get("/api/student/dashboard")
def student_dashboard(current_user: dict = Depends(require_role("Student"))):
    conn = get_db()
    uid = current_user["id"]

    # Attendance summary
    att_rows = conn.execute(
        """
        SELECT c.id AS course_id, c.code, c.title,
               COUNT(a.id) AS total_classes,
               SUM(CASE WHEN a.status IN ('Present', 'Late') THEN 1 ELSE 0 END) AS attended_classes
        FROM courses c
        LEFT JOIN attendance a ON a.course_id = c.id AND a.student_id = ?
        WHERE c.department_id = ?
        GROUP BY c.id
        """,
        (uid, current_user["department_id"]),
    ).fetchall()

    attendance_by_course = []
    total_all = 0
    attended_all = 0
    for r in att_rows:
        tot = r["total_classes"] or 0
        att = r["attended_classes"] or 0
        total_all += tot
        attended_all += att
        pct = round((att / tot) * 100, 1) if tot > 0 else 100.0
        attendance_by_course.append(
            {
                "course_id": r["course_id"],
                "code": r["code"],
                "title": r["title"],
                "total_classes": tot,
                "attended_classes": att,
                "percentage": pct,
            }
        )
    overall_attendance = round((attended_all / total_all) * 100, 1) if total_all > 0 else 100.0

    # Internal marks
    marks = [
        dict(r)
        for r in conn.execute(
            """
            SELECT m.id, c.code, c.title, m.assessment, m.score, m.max_score
            FROM marks m
            JOIN courses c ON m.course_id = c.id
            WHERE m.student_id = ?
            ORDER BY c.code
            """,
            (uid,),
        ).fetchall()
    ]

    # Timetable
    timetable = [
        dict(r)
        for r in conn.execute(
            """
            SELECT t.id, t.day_of_week, t.start_time, t.end_time, t.room,
                   c.code, c.title
            FROM timetable t
            JOIN courses c ON t.course_id = c.id
            WHERE c.department_id = ?
            ORDER BY CASE t.day_of_week
                WHEN 'Monday' THEN 1
                WHEN 'Tuesday' THEN 2
                WHEN 'Wednesday' THEN 3
                WHEN 'Thursday' THEN 4
                WHEN 'Friday' THEN 5
                ELSE 6 END, t.start_time
            """,
            (current_user["department_id"],),
        ).fetchall()
    ]

    # Assignments + submission status
    assignments = [
        dict(r)
        for r in conn.execute(
            """
            SELECT a.id, a.title, a.description, a.due_date, c.code, c.title AS course_title,
                   s.id AS submission_id, s.status AS submission_status, s.grade, s.feedback, s.content AS submitted_content
            FROM assignments a
            JOIN courses c ON a.course_id = c.id
            LEFT JOIN submissions s ON s.assignment_id = a.id AND s.student_id = ?
            WHERE c.department_id = ?
            ORDER BY a.due_date ASC
            """,
            (uid, current_user["department_id"]),
        ).fetchall()
    ]

    # Announcements
    announcements = [
        dict(r)
        for r in conn.execute(
            """
            SELECT id, title, body, audience, created_at
            FROM announcements
            WHERE audience IN ('All', 'Student')
            ORDER BY id DESC
            """
        ).fetchall()
    ]

    conn.close()
    return {
        "overall_attendance": overall_attendance,
        "attendance_by_course": attendance_by_course,
        "marks": marks,
        "timetable": timetable,
        "assignments": assignments,
        "announcements": announcements,
    }


@app.post("/api/student/assignments/{assignment_id}/submit")
def submit_assignment(
    assignment_id: int,
    payload: SubmitAssignmentRequest,
    current_user: dict = Depends(require_role("Student")),
):
    conn = get_db()
    exists = conn.execute("SELECT id FROM assignments WHERE id = ?", (assignment_id,)).fetchone()
    if not exists:
        conn.close()
        raise HTTPException(status_code=404, detail="Assignment not found")

    now_str = datetime.now().strftime("%Y-%m-%d %H:%M")
    conn.execute(
        """
        INSERT INTO submissions (assignment_id, student_id, content, submitted_at, status)
        VALUES (?, ?, ?, ?, 'Submitted')
        ON CONFLICT(assignment_id, student_id)
        DO UPDATE SET content = excluded.content, submitted_at = excluded.submitted_at, status = 'Submitted'
        """,
        (assignment_id, current_user["id"], payload.content.strip(), now_str),
    )
    conn.commit()
    conn.close()
    return {"message": "Assignment submitted successfully"}


# ---------- Faculty Routes ----------
@app.get("/api/faculty/dashboard")
def faculty_dashboard(current_user: dict = Depends(require_role("Faculty"))):
    conn = get_db()
    fid = current_user["id"]

    courses = [
        dict(r)
        for r in conn.execute(
            "SELECT id, code, title, credits, semester FROM courses WHERE faculty_id = ?",
            (fid,),
        ).fetchall()
    ]
    students = [
        dict(r)
        for r in conn.execute(
            "SELECT id, name, email, roll_or_emp_id, semester FROM users WHERE role = 'Student' ORDER BY roll_or_emp_id"
        ).fetchall()
    ]
    assignments = [
        dict(r)
        for r in conn.execute(
            """
            SELECT a.id, a.title, a.description, a.due_date, c.code, c.title AS course_title
            FROM assignments a
            JOIN courses c ON a.course_id = c.id
            WHERE c.faculty_id = ?
            ORDER BY a.id DESC
            """,
            (fid,),
        ).fetchall()
    ]
    submissions = [
        dict(r)
        for r in conn.execute(
            """
            SELECT s.id, s.assignment_id, a.title AS assignment_title, c.code AS course_code,
                   u.name AS student_name, u.roll_or_emp_id, s.content, s.submitted_at,
                   s.status, s.grade, s.feedback
            FROM submissions s
            JOIN assignments a ON s.assignment_id = a.id
            JOIN courses c ON a.course_id = c.id
            JOIN users u ON s.student_id = u.id
            WHERE c.faculty_id = ?
            ORDER BY s.id DESC
            """,
            (fid,),
        ).fetchall()
    ]
    announcements = [
        dict(r)
        for r in conn.execute(
            "SELECT id, title, body, audience, created_at FROM announcements WHERE audience IN ('All', 'Faculty') ORDER BY id DESC"
        ).fetchall()
    ]

    conn.close()
    return {
        "courses": courses,
        "students": students,
        "assignments": assignments,
        "submissions": submissions,
        "announcements": announcements,
    }


@app.post("/api/faculty/attendance")
def mark_attendance(
    payload: AttendanceMarkRequest,
    current_user: dict = Depends(require_role("Faculty")),
):
    conn = get_db()
    conn.execute(
        """
        INSERT INTO attendance (student_id, course_id, date, status)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(student_id, course_id, date)
        DO UPDATE SET status = excluded.status
        """,
        (payload.student_id, payload.course_id, payload.date, payload.status),
    )
    conn.commit()
    conn.close()
    return {"message": "Attendance recorded"}


@app.post("/api/faculty/marks")
def enter_marks(
    payload: MarksEntryRequest,
    current_user: dict = Depends(require_role("Faculty")),
):
    if payload.score > payload.max_score:
        raise HTTPException(status_code=400, detail="Score cannot exceed max score")
    conn = get_db()
    conn.execute(
        """
        INSERT INTO marks (student_id, course_id, assessment, score, max_score)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(student_id, course_id, assessment)
        DO UPDATE SET score = excluded.score, max_score = excluded.max_score
        """,
        (payload.student_id, payload.course_id, payload.assessment.strip(), payload.score, payload.max_score),
    )

    pct = (payload.score / payload.max_score) * 100 if payload.max_score > 0 else 0
    assessment_key = payload.assessment.strip().lower().replace(" ", "_")
    if pct >= 40:
        award_xp(
            conn,
            payload.student_id,
            "assessment_pass",
            f"assessment_pass:{payload.student_id}:{payload.course_id}:{assessment_key}",
            f"Passed {payload.assessment.strip()} ({pct:.0f}%)",
        )
    bonus_type = (
        "assessment_bonus_90" if pct >= 90
        else "assessment_bonus_80" if pct >= 80
        else "assessment_bonus_70" if pct >= 70
        else None
    )
    if bonus_type:
        award_xp(
            conn,
            payload.student_id,
            bonus_type,
            f"assessment_bonus:{payload.student_id}:{payload.course_id}:{assessment_key}",
            f"Scored {pct:.0f}% in {payload.assessment.strip()}",
        )

    conn.commit()
    conn.close()
    return {"message": "Marks saved"}


@app.post("/api/faculty/assignments")
def create_assignment(
    payload: AssignmentCreateRequest,
    current_user: dict = Depends(require_role("Faculty")),
):
    conn = get_db()
    conn.execute(
        "INSERT INTO assignments (course_id, title, description, due_date, created_by) VALUES (?, ?, ?, ?, ?)",
        (payload.course_id, payload.title.strip(), payload.description.strip(), payload.due_date, current_user["id"]),
    )
    conn.commit()
    conn.close()
    return {"message": "Assignment posted"}


@app.post("/api/faculty/submissions/{submission_id}/review")
def review_submission(
    submission_id: int,
    payload: SubmissionReviewRequest,
    current_user: dict = Depends(require_role("Faculty")),
):
    conn = get_db()
    res = conn.execute(
        "UPDATE submissions SET status = ?, grade = ?, feedback = ? WHERE id = ?",
        (payload.status, payload.grade.strip(), payload.feedback.strip(), submission_id),
    )
    if res.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Submission not found")
    conn.commit()
    conn.close()
    return {"message": "Submission reviewed"}


# ---------- Admin Routes ----------
@app.get("/api/admin/overview")
def admin_overview(current_user: dict = Depends(require_role("Admin"))):
    conn = get_db()
    users = [
        dict(r)
        for r in conn.execute(
            """
            SELECT u.id, u.name, u.email, u.role, u.department_id, u.roll_or_emp_id, u.semester,
                   d.code AS department_code
            FROM users u
            LEFT JOIN departments d ON u.department_id = d.id
            ORDER BY u.id DESC
            """
        ).fetchall()
    ]
    departments = [dict(r) for r in conn.execute("SELECT * FROM departments ORDER BY code").fetchall()]
    courses = [
        dict(r)
        for r in conn.execute(
            """
            SELECT c.*, d.code AS department_code, u.name AS faculty_name
            FROM courses c
            LEFT JOIN departments d ON c.department_id = d.id
            LEFT JOIN users u ON c.faculty_id = u.id
            ORDER BY c.code
            """
        ).fetchall()
    ]
    announcements = [dict(r) for r in conn.execute("SELECT * FROM announcements ORDER BY id DESC").fetchall()]
    conn.close()
    return {
        "users": users,
        "departments": departments,
        "courses": courses,
        "announcements": announcements,
    }


@app.post("/api/admin/users")
def admin_create_user(
    payload: UserCreateRequest,
    current_user: dict = Depends(require_role("Admin")),
):
    conn = get_db()
    try:
        conn.execute(
            """
            INSERT INTO users (name, email, password_hash, role, department_id, roll_or_emp_id, semester)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payload.name.strip(),
                payload.email.strip().lower(),
                hash_password(payload.password),
                payload.role,
                payload.department_id,
                payload.roll_or_emp_id.strip(),
                payload.semester,
            ),
        )
        conn.commit()
    except Exception as exc:
        conn.close()
        raise HTTPException(status_code=400, detail=f"Could not create user: {exc}")
    conn.close()
    return {"message": "User created"}


@app.delete("/api/admin/users/{user_id}")
def admin_delete_user(user_id: int, current_user: dict = Depends(require_role("Admin"))):
    if user_id == current_user["id"]:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")
    conn = get_db()
    conn.execute("DELETE FROM users WHERE id = ?", (user_id,))
    conn.commit()
    conn.close()
    return {"message": "User deleted"}


@app.post("/api/admin/departments")
def admin_create_department(
    payload: DepartmentCreateRequest,
    current_user: dict = Depends(require_role("Admin")),
):
    conn = get_db()
    try:
        conn.execute(
            "INSERT INTO departments (code, name, head) VALUES (?, ?, ?)",
            (payload.code.strip().upper(), payload.name.strip(), payload.head.strip()),
        )
        conn.commit()
    except Exception as exc:
        conn.close()
        raise HTTPException(status_code=400, detail=f"Could not create department: {exc}")
    conn.close()
    return {"message": "Department created"}


@app.post("/api/admin/courses")
def admin_create_course(
    payload: CourseCreateRequest,
    current_user: dict = Depends(require_role("Admin")),
):
    conn = get_db()
    try:
        conn.execute(
            "INSERT INTO courses (code, title, department_id, faculty_id, credits, semester) VALUES (?, ?, ?, ?, ?, ?)",
            (
                payload.code.strip().upper(),
                payload.title.strip(),
                payload.department_id,
                payload.faculty_id,
                payload.credits,
                payload.semester,
            ),
        )
        conn.commit()
    except Exception as exc:
        conn.close()
        raise HTTPException(status_code=400, detail=f"Could not create course: {exc}")
    conn.close()
    return {"message": "Course created"}


@app.post("/api/admin/announcements")
def admin_create_announcement(
    payload: AnnouncementCreateRequest,
    current_user: dict = Depends(require_role("Admin")),
):
    conn = get_db()
    conn.execute(
        "INSERT INTO announcements (title, body, audience, created_by, created_at) VALUES (?, ?, ?, ?, ?)",
        (
            payload.title.strip(),
            payload.body.strip(),
            payload.audience,
            current_user["id"],
            datetime.now().strftime("%Y-%m-%d"),
        ),
    )
    conn.commit()
    conn.close()
    return {"message": "Announcement published"}


@app.delete("/api/admin/announcements/{announcement_id}")
def admin_delete_announcement(
    announcement_id: int, current_user: dict = Depends(require_role("Admin"))
):
    conn = get_db()
    conn.execute("DELETE FROM announcements WHERE id = ?", (announcement_id,))
    conn.commit()
    conn.close()
    return {"message": "Announcement deleted"}
