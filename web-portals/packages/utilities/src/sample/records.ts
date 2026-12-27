// Records that open their own page at /<panel>/<screen>/<id>.
// Each table in a screen reads its rows from here, and the record page is built
// from the same row, so a table and its detail page always agree.
// Sample data only: every name and number is made up.

import { CLASSES, SCHOOLS, SUBJECTS, people } from "@ai-gurukul/utilities/sample/mock";

export type Pair = [string, string];
export type RecordView = {
  title: string;
  subtitle?: string;
  emoji?: string;
  status?: string;
  badges?: string[];
  stats?: Pair[];
  sections: { title: string; fields: Pair[] }[];
  joy?: string;
  timeline?: { time: string; title: string; sub?: string; tone?: "green" | "amber" | "red" }[];
  related?: { title: string; items: { title: string; sub?: string; href?: string; badge?: string }[] };
  /** extra actions, each asks to confirm first */
  actions?: { label: string; title: string; text: string; done: string; danger?: boolean }[];
  /** show the Edit form (default true) */
  editable?: boolean;
};
export type Kind<R extends { id: string }> = { noun: string; rows: R[]; view: (r: R) => RecordView };

const rupees = (v: number) => "₹" + v.toLocaleString("en-IN");
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const href = (panel: string, slug: string, id: string) => `/${panel}/${slug}/${encodeURIComponent(id)}`;

/* ================================================================ Super Admin */
export const SA_USERS = people(9, 21).map((n, i) => ({
  id: `U-${101 + i}`,
  name: n,
  role: ["School admin", "Principal", "Kwark support", "District officer", "School admin", "Principal", "Content reviewer", "Block officer", "Finance"][i],
  scope: [SCHOOLS[0].name, SCHOOLS[1].name, "All schools", "Raipur district", SCHOOLS[3].name, SCHOOLS[4].name, "Content", "Abhanpur block", "Marketplace"][i],
  last: ["Today", "Today", "2 h ago", "Yesterday", "3 days ago", "Today", "Today", "1 week ago", "Today"][i],
  mfa: i % 4 !== 3,
}));

export const SA_BOOKS = [
  { board: "CGBSE", cls: "9", subject: "Science", book: "Vigyan, Class 9", ch: 15, notes: "15/15", videos: 42, labs: 8, status: "Live" },
  { board: "NCERT", cls: "10", subject: "Mathematics", book: "Mathematics, Class 10", ch: 14, notes: "14/14", videos: 56, labs: 11, status: "Live" },
  { board: "CGBSE", cls: "8", subject: "Social Science", book: "Hamara Itihas, Class 8", ch: 12, notes: "4/12", videos: 0, labs: 0, status: "Processing" },
  { board: "CBSE", cls: "12", subject: "Physics", book: "Physics Part 1, Class 12", ch: 8, notes: "8/8", videos: 31, labs: 14, status: "Live" },
  { board: "CGBSE", cls: "6", subject: "Hindi", book: "Vasant, Class 6", ch: 17, notes: "0/17", videos: 0, labs: 0, status: "Draft" },
  { board: "NCERT", cls: "9", subject: "English", book: "Beehive, Class 9", ch: 11, notes: "11/11", videos: 22, labs: 0, status: "Live" },
].map((b) => ({ id: slugify(`${b.board}-${b.book}`), ...b }));

export const SA_DEVICES = [
  { room: "Holy Cross · 10-B", cam: "CP Plus 4 MP", box: "EB-2207", health: "Online", faces: "38 / 40", sw: "v2.4", seen: "2 min ago" },
  { room: "KV Durg · 7-A", cam: "Hikvision 4 MP", box: "EB-1180", health: "Online", faces: "41 / 42", sw: "v2.4", seen: "1 min ago" },
  { room: "SSM Jagdalpur · 9", cam: "CP Plus 4 MP", box: "EB-0954", health: "Offline", faces: "—", sw: "v2.3", seen: "06:12" },
  { room: "Sunrise · 12-Sci", cam: "Dahua 5 MP", box: "EB-1622", health: "Review", faces: "22 / 36", sw: "v2.4", seen: "4 min ago" },
  { room: "GJV Korba · 6", cam: "Hikvision 4 MP", box: "EB-2011", health: "Online", faces: "Consent pending", sw: "v2.4", seen: "1 min ago" },
  { room: "DPS Raipur · 8-C", cam: "Hikvision 4 MP", box: "EB-2301", health: "Online", faces: "44 / 45", sw: "v2.4", seen: "now" },
].map((d) => ({ id: d.box, ...d }));

export const SA_COUPONS = [
  { code: "NEWYEAR27", type: "20% off", scope: "All courses", used: 412, ends: "5 Jan 2027", status: "Active" },
  { code: "BOARD2027", type: "₹300 off", scope: "Class 10 and 12", used: 1290, ends: "28 Feb 2027", status: "Active" },
  { code: "JEEBUNDLE", type: "Bundle ₹5,999", scope: "3 JEE courses", used: 188, ends: "No end", status: "Active" },
  { code: "DIWALI26", type: "25% off", scope: "All courses", used: 3022, ends: "5 Nov 2026", status: "Draft" },
].map((c) => ({ id: c.code, ...c }));

export const SA_AFFILIATES = people(5, 44).map((n, i) => ({ id: `AFF-${201 + i}`, name: n, clicks: 1200 - i * 180, sales: 84 - i * 12, earned: 18400 - i * 2900 }));

export const SA_PAYOUTS = [
  { p: "Pathshala Academy", sales: 682000, refunds: 21400, pct: "72%", pending: 390000, status: "KYC done" },
  { p: "Ravi Kumar (teacher)", sales: 48900, refunds: 1200, pct: "70%", pending: 28300, status: "KYC done" },
  { p: "SkillUp Coding", sales: 310000, refunds: 18900, pct: "68%", pending: 160000, status: "On hold" },
  { p: "Spoken English Hub", sales: 92400, refunds: 3600, pct: "70%", pending: 55200, status: "KYC missing" },
].map((x) => ({ id: slugify(x.p), ...x }));

export const SA_REFUNDS = people(6, 61).map((n, i) => ({
  id: `RF-${7731 + i}`,
  who: n,
  course: ["JEE Physics", "Class 10 Maths", "Python", "Spoken English", "NEET Bio", "Vedic maths"][i],
  amt: [2999, 499, 1499, 799, 3499, 299][i],
  reason: ["Not as described", "Bought twice", "Audio problems", "Changed mind", "Chargeback from bank", "Wrong language"][i],
  status: i === 4 ? "Pending" : i < 2 ? "Approved" : "Review",
}));

export const SA_SELLERS = [
  { s: "Ganesh Uniforms", city: "Raipur", products: 42, gst: "Verified", bank: "Verified", rating: 4.6, returns: "0.8%", status: "Active" },
  { s: "EduMart Stationery", city: "Bilaspur", products: 118, gst: "Verified", bank: "Pending", rating: 0, returns: "—", status: "Pending" },
  { s: "KidsKart", city: "Durg", products: 64, gst: "Verified", bank: "Verified", rating: 3.9, returns: "4.1%", status: "Review" },
  { s: "StepRight Shoes", city: "Raipur", products: 28, gst: "Verified", bank: "Verified", rating: 4.4, returns: "2.2%", status: "Active" },
  { s: "Navneet Books CG", city: "Raipur", products: 310, gst: "Verified", bank: "Verified", rating: 4.7, returns: "0.4%", status: "Active" },
].map((x) => ({ id: slugify(x.s), ...x }));

export const SA_TEMPLATES = [
  { t: "Absent today", ch: "SMS, WhatsApp, App", lang: "EN, HI, CG", sent: "38,410", status: "Live" },
  { t: "Fee due reminder", ch: "WhatsApp, App", lang: "EN, HI", sent: "12,200", status: "Live" },
  { t: "Bus arriving in 5 minutes", ch: "App", lang: "EN, HI", sent: "64,880", status: "Live" },
  { t: "Exam results published", ch: "SMS, App, Email", lang: "EN, HI, CG", sent: "0", status: "Draft" },
].map((x) => ({ id: slugify(x.t), ...x }));

export const SA_LOG = [
  { at: "14:02", who: "Anita Verma", what: "Exported fee report", where: "KV Durg", ip: "49.36.x.x" },
  { at: "13:48", who: "Kwark Ops", what: "Changed AI routing for quizzes", where: "Platform", ip: "10.0.x.x" },
  { at: "13:10", who: "DEO Raipur", what: "Viewed district attendance", where: "Raipur", ip: "103.21.x.x" },
  { at: "12:55", who: "Rohit Sharma", what: "Unlocked report cards", where: "KV Durg", ip: "49.36.x.x" },
].map((x, i) => ({ id: `LOG-${90412 - i}`, ...x }));

