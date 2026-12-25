# Database

Made by `scripts/export_docs.py`. Do not edit by hand. The source is the models file; changes go through Alembic.

## academic_years

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID | points to schools.id |
| name | VARCHAR |  |
| starts_on | DATE |  |
| ends_on | DATE |  |
| is_current | BOOLEAN |  |

## audit_log

Append-only; a database trigger refuses UPDATE and DELETE.

| Column | Type | Notes |
|---|---|---|
| id | BIGINT | primary key |
| source_id | UUID | may be empty, unique |
| at | TIMESTAMP WITH TIME ZONE |  |
| school_id | UUID | may be empty |
| actor_id | UUID | may be empty |
| actor_name | VARCHAR |  |
| service | VARCHAR |  |
| action | VARCHAR(80) |  |
| entity | VARCHAR |  |
| entity_id | VARCHAR |  |
| details | JSONB |  |
| ip | VARCHAR |  |

## cells

A group of schools served by one copy of the school-side services.

| Column | Type | Notes |
|---|---|---|
| id | VARCHAR(40) | primary key |
| name | VARCHAR |  |
| region | VARCHAR |  |
| school_service_url | VARCHAR |  |
| is_default | BOOLEAN |  |

## consents

Append-only history. The newest row for a student and purpose is the current answer.

| Column | Type | Notes |
|---|---|---|
| seq | BIGINT | primary key |
| student_id | UUID | points to student_profiles.id |
| school_id | UUID | points to schools.id |
| purpose | VARCHAR(40) |  |
| granted | BOOLEAN |  |
| by_user_id | UUID | points to users.id |
| at | TIMESTAMP WITH TIME ZONE |  |

## counters

Gap-free numbering: the row is locked while the number is taken.

| Column | Type | Notes |
|---|---|---|
| key | VARCHAR | primary key |
| value | INTEGER |  |

## dpdp_requests

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| user_id | UUID | points to users.id |
| student_id | UUID | may be empty, points to student_profiles.id |
| kind | VARCHAR |  |
| status | VARCHAR |  |
| note | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |
| closed_at | TIMESTAMP WITH TIME ZONE | may be empty |

## feature_flags

| Column | Type | Notes |
|---|---|---|
| school_id | UUID | primary key, points to schools.id |
| module | VARCHAR(40) | primary key |
| enabled | BOOLEAN |  |

## gov_units

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| parent_id | UUID | may be empty, points to gov_units.id |
| level | VARCHAR |  |
| name | VARCHAR |  |

## gov_user_scopes

| Column | Type | Notes |
|---|---|---|
| user_id | UUID | primary key, points to users.id |
| unit_id | UUID | points to gov_units.id |

## guardian_links

| Column | Type | Notes |
|---|---|---|
| parent_user_id | UUID | primary key, points to users.id |
| student_id | UUID | primary key, points to student_profiles.id |
| relation | VARCHAR |  |

## licences

Plan history: one row each time a school's plan or term changes.

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID | points to schools.id |
| plan_id | VARCHAR(40) | points to plans.id |
| starts_on | DATE |  |
| ends_on | DATE |  |
| students | INTEGER |  |
| price_paise | INTEGER |  |
| note | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## login_failures

| Column | Type | Notes |
|---|---|---|
| id | BIGINT | primary key |
| identifier | VARCHAR |  |
| ip | VARCHAR |  |
| at | TIMESTAMP WITH TIME ZONE |  |

## otp_codes

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| destination | VARCHAR |  |
| purpose | VARCHAR |  |
| user_id | UUID | may be empty, points to users.id |
| code_hash | VARCHAR(64) |  |
| tries | INTEGER |  |
| ip | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |
| expires_at | TIMESTAMP WITH TIME ZONE |  |
| used_at | TIMESTAMP WITH TIME ZONE | may be empty |

## outbox_events

Events are written in the same transaction as the change they describe. Services read them from GET /v1/internal/events until Kafka is in place.

| Column | Type | Notes |
|---|---|---|
| id | BIGINT | primary key |
| type | VARCHAR(80) |  |
| school_id | UUID | may be empty |
| payload | JSONB |  |
| at | TIMESTAMP WITH TIME ZONE |  |

## plans

| Column | Type | Notes |
|---|---|---|
| id | VARCHAR(40) | primary key |
| name | VARCHAR | unique |
| price_paise | INTEGER |  |
| shows_ads | BOOLEAN |  |
| min_term_months | INTEGER |  |
| limits | JSONB |  |
| active | BOOLEAN |  |

