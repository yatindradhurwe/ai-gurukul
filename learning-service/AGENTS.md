# AGENTS.md: learning-service

Read this before changing code here. Keep it true: change it in the same commit as the code.

It owns books, chapters, homework and what children hand in. Which class a child or teacher belongs to comes from school-service and is never stored here as the truth.

Made from the code: [docs/api.md](docs/api.md), [docs/database.md](docs/database.md) and `openapi.json`. After changing an endpoint or a table run `python scripts/export_docs.py`, then `pnpm api:types` in `web-portals`. CI fails when these are old.

## Where things are

| File | Holds |
|---|---|
| `app/routers/content.py` | Books and chapters |
| `app/routers/homework.py` | Homework, handing in, marks |
| `app/routers/internal.py` | Events, only for other services |
| `app/school_client.py` | Asks school-service for classes |
| `app/models.py` | All tables |
| `app/deps.py` | Who is calling (`Principal`), `can("permission")` |
| `app/core_client.py` | Every call to core-service: public key, rights, activity log |
| `app/records.py` | `audit()`, `emit()` and the relay that sends activity rows to core |
| `app/api.py`, `app/errors.py` | camelCase base model, paging; `ApiError` and the one error shape |
| `app/db.py`, `app/config.py`, `app/main.py` | Connection, settings, start and health checks |

## Keeping schools apart

The school comes only from the signed-in session. `school_session()` in `app/db.py` tells PostgreSQL which school it is, and row-level security hides every other school's rows, even if a query forgets a filter. The app signs in as `learning_app`, which cannot switch this off; tables are made by `learning_owner`. `audit_outbox` and `outbox_events` have their own rule (`own_school_or_service`): a request sees only its school, and the service itself, which opens the database without a school for the relay and `/v1/internal/events`, sees all rows.

**Every new table with school data** needs the `Tenant` mixin and, in its migration, `ENABLE` and `FORCE ROW LEVEL SECURITY`, the `own_school` policy and a grant. Copy the loop in `0001_first_tables.py`.

## How it works

**Classes.** `my_classes()` in `homework.py` asks school-service's `/v1/internal/roster` which classes a person may see. Every homework endpoint goes through it. When school-service is down, homework answers with an error and never with too much.

**Handing in.** One row per child and homework. Handing in again replaces the text until there are marks. "Late" compares the day in India with the due day.

**Module.** The school needs the `lms` module.

**Events.** `emit()` writes to `outbox_events` in the same transaction. Other services read `/v1/internal/events` in order.


**Who may do what.** The token is checked with core's public key. Rights are read from core and kept for 10 seconds, so a sign-out or a removed role works within 10 seconds. New permissions are made in core-service's `app/catalogue.py`.

**Activity log.** `audit()` writes to a local outbox in the same transaction as the change. A background task sends it to core.

## Rules

Same as [core-service](../core-service/AGENTS.md): `/v1`, camelCase JSON, unknown fields refused, messages in plain words, someone else's record answers 404. `/v1/internal` needs `X-Service-Token` and is refused by the gateway.

Tests need the database `learning_test`. A small stand-in plays core-service, so it does not have to run.
