# API

Made by `scripts/export_docs.py`. Do not edit by hand. Field lists are in `openapi.json` and at `/docs`.

| Method | Path | Query | Body | Answer | What it does |
|---|---|---|---|---|---|
| GET | `/v1/students` | q, class_id, status, cursor, limit |  | Page_StudentRow_ | List Students |
| POST | `/v1/students` |  | StudentIn | StudentOut | Add Student |
| GET | `/v1/students/summary` |  |  | Summary | Summary |
| POST | `/v1/students/slips.pdf` |  | SlipsIn | any | Sign-in slips. Each printing makes new passwords, so older slips stop working. |
| POST | `/v1/students/promote` |  | PromoteIn | PromoteOut | Move a class to the next year. Order between classes does not matter: anyone already placed is skipped. |
| GET | `/v1/students/imports/template.xlsx` |  |  | any | Template |
| POST | `/v1/students/imports` |  | Body_check_import_v1_students_imports_post | ImportOut | Step 1: read the file and report problems. Nothing is added yet. |
| POST | `/v1/students/imports/{batch_id}/commit` |  |  | ImportOut | Step 2: add every row that passed, or none if something has changed since the check. |
| GET | `/v1/students/{student_id}` |  |  | StudentOut | One Student |
| PATCH | `/v1/students/{student_id}` |  | StudentPatch | StudentOut | Change Student |
| GET | `/v1/staff` | q, role, left, cursor, limit |  | Page_StaffOut_ | List Staff |
| POST | `/v1/staff` |  | StaffIn | StaffFull | Add Staff |
| GET | `/v1/staff/{staff_id}` |  |  | StaffFull | One Staff |
| PATCH | `/v1/staff/{staff_id}` |  | StaffPatch | StaffFull | Phone and email are sign-in details, so they change in Users and roles, not here. |
| POST | `/v1/staff/{staff_id}/exit` |  | ExitIn | StaffFull | Leaves the staff list, loses the sign-in, and their periods and classes become open. |
| GET | `/v1/staff-attendance` | day |  | DayRow[] | Staff Day |
| PUT | `/v1/staff-attendance` |  | DayIn | DayRow[] | Mark Staff |
| GET | `/v1/classes` |  |  | ClassOut[] | All sections, in school order. Teachers get their own. |
| POST | `/v1/classes` |  | ClassIn | ClassOut | Add Class |
| GET | `/v1/classes/{class_id}` |  |  | ClassOut | One Class |
| PATCH | `/v1/classes/{class_id}` |  | ClassPatch | ClassOut | Change Class |
| DELETE | `/v1/classes/{class_id}` |  |  |  | Only for a section made by mistake: one that never had students. |
| GET | `/v1/classes/{class_id}/subjects` |  |  | SubjectOut[] | Class Subjects |
| PUT | `/v1/classes/{class_id}/subjects` |  | SubjectIO[] | SubjectOut[] | Replaces the list. The timetable is not touched; rebuild or edit it afterwards. |
| GET | `/v1/periods` |  |  | PeriodOut[] | List Periods |
| PUT | `/v1/periods` |  | PeriodIO[] | PeriodOut[] | The shape of a school day. Periods keep their identity by position, so the timetable survives new timings. |
| GET | `/v1/timetable` | class_id, teacher_id, student_id |  | SlotOut[] | One class's or teacher's week. Without a filter: your own. |
| PUT | `/v1/timetable` |  | WeekIn | SlotOut[] | Replaces one class's week. A teacher who is already busy is reported, not overwritten. |
| POST | `/v1/timetable/build` |  |  | JobOut | Starts the auto-builder for the whole school. The result is a draft until it is applied. |
| GET | `/v1/jobs/{job_id}` |  |  | JobOut | One Job |
| POST | `/v1/timetable/build/{job_id}/apply` |  |  | Response Apply Build V1 Timetable Build  Job Id  Apply Post | Puts the draft in place of the whole school's current week. |
| GET | `/v1/timetable/day` | day, class_id, teacher_id, student_id |  | DayOut | The usual week with that day's covers, cancelled periods and short-day timings applied. |
| POST | `/v1/timetable/absences` |  | AbsenceIn | AbsenceOut | Add Absence |
| GET | `/v1/timetable/absences` | day |  | AbsenceOut[] | List Absences |
| DELETE | `/v1/timetable/absences/{staff_id}/{day}` |  |  |  | The teacher is coming after all. Their covers are removed too. |
| POST | `/v1/timetable/covers` |  | CoversIn | CoverOut[] | Confirm covers, send a class to the library, or cancel periods, for one day only. |
| GET | `/v1/timetable/covers` | since, until |  | CoverOut[] | Cover History |
| PUT | `/v1/timetable/short-day` |  | ShortDayIn | Response Set Short Day V1 Timetable Short Day Put | Set Short Day |
| DELETE | `/v1/timetable/short-day/{day}` |  |  |  | Clear Short Day |
| POST | `/v1/attendance/sessions` |  | app__erp__attendance__SessionIn | app__erp__attendance__SessionOut | Opens the class's register for a day, or returns the one already there. Approved leave is filled in. |
| GET | `/v1/attendance/sessions/{session_id}` |  |  | app__erp__attendance__SessionOut | One Register |
| PUT | `/v1/attendance/sessions/{session_id}/records` |  | RecordsIn | app__erp__attendance__SessionOut | Saves the whole class at once. Sending the same register again is safe, so a phone can retry. |
| GET | `/v1/attendance/day` | day |  | Day | Every class on one day. Teachers see their own classes. |
| GET | `/v1/attendance/month` | class_id, month |  | Month | Monthly Register |
| GET | `/v1/attendance/students/{student_id}` | since |  | MyAttendance | Student History |
| GET | `/v1/attendance/review` |  |  | Unclear[] | Today's camera results that nobody has confirmed yet. |
| GET | `/v1/approvals` | status, kind, cursor, limit |  | Page_ApprovalOut_ | List Approvals |
| PATCH | `/v1/approvals/{approval_id}` |  | Decision | ApprovalOut | Decide |
| GET | `/v1/leave` | view, status, cursor, limit |  | Page_LeaveOut_ | mine: your own or your children's. students: ones you may decide. staff: for the office. |
| POST | `/v1/leave` |  | LeaveIn | LeaveOut | Student leave goes to the class teacher; staff leave goes to the principal. |
| PATCH | `/v1/leave/{leave_id}` |  | Decision | LeaveOut | Decide Student Leave |
| POST | `/v1/leave/{leave_id}/cancel` |  |  | LeaveOut | Cancel Leave |
| GET | `/v1/certificates/transfer` | status, cursor, limit |  | Page_TcOut_ | List Tcs |
| POST | `/v1/certificates/transfer` |  | TcIn | TcOut | Ask Tc |
| POST | `/v1/certificates/transfer/{tc_id}/issue` |  |  | TcOut | Gives the certificate its number and closes the student's record and sign-in. |
| GET | `/v1/certificates/transfer/{tc_id}.pdf` |  |  | any | Tc Pdf |
| GET | `/v1/report-cards` | student_id, class_label, term, cursor, limit |  | Page_CardOut_ | List Cards |
| PUT | `/v1/report-cards` |  | CardIn | CardOut | One card per student and term; saving again replaces it. learning-service will send the marks once it exists. |
| GET | `/v1/report-cards/{card_id}.pdf` |  |  | any | Card Pdf |
| GET | `/v1/enquiries` | q, stage, channel, leads, cursor, limit |  | Page_EnquiryOut_ | List Enquiries |
| POST | `/v1/enquiries` |  | EnquiryIn | EnquiryFull | Add Enquiry |
| GET | `/v1/enquiries/summary` |  |  | Funnel | Funnel |
| GET | `/v1/enquiries/{enquiry_id}` |  |  | EnquiryFull | One Enquiry |
| PATCH | `/v1/enquiries/{enquiry_id}` |  | EnquiryPatch | EnquiryFull | Change Enquiry |
| POST | `/v1/enquiries/{enquiry_id}/followups` |  | FollowupIn | EnquiryFull | Plan a call or visit, or log one that has happened. |
| GET | `/v1/followups` | when, cursor, limit |  | Page_FollowupOut_ | List Followups |
| POST | `/v1/followups/{followup_id}/done` |  | FollowupDone | FollowupOut | Finish Followup |
| GET | `/v1/counselling-sessions` | status, cursor, limit |  | Page_SessionOut_ | List Sessions |
| POST | `/v1/counselling-sessions` |  | app__erp__admissions__SessionIn | app__erp__admissions__SessionOut | Book |
| PATCH | `/v1/counselling-sessions/{session_id}` |  | SessionPatch | app__erp__admissions__SessionOut | Change Session |
| GET | `/v1/admissions` | q, stage, session, cursor, limit |  | Page_ApplicationOut_ | List Applications |
| POST | `/v1/admissions` |  | OfficeApplicationIn | ApplicationOut | Add Application |
| GET | `/v1/admissions/summary` |  |  | Response Application Counts V1 Admissions Summary Get | Application Counts |
| GET | `/v1/admissions/{application_id}` |  |  | ApplicationOut | One Application |
| PATCH | `/v1/admissions/{application_id}` |  | ApplicationPatch | ApplicationOut | Move to the next stage. "principal_review" puts it in the principal's approvals. |
| POST | `/v1/admissions/{application_id}/enrol` |  | EnrolIn | StudentOut | Turns an admitted application into a student with a sign-in. |
| GET | `/v1/public/schools/{code}` |  |  | Response Public School V1 Public Schools  Code  Get | Public School |
| POST | `/v1/public/schools/{code}/admissions` |  | ApplicationIn | Response Public Form V1 Public Schools  Code  Admissions Post | Public Form |
| GET | `/v1/inventory` | q, category, low, cursor, limit |  | Page_ItemOut_ | List Items |
| POST | `/v1/inventory` |  | ItemIn | ItemOut | Add Item |
| POST | `/v1/inventory/{item_id}/movements` |  | MoveIn | MoveOut | Stock only changes through here. Send an Idempotency-Key to make a retry harmless. |
| GET | `/v1/inventory-movements` | item_id, kind, cursor, limit |  | Page_MoveOut_ | Movements |
| GET | `/v1/dashboard/school` |  |  | SchoolHome | School Home |
| GET | `/v1/dashboard/teacher` |  |  | TeacherHome | Teacher Home |
| GET | `/v1/search` | q |  | Hit[] | Students, staff and classes of the active school that you may open. |
| GET | `/v1/internal/events` | after, limit |  | EventOut[] | Newest few seconds are held back, so an event that commits late is not skipped. |
| POST | `/v1/internal/attendance/camera` |  | CameraIn |  | edge-service sends what the camera saw. It only becomes attendance when a person confirms it. |
| POST | `/v1/internal/roster` |  | RosterIn | Roster | Who belongs to which class, for services that keep something per class, such as homework. |
| GET | `/health/live` |  |  | Response Live Health Live Get | Live |
| GET | `/health/ready` |  |  | Response Ready Health Ready Get | Ready |
