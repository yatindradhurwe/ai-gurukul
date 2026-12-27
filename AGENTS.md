# AGENTS.md: AI Gurukul

Start here, then read the `AGENTS.md` of the folder you are changing. Keep them true: change them in the same commit as the code.

| Folder | Read |
|---|---|
| `web-portals` | [AGENTS.md](web-portals/AGENTS.md) |
| `mobile-app` | [AGENTS.md](mobile-app/AGENTS.md) |
| `api-gateway` | [AGENTS.md](api-gateway/AGENTS.md) |
| `core-service` | [AGENTS.md](core-service/AGENTS.md), [API](core-service/docs/api.md), [database](core-service/docs/database.md) |
| `school-service` | [AGENTS.md](school-service/AGENTS.md), [API](school-service/docs/api.md), [database](school-service/docs/database.md) |
| `learning-service` | [AGENTS.md](learning-service/AGENTS.md), [API](learning-service/docs/api.md), [database](learning-service/docs/database.md) |
| `ai-service` | [AGENTS.md](ai-service/AGENTS.md), [API](ai-service/docs/api.md), [database](ai-service/docs/database.md) |
| `notification-service` | [AGENTS.md](notification-service/AGENTS.md), [API](notification-service/docs/api.md), [database](notification-service/docs/database.md) |
| `marketplace-service` | [AGENTS.md](marketplace-service/AGENTS.md), [API](marketplace-service/docs/api.md), [database](marketplace-service/docs/database.md) |
| `infrastructure` | [README.md](infrastructure/README.md) |

## The path of a call

`/api/school/v1/students` on any website → `/school/v1/students` at the gateway → `/v1/students` at school-service. The mobile app calls the gateway itself. Names at the gateway: `core`, `school`, `learning`, `ai`, `notifications`, `marketplace`.

## Rules for the whole platform

- One database for each service. No shared tables, and no importing code from another service's folder. Services talk over HTTP.
- Only `core-service` decides who a person is and what they may do. Other services check the token with its public key and read rights from its `/v1/internal/sessions/{id}/context`.
- The browser talks only to the website it is on. `/v1/internal` is only for calls between services, straight to each other and never through the gateway. The websites and the gateway both refuse it.
- Every service checks rights itself. The gateway and hidden buttons are only a first filter.
- All services share one style: camelCase JSON, one error shape, `{items, nextCursor, total}` for lists, money in paise, times in UTC, days in India time. The rules are in [core-service/AGENTS.md](core-service/AGENTS.md).
- After changing a service's API, run its `python scripts/export_docs.py`, then `pnpm api:types` in `web-portals`.
- `.github/workflows/ci.yml` checks every folder on every push to `main` and every pull request.

## Adding a service

Copy the shape of `learning-service` (one school each, row-level security) or `marketplace-service` (no school). Then add it to: `infrastructure/postgres/init-db.sql`, `infrastructure/docker-compose.yml`, `api-gateway/app/config.py`, `web-portals/tools/api-types.mjs`, `web-portals/packages/api-client/src/client.ts`, `.github/workflows/ci.yml` and the two tables above. New permissions go into core-service's `app/catalogue.py` with a migration for the roles that exist already.