export const SA_DATA_REQUESTS = [
  { req: "Delete my child's data", who: "Parent, KV Durg", due: "4 Jan", status: "Pending" },
  { req: "Copy of my data", who: "Learner", due: "8 Jan", status: "Review" },
  { req: "Withdraw camera consent", who: "Parent, Sunrise", due: "Done in 1 h", status: "Approved" },
].map((x, i) => ({ id: `DR-${3301 + i}`, ...x }));

/* ================================================================ School Admin */
export const ADM_TCS = people(4, 14).map((n, i) => ({
  id: `TC-${2026}-${41 + i}`,
  n,
  cls: ["10-A", "8-B", "12-Sci", "6-A"][i],
  reason: ["Parent transferred", "Moving to Raipur", "Passed out", "Other school"][i],
  dues: i === 1 ? "₹4,200 due" : "Clear",
  status: ["Approved", "Pending", "Approved", "Review"][i],
}));

export const ADM_EXAMS = [
  { e: "Unit test 3", cls: "6 – 10", from: "5 Jan", to: "9 Jan", marks: "In progress", status: "Upcoming" },
  { e: "Pre-board 1", cls: "10, 12", from: "19 Jan", to: "31 Jan", marks: "—", status: "Scheduled" },
  { e: "Half-yearly", cls: "All", from: "18 Nov", to: "30 Nov", marks: "98% entered", status: "Published" },
  { e: "Unit test 2", cls: "6 – 12", from: "10 Oct", to: "14 Oct", marks: "100%", status: "Published" },
].map((x) => ({ id: slugify(x.e), ...x }));

export const ADM_EXPENSES = [
  { d: "19 Dec", what: "Electricity bill, Nov", head: "Utilities", amt: 48000, status: "Review" },
  { d: "18 Dec", what: "Diesel, 6 buses", head: "Transport", amt: 64200, status: "Approved" },
  { d: "16 Dec", what: "Lab chemicals", head: "Supplies", amt: 12800, status: "Approved" },
  { d: "14 Dec", what: "Roof repair, Block B", head: "Maintenance", amt: 38500, status: "Pending" },
].map((x, i) => ({ id: `EXP-${5520 - i}`, ...x }));

/** Payroll rows are the first staff members, so each links to that staff page. */
export const ADM_PAYROLL = people(8, 31)
  .map((n, i) => ({ id: `EMP-${101 + i}`, n, basic: 42000 + i * 2500, pf: 0, tds: 1200 + i * 200, net: 0 }))
  .map((r) => ({ ...r, pf: Math.round(r.basic * 0.12), net: r.basic - Math.round(r.basic * 0.12) - r.tds }));

export const ADM_INVENTORY = [
  { item: "Microscope", where: "Science lab", qty: 24, min: 20, status: "Active" },
  { item: "Beakers 250 ml", where: "Science lab", qty: 18, min: 40, status: "Low" },
  { item: "Smart board", where: "Office", qty: 14, min: 14, status: "Active" },
  { item: "Cricket kit", where: "Sports room", qty: 3, min: 4, status: "Low" },
  { item: "NCERT Science 9", where: "Library", qty: 62, min: 30, status: "Active" },
  { item: "A4 paper reams", where: "Office", qty: 9, min: 25, status: "Low" },
].map((x) => ({ id: slugify(x.item), ...x }));

export const ADM_VEHICLES = [
  { no: "CG-07-1234", route: "Route 1", driver: "Ramesh Yadav", seats: "38 / 42", status: "On time", docs: "OK" },
  { no: "CG-07-5521", route: "Route 2", driver: "Sunil Netam", seats: "40 / 42", status: "Delayed", docs: "Insurance in 12 days" },
  { no: "CG-07-8810", route: "Route 3", driver: "Mahesh Sahu", seats: "31 / 32", status: "On time", docs: "OK" },
  { no: "CG-07-2290", route: "Route 4", driver: "Vinod Kashyap", seats: "28 / 32", status: "On time", docs: "Fitness overdue" },
  { no: "CG-07-6612", route: "Route 5", driver: "Ajay Dhruw", seats: "36 / 42", status: "On time", docs: "OK" },
].map((x) => ({ id: x.no, ...x }));

export const ADM_HOSTEL_WAITING = people(4, 81).map((n, i) => ({ id: `HW-${301 + i}`, n, cls: CLASSES[i + 6], from: ["Bastar", "Kanker", "Korba", "Raigarh"][i], since: `${10 + i} Dec` }));

/* ================================================================ Principal */
export const PR_TEACHERS = people(8, 52).map((n, i) => ({ id: `T-${401 + i}`, n, sub: SUBJECTS[i % 7], classes: 3 + (i % 3), avg: 62 + ((i * 7) % 20), att: 84 + ((i * 5) % 14), syl: 58 + ((i * 11) % 30) }));
export const PR_ROUTES = ["Route 1", "Route 2", "Route 3", "Route 4", "Route 5", "Route 6"].map((r, i) => ({ id: slugify(r), r, students: 120 + i * 8, ontime: 96 - i * 2, alerts: i % 3 }));
export const PR_HOSTELS = [
  { h: "Boys · Tagore", beds: "164 / 180", out: 5, sick: 1, mess: "₹62,000 due" },
  { h: "Girls · Sarojini", beds: "148 / 160", out: 3, sick: 1, mess: "₹48,000 due" },
].map((x) => ({ id: slugify(x.h), ...x }));

/* ================================================================ Teacher */
export const TE_LIVE = [
  { t: "Doubt session: Motion", who: "9-A, 9-B", when: "Today 4:00 pm", joined: "—", status: "Scheduled" },
  { t: "Heredity revision", who: "10-B + KV Bilaspur 10-A", when: "Tue 11:15", joined: "—", status: "Scheduled" },
  { t: "Force and laws", who: "9-B", when: "Fri 18 Dec", joined: "38 / 41", status: "Done" },
].map((x) => ({ id: slugify(x.t), ...x }));
export const TE_HOMEWORK = [
  { t: "Ch 8 · Numerical problems", cls: "9-B", due: "Tomorrow", sub: "12 / 41", kind: "Personalised" },
  { t: "Ch 9 · Heredity diagrams", cls: "10-B", due: "23 Dec", sub: "30 / 39", kind: "Same for all" },
  { t: "Ch 7 · Motion graphs", cls: "9-A", due: "Done", sub: "38 / 40", kind: "Same for all" },
].map((x, i) => ({ id: `HW-${812 - i}`, ...x }));
export const TE_COURSES = [
  { c: "Class 9 Science in Hindi", price: 399, learners: 842, rating: 4.7, status: "Live" },
  { c: "Physics numericals made easy", price: 299, learners: 442, rating: 4.5, status: "Live" },
  { c: "Seminar: board exam strategy", price: 49, learners: 0, rating: 0, status: "Review" },
].map((x) => ({ id: slugify(x.c), ...x }));

/* ================================================================ Content provider */
export const PV_COURSES = [
  { c: "JEE Physics crash course", price: 2999, sales: 412000, learners: 1380, rating: 4.7, status: "Live", note: "Published 2 Sep" },
  { c: "NEET Biology one-shots", price: 3499, sales: 238000, learners: 682, rating: 4.7, status: "Live", note: "Published 14 Oct" },
  { c: "Class 11 Chemistry", price: 1999, sales: 32000, learners: 250, rating: 4.4, status: "Review", note: "Submitted 18 Dec · usually 2 days" },
  { c: "JEE Maths PYQs", price: 2499, sales: 0, learners: 0, rating: 0, status: "Rejected", note: "Audio unclear in lessons 7 and 12" },
  { c: "Organic chemistry tricks", price: 999, sales: 0, learners: 0, rating: 0, status: "Draft", note: "8 of 20 lessons uploaded" },
].map((x) => ({ id: slugify(x.c), ...x }));
export const PV_SEMINARS = [
  { e: "JEE 2027: last 100 days strategy", when: "10 Jan · Online", price: 99, sold: 1240, status: "Scheduled" },
  { e: "NEET biology marathon", when: "28 Nov · Online", price: 199, sold: 860, status: "Done" },
].map((x) => ({ id: slugify(x.e), ...x }));

