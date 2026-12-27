# AGENTS.md: api-gateway

Read this before changing code here. Keep it true: change it in the same commit as the code.

## Where things are

| File | Holds |
|---|---|
| `app/main.py` | The pass-through, health checks, client address |
| `app/keys.py` | Checks access tokens with core-service's public keys |
| `app/limits.py` | Counts calls per minute |
| `app/config.py` | Every setting, and the address of each service |
| `tests/test_gateway.py` | A small stand-in plays every service |

## What happens to a call

1. **Path.** Only `/<service>/v1/…` with plain segments, checked after decoding. `/v1/internal` answers 404. Keep this strict: those paths trust their caller.
2. **Size.** Bodies over `MAX_BODY_MB` answer 413, also when the call hides its size.
3. **Token.** If there is one, its signature and age must be right, otherwise 401 `auth.token_invalid` or `auth.token_expired`. A call without a token goes on, because sign-in and public pages have none; the service decides. The gateway does not know rights and does not notice a sign-out; the services do.
4. **Limit.** Each signed-in session has its own count. Others are counted by internet address, with a higher limit, because a whole school often shares one.
5. **Headers.** Only those in `PASS_ON` and `PASS_BACK` go through. `X-Service-Token` never does. `X-Forwarded-For` is replaced by the one address the gateway has worked out, so every service has `TRUSTED_PROXY_COUNT=1`. The gateway's own `TRUSTED_PROXY_COUNT` is the number of proxies in front of it that add to the header.
6. **Answer.** Passed back in pieces, with all cookies. A service that is down gives 502, a slow one 504, in the same error shape as every service.

## Rules

- No business rules and no database here.
- Counts are kept in memory. With several gateway processes each counts alone; move them to Redis then.
- A new service: add its address in `app/config.py` and `.env.example`.
