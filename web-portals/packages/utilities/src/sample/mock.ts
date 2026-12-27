// Sample data for the design build. Every name, number and school here is made up.

const FIRST = ["Priya", "Aarav", "Ananya", "Vihaan", "Diya", "Arjun", "Kavya", "Rohan", "Isha", "Aditya", "Sneha", "Kabir", "Pooja", "Yash", "Meera", "Rahul", "Tanvi", "Dev", "Nisha", "Om", "Riya", "Harsh", "Sakshi", "Ayaan", "Khushi", "Manish", "Simran", "Tushar", "Lavanya", "Gaurav"];
const LAST = ["Sahu", "Verma", "Patel", "Sharma", "Yadav", "Sinha", "Dewangan", "Tiwari", "Chandrakar", "Gupta", "Netam", "Kashyap", "Mishra", "Singh", "Thakur", "Dhruw", "Rao", "Jain"];

export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function people(n: number, seed = 1) {
  const r = seeded(seed);
  return Array.from({ length: n }, (_, i) => `${FIRST[Math.floor(r() * FIRST.length)]} ${LAST[(i * 7 + Math.floor(r() * LAST.length)) % LAST.length]}`);
}

export const SCHOOLS = [
  { name: "KV Durg", code: "kv-durg", board: "CBSE", district: "Durg", plan: "School plan", students: 2140, modules: 10, ends: "31 Mar 2027", status: "Active" },
  { name: "Govt. HSS Abhanpur", code: "cg-abhanpur", board: "CGBSE", district: "Raipur", plan: "School plan", students: 1420, modules: 9, ends: "31 Mar 2027", status: "Active" },
  { name: "Sunrise Public School", code: "sunrise-bsp", board: "CBSE", district: "Bilaspur", plan: "Ad-free plan", students: 880, modules: 11, ends: "29 Dec 2026", status: "Renewal due" },
  { name: "Gyan Jyoti Vidyalaya", code: "gjv-korba", board: "CGBSE", district: "Korba", plan: "Pilot", students: 612, modules: 12, ends: "28 Feb 2027", status: "Pilot" },
  { name: "Holy Cross School", code: "holycross-rgh", board: "CBSE", district: "Raigarh", plan: "School plan", students: 1960, modules: 8, ends: "31 Mar 2027", status: "Active" },
  { name: "Saraswati Shishu Mandir", code: "ssm-jagdalpur", board: "CGBSE", district: "Bastar", plan: "School plan", students: 740, modules: 6, ends: "15 Jan 2027", status: "Suspended" },
  { name: "DPS Raipur", code: "dps-raipur", board: "CBSE", district: "Raipur", plan: "Ad-free plan", students: 3120, modules: 12, ends: "31 Mar 2027", status: "Active" },
  { name: "Govt. Girls HSS Kanker", code: "ggh-kanker", board: "CGBSE", district: "Kanker", plan: "School plan", students: 930, modules: 9, ends: "31 Mar 2027", status: "Active" },
  { name: "St. Xavier's Bhilai", code: "sx-bhilai", board: "ICSE", district: "Durg", plan: "School plan", students: 2480, modules: 10, ends: "30 Jun 2027", status: "Active" },
  { name: "Adarsh Vidyalaya Mahasamund", code: "av-msmd", board: "CGBSE", district: "Mahasamund", plan: "Pilot", students: 455, modules: 12, ends: "28 Feb 2027", status: "Pilot" },
  { name: "Atmanand English School Dhamtari", code: "sae-dhamtari", board: "CGBSE", district: "Dhamtari", plan: "School plan", students: 1180, modules: 10, ends: "31 Mar 2027", status: "Active" },
  { name: "Kendriya Vidyalaya Bilaspur", code: "kv-bsp", board: "CBSE", district: "Bilaspur", plan: "School plan", students: 1720, modules: 10, ends: "31 Mar 2027", status: "Renewal due" },
];

