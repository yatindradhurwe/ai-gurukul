"""The fixed lists every other part refers to: modules, permissions, standard roles, plans, consent purposes."""

MODULES: dict[str, str] = {
    "lms": "LMS and Joy AI",
    "erp": "School ERP",
    "finance": "Fees and GST finance",
    "transport": "Transport",
    "hostel": "Hostel",
    "live": "Live classes",
    "ads": "Ads on parent app",
    "shop": "Parent Shop",
    "face_attendance": "Face attendance",
    "attention": "Attentiveness tracking",
    "teacher_courses": "Teachers selling courses",
    "government": "Government reporting",
}
DEFAULT_MODULES = {"lms", "erp", "finance", "live"}

CONSENT_PURPOSES = {
    "face_attendance": "Face attendance",
    "attention": "Attention tracking",
    "ai_tutor": "AI tutor",
    "bus_tracking": "Bus tracking",
}

# key -> (label, group). Services check these strings; add a new one here first.
PERMISSIONS: dict[str, tuple[str, str]] = {
    "platform.view": ("See platform overview and health", "Platform"),
    "schools.view": ("See schools", "Platform"),
    "schools.manage": ("Add and change schools", "Platform"),
    "billing.manage": ("Manage licences, plans and invoices", "Platform"),
    "gov.manage": ("Manage government units and officers", "Platform"),
    "sessions.manage": ("See and end other people's sessions", "Platform"),
    "dpdp.manage": ("Handle data requests", "Platform"),
    "school.settings": ("Change school settings", "School"),
    "school.branding": ("Change school branding", "School"),
    "users.view": ("See users", "People"),
    "users.manage": ("Invite and manage users", "People"),
    "roles.manage": ("Create and edit roles", "People"),
    "audit.view": ("See the activity log", "People"),
    "students.view": ("View students", "People"),
    "students.edit": ("Edit students", "People"),
    "staff.view": ("View staff", "People"),
    "staff.edit": ("Edit staff", "People"),
    "staff.salary": ("See salaries", "People"),
    "admissions.view": ("See enquiries and admissions", "Admissions"),
    "admissions.edit": ("Work on enquiries and admissions", "Admissions"),
    "classes.view": ("See classes", "Academics"),
    "classes.edit": ("Edit classes and subjects", "Academics"),
    "timetable.view": ("See the timetable", "Academics"),
    "timetable.edit": ("Edit timetable", "Academics"),
    "attendance.view": ("See attendance", "Academics"),
    "attendance.mark": ("Mark attendance for own classes", "Academics"),
    "attendance.manage": ("Mark or correct any attendance", "Academics"),
    "reportcards.view": ("See report cards", "Academics"),
    "reportcards.edit": ("Make report cards", "Academics"),
    "leave.apply": ("Apply for leave", "Requests"),
    "leave.decide": ("Decide student leave", "Requests"),
    "approvals.decide": ("Decide approvals", "Requests"),
    "certificates.manage": ("Transfer certificates", "Requests"),
    "inventory.view": ("See inventory", "Campus"),
    "inventory.edit": ("Manage inventory", "Campus"),
    "fees.view": ("See fees", "Finance"),
    "fees.collect": ("Collect fees", "Finance"),
    "finance.reports": ("See finance reports", "Finance"),
    "content.approve": ("Approve content", "Learning"),
    "learning.view": ("See books and homework", "Learning"),
    "learning.edit": ("Add books, set homework and give marks", "Learning"),
    "ai.use": ("Ask Joy, the AI tutor", "Learning"),
    "notices.send": ("Send notices", "People"),
    "courses.sell": ("Offer courses in the marketplace", "Marketplace"),
    "courses.review": ("Approve marketplace courses", "Marketplace"),
    "devices.manage": ("Manage devices", "Campus"),
    "camera.view": ("View camera insights", "Campus"),
    "data.export": ("Export data", "People"),
    "consent.manage": ("Give and withdraw consent for own children", "Family"),
    "family.view": ("See own school records", "Family"),
    "gov.view": ("See totals for own area", "Government"),
}

