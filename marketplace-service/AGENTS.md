# AGENTS.md: marketplace-service

Read this before changing code here. Keep it true: change it in the same commit as the code.

It owns courses for sale and who joined them. It does not belong to one school, so it has no row-level security and one database login.

Made from the code: [docs/api.md](docs/api.md), [docs/database.md](docs/database.md) and `openapi.json`. After changing an endpoint or a table run `python scripts/export_docs.py`, then `pnpm api:types` in `web-portals`. CI fails when these are old.

## Where things are

| File | Holds |
|---|---|
| `app/routers/courses.py` | Everything about courses and joining |
| `app/models.py` | All tables |
| `app/deps.py` | Who is calling (`Principal`), `can("permission")` |
| `app/core_client.py` | Every call to core-service: public key, rights, activity log |
| `app/records.py` | `audit()` and the relay that sends activity rows to core |
| `app/api.py`, `app/errors.py` | camelCase base model, paging; `ApiError` and the one error shape |
| `app/db.py`, `app/config.py`, `app/main.py` | Connection, settings, start and health checks |

## How it works

**States.** `draft`, `in_review`, `live`, and back to `draft` with a note. Changing a live course puts it back to draft, because Kwark approved only the old text and price.

**Rights.** `courses.sell` to offer, `courses.review` to approve. School roles can never get either.

**Prices** are whole paise. Free is 0.


**Who may do what.** The token is checked with core's public key. Rights are read from core and kept for 10 seconds, so a sign-out or a removed role works within 10 seconds. New permissions are made in core-service's `app/catalogue.py`.

**Activity log.** `audit()` writes to a local outbox in the same transaction as the change. A background task sends it to core.

## Rules

Same as [core-service](../core-service/AGENTS.md): `/v1`, camelCase JSON, unknown fields refused, messages in plain words, someone else's record answers 404. `/v1/internal` needs `X-Service-Token` and is refused by the gateway.

Tests need the database `marketplace_test`. A small stand-in plays core-service, so it does not have to run.
