# core-service

The main host of AI Gurukul (Kwark LMS). It knows who people are, which schools exist, what each school has paid for and what each person may do. Every other service asks this one.

| Part | What it covers |
|---|---|
| Sign-in | Phone code, email and password with a second step, student ID, QR slip, sessions, password reset |
| People | Users, roles, permissions, one person in several schools |
| Schools | Add and import schools, plans, licences, invoices, modules, branding, school settings and holidays |
| Privacy | Parent consent, data requests under the DPDP Act, activity log |
| Super admin | Overview, health, everyone's sessions, search |

Python 3.13, FastAPI, SQLAlchemy 2, PostgreSQL 16. The other folders are `school-service` (school ERP) and `kwark-lms` (Next.js website). For how the code works, read [AGENTS.md](AGENTS.md).

## Run everything with Docker

Keep the three folders next to each other and start Docker Desktop.

```
core-service/   school-service/   kwark-lms/
```

```bash
cd core-service
docker compose up --build
docker compose run --rm demo     # in a second window, once: fills the sample school
```

Open http://localhost:3000 and sign in with a phone number. The code is shown on the page because no SMS company is connected.

| Phone | Role |
|---|---|
| 9000000001 | Super admin |
| 9000000002 | School admin |
| 9000000003 | Principal |
| 9000000004 | Teacher |
| 9000000005 | Counsellor |
| 9100000001 | Parent (after `demo`) |

## Run this service alone

Needs Python 3.13 and PostgreSQL 16.

```bash
psql -U postgres -f deploy/init-db.sql       # once
python -m venv .venv
.venv\Scripts\activate                       # Windows; on Mac and Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
alembic upgrade head
python -m app.seed --demo                    # roles, plans and the sample school
uvicorn app.main:app --port 8001 --reload
```

API pages: http://localhost:8001/docs. All settings are in `.env.example`; copy it to `.env`.

## Checks

```bash
pytest -q
ruff check .
python scripts/export_docs.py --check
```

## Before real people use it

- Connect an SMS and email company and set `MESSAGE_BACKEND=webhook`. In India, SMS needs DLT registration of the sender and each template first.
- Set `ENVIRONMENT=production`, a long random `SERVICE_TOKEN` (the same in every service) and a `JWT_PRIVATE_KEY`. The service refuses to start without them.
- Make the first super admin: `python -m app.seed --admin "Name" --phone 98XXXXXXXX`.
- Only the website should be open to the internet. Keep ports 8001 and 8002 private.
- Set `TRUSTED_PROXY_COUNT` to the number of proxies in front, and turn on database backups.