## refresh_tokens

| Column | Type | Notes |
|---|---|---|
| token_hash | VARCHAR(64) | primary key |
| session_id | UUID | points to sessions.id |
| created_at | TIMESTAMP WITH TIME ZONE |  |
| used_at | TIMESTAMP WITH TIME ZONE | may be empty |

## role_permissions

| Column | Type | Notes |
|---|---|---|
| role_id | UUID | primary key, points to roles.id |
| permission | VARCHAR(60) | primary key |

## roles

school_id null = a standard role used everywhere; otherwise a school's own role.

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID | may be empty, points to schools.id |
| key | VARCHAR(60) |  |
| name | VARCHAR |  |
| panel | VARCHAR(40) |  |
| level | VARCHAR |  |
| two_step | BOOLEAN |  |
| is_standard | BOOLEAN |  |

## school_branding

| Column | Type | Notes |
|---|---|---|
| school_id | UUID | primary key, points to schools.id |
| app_name | VARCHAR |  |
| colour | VARCHAR(7) |  |
| logo_url | VARCHAR |  |
| web_address | VARCHAR |  |

## school_holidays

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID | points to schools.id |
| name | VARCHAR |  |
| starts_on | DATE |  |
| ends_on | DATE |  |

## school_imports

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| file_name | VARCHAR |  |
| rows | JSONB |  |
| errors | JSONB |  |
| committed_at | TIMESTAMP WITH TIME ZONE | may be empty |
| created_by | UUID | points to users.id |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## school_invoices

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| number | VARCHAR | unique |
| school_id | UUID | points to schools.id |
| licence_id | UUID | points to licences.id |
| period_start | DATE |  |
| period_end | DATE |  |
| students | INTEGER |  |
| amount_paise | BIGINT |  |
| status | VARCHAR |  |
| issued_on | DATE |  |
| due_on | DATE |  |
| paid_on | DATE | may be empty |
| reference | VARCHAR |  |

## school_memberships

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| user_id | UUID | points to users.id |
| role_id | UUID | points to roles.id |
| school_id | UUID | may be empty, points to schools.id |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## school_settings

| Column | Type | Notes |
|---|---|---|
| school_id | UUID | primary key, points to schools.id |
| language | VARCHAR |  |
| day_starts | TIME WITHOUT TIME ZONE |  |
| day_ends | TIME WITHOUT TIME ZONE |  |
| working_days | JSONB |  |
| absence_alert_time | TIME WITHOUT TIME ZONE |  |

## schools

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| code | VARCHAR(40) | unique |
| name | VARCHAR |  |
| board | VARCHAR |  |
| medium | VARCHAR |  |
| district | VARCHAR |  |
| state | VARCHAR |  |
| address | VARCHAR |  |
| udise_code | VARCHAR(11) | may be empty, unique |
| approx_students | INTEGER |  |
| status | VARCHAR |  |
| plan_id | VARCHAR(40) | points to plans.id |
| licence_ends_on | DATE | may be empty |
| cell_id | VARCHAR(40) | points to cells.id |
| gov_unit_id | UUID | may be empty, points to gov_units.id |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## sessions

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| user_id | UUID | points to users.id |
| membership_id | UUID | may be empty, points to school_memberships.id |
| device | VARCHAR |  |
| ip | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |
| last_used_at | TIMESTAMP WITH TIME ZONE |  |
| expires_at | TIMESTAMP WITH TIME ZONE |  |
| revoked_at | TIMESTAMP WITH TIME ZONE | may be empty |

## student_profiles

The sign-in side of a student. The school record itself lives in school-service.

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID | points to schools.id |
| user_id | UUID | unique, points to users.id |
| login_id | VARCHAR(60) |  |
| class_label | VARCHAR |  |
| qr_token_hash | VARCHAR(64) | may be empty, unique |
| active | BOOLEAN |  |

## users

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| name | VARCHAR |  |
| phone | VARCHAR(13) | may be empty, unique |
| email | VARCHAR(254) | may be empty, unique |
| password_hash | VARCHAR | may be empty |
| must_change_password | BOOLEAN |  |
| two_step | BOOLEAN |  |
| language | VARCHAR |  |
| status | VARCHAR |  |
| last_sign_in_at | TIMESTAMP WITH TIME ZONE | may be empty |
| created_at | TIMESTAMP WITH TIME ZONE |  |
