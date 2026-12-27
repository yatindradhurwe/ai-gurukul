# Database

Made by `scripts/export_docs.py`. Do not edit by hand. The source is the models file; changes go through Alembic.

## audit_outbox

Activity rows waiting to be sent to core-service.

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| at | TIMESTAMP WITH TIME ZONE |  |
| school_id | UUID | may be empty |
| actor_id | UUID | may be empty |
| actor_name | VARCHAR |  |
| ip | VARCHAR |  |
| action | VARCHAR |  |
| entity | VARCHAR |  |
| entity_id | VARCHAR |  |
| details | JSONB |  |

## courses

draft -> in_review -> live, or back to draft with a reason.

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| provider_id | UUID |  |
| provider_name | VARCHAR |  |
| title | VARCHAR(200) |  |
| summary | VARCHAR |  |
| category | VARCHAR(80) |  |
| language | VARCHAR(40) |  |
| price_paise | BIGINT |  |
| status | VARCHAR(20) |  |
| review_note | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## enrolments

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| course_id | UUID | points to courses.id |
| user_id | UUID |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## outbox_events

What happened here, in order, for other services.

| Column | Type | Notes |
|---|---|---|
| id | BIGINT | primary key |
| type | VARCHAR |  |
| school_id | UUID | may be empty |
| payload | JSONB |  |
| at | TIMESTAMP WITH TIME ZONE |  |
