# school-service

The school ERP of AI Gurukul (Kwark LMS): the daily work of a school office.

| Part | What it covers |
|---|---|
| Students | Records, parents, Excel import, sign-in slips, moving to the next class, transfer certificates |
| Staff | Records, daily register, leaving |
| Classes | Sections, class teachers, subjects |
| Timetable | Bell times, automatic builder, absent teachers and covers, short days |
| Attendance | Class registers, month register, a child's own record |
| Requests | Leave, and approvals for the principal |
| Admissions | Enquiries, leads, follow-ups, counselling, applications, public form, enrolment |
| Office | Inventory and library issue, report cards, dashboards, search |

Python 3.13, FastAPI, SQLAlchemy 2, PostgreSQL 16 with row-level security. It needs `core-service` for sign-in. For how the code works, read [AGENTS.md](AGENTS.md).

## Run

The easy way is Docker for the whole platform: see the [README](../README.md) in the top folder.

To run this service alone, first start core-service on port 8001. Then:

```bash
psql -U postgres -f ../infrastructure/postgres/init-db.sql       # once for all services
python -m venv .venv
.venv\Scripts\activate                       # Windows; on Mac and Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
copy .env.example .env                       # Mac and Linux: cp
```

Tables are made by their owner, `school_owner`, and not by the app's own user:

```bash
# Windows PowerShell: $env:MIGRATION_DATABASE_URL="…"    Mac and Linux: export MIGRATION_DATABASE_URL=…
# value: postgresql+psycopg://school_owner:school_owner@localhost:5432/school
alembic upgrade head
uvicorn app.main:app --port 8002 --reload
python scripts/demo.py                       # optional: 36 students, staff, timetable, admissions
```

API pages: http://localhost:8002/docs. All settings are in `.env.example`.

## Checks

```bash
pytest -q
ruff check .
python scripts/export_docs.py --check
```

## Before real people use it

- Use the same long random `SERVICE_TOKEN` as core-service, and real database passwords.
- `DATABASE_URL` must use `school_app`, never the owner or a superuser. The service refuses to start otherwise.
- Keep port 8002 private; only the website and the gateway are public.
