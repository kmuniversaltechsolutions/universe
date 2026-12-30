import sqlite3
from pathlib import Path
import bcrypt

DB_PATH = Path(__file__).parent / "campusorbit.db"


def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))


def init_db() -> None:
    conn = get_db()
    cur = conn.cursor()

    cur.executescript(
        """
        CREATE TABLE IF NOT EXISTS departments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            head TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('Student', 'Faculty', 'Admin')),
            department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
            roll_or_emp_id TEXT UNIQUE NOT NULL,
            semester INTEGER DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS courses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT UNIQUE NOT NULL,
            title TEXT NOT NULL,
            department_id INTEGER NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
            faculty_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
            credits INTEGER NOT NULL DEFAULT 3,
            semester INTEGER NOT NULL DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS attendance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
            date TEXT NOT NULL,
            status TEXT NOT NULL CHECK(status IN ('Present', 'Absent', 'Late')),
            UNIQUE(student_id, course_id, date)
        );

        CREATE TABLE IF NOT EXISTS marks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
            assessment TEXT NOT NULL,
            score REAL NOT NULL,
            max_score REAL NOT NULL DEFAULT 100,
            UNIQUE(student_id, course_id, assessment)
        );

        CREATE TABLE IF NOT EXISTS timetable (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
            day_of_week TEXT NOT NULL,
            start_time TEXT NOT NULL,
            end_time TEXT NOT NULL,
            room TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS assignments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            due_date TEXT NOT NULL,
            created_by INTEGER REFERENCES users(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS submissions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            assignment_id INTEGER NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
            student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            content TEXT NOT NULL,
            submitted_at TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'Submitted' CHECK(status IN ('Submitted', 'Reviewed', 'Needs Revision')),
            grade TEXT,
            feedback TEXT,
            UNIQUE(assignment_id, student_id)
        );

        CREATE TABLE IF NOT EXISTS announcements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            body TEXT NOT NULL,
            audience TEXT NOT NULL DEFAULT 'All' CHECK(audience IN ('All', 'Student', 'Faculty')),
            created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
            created_at TEXT NOT NULL
        );
        """
    )

    # Seed only if empty
    if cur.execute("SELECT COUNT(*) FROM users").fetchone()[0] == 0:
        seed_data(cur)

    conn.commit()
    conn.close()


