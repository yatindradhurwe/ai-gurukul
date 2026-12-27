# api-gateway

The one door to the services. The websites and the mobile app call it; it passes each call to the right service.

| Path | Goes to |
|---|---|
| `/core/v1/…` | core-service, port 8001 |
| `/school/v1/…` | school-service, port 8002 |
| `/learning/v1/…` | learning-service, port 8003 |
| `/ai/v1/…` | ai-service, port 8004 |
| `/notifications/v1/…` | notification-service, port 8005 |
| `/marketplace/v1/…` | marketplace-service, port 8006 |
| `/health/live`, `/health/ready` | the gateway itself; `ready` also says which services answer |

It stops unknown paths, calls meant only for other services, broken or expired sign-in tokens, too many calls and too large files. It has no database.

## Run

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
uvicorn app.main:app --port 8000 --reload
```

Checks: `pytest -q` and `ruff check .`. All settings are in `.env.example`. How it works: [AGENTS.md](AGENTS.md).
