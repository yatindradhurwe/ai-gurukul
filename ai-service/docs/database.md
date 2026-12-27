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

## daily_use

Questions one person asked on one day in India. Kept apart, so deleting a conversation does not give questions back.

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| user_id | UUID |  |
| day | DATE |  |
| questions | INTEGER |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## messages

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| number | BIGINT |  |
| thread_id | UUID | points to threads.id |
| user_id | UUID |  |
| author | VARCHAR(10) |  |
| text | VARCHAR |  |
| input_tokens | INTEGER |  |
| output_tokens | INTEGER |  |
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

## threads

One conversation of one person with Joy.

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| user_id | UUID |  |
| title | VARCHAR(120) |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |
