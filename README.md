# AI Gurukul

LMS and school ERP platform. Each folder is a separate service with its own database, its own Docker image and its own documents.

| Folder | What it is | Port |
|---|---|---|
| [services/core-service](services/core-service/README.md) | The main host: sign-in, users, roles, schools, licences, Super Admin. FastAPI, PostgreSQL | 8001 |
| [services/school-service](services/school-service/README.md) | The school ERP: students, staff, classes, timetable, attendance, leave, admissions, inventory, report cards. FastAPI, PostgreSQL | 8002 |
| [apps/web](apps/web/README.md) | The website. Next.js | 3000 |

## Run it

Start Docker Desktop, open a terminal in this folder, then:

```bash
docker compose up --build
docker compose run --rm demo     # in a second window, once: fills the sample school
```

Open http://localhost:3000 and sign in with 9000000001 (super admin) or 9000000002 (school admin). The code is shown on the page because no SMS company is connected.

## Put it on a server

1. PostgreSQL 16 with two databases. `services/core-service/deploy/init-db.sql` makes them and their users. Change its passwords first.
2. Run `alembic upgrade head` in each service. In `services/core-service`, then run `python -m app.seed --admin "Name" --phone 98XXXXXXXX` to make the first super admin.
3. Start each part with these settings:

| Part | Start command | Settings |
|---|---|---|
| `services/core-service` | `uvicorn app.main:app --host 127.0.0.1 --port 8001` | `ENVIRONMENT=production`, `DATABASE_URL`, `SERVICE_TOKEN`, `JWT_PRIVATE_KEY`, `MESSAGE_BACKEND=webhook`, `MESSAGE_WEBHOOK_URL`, `SCHOOL_SERVICE_URL`, `WEB_URL`, `ALLOWED_ORIGINS`, `TRUSTED_PROXY_COUNT` |
| `services/school-service` | `uvicorn app.main:app --host 127.0.0.1 --port 8002` | `ENVIRONMENT=production`, `DATABASE_URL`, `MIGRATION_DATABASE_URL`, `CORE_URL`, `SERVICE_TOKEN`, `WEB_URL`, `ALLOWED_ORIGINS`, `TRUSTED_PROXY_COUNT` |
| `apps/web` | `npm run build`, then `npm start` | `NEXT_PUBLIC_LIVE=1` when building; `CORE_URL`, `SCHOOL_URL` when starting |

Only the website should be open to the internet. Outside `development`, core-service refuses to start until an SMS company is connected. **Never put `ENVIRONMENT=development` or `docker-compose.yml` as it is on a public server:** sign-in codes are shown on the page, so anyone could sign in as super admin.

Without `NEXT_PUBLIC_LIVE=1`, the website runs alone as a demo with sample data and needs no database.

On our own server, a push to `main` is deployed by the auto-deploy panel within a few minutes: it builds `apps/web`, updates packages and the database of both services, then restarts all three. If a step fails, nothing is restarted.

## Not ready yet

SMS and email are not connected. Fees, transport, hostel, learning and AI, live classes, messages and the marketplace have no service yet: their screens show sample data with a note.

How the code works: [AGENTS.md](AGENTS.md).
