# API

Made by `scripts/export_docs.py`. Do not edit by hand. Field lists are in `openapi.json` and at `/docs`.

| Method | Path | Query | Body | Answer | What it does |
|---|---|---|---|---|---|
| GET | `/v1/status` |  |  | Status | Status |
| GET | `/v1/threads` | cursor, limit |  | Page_ThreadOut_ | Threads |
| POST | `/v1/threads` |  | Question | ThreadFull | Asks the first question of a new conversation. |
| GET | `/v1/threads/{thread_id}` |  |  | ThreadFull | Thread |
| DELETE | `/v1/threads/{thread_id}` |  |  |  | Its questions still count towards today's limit. |
| POST | `/v1/threads/{thread_id}/messages` |  | Question | ThreadFull | Go On |
| GET | `/health/live` |  |  | Response Live Health Live Get | Live |
| GET | `/health/ready` |  |  | Response Ready Health Ready Get | Ready |
