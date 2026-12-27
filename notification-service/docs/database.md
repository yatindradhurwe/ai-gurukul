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

## message_reads

Who has read what.

| Column | Type | Notes |
|---|---|---|
| message_id | UUID | primary key, points to messages.id |
| user_id | UUID | primary key |
| school_id | UUID |  |
| at | TIMESTAMP WITH TIME ZONE |  |

## messages

Either for one person (to_user) or a notice for everyone or some roles (to_roles).

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| to_user | UUID | may be empty |
| to_roles | JSONB | may be empty |
| title | VARCHAR(200) |  |
| body | VARCHAR |  |
| link | VARCHAR(300) |  |
| from_user | UUID | may be empty |
| from_name | VARCHAR |  |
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
