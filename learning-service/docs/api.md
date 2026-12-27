# API

Made by `scripts/export_docs.py`. Do not edit by hand. Field lists are in `openapi.json` and at `/docs`.

| Method | Path | Query | Body | Answer | What it does |
|---|---|---|---|---|---|
| GET | `/v1/books` | grade, subject, cursor, limit |  | Page_BookOut_ | Books |
| POST | `/v1/books` |  | BookIn | BookOut | Add Book |
| GET | `/v1/books/{book_id}` |  |  | BookFull | Book |
| PUT | `/v1/books/{book_id}` |  | BookIn | BookOut | Change Book |
| POST | `/v1/books/{book_id}/chapters` |  | ChapterIn | ChapterOut | Add Chapter |
| PUT | `/v1/chapters/{chapter_id}` |  | ChapterIn | ChapterOut | Change Chapter |
| GET | `/v1/classes` |  |  | ClassOut[] | The classes this person may see homework of. |
| GET | `/v1/homework` | class_id, cursor, limit |  | Page_HomeworkOut_ | Newest due day first. |
| POST | `/v1/homework` |  | HomeworkIn | HomeworkOut | Set Homework |
| GET | `/v1/homework/{homework_id}` |  |  | HomeworkFull | Homework |
| PUT | `/v1/homework/{homework_id}/submission` |  | SubmissionIn | SubmissionOut | Only the child. Can be changed until it has marks. |
| PUT | `/v1/submissions/{submission_id}/marks` |  | MarksIn | SubmissionOut | Give Marks |
| GET | `/v1/internal/events` | after, limit |  | EventOut[] | Newest few seconds are held back, so an event that commits late is not skipped. |
| GET | `/health/live` |  |  | Response Live Health Live Get | Live |
| GET | `/health/ready` |  |  | Response Ready Health Ready Get | Ready |
