# AGENTS.md: core-service

Read this before changing code here. It is written for people and for AI coding agents. Keep it true: change it in the same commit as the code it describes.

## What this service is

The core of the platform. It owns identity, schools, licences, permissions, consent and the activity log. Other services never store passwords or decide who somebody is.

```
browser ─> web-portals ─┬─> api-gateway :8000 ─> core-service :8001 ─> database "core"
mobile-app ─────────────┘                    └─> the other services, each with its own database
every other service ─> core-service /v1/internal/*  (service token)
```

Rules between services: one database each and no shared tables; calls go over HTTP; each service has its own folder and never imports code from another.

## Reference, made from the code

- [docs/api.md](docs/api.md): every endpoint
- [docs/database.md](docs/database.md): every table and column
- `openapi.json`: full field lists. The website makes its TypeScript types from it.

After changing an endpoint or a table run `python scripts/export_docs.py`. CI fails when these are old.

## Where things are

| File | Holds |
|---|---|
| `app/main.py` | App, routers, request ids, health checks, public keys |
| `app/config.py` | Every setting, and the checks that stop unsafe production settings |
| `app/catalogue.py` | The fixed lists: modules, permissions, standard roles, plans, consent purposes |
| `app/db.py` | Database connection |
| `app/models.py` | All tables |
| `app/deps.py` | Who is calling (`Principal`), `can("permission")`, client address |
| `app/people.py` | Find or create a user, give a role, `check_may_grant`, invitations, what a school may see of a shared person |
| `app/records.py` | `audit()` and `emit()` |
| `app/security.py` | Password hashing, tokens, keys |
| `app/messaging.py` | Sends codes and invitations (log or webhook) |
| `app/api.py` | Base model with camelCase, phone and email cleaning, paging |
| `app/errors.py` | `ApiError` and the one error shape |
| `app/seed.py` | Standard roles, plans, first super admin, demo school |
| `app/routers/auth.py` | Sign-in, refresh, sign-out, passwords |
| `app/routers/me.py` | The signed-in person, switching school, own sessions |
| `app/routers/schools.py` | Schools, modules, branding, settings, plans, licences, invoices, import |
| `app/routers/users.py` | Users, memberships, roles, everyone's sessions |
| `app/routers/privacy.py` | Consent, data requests, activity log |
| `app/routers/platform.py` | Super admin overview, health, search |
| `app/routers/gov.py` | Government units and which officer sees which |
| `app/routers/internal.py` | Only for other services |
| `alembic/versions/` | Database changes, in order |

## How it works

**Accounts and roles.** A `User` is one person, found by phone or email. A `Membership` joins a user to a role, in one school or none (Kwark staff, learners). A session has one active membership; `/v1/me/switch` changes it. Standard roles have `school_id` empty. When a school edits a standard role it gets its own copy.

**Keeping schools apart.** This database has no row-level security: sign-in works before a school is known, and one person may belong to several schools. The filters in the code are the only wall, so every query for school staff needs `me.need_school(...)` or a filter on `me.school_id`, and a case in `tests/test_isolation.py`. When a person also belongs elsewhere, school staff see their phone and email only in part (`shared_users`, `contact`) and cannot search by them. `staff/left` ends only the sessions at that school.

**Permissions.** Code always asks for a permission, never for a role name: `can("schools.manage")` on the endpoint or `me.need("…")` inside. Permissions in `PLATFORM_ONLY` can never be given to school roles. Nobody can give a right they do not hold (`check_may_grant`).

**Signing in.**
1. Phone or email code: 5 minutes, 5 tries, 3 codes per 10 minutes for one destination.
2. Email and password: staff also get a second code when two-step is on. Eight wrong passwords in 15 minutes lock that account name for a while.
3. Student ID with school code and password, or the QR code on the slip. The first password must be changed.

**Tokens.** The access token is an RS256 JWT that lives 15 minutes. Other services check it with `/.well-known/jwks.json`. The refresh token lives 30 days, is stored only as a hash and changes at every use. If an old one comes back after 30 seconds, the whole session ends, because someone copied it. With the header `X-Client: web` the refresh token goes into an httpOnly, SameSite=Strict cookie instead of the answer.

**Modules.** `feature_flags` says which modules a school has. The licence decides if the school works at all. Suspended schools cannot sign in.

**Consent.** Rows are only added, never changed. The newest row for a child and purpose counts. No row means no. Other services ask `/v1/internal/schools/{id}/consents/{purpose}` for the children they may use.

**Activity log.** Append-only, enforced by a database trigger. Call `audit()` in the same transaction as the change. Other services send their rows to `/v1/internal/audit`.

**Events.** `emit()` writes to `outbox_events` in the same transaction. Other services read them in order from `/v1/internal/events`. There is no Kafka yet; when it comes, only a relay from this table is needed. Events made here: `school.created.v1`, `school.features_changed.v1`, `user.invited.v1`, `membership.changed.v1`, `consent.granted.v1`, `consent.withdrawn.v1`, `dpdp.request_created.v1`.

**Cells.** `School.cell_id` says which copy of school-service serves a school. There is one cell today. It is there so big customers can move to their own database later.

## Rules for the API

- Paths start with `/v1`. JSON is camelCase, Python is snake_case (`Api` in `app/api.py` converts). Query names stay snake_case.
- Unknown body fields are refused.
- Errors always look like `{"error": {"code": "school.exists", "message": "…", "details": {"fields": {"udiseCode": "…"}}}}`. The message is shown to users, so write it in plain words. Codes never change once used.
- Lists that can grow answer `{items, nextCursor, total}` and take `cursor` and `limit`.
- Money is whole paise. Times are UTC with a zone. Days are plain dates in India time.
- Phones are kept as `+91XXXXXXXXXX`.
- Someone else's record answers 404, not 403, so ids cannot be guessed.

## Security rules

- Never log codes, passwords, tokens or full phone numbers. `MESSAGE_BACKEND=log` works only in development.
- `devCode` in answers exists only when `ENVIRONMENT` is `development` or `test`.
- `/v1/internal/*` needs `X-Service-Token` and must not be reachable from the internet. The gateway and the websites refuse it as well.
- Do not store Aadhaar numbers.

## Adding things

- **An endpoint:** put it in the fitting router, protect it with a permission, write `audit()` for changes, add a test, run `export_docs.py`.
- **A permission:** add it to `PERMISSIONS` and the roles in `catalogue.py`. `python -m app.seed` adds new roles but keeps existing ones as they are, so give the permission to existing roles in an Alembic migration.
- **A table or column:** change `models.py`, run `alembic revision --autogenerate -m "…"`, read the result, then `alembic upgrade head`.
- **A module:** add it to `MODULES`; schools get it switched off until someone turns it on.

Things that surprised us: do not use `with_for_update()` on models with joined loading (`Membership`, `StudentProfile`, `UserSession`) because PostgreSQL refuses to lock the outer side of a join.

## Tests

`pytest -q` needs the database `core_test` (see `../infrastructure/postgres/init-db.sql`). Tables are made fresh with Alembic. Tests call the API the way the website does.

## Not built yet

- A real SMS and email company
- Doing the work of a data request by itself; an admin records the decision and does it by hand
- Online payment of school invoices, and GST on them
- Kafka, Redis, OpenSearch, Kubernetes, automatic backups
- The other services of the plan: finance, transport, hostel, exams

The original build document suggested NestJS. The owner chose Python with FastAPI, so all services use that.
