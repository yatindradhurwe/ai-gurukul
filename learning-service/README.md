# learning-service

Books and homework of a school. Python 3.13, FastAPI, PostgreSQL 16 with row-level security.

This is a **base**: it runs, is tested and does the first things of its subject.

## What works

- Books with chapters. Teachers write them, students and parents read them
- Homework for a class, handing in, marks with a remark
- Families see only their children's classes and work; teachers only the classes they lead or teach

## Not built yet

- Tests and quizzes, lesson plans, live classes, syllabus progress, certificates
- Files and photos with homework; only text for now
- The website's homework and book screens still show sample data. The mobile app uses this service

## Run

The easy way is Docker for the whole platform: see the [README](../README.md) in the top folder. To run this service alone, start core-service on port 8001 first, then:

```bash
psql -U postgres -f ../infrastructure/postgres/init-db.sql     # once for all services
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
export MIGRATION_DATABASE_URL=postgresql+psycopg://learning_owner:learning_owner@localhost:5432/learning     # PowerShell: $env:MIGRATION_DATABASE_URL="…"
alembic upgrade head
uvicorn app.main:app --port 8003 --reload
```

API pages: http://localhost:8003/docs. All settings are in `.env.example`.

Checks: `pytest -q`, `ruff check .` and `python scripts/export_docs.py --check`. How the code works: [AGENTS.md](AGENTS.md).
