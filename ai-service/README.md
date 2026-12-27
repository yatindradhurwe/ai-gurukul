# ai-service

Joy, the AI tutor. Python 3.13, FastAPI, PostgreSQL 16 with row-level security.

This is a **base**: it runs, is tested and does the first things of its subject.

## What works

- Conversations with Joy, only visible to the person who had them
- A daily limit for each person, and consent of a parent before a student can use it
- Without an AI key it answers "Joy is not connected yet"; everything else works

## Not built yet

- Answers from the school's own books, quiz and lesson plan writing, homework help with photos
- Answers that appear word by word
- A view for teachers and an alert when a child seems to be in danger
- The website's Joy screens still show sample answers

## Before real children use it

- Joy uses Claude Opus 5.6 from Anthropic. It needs an API key, and Anthropic keeps the text for 30 days. Questions and answers leave India. Names, ids and school are not sent, but a child can type personal details. Ask a lawyer how this fits the DPDP Act and tell parents in the consent text.

## Run

The easy way is Docker for the whole platform: see the [README](../README.md) in the top folder. To run this service alone, start core-service on port 8001 first, then:

```bash
psql -U postgres -f ../infrastructure/postgres/init-db.sql     # once for all services
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
export MIGRATION_DATABASE_URL=postgresql+psycopg://ai_owner:ai_owner@localhost:5432/ai     # PowerShell: $env:MIGRATION_DATABASE_URL="…"
alembic upgrade head
uvicorn app.main:app --port 8004 --reload
```

API pages: http://localhost:8004/docs. All settings are in `.env.example`.

Checks: `pytest -q`, `ruff check .` and `python scripts/export_docs.py --check`. How the code works: [AGENTS.md](AGENTS.md).