/* ================================================================ Seller */
export const SE_PRODUCTS = [
  { p: "KV winter blazer", school: "KV Durg", sizes: "S–XXL", price: 1450, stock: 212, status: "Live" },
  { p: "KV summer shirt", school: "KV Durg", sizes: "24–40", price: 420, stock: 540, status: "Live" },
  { p: "DPS tie and belt set", school: "DPS Raipur", sizes: "One size", price: 260, stock: 88, status: "Live" },
  { p: "Sports track suit", school: "All schools", sizes: "S–XL", price: 980, stock: 0, status: "Out" },
  { p: "Girls pinafore", school: "Holy Cross", sizes: "24–34", price: 640, stock: 120, status: "Review" },
].map((x) => ({ id: slugify(x.p), ...x }));
export const SE_ORDERS = people(8, 140).map((n, i) => ({
  id: `PS-${48120 + i}`,
  n,
  item: SE_PRODUCTS[i % 4].p,
  productId: SE_PRODUCTS[i % 4].id,
  size: ["M", "L", "32", "S"][i % 4],
  amt: SE_PRODUCTS[i % 4].price,
  deliver: i % 3 ? "Home" : "School",
  status: ["New", "New", "Shipped", "Delivered", "New", "Shipped", "Delivered", "Cancelled"][i],
}));

/* ================================================================ Warden */
export const WA_OUTPASSES = people(5, 320).map((n, i) => ({
  id: `OP-${611 + i}`,
  n,
  to: ["Home, Bhilai", "Medical, AIIMS", "Home, Korba", "Cousin's wedding", "Home, Durg"][i],
  when: ["26–27 Dec", "Today 3 pm", "24 Dec – 2 Jan", "28 Dec", "Sat"][i],
  parent: i === 3 ? "Pending" : "Approved",
}));
export const WA_VISITORS = [["Sunita Sahu", "Mother of Priya", "4:12 pm", "5:05 pm"], ["Ramesh Netam", "Father of Kavya", "4:40 pm", "—"]].map(([n, r, i, o], k) => ({ id: `V-${1201 + k}`, n, r, i, o }));
export const WA_ASSETS = ([["Beds", 160, 2], ["Mattresses", 160, 6], ["Ceiling fans", 44, 1], ["Bedsheets", 340, 12], ["Water coolers", 4, 0], ["Geysers", 6, 1]] as [string, number, number][]).map(([i, q, r]) => ({ id: slugify(i), i, q, r }));

/* ================================================================ Government */
export const GV_BLOCKS = [
  { b: "Abhanpur", schools: 38, students: 14200, att: 91, syl: 64, avg: 66, trend: "up" },
  { b: "Arang", schools: 41, students: 15800, att: 89, syl: 61, avg: 63, trend: "up" },
  { b: "Dharsiwa", schools: 46, students: 19400, att: 93, syl: 70, avg: 71, trend: "up" },
  { b: "Tilda", schools: 44, students: 16100, att: 86, syl: 52, avg: 58, trend: "down" },
  { b: "Raipur urban", schools: 45, students: 28600, att: 94, syl: 72, avg: 73, trend: "up" },
].map((x) => ({ id: slugify(x.b), ...x }));
export const GV_BEHIND = ([["Govt. HSS Tilda", "Science 10", 3], ["Govt. HS Kharora", "Maths 10", 2], ["Govt. HSS Arang", "Science 9", 2], ["Govt. MS Mandir Hasaud", "Maths 8", 2]] as [string, string, number][]).map(([s, sub, n]) => ({ id: slugify(s), s, sub, n }));

/* ================================================================ Counsellor */
// One list of leads feeds every counsellor screen, so counts and names agree everywhere.
export const CO_STAGES = ["New", "Contacted", "Counselling", "Applied", "Admitted", "Registered"] as const;
export const CO_SOURCES = ["Website form", "Phone call", "Walk-in", "WhatsApp", "School fair", "Referral"];
/** Yearly fee for each class, in rupees. */
export const CO_FEES: Record<string, number> = { "Class 1": 36000, "Class 6": 44000, "Class 9": 52000, "Class 11 Science": 64000, "Class 11 Commerce": 56000 };
export const CO_CLASSES = Object.keys(CO_FEES);
export const CO_DOCS = ["Birth certificate", "Last report card", "Transfer certificate", "Photo", "Address proof"];
const CO_DATES: Record<string, string> = { New: "20 Dec", Contacted: "17 Dec", Counselling: "12 Dec", Applied: "7 Dec", Admitted: "1 Dec", Registered: "23 Nov", Lost: "2 Dec" };
const CO_STATUS = ["New", "Contacted", "Counselling", "Applied", "Registered", "New", "Contacted", "Counselling", "Applied", "Admitted", "New", "Contacted", "Counselling", "Applied", "Registered", "New", "Contacted", "Counselling", "Applied", "Admitted", "New", "Contacted", "Registered", "Lost"];
const CO_PARENTS = people(24, 540);
export const CO_LEADS = people(24, 510).map((n, i) => {
  const status = CO_STATUS[i];
  const cls = CO_CLASSES[(i * 2 + Math.floor(i / 5)) % CO_CLASSES.length];
  return {
    id: `LD-${1001 + i}`, n, cls, status, source: CO_SOURCES[(i * 5 + 1) % CO_SOURCES.length],
    parent: `${CO_PARENTS[i].split(" ")[0]} ${n.split(" ")[1]}`, phone: `+91 98••• ••${310 + i * 7}`,
    town: ["Durg", "Bhilai", "Raipur", "Rajnandgaon"][i % 4], heat: status === "Lost" ? "Cold" : ["Hot", "Warm", "Warm", "Cold", "Hot"][(i * 2 + Math.floor(i / 5)) % 5],
    came: CO_DATES[status], interest: ["Science and robotics", "Maths", "Sports", "Accounts and business", "Art and music"][(i * 3 + Math.floor(i / 5) * 2) % 5],
    /** how far the lead has moved, as an index into CO_STAGES */
    step: status === "Lost" ? 1 : CO_STAGES.indexOf(status as (typeof CO_STAGES)[number]),
  };
});
type CoLead = (typeof CO_LEADS)[number];
const coHref = (slug: string, id: string) => href("counsellor", slug, id);

export const CO_ENQUIRIES = [
  ...people(4, 575).map((n, i) => ({ id: `ENQ-${2101 + i}`, n, cls: CO_CLASSES[i + 1], channel: ["Website form", "Phone call", "WhatsApp", "Walk-in"][i], came: ["Today, 9:40 am", "Today, 9:05 am", "Today, 8:30 am", "Yesterday, 4:15 pm"][i], ask: ["Fees and bus route", "Seats left and last date", "Admission form link", "Hostel and subjects"][i], status: "New", lead: "" })),
  ...CO_LEADS.map((l, i) => ({ id: `ENQ-${2001 + i}`, n: l.n, cls: l.cls, channel: l.source, came: l.came, ask: ["Fees and bus route", "Subjects offered", "Admission test", "Scholarship"][i % 4], status: "Lead created", lead: l.id })),
];

export const CO_FOLLOWUPS = CO_LEADS.filter((l) => l.step < 4 && l.status !== "Lost").map((l, i) => ({
  id: `FU-${3001 + i}`, lead: l.id, n: l.n, parent: l.parent, cls: l.cls, stage: l.status,
  type: ["Call", "WhatsApp", "School visit", "Call", "Meeting"][i % 5],
  when: i < 2 ? "19 Dec, 5:00 pm" : i < 7 ? `Today, ${["11:00 am", "11:45 am", "1:00 pm", "3:30 pm", "4:30 pm"][i - 2]}` : `${22 + Math.floor((i - 7) / 3)} Dec, ${["10:30 am", "12:00 pm", "4:00 pm"][(i - 7) % 3]}`,
  why: l.status === "New" ? "First call: ask what the child likes" : l.status === "Contacted" ? "Fix a time for counselling" : l.status === "Counselling" ? "Ask if they are ready to apply" : "Talk about the papers and next steps",
  status: i < 2 ? "Overdue" : i < 7 ? "Due today" : "Upcoming",
}));

const CO_ADVICE: Record<string, string> = { "Class 1": "Class 1 with the activity club", "Class 6": "Class 6 with the maths club", "Class 9": "Class 9 with sports coaching", "Class 11 Science": "Physics, Chemistry, Maths", "Class 11 Commerce": "Commerce with Computer" };
export const CO_SESSIONS = CO_LEADS.filter((l) => l.step >= 2).map((l, i) => ({
  id: `CS-${4001 + i}`, lead: l.id, n: l.n, parent: l.parent, cls: l.cls, interest: l.interest, advice: CO_ADVICE[l.cls],
  when: l.step === 2 ? `${21 + i % 3} Dec, ${["12:00 pm", "3:00 pm", "4:00 pm"][i % 3]}` : `${5 + i} Dec`, mode: ["At school", "Phone", "Video call"][i % 3],
  status: l.step === 2 ? "Scheduled" : "Done",
}));

export const CO_APPLICATIONS = CO_LEADS.filter((l) => l.step >= 3).map((l, i) => {
  const docs = l.step > 3 ? 5 : [3, 5, 4, 5][Math.floor(i / 2) % 4];
  return { id: `APP-27-${String(141 + i).padStart(4, "0")}`, lead: l.id, n: l.n, parent: l.parent, cls: l.cls, sent: l.came, docs, step: l.step > 3 ? "Approved" : docs < 5 ? "Collect papers" : "With principal", status: l.step === 5 ? "Registered" : l.step === 4 ? "Approved" : docs < 5 ? "Pending" : "Review" };
});

