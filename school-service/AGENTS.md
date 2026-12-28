# AGENTS.md: school-service

Read this before changing code here. It is written for people and for AI coding agents. Keep it true: change it in the same commit as the code it describes.

## What this service is

The school ERP. It owns students, staff, classes, timetable, attendance, leave, admissions, inventory and report cards. It does not own sign-in, roles, modules, school names or holidays: those come from core-service.

```
browser ─> web-portals ─> api-gateway :8000 ─> school-service :8002 ─> database "school"
                                                   └─> core-service /v1/internal/*  (service token)
```

## Reference, made from the code

- [docs/api.md](docs/api.md): every endpoint
- [docs/database.md](docs/database.md): every table and column
- `openapi.json`: full field lists. The website makes its TypeScript types from it.

After changing an endpoint or a table run `python scripts/export_docs.py`. CI fails when these are old.

## Where things are

| File | Holds |
|---|---|
| `app/main.py` | App, routers, the background relay, health checks |
| `app/config.py` | Every setting |
| `app/db.py` | Connection, `school_session()`, the check of the database user |
| `app/deps.py` | Who is calling (`Principal`), `can("permission")` |
| `app/core_client.py` | Every call to core-service, with a short cache |
| `app/api.py`, `app/errors.py` | camelCase base model, phone cleaning, paging; `ApiError` and the one error shape |
| `app/records.py` | `audit()`, `emit()`, and the relay of audit rows to core |
| `app/erp/models.py` | All tables |
| `app/erp/common.py` | Shared helpers: today in India, school days, a teacher's own classes, numbers |
| `app/erp/students.py` | Students, parents, import, slips, next class |
| `app/erp/staff.py` | Staff and their register |
| `app/erp/classes.py` | Classes, subjects, bell times |
| `app/erp/solver.py` | The automatic timetable (OR-Tools), no database code |
| `app/erp/timetable.py` | Week, builder job, absences, covers, short days, one day's plan |
| `app/erp/attendance.py` | Registers |
| `app/erp/requests.py` | Leave, approvals, transfer certificates |
| `app/erp/admissions.py` | Enquiries, follow-ups, counselling, applications, enrolment, public form |
| `app/erp/office.py` | Inventory, report cards, dashboards, search |
| `app/erp/pdf.py` | Slips, transfer certificates, report cards |
| `app/erp/internal.py` | Only for other services: events, camera results, and who belongs to which class (`roster`, used by learning-service) |
| `scripts/demo.py` | Fills the demo school through the API |

## Keeping schools apart

This is the most important rule here. There are three layers:

1. The school comes only from the signed-in session. No endpoint takes a school id from the browser.
2. `school_session(school_id)` sets `app.school_id` for the transaction. Always open the database that way.
3. PostgreSQL row-level security (`own_school` policy) hides every other school's rows, even if a query forgets a filter. The app signs in as `school_app`, which cannot switch this off. `audit_outbox` and `outbox_events` have their own rule (`own_school_or_service`): a request sees only its school, and the service itself, which opens the database without a school for the relay and `/v1/internal/events`, sees all rows.

**Every new table with school data** needs the `Tenant` mixin and, in its migration, `ENABLE` and `FORCE ROW LEVEL SECURITY`, the `own_school` policy and a grant to `school_app`. Copy the loop in `0001_first_tables.py`. `tests/test_isolation.py` fails when a table has no policy.

## How it works

**Who may do what.** The access token is checked with core's public key. Permissions, modules and children are then read from core and kept for 10 seconds, so a sign-out or a removed role works within 10 seconds. The school needs the `erp` module. Teachers see only classes they teach or lead. Parents and students see only their own records, others answer 404.

**Students and sign-in.** Adding a student also makes the sign-in in core. Order: write here, call core, commit here. If core works and the commit then fails, that login id stays taken in core. It is rare and harmless; use another admission number. Printing a slip always makes a new password.

**Timetable.** The database itself refuses the same teacher twice in one period. The builder runs as a background job, keeps its result as a draft, and changes nothing until "apply". It explains why no timetable is possible, for example when a teacher has more periods than the week. `day_for()` gives the real plan of one day with covers and short days; screens should use it instead of the plain week.

**Attendance.** Opening a register makes one row per child. Approved leave is already filled in and the others are `unmarked`. Saving needs an answer for each child. Teachers mark today; `attendance.manage` can correct older days. Holidays and working days come from core's school settings.

**Camera.** The classroom camera service may send results to `/v1/internal/attendance/camera`. They are only a suggestion next to the name. A person always decides. The school needs the `face_attendance` module, and children without their parents' consent are skipped. Consent is asked from core every time, never cached.

**Approvals.** Admissions, staff leave and transfer certificates make an `Approval` row for the principal. Deciding it runs the next step.

**Admission stages.** `form_submitted`, `documents_check`, `test_interview`, `principal_review`, `admitted`, `enrolled` or `rejected`. Only an approval gives `admitted`, and only enrolment gives `enrolled`.

**Inventory.** Stock is the sum of its movements and is never typed in. `POST …/movements` accepts an `Idempotency-Key`, so sending twice counts once.

**Events.** `emit()` writes to `outbox_events` in the same transaction; other services read `/v1/internal/events` in order. Made here: `student.enrolled.v1`, `student.left.v1`, `staff.left.v1`, `teacher.absent.v1`, `timetable.changed.v1`, `attendance.marked.v1`, `leave.decided.v1`, `approval.decided.v1`, `admission.stage_changed.v1`.

**Activity log.** `audit()` writes to a local outbox and a background task sends it to core every 2 seconds. Nothing is lost while core is down.

## Rules for the API

Same as core-service: `/v1`, camelCase JSON, unknown fields refused, one error shape with a message for users, `{items, nextCursor, total}` for lists, money in paise, times in UTC, days in India time.

## Privacy

- Aadhaar numbers are never stored, only if the paper was seen.
- Salaries need `staff.salary`.
- PDFs with passwords are sent with `no-store` and are not kept.

## Adding things

- **An endpoint:** use `can("permission")`, write `audit()` for changes, add a test, run `export_docs.py`. New permissions are made in core-service's `catalogue.py`.
- **A table or column:** change `models.py`, set `MIGRATION_DATABASE_URL`, run `alembic revision --autogenerate -m "…"`, add the row-level security lines by hand, then `alembic upgrade head`.

Things that surprised us: a model field called `date` hides the type of the same name, so use `Date = date` first.

## Tests

`pytest -q` needs the database `school_test` with both roles (see `../infrastructure/postgres/init-db.sql`). A small stand-in plays core-service, so it does not have to run.

## Not built yet

- Messages to parents (absence, leave, admission). The events are there, but notification-service does not read them yet.
- Fees, payroll, transport, hostel: they belong to their own services
- Uploading scans of papers; only their status is kept
- PDFs in Hindi: the built-in PDF fonts have no Devanagari letters
