# AGENTS.md: ai-service

Read this before changing code here. Keep it true: change it in the same commit as the code.

It owns conversations with the tutor. It is the only service that calls an AI model.

Made from the code: [docs/api.md](docs/api.md), [docs/database.md](docs/database.md) and `openapi.json`. After changing an endpoint or a table run `python scripts/export_docs.py`, then `pnpm api:types` in `web-portals`. CI fails when these are old.

## Where things are

| File | Holds |
|---|---|
| `app/routers/tutor.py` | Conversations, consent, the daily limit |
| `app/model.py` | The only place that calls the model, with its instructions |
| `app/models.py` | All tables |
| `app/deps.py` | Who is calling (`Principal`), `can("permission")` |
| `app/core_client.py` | Every call to core-service: public key, rights, activity log |
| `app/records.py` | `audit()` and the relay that sends activity rows to core |
| `app/api.py`, `app/errors.py` | camelCase base model, paging; `ApiError` and the one error shape |
| `app/db.py`, `app/config.py`, `app/main.py` | Connection, settings, start and health checks |

## Keeping schools apart

The school comes only from the signed-in session. `school_session()` in `app/db.py` tells PostgreSQL which school it is, and row-level security hides every other school's rows, even if a query forgets a filter. The app signs in as `ai_app`, which cannot switch this off; tables are made by `ai_owner`. `audit_outbox` and `outbox_events` have their own rule (`own_school_or_service`): a request sees only its school, and the service itself, which opens the database without a school for the relay, sees all rows.

**Every new table with school data** needs the `Tenant` mixin and, in its migration, `ENABLE` and `FORCE ROW LEVEL SECURITY`, the `own_school` policy and a grant. Copy the loop in `0001_first_tables.py`.

## How it works

**A question.** Check the key, then the consent (`ai_tutor`, asked from core every time), then count one use, save the question, call the model without holding a database connection, save the answer. If the model fails, the question is taken back and does not count.

**Limit.** `daily_use` counts questions per person and India day in one statement, so asking twice at once cannot pass it. Deleting a conversation does not give questions back.

**The model.** Only `history_messages` texts and the question are sent, never names or ids. If a safety check stops a question, the API tries another Claude model in the same call (`fallbacks="default"`). A refusal becomes a polite sentence. The model name is the setting `AI_MODEL`.


**Who may do what.** The token is checked with core's public key. Rights are read from core and kept for 10 seconds, so a sign-out or a removed role works within 10 seconds. New permissions are made in core-service's `app/catalogue.py`.

**Activity log.** `audit()` writes to a local outbox in the same transaction as the change. A background task sends it to core.

## Rules

Same as [core-service](../core-service/AGENTS.md): `/v1`, camelCase JSON, unknown fields refused, messages in plain words, someone else's record answers 404. `/v1/internal` needs `X-Service-Token` and is refused by the gateway.

Tests need the database `ai_test`. A small stand-in plays core-service, so it does not have to run.
