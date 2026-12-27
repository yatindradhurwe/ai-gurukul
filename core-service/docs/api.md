# API

Made by `scripts/export_docs.py`. Do not edit by hand. Field lists are in `openapi.json` and at `/docs`.

| Method | Path | Query | Body | Answer | What it does |
|---|---|---|---|---|---|
| POST | `/v1/auth/otp/send` |  | OtpSend | Sent | Always answers the same way, so it cannot be used to find out who has an account. |
| POST | `/v1/auth/otp/verify` |  | OtpVerify | Tokens | Verify Code |
| POST | `/v1/auth/login` |  | Login | Tokens or TwoStep | Login |
| POST | `/v1/auth/2fa/verify` |  | TwoStepVerify | Tokens | Verify Two Step |
| POST | `/v1/auth/qr` |  | Qr | Tokens | Sign in with the QR code on a student's sign-in slip. |
| POST | `/v1/auth/refresh` |  | RefreshIn or null | Tokens | Refresh |
| POST | `/v1/auth/logout` |  |  |  | Logout |
| POST | `/v1/auth/password/reset` |  | PasswordReset |  | Uses a code from /otp/send with purpose "password_reset". Also how an invited person sets a first password. |
| POST | `/v1/auth/password/change` |  | PasswordChange |  | Change Password |
| GET | `/v1/me` |  |  | MeOut | Get Me |
| PATCH | `/v1/me` |  | MePatch | MeOut | Patch Me |
| POST | `/v1/me/switch` |  | Switch | Tokens | Make another school and role active. The old access token stops matching at once. |
| GET | `/v1/me/sessions` |  |  | SessionOut[] | My Sessions |
| DELETE | `/v1/me/sessions/{session_id}` |  |  |  | End My Session |
| GET | `/v1/schools` | q, status, district, plan, cursor, limit |  | Page_SchoolOut_ | List Schools |
| POST | `/v1/schools` |  | SchoolIn | Created | Add School |
| GET | `/v1/schools/{school_id}` |  |  | SchoolOut | One School |
| PATCH | `/v1/schools/{school_id}` |  | SchoolPatch | SchoolOut | Change School |
| GET | `/v1/schools/{school_id}/people` |  |  | object[] | Admins, principal and office staff of one school. |
| GET | `/v1/schools/{school_id}/features` |  |  | object[] | Get Features |
| PUT | `/v1/schools/{school_id}/features` |  | FeaturesIO | object[] | Put Features |
| GET | `/v1/schools/{school_id}/branding` |  |  | BrandingIO | Get Branding |
| PUT | `/v1/schools/{school_id}/branding` |  | BrandingIO | BrandingIO | Put Branding |
| GET | `/v1/schools/{school_id}/settings` |  |  | SettingsIO | Get School Settings |
| PUT | `/v1/schools/{school_id}/settings` |  | SettingsIO | SettingsIO | Put School Settings |
| GET | `/v1/plans` |  |  | PlanOut[] | List Plans |
| POST | `/v1/plans` |  | PlanIO | PlanOut | Add Plan |
| PUT | `/v1/plans/{plan_id}` |  | PlanIO | PlanOut | Existing licences keep the price they were sold at. |
| GET | `/v1/schools/{school_id}/licences` |  |  | LicenceOut[] | List Licences |
| POST | `/v1/schools/{school_id}/licences` |  | LicenceIn | LicenceOut | Renew, or move the school to another plan. |
| GET | `/v1/school-invoices` | school_id, status, cursor, limit |  | Page_InvoiceOut_ | List Invoices |
| POST | `/v1/schools/{school_id}/invoices` |  | InvoiceIn | InvoiceOut | Safe to send twice: a licence has one invoice per period start. |
| PATCH | `/v1/school-invoices/{invoice_id}` |  | InvoicePatch | InvoiceOut | Change Invoice |
| GET | `/v1/schools-imports/template.xlsx` |  |  | any | Import Template |
| POST | `/v1/schools-imports` |  | Body_check_import_v1_schools_imports_post | ImportOut | Step 1: read and check. Nothing is saved to the school list yet. |
| POST | `/v1/schools-imports/{import_id}/commit` |  |  | ImportOut | Step 2: save the rows that passed. All of them or none. |
| GET | `/v1/users` | q, role, school_id, status, staff_only, cursor, limit |  | Page_UserOut_ | List Users |
| POST | `/v1/users` |  | UserIn | UserOut | Invite User |
| GET | `/v1/users/{user_id}` |  |  | UserOut | One User |
| PATCH | `/v1/users/{user_id}` |  | UserPatch | UserOut | Change User |
| POST | `/v1/users/{user_id}/memberships` |  | MembershipIn | UserOut | Give Role |
| DELETE | `/v1/users/{user_id}/memberships/{membership_id}` |  |  |  | Take Role |
| GET | `/v1/permissions` |  |  | object[] | List Permissions |
| GET | `/v1/roles` |  |  | RoleOut[] | List Roles |
| POST | `/v1/roles` |  | RoleIn | RoleOut | Add Role |
| PATCH | `/v1/roles/{role_id}` |  | RolePatch | RoleOut | Platform staff edit a standard role for every school. A school that edits a standard role gets its own copy. |
| GET | `/v1/sessions` | q, platform_only, cursor, limit |  | Page_SessionRow_ | All Sessions |
| DELETE | `/v1/sessions/{session_id}` |  |  |  | End Session |
| GET | `/v1/gov/units` |  |  | UnitOut[] | The whole tree. A unit's school count includes the units below it. |
| POST | `/v1/gov/units` |  | UnitIn | UnitOut | Add Unit |
| PUT | `/v1/gov/users/{user_id}/scope` |  | ScopeIn |  | Set Scope |
| GET | `/v1/consents` |  |  | ConsentOut[] | Every purpose for every child. No answer yet counts as no. |
| POST | `/v1/consents` |  | ConsentIn | ConsentOut[] | Give |
| DELETE | `/v1/consents` | student_id, purpose |  | ConsentOut[] | Withdraw |
| GET | `/v1/consents/history` |  |  | ConsentRow[] | History |
| POST | `/v1/dpdp/requests` |  | RequestIn | RequestOut | Ask |
| GET | `/v1/dpdp/requests` | status |  | RequestOut[] | Your own requests; platform staff with the right see everyone's. |
| PATCH | `/v1/dpdp/requests/{request_id}` |  | RequestPatch | RequestOut | Decide |
| GET | `/v1/audit` | q, action, school_id, since, cursor, limit |  | Page_AuditOut_ | Activity |
| GET | `/v1/platform/overview` |  |  | Overview | Overview |
| GET | `/v1/platform/health` |  |  | Check[] | Live checks only. Backups and host metrics come from the hosting platform once it exists. |
| GET | `/v1/search` | q |  | Hit[] | Schools and people. Students, staff and classes of a school are searched in school-service. |
| GET | `/v1/internal/sessions/{session_id}/context` |  |  | Context | What a service needs to decide a request. Services may cache this for a few seconds, no longer. |
| GET | `/v1/internal/schools/{school_id}` |  |  | SchoolInfo | School |
| GET | `/v1/internal/schools/by-code/{code}` |  |  | SchoolInfo | School By Code |
| GET | `/v1/internal/schools/{school_id}/cell` |  |  | Response School Cell V1 Internal Schools  School Id  Cell Get | School Cell |
| GET | `/v1/internal/schools/{school_id}/consents/{purpose}` |  |  | string[] | Children whose parents said yes and did not take it back. Nobody else may be used for this purpose. |
| POST | `/v1/internal/students` |  | StudentsIn |  | Create or update sign-ins for students and their parents. Safe to repeat. |
| POST | `/v1/internal/students/slips` |  | Ids | Slip[] | New temporary passwords and QR codes. Old ones, and open sessions, stop working. |
| POST | `/v1/internal/students/sign-ins` |  | Ids | SignIn[] | Sign Ins |
| POST | `/v1/internal/students/left` |  | Ids |  | Students Left |
| POST | `/v1/internal/staff` |  | StaffIn | StaffOut | Add Staff |
| POST | `/v1/internal/staff/left` |  | StaffLeft |  | Takes away every staff role in this school. Being a parent here, or staff elsewhere, stays. |
| POST | `/v1/internal/audit` |  | AuditRow[] |  | Add Audit |
| GET | `/v1/internal/events` | after, limit |  | EventOut[] | Newest few seconds are held back, so an event that commits late is never skipped. |
| GET | `/.well-known/jwks.json` |  |  | Response Public Keys  Well Known Jwks Json Get | Public keys other services use to check access tokens. |
| GET | `/health/live` |  |  | Response Live Health Live Get | Live |
| GET | `/health/ready` |  |  | Response Ready Health Ready Get | Ready |
