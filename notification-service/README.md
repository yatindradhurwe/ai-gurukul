# notification-service

Notices of a school and the inbox of each person. Python 3.13, FastAPI, PostgreSQL 16 with row-level security.

This is a **base**: it runs, is tested and does the first things of its subject.

## What works

- Send a notice to everyone or to one role
- Each person's inbox, with read and unread, used by the website and the mobile app
- Other services can put a message in the inbox of some people

## Not built yet

- SMS, email, WhatsApp and push messages. Sign-in codes are sent by core-service
- Messages made from events, such as absence or a leave decision. school-service has the events; nothing reads them yet
- Notices to one class only, notices at a set time, choices about what to receive

## Run

The easy way is Docker for the whole platform: see the [README](../README.md) in the top folder. To run this service alone, start core-service on port 8001 first, then:

```bash
psql -U postgres -f ../infrastructure/postgres/init-db.sql     # once for all services
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
export MIGRATION_DATABASE_URL=postgresql+psycopg://notification_owner:notification_owner@localhost:5432/notification     # PowerShell: $env:MIGRATION_DATABASE_URL="…"
alembic upgrade head
uvicorn app.main:app --port 8005 --reload
```

API pages: http://localhost:8005/docs. All settings are in `.env.example`.

Checks: `pytest -q`, `ruff check .` and `python scripts/export_docs.py --check`. How the code works: [AGENTS.md](AGENTS.md).
