# Database

Made by `scripts/export_docs.py`. Do not edit by hand. The source is the models file; changes go through Alembic.

## admission_applications

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| number | VARCHAR(20) |  |
| session | VARCHAR |  |
| child_name | VARCHAR |  |
| dob | DATE |  |
| gender | VARCHAR |  |
| class_sought | VARCHAR |  |
| parent_name | VARCHAR |  |
| phone | VARCHAR |  |
| email | VARCHAR | may be empty |
| previous_school | VARCHAR |  |
| address | VARCHAR |  |
| stage | VARCHAR |  |
| note | VARCHAR |  |
| source | VARCHAR |  |
| submitted_ip | VARCHAR |  |
| enquiry_id | UUID | may be empty, points to enquiries.id |
| student_id | UUID | may be empty, points to students.id |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## admission_documents

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| application_id | UUID | points to admission_applications.id |
| kind | VARCHAR |  |
| status | VARCHAR |  |
| note | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## approvals

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| kind | VARCHAR |  |
| entity_id | UUID |  |
| title | VARCHAR |  |
| summary | VARCHAR |  |
| status | VARCHAR |  |
| asked_by | UUID |  |
| asked_by_name | VARCHAR |  |
| decided_by_name | VARCHAR |  |
| decided_at | TIMESTAMP WITH TIME ZONE | may be empty |
| note | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## attendance_records

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| session_id | UUID | points to attendance_sessions.id |
| student_id | UUID | points to students.id |
| status | VARCHAR |  |
| camera_status | VARCHAR | may be empty |
| camera_confidence | INTEGER | may be empty |
| note | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## attendance_sessions

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| class_id | UUID | points to classes.id |
| date | DATE |  |
| status | VARCHAR |  |
| source | VARCHAR |  |
| saved_by | UUID | may be empty |
| saved_by_name | VARCHAR |  |
| saved_at | TIMESTAMP WITH TIME ZONE | may be empty |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## audit_outbox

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

## class_enrollments

Which class a student was in, year by year.

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| student_id | UUID | points to students.id |
| class_id | UUID | points to classes.id |
| academic_year | VARCHAR(10) |  |
| roll_no | INTEGER | may be empty |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## class_subject_offerings

Who teaches what, and how often.

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| class_id | UUID | points to classes.id |
| subject | VARCHAR |  |
| teacher_id | UUID | may be empty, points to staff_profiles.id |
| periods_per_week | INTEGER |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## classes

One section, such as 9-A. Sections stay from year to year; enrolments carry the year.

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| grade | VARCHAR(10) |  |
| section | VARCHAR(10) |  |
| stream | VARCHAR |  |
| medium | VARCHAR |  |
| room | VARCHAR |  |
| seats | INTEGER |  |
| class_teacher_id | UUID | may be empty, points to staff_profiles.id |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## counselling_sessions

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| enquiry_id | UUID | points to enquiries.id |
| starts_at | TIMESTAMP WITH TIME ZONE |  |
| mode | VARCHAR |  |
| who | VARCHAR |  |
| interests | VARCHAR |  |
| advice | VARCHAR |  |
| status | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## counters

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| key | VARCHAR |  |
| value | INTEGER |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## daily_timetable_overrides

A change to one period on one day: another teacher covers it, or it is cancelled.

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| date | DATE |  |
| class_id | UUID | points to classes.id |
| period_id | UUID | points to period_definitions.id |
| kind | VARCHAR |  |
| subject | VARCHAR |  |
| teacher_id | UUID | may be empty, points to staff_profiles.id |
| absent_teacher_id | UUID | may be empty, points to staff_profiles.id |
| note | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## enquiries