export const CO_REGISTRATIONS = CO_LEADS.filter((l) => l.step >= 4).map((l, i) => ({
  id: `REG-27-${String(61 + i).padStart(3, "0")}`, lead: l.id, n: l.n, parent: l.parent, cls: l.cls, enrol: l.step === 5 ? `KVD/2027/${1180 + i}` : "—", on: l.step === 5 ? "10 Dec" : "—", status: l.step === 5 ? "Registered" : "Ready to register",
}));

export const CO_FEE_ROWS = CO_LEADS.filter((l) => l.step >= 3).map((l, i) => {
  const total = CO_FEES[l.cls];
  const paid = l.step === 5 ? (l.id === "LD-1005" ? total : total / 4) : 0;
  return { id: `FEE-27-${201 + i}`, lead: l.id, n: l.n, parent: l.parent, cls: l.cls, total, paid, dues: l.step >= 4 ? total - paid : 0, by: l.step === 3 ? "After approval" : paid === total ? "—" : l.step === 4 ? "28 Dec" : "10 Apr", status: l.step === 3 ? "Not started" : paid === total ? "Paid" : paid ? "Part paid" : "Due" };
});

/** Everything that happened with one lead, oldest first. */
export function coHistory(l: CoLead): NonNullable<RecordView["timeline"]> {
  const all = [
    { time: l.came, title: "Enquiry received", sub: `${l.source} · asked about ${l.cls}` },
    { time: "Next day", title: "First call", sub: `Spoke to ${l.parent}. Child likes ${l.interest.toLowerCase()}.` },
    { time: "Same week", title: "Counselling", sub: `Suggested ${CO_ADVICE[l.cls]}` },
    { time: "After counselling", title: "Application sent", sub: "Form fee ₹200 paid" },
    { time: "After paper check", title: "Principal approved", sub: "Fee link sent to parent" },
    { time: "10 Dec", title: "Registered", sub: "Enrolment number given" },
  ];
  if (l.step === 2) all[2] = { time: "This week", title: "Counselling booked", sub: "See the linked session" };
  const done = all.slice(0, l.step + 1).map((x, i) => ({ ...x, tone: l.step === 2 && i === 2 ? "amber" as const : "green" as const }));
  return l.status === "Lost" ? [...done, { time: "9 Dec", title: "Closed", sub: "Chose a school nearer home", tone: "red" as const }] : done;
}
/** One record for each family, whatever stage they are at. */
export const CO_CRM = CO_LEADS.map((l, i) => ({ id: `CRM-${5001 + i}`, lead: l.id, n: l.n, parent: l.parent, phone: l.phone, cls: l.cls, type: l.step >= 4 ? "Admitted" : l.status === "Lost" ? "Closed" : "Prospective", stage: l.status, talks: l.step * 2, last: l.status === "New" ? "Not called yet" : ["Today", "Yesterday", "18 Dec", "15 Dec"][i % 4] }));
const coLead = (id: string) => CO_LEADS.find((l) => l.id === id)!;
/** Links from any counsellor record to the other records of the same child. */
function coLinks(leadId: string, skip: string) {
  const lists: [string, string, { id: string; lead: string; status?: string }[]][] = [
    ["leads", "Lead", CO_LEADS.map((l) => ({ id: l.id, lead: l.id, status: l.status }))], ["enquiries", "Enquiry", CO_ENQUIRIES], ["followups", "Follow-up", CO_FOLLOWUPS], ["counselling", "Counselling", CO_SESSIONS],
    ["admissions", "Application", CO_APPLICATIONS], ["registration", "Registration", CO_REGISTRATIONS], ["fees", "Fees", CO_FEE_ROWS], ["crm", "Full record", CO_CRM],
  ];
  return { title: "Linked records", items: lists.filter(([s]) => s !== skip).flatMap(([s, title, rows]) => rows.filter((r) => r.lead === leadId).map((r) => ({ title, sub: r.id, badge: r.status, href: coHref(s, r.id) }))) };
}

/* ================================================================ Views */
const k = <R extends { id: string }>(x: Kind<R>) => x as unknown as Kind<{ id: string }>;

