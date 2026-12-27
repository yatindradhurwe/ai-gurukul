# API

Made by `scripts/export_docs.py`. Do not edit by hand. Field lists are in `openapi.json` and at `/docs`.

| Method | Path | Query | Body | Answer | What it does |
|---|---|---|---|---|---|
| GET | `/v1/inbox` | cursor, limit |  | Page_InboxItem_ | Inbox |
| GET | `/v1/inbox/unread` |  |  | Unread | Unread |
| POST | `/v1/inbox/read` |  | ReadIn |  | Ids of messages that are not for this person are ignored. |
| GET | `/v1/notices` | cursor, limit |  | Page_NoticeOut_ | Notices of this school, newest first, with how many people opened them. |
| POST | `/v1/notices` |  | NoticeIn | NoticeOut | Send Notice |
| POST | `/v1/internal/messages` |  | MessageIn |  | Another service puts a message in the inbox of some people. |
| GET | `/health/live` |  |  | Response Live Health Live Get | Live |
| GET | `/health/ready` |  |  | Response Ready Health Ready Get | Ready |
