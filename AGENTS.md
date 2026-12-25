# AGENTS.md: AI Gurukul

Start here, then read the `AGENTS.md` of the folder you are changing. Keep them true: change them in the same commit as the code.

| Folder | Read |
|---|---|
| `core-service` | [AGENTS.md](core-service/AGENTS.md), [API](core-service/docs/api.md), [database](core-service/docs/database.md) |
| `school-service` | [AGENTS.md](school-service/AGENTS.md), [API](school-service/docs/api.md), [database](school-service/docs/database.md) |
| `kwark-lms` | [AGENTS.md](kwark-lms/AGENTS.md) |

## Rules for the whole platform

- One database for each service. No shared tables, and no importing code from another folder. Services talk over HTTP.
- Only `core-service` decides who a person is and what they may do.
- The browser talks only to `kwark-lms`, which passes calls on. `/v1/internal` is only for calls between services.
- Keep the three folders side by side. `core-service/docker-compose.yml` builds all of them.
- After changing a service's API, run its `scripts/export_docs.py`, then `npm run api:types` in `kwark-lms/apps/web`.
- `.github/workflows/ci.yml` checks all three folders on every push to `main` and every pull request.