_school_admin = [
    "school.settings", "school.branding", "users.view", "users.manage", "roles.manage", "audit.view",
    "students.view", "students.edit", "staff.view", "staff.edit", "staff.salary", "admissions.view",
    "admissions.edit", "classes.view", "classes.edit", "timetable.view", "timetable.edit",
    "attendance.view", "attendance.manage", "reportcards.view", "reportcards.edit", "leave.apply",
    "leave.decide", "certificates.manage", "inventory.view", "inventory.edit", "fees.view",
    "fees.collect", "finance.reports", "content.approve", "devices.manage", "camera.view", "data.export",
    "learning.view", "learning.edit", "ai.use", "notices.send",
]
_principal = [
    "users.view", "audit.view", "students.view", "students.edit", "staff.view", "staff.edit", "staff.salary",
    "admissions.view", "classes.view", "timetable.view", "timetable.edit", "attendance.view",
    "attendance.manage", "reportcards.view", "leave.apply", "leave.decide", "approvals.decide",
    "certificates.manage", "inventory.view", "fees.view", "finance.reports", "content.approve",
    "camera.view", "data.export", "learning.view", "ai.use", "notices.send",
]

# key -> (name, panel id in the web app, level, needs two-step sign-in, permissions)
ROLES: dict[str, tuple[str, str, str, bool, list[str]]] = {
    "super_admin": ("Super admin", "super-admin", "platform", True, [
        "platform.view", "schools.view", "schools.manage", "billing.manage", "gov.manage", "sessions.manage",
        "dpdp.manage", "school.settings", "school.branding", "users.view", "users.manage", "roles.manage",
        "audit.view", "data.export", "courses.review",
    ]),
    "support": ("Kwark support", "super-admin", "platform", True, [
        "platform.view", "schools.view", "users.view", "audit.view",
    ]),
    "school_admin": ("School admin", "school-admin", "school", True, _school_admin),
    "principal": ("Principal", "principal", "school", True, _principal),
    "teacher": ("Teacher", "teacher", "school", True, [
        "students.view", "classes.view", "timetable.view", "attendance.view", "attendance.mark",
        "reportcards.view", "leave.apply", "leave.decide", "learning.view", "learning.edit", "ai.use",
    ]),
    "counsellor": ("Counsellor", "counsellor", "school", True, [
        "admissions.view", "admissions.edit", "classes.view", "leave.apply",
    ]),
    "accountant": ("Accountant", "school-admin", "school", True, [
        "students.view", "staff.view", "staff.salary", "classes.view", "fees.view", "fees.collect",
        "finance.reports", "inventory.view", "leave.apply", "data.export",
    ]),
    "transport_manager": ("Transport manager", "school-admin", "school", True, ["students.view", "leave.apply"]),
    "warden": ("Hostel warden", "warden", "school", True, ["students.view", "leave.apply"]),
    "driver": ("Driver", "driver", "school", False, ["leave.apply"]),
    "student": ("Student", "student", "school", False, ["family.view", "timetable.view", "learning.view", "ai.use"]),
    "parent": ("Parent", "parent", "school", False, ["family.view", "timetable.view", "consent.manage", "leave.apply", "learning.view"]),
    "gov_officer": ("Government officer", "government", "government", True, ["gov.view"]),
    "learner": ("Learner", "learner", "public", False, []),
    "provider": ("Content provider", "provider", "public", True, ["courses.sell"]),
    "seller": ("Seller", "seller", "public", True, []),
    "classroom": ("Classroom display", "classroom", "school", False, ["timetable.view"]),
}

# Permissions a school may never hand out, whatever role it creates.
PLATFORM_ONLY = {
    "platform.view", "schools.view", "schools.manage", "billing.manage", "gov.manage", "sessions.manage",
    "dpdp.manage", "gov.view", "courses.sell", "courses.review",
}

PLANS = [
    # id, name, paise per student per month, ads, shortest term in months, limits
    ("pilot", "Pilot", 0, False, 3, {"aiAnswersPerDay": 20, "smartRooms": 2, "storageGb": 20}),
    ("school", "School plan", 1200, True, 12, {"aiAnswersPerDay": 20, "smartRooms": 10, "storageGb": 200}),
    ("ad_free", "Ad-free plan", 1800, False, 12, {"aiAnswersPerDay": 50, "smartRooms": None, "storageGb": 500}),
]
