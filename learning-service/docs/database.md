# Database

Made by `scripts/export_docs.py`. Do not edit by hand. The source is the models file; changes go through Alembic.

## audit_outbox

Activity rows waiting to be sent to core-service.

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| at | TIMESTAMP WITH TIME ZONE |  |
| school_id | UUID |  |
| actor_id | UUID | may be empty |
| actor_name | VARCHAR |  |
| ip | VARCHAR |  |
| action | VARCHAR |  |
| entity | VARCHAR |  |
| entity_id | VARCHAR |  |
| details | JSONB |  |

## books

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| title | VARCHAR(200) |  |
| subject | VARCHAR(80) |  |
| grade | VARCHAR(10) |  |
| language | VARCHAR(40) |  |
| published | BOOLEAN |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## chapters

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| book_id | UUID | points to books.id |
| number | INTEGER |  |
| title | VARCHAR(200) |  |
| body | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## homework

Set for one class. class_id and class_label come from school-service.

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| class_id | UUID |  |
| class_label | VARCHAR(30) |  |
| subject | VARCHAR(80) |  |
| title | VARCHAR(200) |  |
| instructions | VARCHAR |  |
| due_on | DATE |  |
| max_marks | INTEGER |  |
| set_by | UUID |  |
| set_by_name | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## outbox_events

What happened here, in order, for other services.

| Column | Type | Notes |
|---|---|---|
| id | BIGINT | primary key |
| type | VARCHAR |  |
| school_id | UUID |  |
| payload | JSONB |  |
| at | TIMESTAMP WITH TIME ZONE |  |

## submissions

What one child handed in. Handing in again replaces it until it has marks.

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| homework_id | UUID | points to homework.id |
| student_id | UUID |  |
| student_name | VARCHAR |  |
| text | VARCHAR |  |
| handed_in_at | TIMESTAMP WITH TIME ZONE |  |
| marks | INTEGER | may be empty |
| remark | VARCHAR |  |
| marked_at | TIMESTAMP WITH TIME ZONE | may be empty |
| created_at | TIMESTAMP WITH TIME ZONE |  |
