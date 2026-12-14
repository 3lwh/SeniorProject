# PMU Course Registration System

[![CI](https://github.com/3lwh/SeniorProject/actions/workflows/ci.yml/badge.svg)](https://github.com/3lwh/SeniorProject/actions/workflows/ci.yml)
[![Live demo](https://img.shields.io/badge/live%20demo-online-1976d2)](https://3lwh.github.io/SeniorProject/)
![React](https://img.shields.io/badge/React-18-61dafb)
![Flask](https://img.shields.io/badge/Flask-API-000000)
![SQL Server](https://img.shields.io/badge/SQL%20Server-stored%20procedures-cc2927)

A web portal that automates course registration at Prince Mohammed Bin Fahd University (PMU). Every semester, students race to register in a short window. Sections fill up, schedules clash, and the registrar's office spends days fixing it by hand. This system **assigns courses automatically**. It matches every active student to the courses planned for their department and semester, confirms seats up to each section's capacity, and puts overflow students on a waitlist. Students then review their schedule and can drop courses before the drop deadline.

> Senior project for the B.S. in Software Engineering at PMU (2025).

### ▶ [Try the live demo](https://3lwh.github.io/SeniorProject/)

The demo runs entirely in your browser with sample data (no server needed). Use the one-click demo accounts on the login page:

| Role | Banner ID | Password |
|---|---|---|
| Student | `S100001` | `demo123` |
| Admin (registrar) | `A100001` | `admin123` |

---

## Screenshots

| Student dashboard | Course catalogue and sections |
|---|---|
| ![Student dashboard](docs/screenshots/student-dashboard.png) | ![Course sections](docs/screenshots/course-sections.png) |

| Admin: registration overview | Admin: weekly course schedule |
|---|---|
| ![Registration overview](docs/screenshots/registration-overview.png) | ![Course schedule](docs/screenshots/course-schedule.png) |

| Admin: manage courses | Login |
|---|---|
| ![Manage courses](docs/screenshots/manage-courses.png) | ![Login](docs/screenshots/login.png) |

## Features

**Students**
- Dashboard with confirmed and waitlisted courses, credit hours and the next drop deadline
- Course catalogue filtered by department, with sections, instructors, rooms and live seat availability
- Registration status page with drop-course support until the drop deadline

**Registrar / admin**
- One-click **automatic registration** for the whole cohort (see below)
- Registration overview per course: capacity, seats taken, seats left and enrolled students
- Weekly timetable view showing which courses occupy each time slot
- Full CRUD for courses and students, with an optional welcome e-mail (Gmail API) that sends new students their credentials
- Role-based access: JWT-protected API, with admin-only endpoints enforced server-side

## How automatic registration works

The core logic lives in the `sp_ProcessAutomaticRegistrations` stored procedure:

1. **Match.** Every *active* student is paired with every course offered in the **same semester and department** of their study plan. Pairs that are already registered are skipped, so the job is idempotent and safe to re-run.
2. **Allocate in order.** Candidate registrations are processed in a deterministic order. For each one, the procedure counts the course's confirmed seats:
   - seats left → status `Confirmed`
   - course full → status `Waitlisted`
3. **Drop window.** Each registration gets a `droptill` date. Students can drop until then, which marks the registration `Dropped` and frees the seat.

The admin dashboard triggers this through `POST /api/registrations/process-automatic`. The demo implements the same rule in JavaScript ([`frontend/src/demo/mockApi.js`](frontend/src/demo/mockApi.js)), so you can watch it confirm and waitlist students live.

## Architecture

```mermaid
flowchart LR
    subgraph Browser
        UI["React 18 + Material UI<br/>student & admin portals"]
    end
    subgraph API["Flask REST API (/api)"]
        AUTH["auth: login · JWT"]
        CRS["courses"]
        STU["students"]
        REG["registrations<br/>auto-registration"]
    end
    DB[("SQL Server<br/>tables + stored procedures")]
    MAIL["Gmail API<br/>(optional)"]

    UI -- "JSON over HTTP<br/>Bearer JWT" --> API
    AUTH & CRS & STU & REG -- "pyodbc → EXEC sp_*" --> DB
    STU -. welcome e-mail .-> MAIL
```

Business rules live in **T-SQL stored procedures**: `sp_Login`, `AddCourse`, `UpdateCourse`, `sp_GetCourseDetails`, `sp_AddStudent`, `sp_GetAllRegistrations`, `sp_ProcessAutomaticRegistrations`, and others. The Flask layer handles authentication, validation and JSON shaping. The schema and seed data are in [`database/pmu_schema_and_seed.sql`](database/pmu_schema_and_seed.sql).

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router 6, Material UI 5, SweetAlert2, React-Toastify |
| Backend | Python, Flask, Flask-CORS, PyJWT |
| Database | Microsoft SQL Server (T-SQL stored procedures), accessed via pyodbc |
| Integrations | Gmail API for student welcome e-mails (optional) |
| Tooling | pytest, GitHub Actions CI, GitHub Pages (live demo) |

## Project structure

```
├── backend/
│   ├── app/
│   │   ├── __init__.py        # app factory, blueprint registration, health checks
│   │   ├── config.py          # all settings from environment variables
│   │   ├── db.py              # per-request SQL Server connection
│   │   ├── auth.py            # jwt_required / admin_required decorators
│   │   └── api/               # auth, courses, students, registrations, student_registrations
│   ├── scripts/               # helper SQL scripts (users, procedures, migrations)
│   ├── tests/                 # API tests with a fake database (no SQL Server needed)
│   ├── .env.example
│   └── run.py
├── frontend/
│   └── src/
│       ├── pages/             # student pages + pages/admin/*
│       ├── components/        # layout, route guards, dialogs
│       ├── contexts/          # auth context
│       ├── demo/              # in-browser mock API used by the live demo
│       └── config.js          # API base URL / demo switch
└── database/
    └── pmu_schema_and_seed.sql
```

## Running locally

### 1. Database
Create the `PMU` database on SQL Server (Express works) and run [`database/pmu_schema_and_seed.sql`](database/pmu_schema_and_seed.sql) in SSMS or `sqlcmd`. You also need the [Microsoft ODBC Driver 18 for SQL Server](https://learn.microsoft.com/sql/connect/odbc/download-odbc-driver-for-sql-server).

### 2. Backend
```bash
cd backend
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                               # set DB_SERVER, JWT_SECRET_KEY, …
python run.py                                      # http://localhost:5001
```
Check it with `GET /api/health` and `GET /api/health/db`.

### 3. Frontend
```bash
cd frontend
npm install
npm start                                          # http://localhost:3000
```
Set `REACT_APP_API_URL` if the API is not on `http://localhost:5001`.

### Demo mode (no backend or database)
```bash
cd frontend
REACT_APP_DEMO=true npm start
```

## API

All endpoints are under `/api`. Protected routes expect `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/login` | public | Banner ID + password → JWT and user profile |
| GET | `/courses` | student/admin | Course catalogue |
| GET | `/courses/<id>` | student/admin | Course with sections and prerequisites |
| POST | `/add-course` | admin | Create a course |
| PUT / DELETE | `/courses/<id>` | admin | Update / delete a course |
| GET | `/students` | student/admin | List students |
| POST | `/students` | admin | Add a student (optionally e-mails credentials) |
| PUT / DELETE | `/students/<id>` | admin | Update / delete a student |
| GET | `/registrations` | admin | All registrations with capacity stats |
| POST | `/registrations/process-automatic` | admin | Run automatic registration |
| GET | `/student-registrations?studentId=` | student | A student's registrations |
| POST | `/student-registrations/drop` | student | Drop a course before the deadline |
| GET | `/health`, `/health/db` | public | Liveness and database checks |

## Testing

```bash
cd backend
pip install -r requirements-dev.txt
pytest -q
```
The tests swap the database for an in-memory fake, so they need no SQL Server. They cover login, JWT validation, role checks, routing and configuration. CI runs them on every push and also builds the React app.

## Roadmap

- Hash passwords (bcrypt/argon2) instead of storing them in plain text in the `Login` table
- Let students rank course preferences before automatic registration runs
- Automatic promotion from the waitlist when a confirmed student drops
- Prerequisite and time-clash checks inside the allocation procedure
- Integration with the university's Banner system for real student records
