# Infrastructure

| File | What it does |
|---|---|
| `docker-compose.yml` | Every part on one computer, for development. The one in the top folder includes it, so run `docker compose` from there |
| [`server/`](server/README.md) | Every part on one public server, in production mode, with HTTPS and email. Start here for AWS |
| `postgres/init-db.sql` | Adds the databases and logins that are missing. Safe to run again |

With an AI key, Joy answers in ai-service: set `ANTHROPIC_API_KEY` in the terminal, or in a file `.env` in this folder, before `docker compose up`.

## On a server, without Docker

1. PostgreSQL 16. `postgres/init-db.sql` makes the databases and logins. Change its passwords first.
2. In each of the six services: `pip install -r requirements.txt`, then `alembic upgrade head`. Then in `core-service`: `python -m app.seed --admin "Name" --phone 98XXXXXXXX` makes the first super admin.
3. In `web-portals`: `pnpm install`, then `NEXT_PUBLIC_LIVE=1 NEXT_PUBLIC_HOST_URL=https://your-site pnpm build`.
4. Start each part:

| Part | Start command | Settings |
|---|---|---|
| `core-service` | `uvicorn app.main:app --host 127.0.0.1 --port 8001` | `ENVIRONMENT=production`, `DATABASE_URL`, `SERVICE_TOKEN`, `JWT_PRIVATE_KEY`, `MESSAGE_BACKEND=webhook`, `MESSAGE_WEBHOOK_URL`, `SCHOOL_SERVICE_URL`, `WEB_URL`, `TRUSTED_PROXY_COUNT=1` |
| `school-service` | the same, port 8002 | `ENVIRONMENT=production`, `DATABASE_URL`, `MIGRATION_DATABASE_URL`, `CORE_URL`, `SERVICE_TOKEN`, `WEB_URL`, `TRUSTED_PROXY_COUNT=1` |
| `learning-service` | port 8003 | as school-service without `WEB_URL`, and `SCHOOL_URL` |
| `ai-service` | port 8004 | as school-service without `WEB_URL`, and `ANTHROPIC_API_KEY` |
| `notification-service` | port 8005 | as school-service without `WEB_URL` |
| `marketplace-service` | port 8006 | as notification-service, without `MIGRATION_DATABASE_URL` |
| `api-gateway` | port 8000 | `CORE_URL`, `SCHOOL_URL`, `LEARNING_URL`, `AI_URL`, `NOTIFICATIONS_URL`, `MARKETPLACE_URL`, `TRUSTED_PROXY_COUNT` = how many proxies such as nginx stand in front |
| `web-portals/apps/shell` | `pnpm start` in that folder, port 3000 | `API_GATEWAY_URL`, and the address of each portal, see `web-portals/.env.example` |
| each other `web-portals/apps/<portal>` | `pnpm start` in that folder, ports 3001 to 3008 | `API_GATEWAY_URL` |

`SERVICE_TOKEN` is the same long random value in all six services. `DATABASE_URL` uses the `_app` login, `MIGRATION_DATABASE_URL` the `_owner` login.

Open only the host website (port 3000) to the internet, behind HTTPS. Open the gateway too, on its own address, once the mobile app is used. Keep every other port private.

Outside `development`, core-service refuses to start until an SMS company is connected.

## Moving from the old layout

Until this change the website was in `apps/web`, the two services in `services/`, and the website called them without a gateway. A server that follows `main` needs these changes **before** the new layout reaches `main`:

- New paths: `core-service`, `school-service`, and `web-portals` in place of `apps/web`. It is built with `pnpm`, not `npm`.
- New programs to start: the gateway, the four new services and the eight portals. The websites work without the four new services; their screens then show a message or sample data.
- The website needs `API_GATEWAY_URL`. `CORE_URL` and `SCHOOL_URL` are now settings of the gateway.
- The databases of core and school stay as they are. `alembic upgrade head` in core-service adds the new rights to the roles.