/** panel → screen slug → record kinds shown on that screen */
export const KINDS: Record<string, Record<string, Kind<{ id: string }>[]>> = {
  "super-admin": {
    users: [k({ noun: "User", rows: SA_USERS, view: (u) => ({
      title: u.name, subtitle: `${u.role} · ${u.scope}`, status: u.mfa ? "Active" : "Review", badges: [u.mfa ? "2-step sign-in on" : "2-step sign-in off"],
      stats: [["Last sign-in", u.last], ["Role", u.role], ["Access to", u.scope], ["Sessions this month", String(18 + u.name.length)]],
      sections: [{ title: "Account", fields: [["User ID", u.id], ["Name", u.name], ["Role", u.role], ["Access to", u.scope], ["Phone", `+91 98${u.id.slice(2)}1 2${u.id.slice(2)}4`], ["Email", `${slugify(u.name)}@aigurukul.in`]] }, { title: "Security", fields: [["2-step sign-in", u.mfa ? "On" : "Off"], ["Last sign-in", u.last], ["Last device", "Chrome on Windows"], ["Password changed", "12 Oct 2026"]] }],
      timeline: [{ time: u.last, title: "Signed in", sub: "Chrome · Raipur", tone: "green" }, { time: "Last week", title: "Exported a report" }, { time: "12 Oct", title: "Changed password" }],
      actions: [{ label: "Reset password", title: `Reset password for ${u.name}?`, text: "They get a link by SMS and email to set a new one.", done: "Password reset link sent" }, { label: "Remove access", title: `Remove ${u.name}?`, text: "They can no longer sign in. Their past actions stay in the activity log.", done: "Access removed", danger: true }],
    }) })],
    devices: [k({ noun: "Device", rows: SA_DEVICES, view: (d) => ({
      title: d.room, subtitle: `Edge box ${d.box} · ${d.cam}`, emoji: "📷", status: d.health,
      stats: [["Faces matched", d.faces], ["Software", d.sw], ["Last seen", d.seen], ["Uptime, 30 days", d.health === "Offline" ? "91.2%" : "99.6%"]],
      sections: [{ title: "Hardware", fields: [["Edge box", d.box], ["Camera", d.cam], ["Software", d.sw], ["Network", "School Wi-Fi · 42 Mbps"]] }, { title: "Classroom", fields: [["Room", d.room], ["Face attendance", d.faces], ["Attention tracking", d.faces === "Consent pending" ? "Waiting for parent consent" : "On"]] }],
      timeline: [{ time: d.seen, title: d.health === "Offline" ? "Went offline" : "Heartbeat received", tone: d.health === "Offline" ? "red" : "green" }, { time: "Yesterday", title: `Updated to ${d.sw}` }, { time: "2 Dec", title: "Camera cleaned and re-aimed" }],
      joy: d.health === "Offline" ? "This box has been offline since early morning. Most likely a power cut in the room; the school has been asked to check the plug." : d.health === "Review" ? "Images are blurry, so fewer faces match. Ask the school to clean the camera lens." : undefined,
      actions: [{ label: "Restart box", title: `Restart ${d.box}?`, text: "Attendance from this room pauses for about 2 minutes.", done: "Restart sent" }, { label: "Push update", title: "Update software?", text: "The box installs v2.4 tonight after school.", done: "Update scheduled" }],
    }) })],
    content: [k({ noun: "Book", rows: SA_BOOKS, view: (b) => ({
      title: b.book, subtitle: `${b.board} · Class ${b.cls} · ${b.subject}`, emoji: "📘", status: b.status,
      stats: [["Chapters", String(b.ch)], ["Notes ready", b.notes], ["Videos", String(b.videos)], ["3D labs", String(b.labs)]],
      sections: [{ title: "Book", fields: [["Title", b.book], ["Board", b.board], ["Class", b.cls], ["Subject", b.subject], ["Language", b.subject === "Hindi" ? "Hindi" : "English and Hindi"]] }],
      related: { title: "Chapters", items: Array.from({ length: Math.min(b.ch, 8) }, (_, i) => ({ title: `Chapter ${i + 1}`, sub: i < Number(b.notes.split("/")[0]) ? "Notes, quiz and videos ready" : "Joy is writing notes", badge: i < Number(b.notes.split("/")[0]) ? "Ready" : "Processing" })) },
      actions: [{ label: "Unpublish", title: "Unpublish this book?", text: "Students stop seeing it in their library.", done: "Book unpublished", danger: true }],
    }) })],
    marketplace: [
      k({ noun: "Coupon", rows: SA_COUPONS, view: (c) => ({
        title: c.code, subtitle: `${c.type} · ${c.scope}`, emoji: "🎟️", status: c.status,
        stats: [["Times used", c.used.toLocaleString("en-IN")], ["Ends", c.ends], ["Discount given", rupees(c.used * 260)], ["Sales with it", rupees(c.used * 1480)]],
        sections: [{ title: "Coupon", fields: [["Code", c.code], ["Offer", c.type], ["Applies to", c.scope], ["Ends", c.ends], ["Limit per learner", "1"]] }],
        actions: [{ label: "End coupon now", title: `End ${c.code}?`, text: "Learners can no longer use it. Past orders are not affected.", done: "Coupon ended", danger: true }],
      }) }),
      k({ noun: "Affiliate", rows: SA_AFFILIATES, view: (a) => ({
        title: a.name, subtitle: `Affiliate ${a.id}`, status: "Active",
        stats: [["Clicks", a.clicks.toLocaleString("en-IN")], ["Sales", String(a.sales)], ["Commission", rupees(a.earned)], ["Conversion", `${((a.sales / a.clicks) * 100).toFixed(1)}%`]],
        sections: [{ title: "Affiliate", fields: [["Affiliate ID", a.id], ["Name", a.name], ["Commission", "10% for 30 days after click"], ["Payout to", "UPI · verified"]] }],
        timeline: [{ time: "Today", title: `${Math.round(a.clicks / 30)} clicks` }, { time: "1 Dec", title: `Paid ${rupees(Math.round(a.earned * 0.8))}`, tone: "green" }],
        actions: [{ label: "Pause affiliate", title: `Pause ${a.name}?`, text: "Their links stop earning commission until you resume.", done: "Affiliate paused", danger: true }],
      }) }),
    ],
    finance: [
      k({ noun: "Provider payout", rows: SA_PAYOUTS, view: (p) => ({
        title: p.p, subtitle: `Royalty ${p.pct} · November payout`, emoji: "💸", status: p.status === "KYC done" ? "Approved" : p.status === "On hold" ? "Pending" : "Review", badges: [p.status],
        stats: [["Sales", rupees(p.sales)], ["Refunds", rupees(p.refunds)], ["Royalty", p.pct], ["To pay", rupees(p.pending)]],
        sections: [{ title: "Payout", fields: [["Provider", p.p], ["Gross sales", rupees(p.sales)], ["Refunds", rupees(p.refunds)], ["Royalty", p.pct], ["TDS 194-O (1%)", rupees(Math.round(p.pending * 0.01))], ["Net to pay", rupees(Math.round(p.pending * 0.99))]] }, { title: "KYC and bank", fields: [["KYC", p.status], ["PAN", "XXXXX1234X"], ["Bank", p.status === "KYC missing" ? "Not added" : "HDFC · XXXX 4410"]] }],
        actions: [{ label: "Approve payout", title: `Pay ${p.p}?`, text: `${rupees(Math.round(p.pending * 0.99))} is sent on the next payout run.`, done: "Payout approved" }, { label: "Put on hold", title: "Hold this payout?", text: "The provider is told why. You can release it any time.", done: "Payout on hold", danger: true }],
      }) }),
      k({ noun: "Refund", rows: SA_REFUNDS, view: (r) => ({
        title: `${r.id} · ${r.course}`, subtitle: `${r.who} · ${r.reason}`, emoji: "↩️", status: r.status,
        stats: [["Amount", rupees(r.amt)], ["Course", r.course], ["Bought", "12 Dec"], ["Watched", `${8 + r.amt % 30}%`]],
        sections: [{ title: "Request", fields: [["Learner", r.who], ["Course", r.course], ["Amount", rupees(r.amt)], ["Reason", r.reason], ["Paid with", "UPI"]] }],
        joy: r.reason === "Bought twice" ? "Two payments of the same amount 3 minutes apart. Safe to refund." : "Watched less than 10% of the course, within the 7-day window. Policy allows a full refund.",
        actions: [{ label: "Approve refund", title: "Approve this refund?", text: `${rupees(r.amt)} goes back to the learner in 5–7 days.`, done: "Refund approved" }, { label: "Decline", title: "Decline this refund?", text: "The learner is told the reason.", done: "Refund declined", danger: true }],
      }) }),
    ],
    shop: [k({ noun: "Seller", rows: SA_SELLERS, view: (s) => ({
      title: s.s, subtitle: `${s.city} · ${s.products} products`, emoji: "🏪", status: s.status,
      stats: [["Products", String(s.products)], ["Rating", s.rating ? `${s.rating} ★` : "—"], ["Returns", s.returns], ["Orders this month", String(s.products * 3)]],
      sections: [{ title: "Business", fields: [["Seller", s.s], ["City", s.city], ["GST", s.gst], ["Bank account", s.bank], ["Commission", "12% per order"]] }],
      actions: [{ label: "Approve seller", title: `Approve ${s.s}?`, text: "Their products can go live in the Parent Shop.", done: "Seller approved" }, { label: "Suspend seller", title: `Suspend ${s.s}?`, text: "Their products are hidden until you restore them.", done: "Seller suspended", danger: true }],
    }) })],
    notifications: [k({ noun: "Template", rows: SA_TEMPLATES, view: (t) => ({
      title: t.t, subtitle: `${t.ch} · ${t.lang}`, emoji: "💬", status: t.status,
      stats: [["Sent this month", t.sent], ["Channels", t.ch], ["Languages", t.lang], ["Delivery rate", "98.4%"]],
      sections: [{ title: "Message", fields: [["Name", t.t], ["Channels", t.ch], ["Languages", t.lang], ["English text", `Dear parent, ${t.t.toLowerCase()} for {{student}}. – {{school}}`], ["DLT template ID", "1107169" + t.sent.replace(/\D/g, "").slice(0, 6)]] }],
    }) })],
    security: [
      k({ noun: "Activity", rows: SA_LOG, view: (l) => ({
        title: l.what, subtitle: `${l.who} · ${l.where} · ${l.at}`, emoji: "🧾", editable: false,
        sections: [{ title: "Event", fields: [["Event ID", l.id], ["Who", l.who], ["What", l.what], ["Where", l.where], ["Time", `Today ${l.at}`], ["IP address", l.ip], ["Device", "Chrome on Windows"]] }],
      }) }),
      k({ noun: "Data request", rows: SA_DATA_REQUESTS, view: (d) => ({
        title: d.req, subtitle: `${d.id} · ${d.who}`, emoji: "🛡️", status: d.status,
        stats: [["Due", d.due], ["From", d.who], ["Law", "DPDP Act 2023"], ["Days left", d.due.includes("Done") ? "0" : "14"]],
        sections: [{ title: "Request", fields: [["Request", d.req], ["From", d.who], ["Received", "18 Dec"], ["Due by", d.due], ["Identity check", "Done by OTP"]] }],
        timeline: [{ time: "18 Dec", title: "Request received", tone: "green" }, { time: "18 Dec", title: "Identity checked by OTP", tone: "green" }, { time: d.due, title: d.status === "Approved" ? "Completed" : "Due date", tone: d.status === "Approved" ? "green" : "amber" }],
        actions: [{ label: "Mark complete", title: "Mark this request as done?", text: "The person is told by SMS and email.", done: "Request completed" }],
      }) }),
    ],
  },

  "school-admin": {
    admissions: [k({ noun: "Transfer certificate", rows: ADM_TCS, view: (t) => ({
      title: `${t.n} · TC`, subtitle: `${t.id} · Class ${t.cls}`, status: t.status, badges: [t.dues === "Clear" ? "No dues" : t.dues],
      stats: [["Class", t.cls], ["Dues", t.dues], ["Reason", t.reason], ["Asked on", "15 Dec"]],
      sections: [{ title: "Certificate", fields: [["Student", t.n], ["Class", t.cls], ["Reason", t.reason], ["Dues", t.dues], ["Library books", "All returned"], ["Conduct", "Good"]] }],
      actions: [{ label: "Issue TC", title: "Issue the transfer certificate?", text: "A signed PDF with a QR code goes to the parent.", done: "TC issued" }],
    }) })],
    exams: [k({ noun: "Exam", rows: ADM_EXAMS, view: (e) => ({
      title: e.e, subtitle: `Classes ${e.cls} · ${e.from} – ${e.to}`, emoji: "📝", status: e.status,
      stats: [["Classes", e.cls], ["Starts", e.from], ["Ends", e.to], ["Marks entry", e.marks]],
      sections: [{ title: "Exam", fields: [["Name", e.e], ["Classes", e.cls], ["From", e.from], ["To", e.to], ["Marks entry", e.marks], ["Question papers", e.status === "Published" ? "Done" : "Made with Joy · 6 of 8 ready"]] }],
      related: { title: "Date sheet", items: ["Mathematics", "Science", "English", "Hindi", "Social Science"].map((s, i) => ({ title: s, sub: `Day ${i + 1} · 9:00 am`, badge: e.status === "Published" ? "Published" : "Scheduled" })) },
      actions: [{ label: e.status === "Published" ? "Unpublish results" : "Publish results", title: "Change result status?", text: "Parents are told on the app.", done: "Results updated" }],
    }) })],
    accounts: [
      k({ noun: "Expense", rows: ADM_EXPENSES, view: (x) => ({
        title: x.what, subtitle: `${x.id} · ${x.head} · ${x.d}`, emoji: "🧾", status: x.status,
        stats: [["Amount", rupees(x.amt)], ["Head", x.head], ["Date", x.d], ["Budget left in head", rupees(x.amt * 7)]],
        sections: [{ title: "Expense", fields: [["What", x.what], ["Head", x.head], ["Amount", rupees(x.amt)], ["Date", x.d], ["Paid by", "Bank transfer"], ["Entered by", "Anita Verma"]] }],
        actions: [{ label: "Approve", title: "Approve this expense?", text: "It is posted to the ledger and the Tally export.", done: "Expense approved" }, { label: "Reject", title: "Reject this expense?", text: "The person who entered it is told.", done: "Expense rejected", danger: true }],
      }) }),
    ],
    inventory: [k({ noun: "Item", rows: ADM_INVENTORY, view: (x) => ({
      title: x.item, subtitle: x.where, emoji: "📦", status: x.status === "Low" ? "Pending" : "Active", badges: [x.status === "Low" ? "Low stock" : "Stock OK"],
      stats: [["In stock", String(x.qty)], ["Minimum", String(x.min)], ["To order", String(Math.max(0, x.min - x.qty))], ["Last counted", "1 Dec"]],
      sections: [{ title: "Item", fields: [["Name", x.item], ["Location", x.where], ["In stock", String(x.qty)], ["Alert below", String(x.min)], ["Supplier", "Raipur Scientific Co."]] }],
      timeline: [{ time: "1 Dec", title: "Stock counted", tone: "green" }, { time: "14 Nov", title: `${Math.round(x.qty / 3)} issued to classes` }, { time: "2 Oct", title: "Purchased" }],
      actions: [{ label: "Raise purchase order", title: "Raise a purchase order?", text: `For ${Math.max(5, x.min - x.qty)} more. The principal approves it.`, done: "Purchase order sent for approval" }],
    }) })],
    transport: [k({ noun: "Vehicle", rows: ADM_VEHICLES, view: (v) => ({
      title: v.no, subtitle: `${v.route} · driver ${v.driver}`, emoji: "🚌", status: v.status, badges: [v.docs === "OK" ? "Papers OK" : v.docs],
      stats: [["Seats used", v.seats], ["Route", v.route], ["Fuel this month", "412 L"], ["Last service", "28 Nov"]],
      sections: [{ title: "Vehicle", fields: [["Registration", v.no], ["Route", v.route], ["Seats", v.seats], ["GPS", "Live"]] }, { title: "Driver", fields: [["Driver", v.driver], ["Phone", "+91 98260 1" + v.no.slice(-4)], ["Licence valid till", "Aug 2028"], ["Attendant", "Kamla Bai"]] }, { title: "Papers", fields: [["Insurance", v.docs.includes("Insurance") ? v.docs.replace("Insurance in", "Expires in") : "Valid till Mar 2027"], ["Fitness", v.docs.includes("Fitness") ? "Overdue" : "Valid till Jun 2027"], ["Permit", "Valid till Dec 2027"]] }],
      timeline: [{ time: "7:56 am", title: "Reached school", tone: v.status === "Delayed" ? "amber" : "green" }, { time: "7:12 am", title: "Started route" }, { time: "Yesterday", title: "No safety alerts", tone: "green" }],
      actions: [{ label: "Take off road", title: `Take ${v.no} off road?`, text: "Its students are moved to the spare bus and parents are told.", done: "Vehicle taken off road", danger: true }],
    }) })],
    hostel: [k({ noun: "Bed request", rows: ADM_HOSTEL_WAITING, view: (h) => ({
      title: h.n, subtitle: `Class ${h.cls} · from ${h.from}`, status: "Pending",
      stats: [["Class", h.cls], ["Home district", h.from], ["Waiting since", h.since], ["Distance", `${120 + h.from.length * 18} km`]],
      sections: [{ title: "Request", fields: [["Student", h.n], ["Class", h.cls], ["Home district", h.from], ["Waiting since", h.since], ["Parent phone", "+91 94252 1" + h.id.slice(-3) + "0"]] }],
      actions: [{ label: "Allot a bed", title: `Allot a bed to ${h.n}?`, text: "The next free bed in the girls hostel is used. The parent is told.", done: "Bed allotted" }],
    }) })],
  },

  principal: {
    performance: [k({ noun: "Teacher", rows: PR_TEACHERS, view: (t) => ({
      title: t.n, subtitle: `${t.sub} · ${t.classes} classes`, status: "Active",
      stats: [["Class average", `${t.avg}%`], ["Attention", `${t.att}%`], ["Syllabus done", `${t.syl}%`], ["Classes", String(t.classes)]],
      sections: [{ title: "Teacher", fields: [["Name", t.n], ["Subject", t.sub], ["Classes", String(t.classes)], ["Experience", `${6 + (t.avg % 9)} years`]] }],
      related: { title: "Classes taught", items: CLASSES.slice(6, 6 + t.classes).map((c, i) => ({ title: `Class ${c} · ${t.sub}`, sub: `${t.avg - 3 + i * 3}% average`, badge: t.syl + i * 4 > 70 ? "On track" : "Behind" })) },
      joy: t.syl < 65 ? `${t.n.split(" ")[0]} is behind on syllabus. A cover teacher or a live class from another school could help.` : `${t.n.split(" ")[0]}'s classes are on track and attention is good.`,
      editable: false,
    }) })],
    reports: [
      k({ noun: "Route", rows: PR_ROUTES, view: (r) => ({
        title: r.r, subtitle: `${r.students} students`, emoji: "🚌", status: r.alerts ? "Review" : "Active",
        stats: [["Students", String(r.students)], ["On time", `${r.ontime}%`], ["Safety alerts", String(r.alerts)], ["Stops", "14"]],
        sections: [{ title: "Route", fields: [["Route", r.r], ["Students", String(r.students)], ["On time this month", `${r.ontime}%`], ["Safety alerts", String(r.alerts)]] }],
        editable: false,
      }) }),
      k({ noun: "Hostel", rows: PR_HOSTELS, view: (h) => ({
        title: h.h, subtitle: `Beds used ${h.beds}`, emoji: "🛏️",
        stats: [["Beds used", h.beds], ["On out-pass", String(h.out)], ["In sick bay", String(h.sick)], ["Mess fee", h.mess]],
        sections: [{ title: "Hostel", fields: [["Hostel", h.h], ["Beds used", h.beds], ["On out-pass", String(h.out)], ["In sick bay", String(h.sick)], ["Mess fee", h.mess]] }],
        editable: false,
      }) }),
    ],
  },

  teacher: {
    live: [k({ noun: "Live class", rows: TE_LIVE, view: (l) => ({
      title: l.t, subtitle: `${l.who} · ${l.when}`, emoji: "🎥", status: l.status,
      stats: [["For", l.who], ["When", l.when], ["Joined", l.joined], ["Length", "40 min"]],
      sections: [{ title: "Class", fields: [["Topic", l.t], ["For", l.who], ["When", l.when], ["Recording", l.status === "Done" ? "Ready · 42 min" : "Starts automatically"]] }],
      actions: l.status === "Done" ? undefined : [{ label: "Cancel class", title: "Cancel this live class?", text: "Students are told on the app.", done: "Live class cancelled", danger: true }],
    }) })],
    homework: [k({ noun: "Homework", rows: TE_HOMEWORK, view: (h) => ({
      title: h.t, subtitle: `Class ${h.cls} · due ${h.due}`, emoji: "📚", status: h.due === "Done" ? "Done" : "Open", badges: [h.kind],
      stats: [["Submitted", h.sub], ["Due", h.due], ["Type", h.kind], ["Average score", "72%"]],
      sections: [{ title: "Homework", fields: [["Title", h.t], ["Class", h.cls], ["Due", h.due], ["Type", h.kind], ["Questions", "10"]] }],
      related: { title: "Submissions", items: people(6, 18 + h.id.length).map((n, i) => ({ title: n, sub: i < 4 ? `Submitted · ${60 + i * 8}%` : "Not submitted", badge: i < 4 ? "Done" : "Pending" })) },
      actions: [{ label: "Remind students", title: "Send a reminder?", text: "Students who haven't submitted get a nudge on the app.", done: "Reminder sent" }],
    }) })],
    sell: [k({ noun: "Course", rows: TE_COURSES, view: (c) => ({
      title: c.c, subtitle: `${rupees(c.price)} · ${c.learners} learners`, emoji: "🎓", status: c.status,
      stats: [["Price", rupees(c.price)], ["Learners", String(c.learners)], ["Rating", c.rating ? `${c.rating} ★` : "—"], ["Earned", rupees(Math.round(c.price * c.learners * 0.7))]],
      sections: [{ title: "Course", fields: [["Title", c.c], ["Price", rupees(c.price)], ["Status", c.status], ["Your share", "70%"]] }],
    }) })],
  },

  provider: {
    courses: [k({ noun: "Course", rows: PV_COURSES, view: (c) => ({
      title: c.c, subtitle: c.note, emoji: "🎬", status: c.status,
      stats: [["Price", rupees(c.price)], ["Sales", rupees(c.sales)], ["Learners", c.learners.toLocaleString("en-IN")], ["Rating", c.rating ? `${c.rating} ★` : "—"]],
      sections: [{ title: "Course", fields: [["Title", c.c], ["Price", rupees(c.price)], ["Status", c.status], ["Reviewer note", c.note]] }],
      related: { title: "Lessons", items: ["Introduction", "Core ideas", "Worked examples", "Practice set", "Revision"].map((l, i) => ({ title: `${i + 1}. ${l}`, sub: `${10 + i * 4} min`, badge: c.status === "Draft" && i > 2 ? "Draft" : "Live" })) },
      actions: c.status === "Draft" || c.status === "Rejected" ? [{ label: "Send for review", title: "Send for review?", text: "Kwark usually replies in 2 working days.", done: "Sent for review" }] : undefined,
    }) })],
    events: [k({ noun: "Seminar", rows: PV_SEMINARS, view: (e) => ({
      title: e.e, subtitle: e.when, emoji: "🎤", status: e.status,
      stats: [["Ticket", rupees(e.price)], ["Sold", e.sold.toLocaleString("en-IN")], ["Revenue", rupees(e.price * e.sold)], ["When", e.when]],
      sections: [{ title: "Seminar", fields: [["Title", e.e], ["When", e.when], ["Ticket", rupees(e.price)], ["Seats sold", String(e.sold)]] }],
      actions: e.status === "Scheduled" ? [{ label: "Cancel seminar", title: "Cancel this seminar?", text: "Every ticket is refunded automatically.", done: "Seminar cancelled", danger: true }] : undefined,
    }) })],
  },

  seller: {
    products: [k({ noun: "Product", rows: SE_PRODUCTS, view: (p) => ({
      title: p.p, subtitle: `For ${p.school} · sizes ${p.sizes}`, emoji: "👕", status: p.status, badges: [p.stock ? `${p.stock} in stock` : "Out of stock"],
      stats: [["Price", rupees(p.price)], ["Stock", String(p.stock)], ["Sold this month", String(40 + p.price % 90)], ["Rating", "4.6 ★"]],
      sections: [{ title: "Product", fields: [["Name", p.p], ["For school", p.school], ["Sizes", p.sizes], ["Price", rupees(p.price)], ["GST", "12%"], ["Stock", String(p.stock)]] }],
      related: { title: "Recent orders", items: SE_ORDERS.filter((o) => o.productId === p.id).map((o) => ({ title: `${o.id} · ${o.n}`, sub: `Size ${o.size} · ${rupees(o.amt)}`, href: href("seller", "orders", o.id), badge: o.status })) },
      actions: [{ label: "Hide product", title: "Hide this product?", text: "Parents stop seeing it in the shop.", done: "Product hidden", danger: true }],
    }) })],
    orders: [k({ noun: "Order", rows: SE_ORDERS, view: (o) => ({
      title: `Order ${o.id}`, subtitle: `${o.n} · deliver to ${o.deliver.toLowerCase()}`, emoji: "📦", status: o.status,
      stats: [["Amount", rupees(o.amt)], ["Item", o.item], ["Size", o.size], ["Deliver to", o.deliver]],
      sections: [{ title: "Order", fields: [["Order", o.id], ["Parent", o.n], ["Item", o.item], ["Size", o.size], ["Amount", rupees(o.amt)], ["Paid with", "UPI"]] }, { title: "Delivery", fields: [["Deliver to", o.deliver], ["Address", o.deliver === "School" ? "KV Durg, front office" : "Ward 12, Bhilai"], ["Courier", o.status === "New" ? "Not picked yet" : "Delhivery · DL4419" + o.id.slice(-3)]] }],
      timeline: [{ time: "18 Dec", title: "Order placed", tone: "green" }, ...(o.status !== "New" && o.status !== "Cancelled" ? [{ time: "19 Dec", title: "Shipped", tone: "green" as const }] : []), ...(o.status === "Delivered" ? [{ time: "20 Dec", title: "Delivered", tone: "green" as const }] : []), ...(o.status === "Cancelled" ? [{ time: "18 Dec", title: "Cancelled by parent", tone: "red" as const }] : [])],
      related: { title: "Product", items: [{ title: o.item, sub: "Open product", href: href("seller", "products", o.productId) }] },
      actions: o.status === "New" ? [{ label: "Mark as shipped", title: "Mark as shipped?", text: "The parent gets tracking details.", done: "Order marked as shipped" }] : undefined,
      editable: false,
    }) })],
  },

  warden: {
    outpass: [k({ noun: "Out-pass", rows: WA_OUTPASSES, view: (o) => ({
      title: o.n, subtitle: `${o.id} · going to ${o.to}`, status: o.parent, badges: [`Parent: ${o.parent}`],
      stats: [["Going to", o.to], ["When", o.when], ["Parent", o.parent], ["Out-passes this term", "2"]],
      sections: [{ title: "Out-pass", fields: [["Student", o.n], ["Going to", o.to], ["When", o.when], ["Picked up by", "Father"], ["Parent approval", o.parent]] }],
      actions: [{ label: "Approve", title: "Approve this out-pass?", text: "The gate gets a QR pass for the student.", done: "Out-pass approved" }, { label: "Decline", title: "Decline this out-pass?", text: "The parent is told.", done: "Out-pass declined", danger: true }],
    }) })],
    visitors: [k({ noun: "Visitor", rows: WA_VISITORS, view: (v) => ({
      title: v.n, subtitle: v.r, status: v.o === "—" ? "Open" : "Closed",
      stats: [["In", v.i], ["Out", v.o], ["ID shown", "Aadhaar"], ["Visits this term", "3"]],
      sections: [{ title: "Visit", fields: [["Visitor", v.n], ["Relation", v.r], ["Time in", v.i], ["Time out", v.o], ["ID shown", "Aadhaar"]] }],
      actions: v.o === "—" ? [{ label: "Mark as left", title: "Mark visitor as left?", text: "Time out is saved as now.", done: "Visitor marked as left" }] : undefined,
    }) })],
    assets: [k({ noun: "Item", rows: WA_ASSETS, view: (a) => ({
      title: a.i, subtitle: `${a.q} in total`, emoji: "🧰", status: a.r ? "Review" : "Active", badges: [a.r ? `${a.r} need repair` : "All working"],
      stats: [["Total", String(a.q)], ["Needs repair", String(a.r)], ["Working", String(a.q - a.r)], ["Last checked", "1 Dec"]],
      sections: [{ title: "Item", fields: [["Item", a.i], ["Total", String(a.q)], ["Needs repair", String(a.r)]] }],
      actions: a.r ? [{ label: "Raise repair request", title: "Ask for repair?", text: "The school office gets a repair request.", done: "Repair request sent" }] : undefined,
    }) })],
  },

  counsellor: {
    enquiries: [k({ noun: "Enquiry", rows: CO_ENQUIRIES, view: (e) => ({
      title: e.n, subtitle: `Asked about ${e.cls} · ${e.came}`, status: e.status, badges: [e.channel],
      stats: [["Class", e.cls], ["Came by", e.channel], ["Received", e.came], ["Lead", e.lead || "Not made yet"]],
      sections: [{ title: "Enquiry", fields: [["Child", e.n], ["Class", e.cls], ["Came by", e.channel], ["Received", e.came], ["Asked about", e.ask]] }],
      related: e.lead ? coLinks(e.lead, "enquiries") : undefined,
      actions: e.lead ? undefined : [{ label: "Make a lead", title: `Make a lead for ${e.n}?`, text: "It goes to your list, with a first call set for today.", done: "Lead created" }, { label: "Close", title: "Close this enquiry?", text: "Use this for wrong numbers and repeat enquiries.", done: "Enquiry closed", danger: true }],
    }) })],
    leads: [k({ noun: "Lead", rows: CO_LEADS, view: (l) => ({
      title: l.n, subtitle: `${l.cls} · parent ${l.parent}`, status: l.status, badges: [`${l.heat} lead`],
      stats: [["Stage", l.status], ["Class", l.cls], ["Came by", l.source], ["Enquiry date", l.came]],
      sections: [{ title: "Child", fields: [["Name", l.n], ["Class", l.cls], ["Likes", l.interest], ["Town", l.town]] }, { title: "Parent and source", fields: [["Parent", l.parent], ["Phone", l.phone], ["Came by", l.source], ["Counsellor", "Nidhi Kashyap"]] }],
      timeline: coHistory(l), related: coLinks(l.id, "leads"),
      joy: l.status === "Lost" ? "This family chose a school nearer home. Ask again before the next session." : l.step < 3 ? `${l.parent} replied fast so far. Talk about ${l.interest.toLowerCase()}, it is what the child likes most.` : undefined,
      actions: l.step >= 4 || l.status === "Lost" ? undefined : [{ label: "Move to next stage", title: `Move to ${CO_STAGES[l.step + 1]}?`, text: `${l.n} is at ${l.status} now.`, done: `Moved to ${CO_STAGES[l.step + 1]}` }, { label: "Mark as lost", title: "Mark this lead as lost?", text: "Follow-ups stop. You can open the lead again later.", done: "Lead marked as lost", danger: true }],
    }) })],
    followups: [k({ noun: "Follow-up", rows: CO_FOLLOWUPS, view: (f) => ({
      title: `${f.type} · ${f.n}`, subtitle: `${f.when} · parent ${f.parent}`, emoji: "📞", status: f.status,
      stats: [["When", f.when], ["Type", f.type], ["Lead stage", f.stage], ["Class", f.cls]],
      sections: [{ title: "Follow-up", fields: [["Child", f.n], ["Parent", f.parent], ["Type", f.type], ["When", f.when], ["What to do", f.why]] }],
      timeline: coHistory(coLead(f.lead)), related: coLinks(f.lead, "followups"),
      actions: [{ label: "Mark as done", title: "Mark this follow-up as done?", text: "It is added to the child's record.", done: "Follow-up done" }],
    }) })],
    counselling: [k({ noun: "Session", rows: CO_SESSIONS, view: (s) => ({
      title: s.n, subtitle: `${s.when} · ${s.mode}`, status: s.status,
      stats: [["When", s.when], ["How", s.mode], ["Class", s.cls], ["Likes", s.interest]],
      sections: [{ title: "About the child", fields: [["Child", s.n], ["Likes", s.interest], ["Good at", "Problem solving"], ["Worried about", "Travel time and fees"]] }, { title: s.status === "Done" ? "What we suggested" : "Joy's first idea", fields: [["Course", s.advice], ["Other choice", s.cls === "Class 11 Science" ? "Physics, Chemistry, Biology" : "Same class, general"], ["Parent there", s.parent], ["How", s.mode]] }],
      related: coLinks(s.lead, "counselling"),
      actions: s.status === "Done" ? undefined : [{ label: "Cancel session", title: "Cancel this session?", text: "The parent gets a message to choose another time.", done: "Session cancelled", danger: true }],
    }) })],
    admissions: [k({ noun: "Application", rows: CO_APPLICATIONS, view: (a) => ({
      title: a.n, subtitle: `${a.cls} · session 2027-28`, status: a.status, badges: [a.step],
      stats: [["Class", a.cls], ["Papers", `${a.docs} of 5`], ["Now at", a.step], ["Form sent", a.sent]],
      sections: [{ title: "Application", fields: [["Child", a.n], ["Parent", a.parent], ["Class", a.cls], ["Form fee", "₹200 paid"]] }, { title: "Papers", fields: CO_DOCS.map((d, i): Pair => [d, i < a.docs ? "Verified" : "Missing"]) }],
      related: coLinks(a.lead, "admissions"),
      actions: a.status === "Pending" ? [{ label: "Ask for papers", title: "Ask the parent for the missing papers?", text: `${5 - a.docs} still missing. The parent gets an upload link.`, done: "Reminder sent to parent" }] : a.status === "Review" ? [{ label: "Remind principal", title: "Remind the principal?", text: "All papers are checked. Only the approval is left.", done: "Principal reminded" }] : undefined,
    }) })],
    registration: [k({ noun: "Registration", rows: CO_REGISTRATIONS, view: (r) => ({
      title: r.n, subtitle: `${r.cls} · session 2027-28`, status: r.status,
      stats: [["Class", r.cls], ["Enrolment no.", r.enrol], ["Registered on", r.on], ["Session", "2027-28"]],
      sections: [{ title: "Registration", fields: [["Child", r.n], ["Parent", r.parent], ["Class", r.cls], ["Enrolment no.", r.enrol], ["Registered on", r.on]] }],
      related: coLinks(r.lead, "registration"),
      actions: r.status === "Registered" ? [{ label: "Send slip to parent", title: "Send the enrolment slip?", text: "The parent gets a PDF on WhatsApp and email.", done: "Slip sent" }] : undefined,
    }) })],
    fees: [k({ noun: "Fee record", rows: CO_FEE_ROWS, view: (f) => ({
      title: f.n, subtitle: `${f.cls} · fees for 2027-28`, status: f.status, editable: false,
      stats: [["Fee for the year", rupees(f.total)], ["Paid", rupees(f.paid)], ["Pending", rupees(f.dues)], ["Pay by", f.by]],
      sections: [{ title: "Fee", fields: [["Child", f.n], ["Class", f.cls], ["Fee for the year", rupees(f.total)], ["Paid", rupees(f.paid)], ["Pending", rupees(f.dues)], ["Pay by", f.by]] }],
      related: coLinks(f.lead, "fees"),
      actions: f.dues ? [{ label: "Send fee reminder", title: "Send a fee reminder?", text: `${f.parent} gets a payment link for the next instalment.`, done: "Fee reminder sent" }] : undefined,
    }) })],
    crm: [k({ noun: "Record", rows: CO_CRM, view: (c) => ({
      title: c.n, subtitle: `${c.cls} · parent ${c.parent}`, status: c.type, badges: [c.stage],
      stats: [["Stage", c.stage], ["Times we talked", String(c.talks)], ["Last talk", c.last], ["Counsellor", "Nidhi Kashyap"]],
      sections: [{ title: "Child", fields: [["Name", c.n], ["Class", c.cls], ["Likes", coLead(c.lead).interest], ["Town", coLead(c.lead).town]] }, { title: "Family", fields: [["Parent", c.parent], ["Phone", c.phone], ["Came by", coLead(c.lead).source], ["First enquiry", coLead(c.lead).came]] }],
      timeline: coHistory(coLead(c.lead)), related: coLinks(c.lead, "crm"),
    }) })],
  },

  government: {
    performance: [k({ noun: "Block", rows: GV_BLOCKS, view: (b) => ({
      title: `${b.b} block`, subtitle: `${b.schools} schools · ${b.students.toLocaleString("en-IN")} students`, emoji: "🗺️", status: b.trend === "up" ? "Active" : "Review", badges: [b.trend === "up" ? "Improving" : "Falling"],
      stats: [["Attendance", `${b.att}%`], ["Syllabus done", `${b.syl}%`], ["Average score", `${b.avg}%`], ["Schools", String(b.schools)]],
      sections: [{ title: "Block", fields: [["Block", b.b], ["Schools", String(b.schools)], ["Students", b.students.toLocaleString("en-IN")], ["Block officer", "BEO " + b.b]] }],
      joy: b.trend === "down" ? `${b.b} is behind the district on syllabus and attendance. 12 schools there have no Science teacher for Class 10.` : `${b.b} is improving. Attendance is up 2 points since September.`,
      editable: false,
    }) })],
    syllabus: [k({ noun: "School", rows: GV_BEHIND, view: (s) => ({
      title: s.s, subtitle: `${s.sub} · ${s.n} chapters behind`, emoji: "🏫", status: "Review",
      stats: [["Behind in", s.sub], ["Chapters behind", String(s.n)], ["Weeks to exam", "9"], ["Teachers", "14"]],
      sections: [{ title: "School", fields: [["School", s.s], ["Subject", s.sub], ["Chapters behind", String(s.n)], ["Principal", "on record with DEO"]] }],
      actions: [{ label: "Send notice to school", title: "Send a notice?", text: "The principal is asked for a catch-up plan within 7 days.", done: "Notice sent" }],
      editable: false,
    }) })],
  },
};

export function findRecord(panel: string, slug: string, id: string) {
  for (const kind of KINDS[panel]?.[slug] ?? []) {
    const row = kind.rows.find((r) => r.id === id);
    if (row) return { kind, row, view: kind.view(row) };
  }
  return null;
}

export const recordHref = href;