export const SUBJECTS = ["Mathematics", "Science", "English", "Hindi", "Social Science", "Sanskrit", "Computer"];
export const CLASSES = ["6-A", "6-B", "7-A", "7-B", "8-A", "8-B", "9-A", "9-B", "10-A", "10-B", "11-Sci", "11-Com", "12-Sci", "12-Com"];
export const MONTHS = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const CHAPTERS_SCI9 = [
  "Matter in Our Surroundings", "Is Matter Around Us Pure?", "Atoms and Molecules", "Structure of the Atom",
  "The Fundamental Unit of Life", "Tissues", "Motion", "Force and Laws of Motion", "Gravitation",
  "Work and Energy", "Sound", "Improvement in Food Resources",
];

export function students(n: number, seed = 3) {
  const names = people(n, seed);
  const r = seeded(seed + 11);
  return names.map((name, i) => ({
    name,
    roll: String(i + 1).padStart(2, "0"),
    adm: `KVD/${2019 + Math.floor(r() * 6)}/${1000 + Math.floor(r() * 8999)}`,
    cls: CLASSES[Math.floor(r() * CLASSES.length)],
    attendance: 70 + Math.floor(r() * 30),
    score: 45 + Math.floor(r() * 54),
    fee: r() > 0.78 ? "Due" : "Paid",
    signin: r() > 0.12 ? "Signed in" : "Never",
    parent: `+91 9${Math.floor(100000000 + r() * 899999999)}`,
    route: r() > 0.55 ? `Route ${1 + Math.floor(r() * 6)}` : "—",
  }));
}

export const trend = (base: number, spread: number, n = 6, seed = 5) => {
  const r = seeded(seed);
  return Array.from({ length: n }, (_, i) => Math.round(base + (i * spread) / n + (r() - 0.5) * spread * 0.4));
};

/* ---------- Records that have their own detail page ---------- */
/** URL-safe id for a student: admission number with slashes swapped for dashes. */
export const stuId = (adm: string) => adm.replace(/\//g, "-");
/** The school admin's student list. */
export const SCHOOL_STUDENTS = students(64, 7);

export function staffList() {
  return people(18, 31).map((n, i) => ({
    id: `EMP-${String(101 + i)}`,
    name: n,
    role: i < 12 ? "Teacher" : ["Accountant", "Clerk", "Librarian", "Driver", "Peon", "Lab assistant"][i - 12],
    subject: i < 12 ? SUBJECTS[i % SUBJECTS.length] : "—",
    joined: `${2010 + (i % 14)}`,
    today: i % 9 === 3 ? "Leave" : i % 13 === 5 ? "Absent" : "Present",
    phone: `+91 98${(27000000 + i * 1311).toString().slice(0, 8)}`,
  }));
}

export const MARKET_COURSES = [
  { id: "jee-physics-crash", course: "JEE Physics crash course", provider: "Pathshala Academy", price: 2999, lessons: 64, submitted: "18 Dec", status: "Review" },
  { id: "class10-maths-hindi", course: "Class 10 Maths in Hindi", provider: "Ravi Kumar (teacher)", price: 499, lessons: 38, submitted: "19 Dec", status: "Review" },
  { id: "spoken-english", course: "Spoken English for beginners", provider: "Spoken English Hub", price: 799, lessons: 30, submitted: "15 Dec", status: "Approved" },
  { id: "python-school", course: "Python for school students", provider: "SkillUp Coding", price: 1499, lessons: 52, submitted: "12 Dec", status: "Approved" },
  { id: "neet-biology", course: "NEET Biology one-shots", provider: "Pathshala Academy", price: 3499, lessons: 80, submitted: "10 Dec", status: "Rejected" },
  { id: "vedic-maths", course: "Vedic maths tricks", provider: "Anil Tiwari", price: 299, lessons: 18, submitted: "20 Dec", status: "Review" },
];
