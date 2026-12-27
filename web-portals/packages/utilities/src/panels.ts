import type { LucideIcon } from "lucide-react";
import { AlertTriangle, Award, BarChart3, BedDouble, BookMarked, BookOpen, Bot, Bus, CalendarDays, CalendarClock, CalendarHeart, Camera, CheckSquare, ClipboardCheck, Compass, Contact, CreditCard, DoorOpen, Eye, FileText, Focus, Fuel, GraduationCap, Headset, Home, IdCard, IndianRupee, Landmark, Layers, LayoutDashboard, LineChart, Lock, MapPin, Megaphone, MessageSquare, Monitor, Moon, NotebookPen, Package, PenTool, PlayCircle, Plug, Presentation, Receipt, RotateCcw, Route, School, Server, Settings, Share2, ShieldCheck, ShoppingBag, Sparkles, Stethoscope, Store, Target, Ticket, Truck, Upload, UserPlus, Users, Utensils, Video, Wallet, Wrench } from "lucide-react";

export type NavItem = {
  slug: string; // "" = panel home
  label: string;
  icon: LucideIcon;
  features: string[]; // feature IDs from the feature register shown on this screen
};
export type NavGroup = { label?: string; items: NavItem[] };
export type Panel = {
  id: string;
  name: string;
  short: string;
  who: string; // signed-in sample user
  org: string;
  description: string;
  surface: "web" | "web+app" | "app" | "display";
  groups: NavGroup[];
};

