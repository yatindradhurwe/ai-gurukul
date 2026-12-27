# API

Made by `scripts/export_docs.py`. Do not edit by hand. Field lists are in `openapi.json` and at `/docs`.

| Method | Path | Query | Body | Answer | What it does |
|---|---|---|---|---|---|
| GET | `/v1/courses` | q, category, cursor, limit |  | Page_CourseOut_ | Approved courses. |
| GET | `/v1/courses/{course_id}` |  |  | CourseOut | Course |
| GET | `/v1/my/courses` | cursor, limit |  | Page_OwnCourse_ | My Courses |
| POST | `/v1/my/courses` |  | CourseIn | OwnCourse | Add Course |
| PUT | `/v1/my/courses/{course_id}` |  | CourseIn | OwnCourse | A live course goes back to draft, because Kwark has only approved the old text and price. |
| POST | `/v1/my/courses/{course_id}/submit` |  |  | OwnCourse | Sends a draft to Kwark for review. |
| GET | `/v1/review/courses` | cursor, limit |  | Page_OwnCourse_ | Waiting |
| POST | `/v1/review/courses/{course_id}` |  | ReviewIn | OwnCourse | Review |
| POST | `/v1/courses/{course_id}/enrol` |  |  |  | Joins a free course. Joining twice counts once. |
| GET | `/v1/my/enrolments` | cursor, limit |  | Page_EnrolmentOut_ | My Enrolments |
| GET | `/health/live` |  |  | Response Live Health Live Get | Live |
| GET | `/health/ready` |  |  | Response Ready Health Ready Get | Ready |
