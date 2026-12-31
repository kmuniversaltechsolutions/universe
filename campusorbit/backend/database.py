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

    # Gamification Phase 1 tables (always ensure they exist on existing DBs)
    cur.executescript(
        """
        CREATE TABLE IF NOT EXISTS gamification_settings (
            activity_type TEXT PRIMARY KEY,
            xp_amount INTEGER NOT NULL,
            enabled INTEGER NOT NULL DEFAULT 1,
            daily_limit INTEGER DEFAULT NULL,
            description TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS student_xp_profiles (
            user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
            total_xp INTEGER NOT NULL DEFAULT 0,
            current_level INTEGER NOT NULL DEFAULT 1,
            weekly_xp INTEGER NOT NULL DEFAULT 0,
            monthly_xp INTEGER NOT NULL DEFAULT 0,
            current_streak INTEGER NOT NULL DEFAULT 0,
            longest_streak INTEGER NOT NULL DEFAULT 0,
            last_activity_date TEXT DEFAULT NULL,
            updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS xp_transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            activity_type TEXT NOT NULL,
            xp_awarded INTEGER NOT NULL,
            event_ref_id TEXT UNIQUE NOT NULL,
            status TEXT NOT NULL DEFAULT 'Completed' CHECK(status IN ('Completed', 'Reversed', 'Pending')),
            description TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE INDEX IF NOT EXISTS idx_xp_tx_user ON xp_transactions(user_id);
        CREATE INDEX IF NOT EXISTS idx_xp_tx_created ON xp_transactions(created_at);

        CREATE TABLE IF NOT EXISTS student_streak_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            activity_date TEXT NOT NULL,
            activity_type TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            UNIQUE(user_id, activity_date)
        );

        CREATE TABLE IF NOT EXISTS achievement_definitions (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT NOT NULL,
            category TEXT NOT NULL,
            unlock_condition TEXT NOT NULL,
            icon TEXT NOT NULL DEFAULT 'award',
            active INTEGER NOT NULL DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS student_achievements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            achievement_id TEXT NOT NULL REFERENCES achievement_definitions(id) ON DELETE CASCADE,
            unlocked_at TEXT NOT NULL DEFAULT (datetime('now')),
            UNIQUE(user_id, achievement_id)
        );
        """
    )

    default_badges = [
        ("first_step", "First Step", "Complete your first course", "Course", "Complete 1 course", "book-open"),
        ("quick_learner", "Quick Learner", "Complete 3 courses", "Course", "Complete 3 courses", "zap"),
        ("knowledge_hunter", "Knowledge Hunter", "Complete 5 courses", "Course", "Complete 5 courses", "compass"),
        ("assessment_pro", "Assessment Pro", "Score 90% or higher in 5 assessments", "Performance", "Score >= 90% in 5 assessments", "target"),
        ("perfect_mind", "Perfect Mind", "Score 100% in an assessment", "Performance", "Score 100% in an assessment", "sparkles"),
        ("all_rounder", "All-Rounder", "Complete courses in 5 different categories", "Performance", "Complete courses in 5 categories", "layers"),
        ("consistent_learner", "Consistent Learner", "Maintain a 7-day learning streak", "Consistency", "7-day learning streak", "flame"),
        ("consistency_king", "Consistency King", "Maintain a 30-day learning streak", "Consistency", "30-day learning streak", "crown"),
        ("rising_star", "Rising Star", "Reach Level 5 (Expert Learner)", "Progression", "Reach Level 5", "star"),
        ("univers_legend", "UniVers Legend", "Reach Level 7 (UniVers Legend)", "Progression", "Reach Level 7", "trophy"),
        ("iq_champion", "IQ Champion", "Earn UniVers Grandmaster in IQ Arena", "Progression", "UniVers Grandmaster in IQ Arena", "brain"),
    ]
    cur.executemany(
        """
        INSERT OR IGNORE INTO achievement_definitions (id, name, description, category, unlock_condition, icon)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        default_badges,
    )

    # Task-Based Internships Phase 1 tables
    cur.executescript(
        """
        CREATE TABLE IF NOT EXISTS internship_domains (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL,
            active INTEGER NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS internships (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            domain_id INTEGER NOT NULL REFERENCES internship_domains(id),
            description TEXT NOT NULL,
            overview TEXT NOT NULL DEFAULT '',
            skills_required TEXT NOT NULL DEFAULT '',
            learning_objectives TEXT NOT NULL DEFAULT '',
            duration TEXT NOT NULL DEFAULT '4 Weeks',
            start_date TEXT,
            end_date TEXT,
            reg_open_date TEXT,
            reg_close_date TEXT,
            seats INTEGER NOT NULL DEFAULT 50,
            fee REAL NOT NULL DEFAULT 0,
            mode TEXT NOT NULL DEFAULT 'Online' CHECK(mode IN ('Online', 'Offline', 'Hybrid')),
            status TEXT NOT NULL DEFAULT 'Draft' CHECK(status IN ('Draft', 'Published', 'Registration Open', 'Ongoing', 'Completed', 'Archived')),
            eligibility TEXT NOT NULL DEFAULT '',
            mentor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
            created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS internship_batches (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            internship_id INTEGER NOT NULL REFERENCES internships(id) ON DELETE CASCADE,
            batch_name TEXT NOT NULL,
            start_date TEXT,
            end_date TEXT,
            mentor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
            status TEXT NOT NULL DEFAULT 'Upcoming' CHECK(status IN ('Upcoming', 'Active', 'Completed')),
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS internship_registrations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            internship_id INTEGER NOT NULL REFERENCES internships(id) ON DELETE CASCADE,
            batch_id INTEGER REFERENCES internship_batches(id) ON DELETE SET NULL,
            student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            status TEXT NOT NULL DEFAULT 'Registered' CHECK(status IN ('Registered', 'Active', 'Completed', 'Withdrawn')),
            registered_at TEXT NOT NULL DEFAULT (datetime('now')),
            UNIQUE(internship_id, student_id)
        );
        """
    )

    default_domains = [
        ("Artificial Intelligence",), ("Machine Learning",), ("Data Science",),
        ("Data Analytics",), ("Python Development",), ("Web Development",),
        ("App Development",), ("Full Stack Development",), ("UI/UX Design",),
        ("Graphic Design",), ("Digital Marketing",), ("Social Media Management",),
        ("LinkedIn Management",), ("Content Writing",), ("Business Development",),
        ("Human Resources",), ("Startup and Entrepreneurship",), ("Cybersecurity",),
        ("Cloud Computing",), ("DevOps",), ("Research and Development",),
        ("Product Management",), ("Video Editing and Media",), ("Finance and Business Analytics",),
    ]
    cur.executemany(
        "INSERT OR IGNORE INTO internship_domains (name) VALUES (?)",
        default_domains,
    )

    # UniVers Self-Learn Phase 1 tables
    cur.executescript(
        """
        CREATE TABLE IF NOT EXISTS selflearn_domains (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL,
            sort_order INTEGER NOT NULL DEFAULT 0,
            active INTEGER NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS selflearn_categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            domain_id INTEGER NOT NULL REFERENCES selflearn_domains(id) ON DELETE CASCADE,
            parent_category_id INTEGER REFERENCES selflearn_categories(id) ON DELETE SET NULL,
            name TEXT NOT NULL,
            slug TEXT UNIQUE NOT NULL,
            sort_order INTEGER NOT NULL DEFAULT 0,
            active INTEGER NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
        """
    )

    default_selflearn_domains = [
        ("Programming", 1), ("Python", 2), ("Java", 3), ("C Programming", 4),
        ("C++", 5), ("JavaScript", 6), ("HTML", 7), ("CSS", 8),
        ("Web Development", 9), ("Full Stack Development", 10),
        ("Artificial Intelligence", 11), ("Machine Learning", 12),
        ("Data Science", 13), ("Data Analytics", 14),
        ("SQL and Databases", 15), ("Cybersecurity", 16),
        ("Cloud Computing", 17), ("DevOps", 18), ("App Development", 19),
        ("UI/UX Design", 20), ("Digital Marketing", 21),
        ("Business and Entrepreneurship", 22), ("Communication Skills", 23),
        ("Career Development", 24), ("Research and Innovation", 25),
    ]
    cur.executemany(
        "INSERT OR IGNORE INTO selflearn_domains (name, sort_order) VALUES (?, ?)",
        default_selflearn_domains,
    )

    # Manual QR Payment & Refund System (V1.0) Phase 1 tables
    cur.executescript(
        """
        CREATE TABLE IF NOT EXISTS qr_payment_profiles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            upi_id TEXT NOT NULL,
            qr_image_url TEXT NOT NULL,
            instructions TEXT NOT NULL DEFAULT '',
            is_active INTEGER NOT NULL DEFAULT 1,
            is_default INTEGER NOT NULL DEFAULT 0,
            created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS payment_orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_code TEXT UNIQUE NOT NULL,
            student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
            qr_profile_id INTEGER REFERENCES qr_payment_profiles(id) ON DELETE SET NULL,
            original_amount REAL NOT NULL,
            rv_redeemed INTEGER NOT NULL DEFAULT 0,
            rv_discount_inr REAL NOT NULL DEFAULT 0,
            expected_upi_amount REAL NOT NULL,
            status TEXT NOT NULL DEFAULT 'Awaiting Payment' CHECK(status IN (
                'Awaiting Payment', 'Pending Verification', 'Rejected',
                'Resubmission Required', 'Approved', 'Expired', 'Cancelled',
                'Refund Requested', 'Refund Approved', 'Refund Rejected',
                'Refund Processing', 'Partially Refunded', 'Refunded'
            )),
            expires_at TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS payment_submissions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL REFERENCES payment_orders(id) ON DELETE CASCADE,
            upi_ref_id TEXT UNIQUE NOT NULL,
            screenshot_url TEXT NOT NULL,
            submitted_at TEXT NOT NULL DEFAULT (datetime('now')),
            verified_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
            verified_at TEXT DEFAULT NULL,
            rejection_reason TEXT DEFAULT NULL,
            action_status TEXT NOT NULL DEFAULT 'Pending' CHECK(action_status IN ('Pending', 'Approved', 'Rejected'))
        );

        CREATE INDEX IF NOT EXISTS idx_pay_orders_student ON payment_orders(student_id);
        CREATE INDEX IF NOT EXISTS idx_pay_orders_status ON payment_orders(status);
        """
    )

    default_xp_rules = [
        ("course_complete", 100, 1, None, "Complete a course"),
        ("assessment_pass", 25, 1, None, "Pass a course assessment"),
        ("assessment_bonus_90", 50, 1, None, "Score 90-100% in assessment"),
        ("assessment_bonus_80", 30, 1, None, "Score 80-89% in assessment"),
        ("assessment_bonus_70", 20, 1, None, "Score 70-79% in assessment"),
        ("iq_arena_complete", 10, 1, 3, "Complete an IQ Arena test"),
        ("iq_arena_bonus_90", 40, 1, 3, "Score 90-100% in IQ Arena"),
        ("iq_arena_bonus_80", 25, 1, 3, "Score 80-89% in IQ Arena"),
        ("iq_arena_bonus_70", 15, 1, 3, "Score 70-79% in IQ Arena"),
        ("daily_challenge", 10, 1, 1, "Complete a daily challenge"),
        ("streak_3", 15, 1, 1, "3-day learning streak"),
        ("streak_7", 50, 1, 1, "7-day learning streak"),
        ("streak_15", 100, 1, 1, "15-day learning streak"),
        ("streak_30", 150, 1, 1, "30-day learning streak"),
        ("streak_60", 300, 1, 1, "60-day learning streak"),
        ("streak_100", 500, 1, 1, "100-day learning streak"),
    ]
    cur.executemany(
        """
        INSERT OR IGNORE INTO gamification_settings (activity_type, xp_amount, enabled, daily_limit, description)
        VALUES (?, ?, ?, ?, ?)
        """,
        default_xp_rules,
    )
    cur.execute(
        "INSERT OR IGNORE INTO student_xp_profiles (user_id) SELECT id FROM users WHERE role = 'Student'"
    )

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
