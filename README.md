# AI Gurukul

LMS and school ERP platform. Each folder is a separate service with its own database, its own Docker image and its own documents.

| Folder | What it is | Port |
|---|---|---|
| [core-service](core-service/README.md) | The main host: sign-in, users, roles, schools, licences, Super Admin. FastAPI, PostgreSQL | 8001 |
| [school-service](school-service/README.md) | The school ERP: students, staff, classes, timetable, attendance, leave, admissions, inventory, report cards. FastAPI, PostgreSQL | 8002 |
| [kwark-lms](kwark-lms/README.md) | The website. Next.js | 3000 |

## Run it

Start Docker Desktop, then:

```bash
cd core-service
docker compose up --build
docker compose run --rm demo     # in a second window, once: fills the sample school
```

Open http://localhost:3000 and sign in with 9000000001 (super admin) or 9000000002 (school admin). The code is shown on the page because no SMS company is connected.

## Not ready yet

SMS and email are not connected. Fees, transport, hostel, learning and AI, live classes, messages and the marketplace have no service yet: their screens show sample data with a note.

How the code works: [AGENTS.md](AGENTS.md).
