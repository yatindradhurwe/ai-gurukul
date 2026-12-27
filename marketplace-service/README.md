# marketplace-service

Courses that content providers and teachers offer to everyone. Python 3.13, FastAPI, PostgreSQL 16.

This is a **base**: it runs, is tested and does the first things of its subject.

## What works

- A provider writes a course and sends it for review
- Kwark approves it or sends it back with a note
- Anyone can look at approved courses; signed-in people can join the free ones

## Not built yet

- Payment. Joining a course with a price answers "payment is not connected yet"
- Lessons inside a course, ratings, money to providers, coupons
- The Parent Shop and its sellers
- The website's marketplace screens still show sample data

## Run

The easy way is Docker for the whole platform: see the [README](../README.md) in the top folder. To run this service alone, start core-service on port 8001 first, then:

```bash
psql -U postgres -f ../infrastructure/postgres/init-db.sql     # once for all services
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
alembic upgrade head
uvicorn app.main:app --port 8006 --reload
```

API pages: http://localhost:8006/docs. All settings are in `.env.example`.

Checks: `pytest -q`, `ruff check .` and `python scripts/export_docs.py --check`. How the code works: [AGENTS.md](AGENTS.md).