def seed_data(cur: sqlite3.Cursor) -> None:
    # Departments
    departments = [
        ("CSE", "Computer Science & Engineering", "Dr. Meera Nair"),
        ("ECE", "Electronics & Communication", "Dr. Rajesh Kulkarni"),
        ("MBA", "School of Management", "Dr. Ananya Rao"),
    ]
    cur.executemany(
        "INSERT INTO departments (code, name, head) VALUES (?, ?, ?)", departments
    )

    default_pw = hash_password("Campus@123")

    # Users: Admin, Faculty, Students
    users = [
        ("Aarav Sharma", "admin@campusorbit.edu", default_pw, "Admin", 1, "ADM-001", 1),
        ("Dr. Meera Nair", "faculty@campusorbit.edu", default_pw, "Faculty", 1, "FAC-101", 1),
        ("Prof. Vikram Iyer", "vikram.iyer@campusorbit.edu", default_pw, "Faculty", 2, "FAC-102", 1),
        ("Riya Patel", "student@campusorbit.edu", default_pw, "Student", 1, "23CSE042", 5),
        ("Kabir Verma", "kabir.verma@campusorbit.edu", default_pw, "Student", 1, "23CSE043", 5),
        ("Sneha Reddy", "sneha.reddy@campusorbit.edu", default_pw, "Student", 1, "23CSE044", 5),
    ]
    cur.executemany(
        """
        INSERT INTO users (name, email, password_hash, role, department_id, roll_or_emp_id, semester)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        users,
    )

    # Courses
    courses = [
        ("CS501", "Operating Systems", 1, 2, 4, 5),
        ("CS502", "Database Management Systems", 1, 2, 4, 5),
        ("CS503", "Computer Networks", 1, 2, 3, 5),
        ("EC501", "Embedded Systems", 2, 3, 3, 5),
    ]
    cur.executemany(
        """
        INSERT INTO courses (code, title, department_id, faculty_id, credits, semester)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        courses,
    )

    # Attendance for Riya (id=4), Kabir (id=5), Sneha (id=6)
    attendance_rows = [
        (4, 1, "2026-12-21", "Present"),
        (4, 1, "2026-12-22", "Present"),
        (4, 1, "2026-12-23", "Absent"),
        (4, 1, "2026-12-24", "Present"),
        (4, 2, "2026-12-21", "Present"),
        (4, 2, "2026-12-22", "Present"),
        (4, 2, "2026-12-23", "Present"),
        (4, 3, "2026-12-21", "Present"),
        (4, 3, "2026-12-22", "Late"),
        (5, 1, "2026-12-21", "Present"),
        (5, 1, "2026-12-22", "Absent"),
        (6, 1, "2026-12-21", "Present"),
        (6, 1, "2026-12-22", "Present"),
    ]
    cur.executemany(
        "INSERT INTO attendance (student_id, course_id, date, status) VALUES (?, ?, ?, ?)",
        attendance_rows,
    )

    # Internal Marks
    marks_rows = [
        (4, 1, "Internal 1", 44, 50),
        (4, 2, "Internal 1", 47, 50),
        (4, 3, "Internal 1", 39, 50),
        (5, 1, "Internal 1", 41, 50),
        (6, 1, "Internal 1", 46, 50),
    ]
    cur.executemany(
        "INSERT INTO marks (student_id, course_id, assessment, score, max_score) VALUES (?, ?, ?, ?, ?)",
        marks_rows,
    )

    # Timetable
    timetable_rows = [
        (1, "Monday", "09:00 AM", "10:00 AM", "Block A - 301"),
        (2, "Monday", "10:15 AM", "11:15 AM", "Block A - 302"),
        (3, "Tuesday", "09:00 AM", "10:00 AM", "Block B - 204"),
        (1, "Wednesday", "11:30 AM", "12:30 PM", "Block A - 301"),
        (2, "Thursday", "02:00 PM", "03:00 PM", "Lab 2"),
        (3, "Friday", "10:15 AM", "11:15 AM", "Block B - 204"),
    ]
    cur.executemany(
        "INSERT INTO timetable (course_id, day_of_week, start_time, end_time, room) VALUES (?, ?, ?, ?, ?)",
        timetable_rows,
    )

    # Assignments
    assignments = [
        (1, "CPU Scheduling Simulator", "Implement FCFS, SJF, and Round Robin in Python or C++.", "2027-01-05", 2),
        (2, "ER Diagram & Normalization", "Design a normalized schema (up to 3NF) for a hospital system.", "2027-01-08", 2),
        (3, "TCP Socket Chat", "Build a multi-client TCP chat server using sockets.", "2027-01-12", 2),
    ]
    cur.executemany(
        "INSERT INTO assignments (course_id, title, description, due_date, created_by) VALUES (?, ?, ?, ?, ?)",
        assignments,
    )

    # Submissions
    submissions = [
        (1, 5, "https://github.com/kabir/cpu-scheduler-sim", "2026-12-28 14:30", "Submitted", None, None),
        (2, 4, "https://drive.google.com/file/hospital-3nf.pdf", "2026-12-29 09:15", "Reviewed", "A", "Clean 3NF decomposition and clear cardinality."),
    ]
    cur.executemany(
        """
        INSERT INTO submissions (assignment_id, student_id, content, submitted_at, status, grade, feedback)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        submissions,
    )

    # Announcements
    announcements = [
        ("Winter Semester Timetable Published", "All 5th semester CSE & ECE classes resume on Jan 4, 2027. Check your timetable tab for room updates.", "All", 1, "2026-12-28"),
        ("Internal Assessment II Schedule", "Internal II exams will be held from Jan 18 to Jan 22. Syllabus covers Modules 3 and 4.", "Student", 1, "2026-12-29"),
        ("Faculty Grade Submission Reminder", "Please finalize Internal I marks in CampusOrbit before Jan 6.", "Faculty", 1, "2026-12-30"),
    ]
    cur.executemany(
        "INSERT INTO announcements (title, body, audience, created_by, created_at) VALUES (?, ?, ?, ?, ?)",
        announcements,
    )
