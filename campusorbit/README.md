# CampusOrbit

> **Your whole campus, in one orbit.**

CampusOrbit is an original college education platform built with **React + Vite + Tailwind CSS** (frontend) and **FastAPI + SQLite + JWT** (backend), supporting three role-based workspaces: **Student**, **Faculty**, and **Admin**.

---

## Features

- **Landing Page**: Hero section, 4 feature cards, dark mode toggle, and footer.
- **Single JWT Login**: Role-based redirect to `/student`, `/faculty`, or `/admin`.
- **Student Dashboard**: Overall & course-wise attendance %, internal marks, weekly timetable, pending assignments with submission, and announcements.
- **Faculty Dashboard**: Mark attendance, enter internal marks, post assignments, and review student submissions with grades & feedback.
- **Admin Panel**: Manage users, departments, courses, and campus announcements.
- **UI**: Collapsible left sidebar, top bar with search & profile menu, Manrope font, Deep Teal (`#0F766E`) primary, Amber (`#F59E0B`) accent, 12px rounded corners, dark mode, and mobile-responsive layout.

---

## Demo Credentials

All seeded accounts use the password: **`Campus@123`**

| Role | Email |
| :--- | :--- |
| **Student** | `student@campusorbit.edu` |
| **Faculty** | `faculty@campusorbit.edu` |
| **Admin** | `admin@campusorbit.edu` |

---

## Run Steps

### 1. Start the Backend (FastAPI + SQLite)

```bash
cd campusorbit/backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The API will be available at `http://127.0.0.1:8000` (Swagger docs at `/docs`). SQLite (`campusorbit.db`) is automatically initialized and seeded on first startup.

### 2. Start the Frontend (React + Vite)

In a new terminal:

```bash
cd campusorbit/frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api` requests to `http://127.0.0.1:8000`.
