# AGENTS.md: AI Gurukul

Start here, then read the `AGENTS.md` of the folder you are changing. Keep them true: change them in the same commit as the code.

| Folder | Read |
|---|---|
| `services/core-service` | [AGENTS.md](services/core-service/AGENTS.md), [API](services/core-service/docs/api.md), [database](services/core-service/docs/database.md) |
| `services/school-service` | [AGENTS.md](services/school-service/AGENTS.md), [API](services/school-service/docs/api.md), [database](services/school-service/docs/database.md) |
| `apps/web` | [AGENTS.md](apps/web/AGENTS.md) |

## Rules for the whole platform

- One database for each service. No shared tables, and no importing code from another folder. Services talk over HTTP.
- Only `core-service` decides who a person is and what they may do.
- The browser talks only to the website in `apps/web`, which passes calls on. `/v1/internal` is only for calls between services.
- Websites live in `apps/`, backend services in `services/`. Hosting tools look for them there, so keep it that way. `docker-compose.yml` builds all of them.
- After changing a service's API, run its `scripts/export_docs.py`, then `npm run api:types` in `apps/web`.
- `.github/workflows/ci.yml` checks all three folders on every push to `main` and every pull request.
