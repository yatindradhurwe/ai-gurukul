import { navItems, type Panel } from "@ai-gurukul/utilities/panels";

/**
 * Sub-pages inside a module, at /<panel>/<module>/<page>.
 * They show as the small menu on top of the module and in Ctrl/Cmd K search.
 * The component for each lives in screens/pages/<panel>.tsx under `pages["<module>/<page>"]`.
 */
export type SubPage = { id: string; label: string };
const p = (list: Record<string, string>): SubPage[] => Object.entries(list).map(([id, label]) => ({ id, label }));

export const SUBPAGES: Record<string, Record<string, SubPage[]>> = {
  "super-admin": {
    institutes: p({ onboard: "Onboard a school", import: "Import schools", plans: "Plans and pricing" }),
    users: p({ "new-role": "Create a role", sessions: "Signed-in devices" }),
    devices: p({ pair: "Pair a device", alerts: "Device alerts" }),
    content: p({ review: "Review AI notes", chapter: "Chapter editor", upload: "Upload video" }),
    ai: p({ logs: "AI logs", playground: "Try a prompt", costs: "Usage and cost" }),
    marketplace: p({ providers: "Providers", categories: "Categories and home page" }),
    finance: p({ "payout-run": "Payout run", invoices: "Tax invoices", disputes: "Bank disputes" }),
    ads: p({ "new-campaign": "New campaign", performance: "Ad performance" }),
    shop: p({ products: "Product approvals", orders: "All orders" }),
    reports: p({ builder: "Report builder", scheduled: "Scheduled reports" }),
    platform: p({ incidents: "Incidents", backups: "Backups" }),
    notifications: p({ compose: "Send a message", "call-menu": "Call menu" }),
    security: p({ breach: "Data breach plan", retention: "How long data is kept" }),
  },
  "school-admin": {
    students: p({ import: "Import students", promote: "Promote to next class", "id-cards": "ID cards and slips" }),
    staff: p({ register: "Staff register", leave: "Leave calendar" }),
    admissions: p({ application: "Review application", "form-builder": "Form builder", "merit-list": "Merit list" }),
    classes: p({ subjects: "Subjects and teachers", seating: "Seating plan" }),
    timetable: p({ builder: "Auto-build", covers: "Cover history", holidays: "Holiday calendar" }),
    attendance: p({ register: "Monthly register", leave: "Student leave" }),
    exams: p({ schedule: "Date sheet", "hall-seating": "Exam hall seating", "report-card": "Report card", grading: "Grading rules" }),
    fees: p({ collect: "Collect a fee", receipt: "Receipt", structure: "Fee structure editor", concessions: "Concessions" }),
    accounts: p({ ledger: "Ledger", budget: "Budget", payslip: "Payslip" }),
    inventory: p({ "purchase-orders": "Purchase orders", library: "Library issue desk" }),
    transport: p({ "route-editor": "Route editor", trips: "Trip history", drivers: "Drivers" }),
    hostel: p({ beds: "Room and bed map", billing: "Mess billing" }),
    messages: p({ history: "Sent messages", templates: "Templates" }),
    events: p({ calendar: "School calendar", event: "Event page" }),
    reports: p({ builder: "Report builder", viewer: "Daily report" }),
    ads: p({ earnings: "Ad earnings" }),
    settings: p({ branding: "Branding", "academic-year": "Academic year", roles: "Staff roles" }),
  },
  principal: {
    approvals: p({ request: "Request details", history: "Past decisions" }),
    performance: p({ class: "Class report", watchlist: "Students who need help" }),
    finance: p({ dues: "Pending dues", budget: "Budget" }),
    classroom: p({ weekly: "Weekly report", observe: "Classroom visit" }),
    reports: p({ monthly: "Monthly report", inspection: "Inspection file" }),
  },
  teacher: {
    attendance: p({ "camera-check": "Camera check", leave: "Leave requests" }),
    classes: p({ student: "Student report", groups: "Learning groups" }),
    teach: p({ whiteboard: "Whiteboard", lab: "3D lab" }),
    live: p({ room: "Live room", schedule: "Schedule a class" }),
    insights: p({ history: "Past lessons" }),
    planner: p({ editor: "Edit a lesson", syllabus: "Syllabus tracker" }),
    homework: p({ check: "Check submissions", builder: "Homework builder" }),
    marks: p({ paper: "AI question paper", bank: "Question bank", analysis: "Result analysis" }),
    materials: p({ viewer: "File viewer" }),
    messages: p({ broadcast: "Message a class", ptm: "PTM slots" }),
    leave: p({ history: "Leave history" }),
    creators: p({ review: "Review a post" }),
    sell: p({ earnings: "Earnings", questions: "Learner questions" }),
    coach: p({ session: "Practice session", report: "Coach report" }),
  },
  counsellor: {
    enquiries: p({ new: "Log an enquiry", sources: "Where enquiries come from" }),
    leads: p({ board: "Lead board", import: "Import leads" }),
    followups: p({ calendar: "Calendar", call: "Call screen" }),
    counselling: p({ session: "Counselling session", finder: "Course finder" }),
    admissions: p({ documents: "Document check", approvals: "Approvals" }),
    registration: p({ new: "Register a student", slip: "Enrolment slip" }),
    fees: p({ quote: "Fee quote", accounts: "Ask accounts" }),
    messages: p({ templates: "Templates", history: "Sent messages" }),
    crm: p({ duplicates: "Duplicate records" }),
    reports: p({ conversion: "Lead conversion", builder: "Report builder" }),
  },
  student: {
    library: p({ reader: "Book reader", bookmarks: "Bookmarks and notes" }),
    chapter: p({ lab: "3D lab", flashcards: "Flashcards", quiz: "Chapter quiz" }),
    tutor: p({ history: "Past doubts" }),
    practice: p({ session: "Practice now", mistakes: "Fix mistakes", plan: "Study plan", rewards: "XP and badges" }),
    live: p({ room: "Class room", recording: "Watch recording" }),
    homework: p({ submit: "Submit homework", test: "Take a test", result: "Test result" }),
    school: p({ timetable: "Timetable", "report-card": "Report card", calendar: "Calendar", notice: "Notice" }),
    hostel: p({ requests: "My requests" }),
    career: p({ path: "Career path", colleges: "Colleges and exams" }),
    create: p({ studio: "Video studio", post: "My post" }),
    coach: p({ result: "Speaking report" }),
    focus: p({ stats: "Focus history" }),
  },
  parent: {
    progress: p({ report: "Report card", homework: "Homework", talk: "Talk about it" }),
    fees: p({ receipt: "Receipt", history: "Payment history", schedule: "Fee plan" }),
    notices: p({ chat: "Message teacher", ptm: "Book PTM", leave: "Apply for leave", calendar: "Calendar" }),
    bus: p({ history: "Trip history", alerts: "Bus alerts" }),
    hostel: p({ visit: "Plan a visit", "out-pass": "Out-pass" }),
    shop: p({ product: "Product", cart: "Cart", order: "Track order", return: "Return or exchange" }),
    posts: p({ post: "Post" }),
    focus: p({ apps: "Apps and time" }),
    consent: p({ history: "Consent history", data: "Your data" }),
  },
  learner: {
    course: p({ provider: "About the teacher", reviews: "Reviews" }),
    checkout: p({ success: "Payment done", failed: "Payment failed" }),
    learning: p({ player: "Lesson player", quiz: "Mock test", notes: "My notes" }),
    certificates: p({ verify: "Check a certificate" }),
    orders: p({ invoice: "Tax invoice", refund: "Refund status" }),
    events: p({ event: "Event page", ticket: "My ticket" }),
    account: p({ wishlist: "Wishlist", preferences: "Preferences" }),
  },
  provider: {
    courses: p({ analytics: "Course analytics", learners: "Learners", questions: "Questions", reviews: "Reviews" }),
    builder: p({ lesson: "Lesson editor", quiz: "Quiz editor", preview: "Preview" }),
    earnings: p({ statement: "Statement", tax: "Tax papers" }),
    events: p({ attendees: "Attendees", studio: "Go live" }),
    social: p({ analytics: "Video analytics" }),
    integrations: p({ webhooks: "Webhooks", docs: "API guide" }),
    account: p({ team: "Team", agreement: "Agreement" }),
  },
  seller: {
    products: p({ stock: "Stock and sizes", bulk: "Bulk upload" }),
    orders: p({ slip: "Packing slip", returns: "Handle a return" }),
    ads: p({ performance: "Ad performance" }),
    payouts: p({ statement: "Statement" }),
    account: p({ delivery: "Delivery settings", reviews: "Ratings and reviews" }),
  },
  government: {
    syllabus: p({ school: "School syllabus", circular: "Send a circular" }),
    performance: p({ compare: "Compare blocks", students: "Learning levels" }),
    attendance: p({ heatmap: "Attendance map", "drop-out": "Drop-out risk" }),
    rankings: p({ school: "School profile", actions: "Action tracker" }),
    reports: p({ builder: "Report builder" }),
  },
  driver: {
    route: p({ change: "Today's change" }),
    history: p({ trip: "Trip details" }),
    fuel: p({ checklist: "Daily check", log: "Fuel history" }),
  },
  warden: {
    rooms: p({ room: "Room details", change: "Room change requests" }),
    outpass: p({ pass: "Gate pass", gate: "Gate log" }),
    visitors: p({ guardians: "Allowed guardians" }),
    mess: p({ planner: "Menu planner", feedback: "Food feedback" }),
    welfare: p({ record: "Health record", complaint: "Complaint" }),
    assets: p({ repairs: "Repairs" }),
    notices: p({ history: "Sent notices", duty: "Staff duty" }),
  },
  classroom: {
    device: p({ setup: "Set up this room", test: "Camera test" }),
  },
};

/** Pages every panel has, opened from the top bar: /<panel>/<id>. */
export const COMMON_PAGES = p({ me: "My profile", inbox: "Notifications", help: "Help" });

export const subPages = (panel: string, slug: string) => SUBPAGES[panel]?.[slug] ?? [];
export const findSubPage = (panel: string, slug: string, id: string) => subPages(panel, slug).find((x) => x.id === id);
export const findCommon = (slug: string) => COMMON_PAGES.find((x) => x.id === slug);

/** Screens a panel has: its menu screens, the pages inside them, and the common pages. Record detail pages are not counted. */
export const screenCount = (panel: Panel) =>
  navItems(panel).reduce((n, i) => n + 1 + subPages(panel.id, i.slug).length, COMMON_PAGES.length);