One family, from the first call. It becomes a lead, then an application, then a student.

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| number | VARCHAR(20) |  |
| child_name | VARCHAR |  |
| class_sought | VARCHAR |  |
| parent_name | VARCHAR |  |
| phone | VARCHAR |  |
| email | VARCHAR | may be empty |
| channel | VARCHAR |  |
| asked_about | VARCHAR |  |
| is_lead | BOOLEAN |  |
| stage | VARCHAR |  |
| heat | VARCHAR |  |
| lost_reason | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## enquiry_followups

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| enquiry_id | UUID | points to enquiries.id |
| kind | VARCHAR |  |
| due_at | TIMESTAMP WITH TIME ZONE | may be empty |
| note | VARCHAR |  |
| outcome | VARCHAR |  |
| done_at | TIMESTAMP WITH TIME ZONE | may be empty |
| by_name | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## inventory_items

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| name | VARCHAR |  |
| category | VARCHAR |  |
| unit | VARCHAR |  |
| stock | INTEGER |  |
| low_at | INTEGER |  |
| location | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## inventory_movements

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| item_id | UUID | points to inventory_items.id |
| kind | VARCHAR |  |
| quantity | INTEGER |  |
| person | VARCHAR |  |
| due_on | DATE | may be empty |
| issue_id | UUID | may be empty, points to inventory_movements.id |
| note | VARCHAR |  |
| by_name | VARCHAR |  |
| idempotency_key | VARCHAR(80) | may be empty |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## jobs

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| kind | VARCHAR |  |
| status | VARCHAR |  |
| result | JSONB | may be empty |
| error | VARCHAR |  |
| finished_at | TIMESTAMP WITH TIME ZONE | may be empty |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## leave_requests

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| staff_id | UUID | may be empty, points to staff_profiles.id |
| student_id | UUID | may be empty, points to students.id |
| leave_type | VARCHAR |  |
| starts_on | DATE |  |
| ends_on | DATE |  |
| reason | VARCHAR |  |
| status | VARCHAR |  |
| asked_by | UUID |  |
| decided_by_name | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## outbox_events

| Column | Type | Notes |
|---|---|---|
| id | BIGINT | primary key |
| type | VARCHAR |  |
| school_id | UUID |  |
| payload | JSONB |  |
| at | TIMESTAMP WITH TIME ZONE |  |

## parent_contacts

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| student_id | UUID | points to students.id |
| position | INTEGER |  |
| name | VARCHAR |  |
| relation | VARCHAR |  |
| phone | VARCHAR | may be empty |
| email | VARCHAR | may be empty |
| reminders | BOOLEAN |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## period_definitions

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| position | INTEGER |  |
| label | VARCHAR |  |
| starts_at | TIME WITHOUT TIME ZONE |  |
| ends_at | TIME WITHOUT TIME ZONE |  |
| is_break | BOOLEAN |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## report_cards

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| student_id | UUID | points to students.id |
| class_label | VARCHAR |  |
| academic_year | VARCHAR |  |
| term | VARCHAR |  |
| subjects | JSONB |  |
| remarks | VARCHAR |  |
| published | BOOLEAN |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## short_days

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| date | DATE |  |
| period_minutes | INTEGER |  |
| reason | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## staff_attendance

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| staff_id | UUID | points to staff_profiles.id |
| date | DATE |  |
| status | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## staff_profiles

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| employee_no | VARCHAR(40) |  |
| name | VARCHAR |  |
| role | VARCHAR |  |
| subjects | JSONB |  |
| phone | VARCHAR | may be empty |
| email | VARCHAR | may be empty |
| qualification | VARCHAR |  |
| joined_on | DATE |  |
| left_on | DATE | may be empty |
| exit_reason | VARCHAR |  |
| salary_paise | BIGINT | may be empty |
| user_id | UUID | may be empty |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## student_import_batches

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| file_name | VARCHAR |  |
| rows | JSONB |  |
| errors | JSONB |  |
| committed_at | TIMESTAMP WITH TIME ZONE | may be empty |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## students

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| admission_no | VARCHAR(40) |  |
| name | VARCHAR |  |
| dob | DATE |  |
| gender | VARCHAR |  |
| class_id | UUID | may be empty, points to classes.id |
| roll_no | INTEGER | may be empty |
| address | VARCHAR |  |
| bus_route | VARCHAR |  |
| joined_on | DATE |  |
| status | VARCHAR |  |
| left_on | DATE | may be empty |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## teacher_absences

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| staff_id | UUID | points to staff_profiles.id |
| date | DATE |  |
| reason | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## timetable_slots

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| class_id | UUID | points to classes.id |
| day | INTEGER |  |
| period_id | UUID | points to period_definitions.id |
| subject | VARCHAR |  |
| teacher_id | UUID | may be empty, points to staff_profiles.id |
| room | VARCHAR |  |
| created_at | TIMESTAMP WITH TIME ZONE |  |

## transfer_certificates

| Column | Type | Notes |
|---|---|---|
| id | UUID | primary key |
| school_id | UUID |  |
| number | VARCHAR(20) | may be empty |
| student_id | UUID | points to students.id |
| reason | VARCHAR |  |
| dues_clear | BOOLEAN |  |
| conduct | VARCHAR |  |
| status | VARCHAR |  |
| issued_on | DATE | may be empty |
| created_at | TIMESTAMP WITH TIME ZONE |  |