export const PANELS: Panel[] = [
  {
    id: "super-admin", name: "Super Admin", short: "SA", who: "Kwark Ops", org: "Kwark Technologies",
    description: "Run the whole platform: schools, content, AI, marketplace, ads and devices.", surface: "web",
    groups: [
      { items: [
        { slug: "", label: "Overview", icon: LayoutDashboard, features: ["SA-22", "MF-21"] },
      ] },
      { label: "Schools", items: [
        { slug: "institutes", label: "Institutes and licences", icon: School, features: ["SA-01", "SA-02", "SA-03", "SA-04", "PLT-10"] },
        { slug: "users", label: "Users and roles", icon: Users, features: ["SA-05", "SA-06", "SA-07", "PLT-09"] },
        { slug: "devices", label: "Devices and cameras", icon: Camera, features: ["SA-24", "EDG-04"] },
      ] },
      { label: "Learning", items: [
        { slug: "content", label: "Content and books", icon: BookOpen, features: ["SA-08", "SA-09", "SA-10", "SA-11", "AIE-01", "AIE-03", "PLT-19"] },
        { slug: "ai", label: "AI settings", icon: Bot, features: ["SA-12", "SA-13", "SA-14", "AIE-02"] },
      ] },
      { label: "Marketplace", items: [
        { slug: "marketplace", label: "Courses and providers", icon: Store, features: ["SA-15", "SA-16", "MF-01", "MF-02", "MF-03", "MF-09", "MF-18"] },
        { slug: "finance", label: "Marketplace finance", icon: Wallet, features: ["SA-17", "MF-05", "MF-06", "MF-07", "MF-08", "MF-11", "MF-12", "MF-13", "MF-14", "MF-17", "MF-20", "MF-23", "MF-24", "MF-25"] },
      ] },
      { label: "Revenue", items: [
        { slug: "ads", label: "Ads manager", icon: Megaphone, features: ["SA-18", "SA-19", "SA-20"] },
        { slug: "shop", label: "Parent Shop sellers", icon: ShoppingBag, features: ["SA-21"] },
      ] },
      { label: "System", items: [
        { slug: "reports", label: "Reports", icon: BarChart3, features: ["SA-22"] },
        { slug: "platform", label: "Platform health", icon: Server, features: ["SA-23", "PLT-01", "PLT-02", "PLT-03", "PLT-04", "PLT-05", "PLT-06", "PLT-07", "PLT-14"] },
        { slug: "notifications", label: "Notifications and offline", icon: MessageSquare, features: ["PLT-13", "PLT-15", "PLT-16", "PLT-17", "PLT-18"] },
        { slug: "security", label: "Security and privacy", icon: ShieldCheck, features: ["SA-23", "PLT-20", "GOV-08"] },
      ] },
    ],
  },
  {
    id: "school-admin", name: "School Admin", short: "AD", who: "Anita Verma", org: "KV Durg",
    description: "Run one school: people, timetable, attendance, fees, transport and hostel.", surface: "web+app",
    groups: [
      { items: [{ slug: "", label: "Home", icon: Home, features: ["ADM-01", "ADM-02", "ADM-03", "ADM-04", "ADM-05"] }] },
      { label: "People", items: [
        { slug: "students", label: "Students", icon: GraduationCap, features: ["ADM-06", "ADM-07", "ADM-08", "ADM-09"] },
        { slug: "staff", label: "Staff", icon: Users, features: ["ADM-10", "ADM-11", "ADM-23"] },
        { slug: "admissions", label: "Admissions", icon: UserPlus, features: ["ADM-12", "ADM-13"] },
      ] },
      { label: "Academics", items: [
        { slug: "classes", label: "Classes", icon: Layers, features: ["ADM-14", "ADM-15", "ADM-16"] },
        { slug: "timetable", label: "Timetable", icon: CalendarDays, features: ["ADM-17", "ADM-18", "ADM-19", "ADM-20", "ADM-21"] },
        { slug: "attendance", label: "Attendance", icon: ClipboardCheck, features: ["ADM-22", "ADM-24", "ADM-25", "ADM-26", "EDG-01", "EDG-03"] },
        { slug: "exams", label: "Exams and results", icon: FileText, features: ["ADM-27", "ADM-28"] },
      ] },
      { label: "Money", items: [
        { slug: "fees", label: "Fees", icon: IndianRupee, features: ["ADM-29", "ADM-30", "ADM-31", "TRN-06", "HST-04"] },
        { slug: "accounts", label: "Accounts and payroll", icon: Receipt, features: ["ADM-32", "ADM-33", "ADM-34", "ADM-35", "ADM-36"] },
        { slug: "inventory", label: "Inventory", icon: Package, features: ["ADM-38"] },
      ] },
      { label: "Campus", items: [
        { slug: "transport", label: "Transport", icon: Bus, features: ["TRN-01", "TRN-02", "TRN-03", "TRN-04", "TRN-05", "TRN-10", "TRN-12", "TRN-13", "TRN-15", "TRN-17", "TRN-18", "TRN-19"] },
        { slug: "hostel", label: "Hostel", icon: BedDouble, features: ["HST-01", "HST-02", "HST-03", "HST-16"] },
      ] },
      { label: "Engage", items: [
        { slug: "messages", label: "Messages", icon: MessageSquare, features: ["ADM-39", "ADM-40"] },
        { slug: "events", label: "Events", icon: CalendarHeart, features: ["ADM-43", "MF-19"] },
        { slug: "reports", label: "Reports", icon: BarChart3, features: ["ADM-41"] },
        { slug: "ads", label: "Parent app ads", icon: Megaphone, features: ["ADM-42"] },
        { slug: "settings", label: "Settings", icon: Settings, features: ["ADM-44", "ADM-45", "PLT-10", "PLT-11"] },
      ] },
    ],
  },
  {
    id: "principal", name: "Principal", short: "PR", who: "Dr. S. Mishra", org: "KV Durg",
    description: "See the whole school at a glance and approve what needs you.", surface: "web+app",
    groups: [{ items: [
      { slug: "", label: "Dashboard", icon: LayoutDashboard, features: ["PRN-01", "PRN-02"] },
      { slug: "approvals", label: "Approvals", icon: CheckSquare, features: ["PRN-03"] },
      { slug: "performance", label: "Performance", icon: LineChart, features: ["PRN-04"] },
      { slug: "finance", label: "Fee summary", icon: IndianRupee, features: ["PRN-05"] },
      { slug: "classroom", label: "Smart classroom", icon: Eye, features: ["PRN-07", "PRN-08", "EDG-02"] },
      { slug: "reports", label: "Reports", icon: BarChart3, features: ["PRN-06", "TRN-19", "HST-16"] },
    ] }],
  },
  {
    id: "teacher", name: "Teacher", short: "TE", who: "Rohit Sharma", org: "KV Durg",
    description: "Teach, take attendance, set homework and mark tests with Joy, the AI assistant.", surface: "web+app",
    groups: [
      { items: [{ slug: "", label: "Today", icon: Home, features: ["TCH-01"] }] },
      { label: "Class", items: [
        { slug: "attendance", label: "Attendance", icon: ClipboardCheck, features: ["TCH-02", "TCH-03", "TCH-04"] },
        { slug: "classes", label: "My classes", icon: Layers, features: ["TCH-05", "TCH-06", "TCH-07", "TCH-08"] },
        { slug: "teach", label: "Teach mode", icon: Presentation, features: ["TCH-09", "TCH-10", "TCH-11", "TCH-12", "TCH-13", "TCH-14", "TCH-15", "EDG-05"] },
        { slug: "live", label: "Live classes", icon: Video, features: ["TCH-28"] },
        { slug: "insights", label: "Attention summary", icon: Eye, features: ["TCH-31"] },
      ] },
      { label: "Prepare", items: [
        { slug: "planner", label: "Lesson planner", icon: NotebookPen, features: ["TCH-16", "TCH-17"] },
        { slug: "homework", label: "Homework", icon: BookMarked, features: ["TCH-18", "TCH-19", "TCH-20", "TCH-21"] },
        { slug: "marks", label: "Tests and marks", icon: FileText, features: ["TCH-22", "TCH-23", "TCH-24", "TCH-25"] },
        { slug: "materials", label: "Materials", icon: Upload, features: ["TCH-26", "TCH-27"] },
      ] },
      { label: "More", items: [
        { slug: "messages", label: "Messages", icon: MessageSquare, features: ["TCH-30"] },
        { slug: "leave", label: "Leave", icon: CalendarDays, features: ["TCH-29"] },
        { slug: "creators", label: "Student posts", icon: Share2, features: ["TCH-33"] },
        { slug: "sell", label: "Sell courses", icon: Store, features: ["TCH-32", "MF-19"] },
        { slug: "coach", label: "Teaching coach", icon: Sparkles, features: ["TCH-34"] },
      ] },
    ],
  },
  {
    id: "counsellor", name: "Counsellor", short: "CO", who: "Nidhi Kashyap", org: "Admissions desk, KV Durg",
    description: "Take every enquiry from the first call to an enrolled student.", surface: "web+app",
    groups: [
      { items: [{ slug: "", label: "Dashboard", icon: LayoutDashboard, features: ["CSL-01"] }] },
      { label: "Enquiries", items: [
        { slug: "enquiries", label: "Enquiries", icon: Headset, features: ["CSL-02"] },
        { slug: "leads", label: "Leads", icon: Target, features: ["CSL-03"] },
        { slug: "followups", label: "Follow-ups", icon: CalendarClock, features: ["CSL-05"] },
        { slug: "counselling", label: "Counselling", icon: Compass, features: ["CSL-04"] },
      ] },
      { label: "Admissions", items: [
        { slug: "admissions", label: "Admissions", icon: ClipboardCheck, features: ["CSL-06"] },
        { slug: "registration", label: "Registration", icon: IdCard, features: ["CSL-07"] },
        { slug: "fees", label: "Fee coordination", icon: IndianRupee, features: ["CSL-08"] },
      ] },
      { label: "More", items: [
        { slug: "messages", label: "Messages", icon: MessageSquare, features: ["CSL-09"] },
        { slug: "crm", label: "Student records (CRM)", icon: Contact, features: ["CSL-11"] },
        { slug: "reports", label: "Reports", icon: BarChart3, features: ["CSL-10"] },
      ] },
    ],
  },
  {
    id: "student", name: "Student", short: "ST", who: "Priya Sahu", org: "KV Durg · Class 9-A",
    description: "Learn every chapter with notes, videos, 3D lessons and Joy, your AI tutor.", surface: "web+app",
    groups: [
      { items: [{ slug: "", label: "Home", icon: Home, features: ["STU-01", "STU-02", "STU-03", "STU-04"] }] },
      { label: "Learn", items: [
        { slug: "library", label: "Library", icon: BookOpen, features: ["STU-05", "STU-06", "STU-07", "PLT-15", "PLT-16"] },
        { slug: "chapter", label: "Chapter study", icon: PlayCircle, features: ["STU-13", "STU-14", "STU-15", "STU-16"] },
        { slug: "tutor", label: "Ask Joy", icon: Bot, features: ["STU-08", "STU-09", "STU-10", "STU-11", "STU-12"] },
        { slug: "practice", label: "Practice and plan", icon: Target, features: ["STU-17", "STU-18", "STU-19", "STU-20", "STU-21"] },
        { slug: "live", label: "Live classes", icon: Video, features: ["STU-28"] },
      ] },
      { label: "My school", items: [
        { slug: "homework", label: "Homework and tests", icon: BookMarked, features: ["STU-22", "STU-23", "STU-24"] },
        { slug: "school", label: "Attendance and notices", icon: School, features: ["STU-25", "STU-26", "STU-27"] },
        { slug: "hostel", label: "Hostel", icon: BedDouble, features: ["HST-06", "HST-09", "HST-12"] },
      ] },
      { label: "Grow", items: [
        { slug: "career", label: "Career", icon: Compass, features: ["STU-29", "STU-30", "STU-31"] },
        { slug: "create", label: "Create and share", icon: PenTool, features: ["STU-32", "STU-33"] },
        { slug: "coach", label: "Speaking coach", icon: Sparkles, features: ["STU-34"] },
        { slug: "focus", label: "Focus mode", icon: Focus, features: ["STU-35"] },
      ] },
    ],
  },
  {
    id: "parent", name: "Parent", short: "PA", who: "Sunita Sahu", org: "Parent of Priya and Aarav",
    description: "Follow your children, pay fees, track the bus and shop for school things.", surface: "app",
    groups: [
      { items: [
        { slug: "", label: "Home", icon: Home, features: ["PAR-01", "PAR-02", "PAR-03", "PAR-09"] },
        { slug: "progress", label: "Progress", icon: LineChart, features: ["PAR-06", "PAR-08"] },
        { slug: "fees", label: "Fees", icon: CreditCard, features: ["PAR-05", "TRN-06", "HST-04"] },
        { slug: "notices", label: "Notices and PTM", icon: Megaphone, features: ["PAR-04", "HST-14"] },
        { slug: "bus", label: "School bus", icon: Bus, features: ["TRN-08", "TRN-11", "TRN-12", "TRN-13", "TRN-14"] },
        { slug: "hostel", label: "Hostel", icon: BedDouble, features: ["HST-06", "HST-09", "HST-11", "HST-15"] },
        { slug: "shop", label: "Parent Shop", icon: ShoppingBag, features: ["PAR-10", "PAR-11", "PAR-09"] },
        { slug: "posts", label: "Child's posts", icon: Share2, features: ["PAR-13"] },
        { slug: "focus", label: "Study time", icon: Moon, features: ["PAR-12"] },
        { slug: "consent", label: "Consent centre", icon: Lock, features: ["PAR-07", "PLT-20"] },
      ] },
    ],
  },
  {
    id: "learner", name: "Learner", short: "LE", who: "Kunal Patel", org: "AI Gurukul marketplace",
    description: "Buy and learn courses from teachers and academies across India.", surface: "web+app",
    groups: [{ items: [
      { slug: "", label: "Explore", icon: Compass, features: ["LRN-02", "LRN-08"] },
      { slug: "course", label: "Course page", icon: PlayCircle, features: ["LRN-03", "MF-01"] },
      { slug: "checkout", label: "Checkout", icon: CreditCard, features: ["LRN-04", "MF-04", "MF-05", "MF-06", "MF-02"] },
      { slug: "learning", label: "My learning", icon: BookOpen, features: ["LRN-05", "LRN-09"] },
      { slug: "certificates", label: "Certificates", icon: Award, features: ["LRN-06"] },
      { slug: "orders", label: "Orders and refunds", icon: RotateCcw, features: ["LRN-07", "MF-17"] },
      { slug: "events", label: "Events", icon: Ticket, features: ["LRN-10", "MF-19"] },
      { slug: "account", label: "Account", icon: Settings, features: ["LRN-01"] },
    ] }],
  },
  {
    id: "provider", name: "Content Provider", short: "CP", who: "Pathshala Academy", org: "Content provider",
    description: "Publish courses, run seminars and track royalty and payouts.", surface: "web",
    groups: [{ items: [
      { slug: "", label: "Dashboard", icon: LayoutDashboard, features: ["CP-05", "MF-22"] },
      { slug: "courses", label: "My courses", icon: BookOpen, features: ["CP-04"] },
      { slug: "builder", label: "Course builder", icon: PenTool, features: ["CP-02", "CP-03", "MF-01", "MF-02"] },
      { slug: "earnings", label: "Earnings", icon: IndianRupee, features: ["CP-06", "MF-10", "MF-12", "MF-13", "MF-16"] },
      { slug: "events", label: "Seminars", icon: Ticket, features: ["CP-07", "MF-19"] },
      { slug: "social", label: "Short videos", icon: Share2, features: ["CP-09"] },
      { slug: "integrations", label: "API and integrations", icon: Plug, features: ["CP-08"] },
      { slug: "account", label: "KYC and tax", icon: ShieldCheck, features: ["CP-01", "MF-15"] },
    ] }],
  },
  {
    id: "seller", name: "Seller", short: "SE", who: "Ganesh Uniforms", org: "Parent Shop seller",
    description: "Sell uniforms, shoes and books to parents through the Parent Shop.", surface: "web",
    groups: [{ items: [
      { slug: "", label: "Dashboard", icon: LayoutDashboard, features: ["SEL-06"] },
      { slug: "products", label: "Products", icon: Package, features: ["SEL-02"] },
      { slug: "orders", label: "Orders", icon: Truck, features: ["SEL-04", "SEL-05"] },
      { slug: "ads", label: "Ads", icon: Megaphone, features: ["SEL-03"] },
      { slug: "payouts", label: "Payouts", icon: Wallet, features: ["SEL-06"] },
      { slug: "account", label: "KYC and account", icon: ShieldCheck, features: ["SEL-01"] },
    ] }],
  },
  {
    id: "government", name: "Government", short: "GV", who: "DEO Raipur", org: "District Education Office",
    description: "Track schools in your block, district or state. Only totals, never individual children.", surface: "web",
    groups: [{ items: [
      { slug: "", label: "Overview", icon: Landmark, features: ["GOV-01", "GOV-08"] },
      { slug: "syllabus", label: "Syllabus tracker", icon: BookOpen, features: ["GOV-02", "GOV-03"] },
      { slug: "performance", label: "School performance", icon: LineChart, features: ["GOV-04"] },
      { slug: "attendance", label: "Attendance", icon: ClipboardCheck, features: ["GOV-05"] },
      { slug: "rankings", label: "Rankings and alerts", icon: AlertTriangle, features: ["GOV-06"] },
      { slug: "reports", label: "Reports", icon: FileText, features: ["GOV-07"] },
    ] }],
  },
  {
    id: "driver", name: "Driver and attendant", short: "DR", who: "Ramesh Yadav", org: "Bus CG-07-1234 · Route 3",
    description: "Start trips, mark boarding and send SOS from the bus.", surface: "app",
    groups: [{ items: [
      { slug: "", label: "Today's trip", icon: Route, features: ["TRN-07", "TRN-09", "TRN-16"] },
      { slug: "route", label: "Route and stops", icon: MapPin, features: ["TRN-04", "TRN-05", "TRN-10"] },
      { slug: "history", label: "Past trips", icon: CalendarDays, features: ["TRN-07", "TRN-09", "TRN-15"] },
      { slug: "fuel", label: "Fuel and issues", icon: Fuel, features: ["TRN-17", "TRN-18"] },
    ] }],
  },
  {
    id: "warden", name: "Hostel warden", short: "WA", who: "Meena Thakur", org: "Girls hostel, KV Durg",
    description: "Roll call, out-passes, visitors, mess and welfare.", surface: "web+app",
    groups: [{ items: [
      { slug: "", label: "Today", icon: Home, features: ["HST-05", "HST-07"] },
      { slug: "rooms", label: "Rooms and beds", icon: BedDouble, features: ["HST-01", "HST-03"] },
      { slug: "outpass", label: "Out-passes", icon: DoorOpen, features: ["HST-06"] },
      { slug: "visitors", label: "Visitors", icon: Users, features: ["HST-08"] },
      { slug: "mess", label: "Mess", icon: Utensils, features: ["HST-09", "HST-10"] },
      { slug: "welfare", label: "Sick bay and complaints", icon: Stethoscope, features: ["HST-11", "HST-12"] },
      { slug: "assets", label: "Inventory", icon: Wrench, features: ["HST-13"] },
      { slug: "notices", label: "Notices", icon: Megaphone, features: ["HST-14", "HST-02"] },
    ] }],
  },
  {
    id: "classroom", name: "Classroom display", short: "CL", who: "Class 10-B", org: "Smart board · KV Durg",
    description: "What the smart board and edge box show in class.", surface: "display",
    groups: [{ items: [
      { slug: "", label: "Board", icon: Monitor, features: ["EDG-01", "EDG-02", "EDG-05"] },
      { slug: "quiz", label: "Class quiz", icon: Presentation, features: ["TCH-12"] },
      { slug: "avatar", label: "Avatar teacher", icon: Sparkles, features: ["EDG-05"] },
      { slug: "device", label: "Device status", icon: MapPin, features: ["EDG-03", "EDG-04"] },
    ] }],
  },
];

// Shown on the sign-in screen. PLT-12 (dark mode) is not built yet.
export const LOGIN_FEATURES = ["PLT-08", "PLT-11"];

export function getPanel(id: string) {
  return PANELS.find((p) => p.id === id);
}
export function navItems(p: Panel) {
  return p.groups.flatMap((g) => g.items);
}
export function findItem(p: Panel, slug: string) {
  return navItems(p).find((i) => i.slug === slug);
}
