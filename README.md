# AI Gurukul

LMS and school ERP platform: nine websites (one host and eight portals), a mobile app, an API gateway and six backend services. Each part has its own folder, its own Docker image or build, and its own documents. Each service has its own database.

```
browser    ─> web-portals: host :3000 ─ loads ─> eight portals :3001 to :3008
                    │ /api/<service>/v1/…
mobile-app ─────────┴─> api-gateway :8000 ─> core :8001, school :8002, learning :8003, ai :8004, notification :8005, marketplace :8006
```

| Folder | What it is | Port | State |
|---|---|---|---|
| [web-portals](web-portals/README.md) | The websites and their shared packages. Next.js | 3000 to 3008 | Working |
| [core-service](core-service/README.md) | Sign-in, users, roles, schools, licences, Super Admin | 8001 | Working |
| [school-service](school-service/README.md) | The school ERP: students, staff, classes, timetable, attendance, leave, admissions, inventory, report cards | 8002 | Working |
| [api-gateway](api-gateway/README.md) | The one door to the services | 8000 | Working |
| [learning-service](learning-service/README.md) | Books and homework | 8003 | Base |
| [ai-service](ai-service/README.md) | Joy, the AI tutor | 8004 | Base |
| [notification-service](notification-service/README.md) | Notices and each person's inbox | 8005 | Base |
| [marketplace-service](marketplace-service/README.md) | Courses, review by Kwark, joining free courses | 8006 | Base |
| [mobile-app](mobile-app/README.md) | The Flutter app: sign-in, homework, messages, profile | | Base |
| [infrastructure](infrastructure/README.md) | Docker Compose and the databases | | |

"Base" means it runs, is tested and does the first few things of its subject. Its README lists what is missing.

Backend: Python, FastAPI, PostgreSQL. Websites: Next.js. How the code works: [AGENTS.md](AGENTS.md).

## Run it

Start Docker Desktop, open a terminal in this folder, then:

```bash
docker compose up --build
docker compose run --rm demo     # in a second window, once: fills the sample school
```

Open http://localhost:3000 and sign in with 9000000001 (super admin) or 9000000002 (school admin). The code is shown on the page because no SMS company is connected. Each portal also runs alone, for example the teacher portal on http://localhost:3002.

Docker needs about 6 GB of memory for all parts. The first build takes some minutes.

## Put it on a server

See [infrastructure/README.md](infrastructure/README.md). **Never use `docker-compose.yml` as it is on a public server:** sign-in codes are shown on the page, so anyone could sign in as super admin.

## Not ready yet

SMS, email and online payment are not connected. Fees, transport, hostel, live classes, tests and government reports have no service yet: their screens show sample data with a note. Of the four new services only the inbox is connected to the websites so far; learning, Joy and marketplace screens still show sample data.
