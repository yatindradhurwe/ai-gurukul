"use client";

import { useState, type ComponentType } from "react";
import { AlertTriangle, ArrowDown, ArrowUp, Bell, BookOpen, Calendar, Check, Download, FileText, IndianRupee, Plus, Printer, QrCode, Send, Shield, Sparkles, Trash2, X } from "lucide-react";
import { Avatar, Badge, Button, Card, ConfirmButton, Field, FormFields, FormModal, Grid, Input, Joy, KV, Notice, Person, Progress, SearchBox, Select, Stack, Stat, Stats, Timeline, Toggle, cn, inr, useToast } from "@ai-gurukul/ui-components/ui";
import { BarsChart, DonutChart, TrendChart } from "@ai-gurukul/ui-components/charts";
import { Decide, Do, Form, List, Meters, MonthCalendar, Page, Paper, PaperTable, Pick, PrintButton, Seg, Split, Table, Wizard } from "@ai-gurukul/ui-components/kit";
import { CLASSES, MONTHS, SCHOOL_STUDENTS, SUBJECTS, people, staffList, stuId } from "@ai-gurukul/utilities/sample/mock";
import { ADM_VEHICLES } from "@ai-gurukul/utilities/sample/records";
import { BusMap } from "@ai-gurukul/ui-components/shared/widgets";
import { FeeReceipt, HOLIDAYS, ReportCard, SCHOOL } from "@ai-gurukul/ui-components/shared/papers";
import { HOST_URL } from "@ai-gurukul/utilities/config";

const A = "/school-admin";

/* ---------------------------------------------------------------- Students and staff */
function ImportStudents() {
  return (
    <Page title="Import students" sub="Add a whole class from Excel" actions={<Button icon={Download}>Excel template</Button>}>
      <Wizard finish="Import 118 students" done={{ title: "118 students added", text: "Sign-in slips are ready to print.", href: `${A}/students/id-cards`, label: "Print slips" }} steps={[
        { title: "Upload", content: <FormFields fields={[{ label: "Class", type: "select", options: ["Read from the file", ...CLASSES], full: true }, { label: "Excel or CSV file", type: "file" }]} /> },
        { title: "Match columns", content: <Table head={["Your column", "Goes to", "Example"]} rows={[["Name", "Full name", "Ananya Rao"], ["Adm No", "Admission no.", "KVD/2026/1123"], ["DOB", "Date of birth", "12-04-2013"], ["Father Mobile", "Parent phone", "98765 43210"]].map(([a, b, c]) => [a, <Select key={a} aria-label={`Field for ${a}`} options={[b, "Skip"]} className="h-8 w-40" />, c])} /> },
        { title: "Check", content: <Stack><Notice tone="amber" icon={AlertTriangle}>120 rows read. 2 have a problem and will be skipped.</Notice><Table head={["Row", "Name", "Problem"]} rows={[["14", "Dev Netam", "Parent phone has 9 digits"], ["77", "Riya Jain", "Admission number is already used"]]} /></Stack> },
      ]} />
    </Page>
  );
}
function Promote() {
  const list = SCHOOL_STUDENTS.slice(0, 10);
  return (
    <Page title="Promote to next class" sub="Move students up at the end of the year. Nothing changes until you confirm." actions={<ConfirmButton variant="primary" label="Promote class" title="Promote Class 9-A to 10-A?" text="9 students move up on 1 April 2027 and 1 stays. Marks and fees stay with each student." confirm="Promote" done="Class 9-A will move up on 1 April" />}>
      <Card><div className="grid gap-3 sm:grid-cols-3"><Field label="From"><Select options={CLASSES} defaultValue="9-A" /></Field><Field label="To"><Select options={["10-A", "10-B"]} /></Field><Field label="Rule"><Select options={["33% in every subject", "Everyone"]} /></Field></div></Card>
      <Card title="Class 9-A"><Table right={[1, 2]} head={["Student", "Final %", "Attendance", "Decision"]} rows={list.map((s, i) => [<Person key="p" name={s.name} sub={s.adm} size={28} />, `${i === 6 ? 29 : s.score}%`, `${s.attendance}%`, <Select key="d" aria-label={`Decision for ${s.name}`} options={i === 6 ? ["Stays in 9", "Move to 10-A", "Left school"] : ["Move to 10-A", "Move to 10-B", "Stays in 9", "Left school"]} className="h-8 w-40" />])} /></Card>
    </Page>
  );
}
function IdCards() {
  const [t, setT] = useState("ID cards");
  return (
    <Page title="ID cards and slips" sub="Choose a class, check, then print 8 to a page" actions={<PrintButton label="Print" />}>
      <div className="flex flex-wrap gap-2 print:hidden"><Select aria-label="Class" options={CLASSES} defaultValue="9-B" className="h-9 w-28" /><Button variant={t === "ID cards" ? "primary" : "secondary"} onClick={() => setT("ID cards")}>ID cards</Button><Button variant={t === "ID cards" ? "secondary" : "primary"} onClick={() => setT("Sign-in slips")}>Sign-in slips</Button></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {SCHOOL_STUDENTS.slice(0, 8).map((s) => t === "ID cards" ? (
          <div key={s.adm} className="break-inside-avoid overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-ink-200/60"><div className="bg-brand-gradient px-3 py-2 text-center text-sm font-bold text-white">KV Durg</div><div className="flex flex-col items-center p-3 text-center"><Avatar name={s.name} size={56} /><p className="mt-2 font-semibold">{s.name}</p><p className="text-xs text-ink-600">Class 9-B · Roll {s.roll}</p><p className="text-xs text-ink-600">{s.adm}</p><QrCode className="mt-2 h-9 w-9" aria-label="QR code" /></div></div>
        ) : (
          <div key={s.adm} className="break-inside-avoid rounded-2xl border-2 border-dashed border-ink-300 bg-white p-3 text-sm"><p className="font-semibold">{s.name}</p><p className="text-xs text-ink-600">Class 9-B · Roll {s.roll}</p><div className="mt-2 flex items-center gap-3"><QrCode className="h-14 w-14" aria-label="Sign-in QR code" /><p className="text-xs text-ink-700">Open the app, tap <b>Scan</b> and show this code. Use it once.</p></div></div>
        ))}
      </div>
    </Page>
  );
}
function StaffRegister() {
  const st = staffList().slice(0, 12);
  return (
    <Page title="Staff register" sub="December 2026" actions={<><Select aria-label="Month" options={["December", "November", "October"]} className="h-9 w-32" /><PrintButton label="Print" /></>}>
      <Stats><Stat label="Present today" value="16 / 18" /><Stat label="On leave" value="2" /><Stat label="Late this month" value="9" tone="warn" /><Stat label="Average present" value="95.6%" tone="up" /></Stats>
      <Card><Register names={st.map((s) => s.name)} leave /></Card>
    </Page>
  );
}
function Register({ names, leave }: { names: string[]; leave?: boolean }) {
  return (
    <div className="-mx-4 overflow-x-auto md:-mx-5">
      <table className="w-full min-w-[860px] text-xs">
        <thead><tr className="border-y border-ink-200 bg-ink-50"><th scope="col" className="sticky left-0 bg-ink-50 px-4 py-2 text-left">Name</th>{Array.from({ length: 21 }, (_, d) => <th key={d} scope="col" className="w-7 text-center">{d + 1}</th>)}<th scope="col" className="px-3 text-right">Present</th></tr></thead>
        <tbody>{names.map((n, i) => {
          const days = Array.from({ length: 21 }, (_, d) => (d + 1) % 7 === 6 ? "–" : (i * 5 + d * 3) % 23 === 0 ? (leave ? "L" : "A") : "P");
          const open = days.filter((x) => x !== "–").length, p = days.filter((x) => x === "P").length;
          return <tr key={n + i} className="border-b border-ink-100"><td className="sticky left-0 bg-white px-4 py-1.5 font-medium">{n}</td>{days.map((v, d) => <td key={d} className={cn("text-center font-semibold", v === "A" ? "text-rose-600" : v === "L" ? "text-amber-700" : v === "P" ? "text-emerald-700" : "text-ink-400")}>{v}</td>)}<td className="px-3 text-right font-semibold">{p} / {open}</td></tr>;
        })}</tbody>
      </table>
      <p className="px-4 pt-3 text-xs text-ink-600 md:px-5">P present · {leave ? "L on leave" : "A absent"} · – holiday</p>
    </div>
  );
}
function LeaveCalendar() {
  return (
    <Page title="Leave calendar" sub="See who is away before you approve">
      <Split side={<><Card title="Waiting for you"><List items={people(3, 77).map((n, i) => [n, ["Sick leave · 21–22 Dec", "Casual leave · 24 Dec", "Earned leave · 2–6 Jan"][i], <Decide key={n} />])} /></Card><Card title="Days left, average"><Meters unit=" days" items={[["Casual", 5], ["Sick", 7], ["Earned", 14]]} /></Card></>}>
        <MonthCalendar title="January 2027" offset={4} events={{ 1: [["Holiday", "amber"]], 2: [["R. Sharma", "blue"]], 4: [["R. Sharma", "blue"]], 5: [["R. Sharma", "blue"], ["K. Sahu", "violet"]], 6: [["R. Sharma", "blue"]], 14: [["Holiday", "amber"]], 20: [["P. Gupta", "green"]], 26: [["Holiday", "amber"]] }} />
        <Notice tone="amber" icon={AlertTriangle}>On 5 January two Science teachers would be away. <a className="font-semibold underline" href={`${A}/timetable/covers`}>Plan covers</a></Notice>
      </Split>
    </Page>
  );
}

/* ---------------------------------------------------------------- Admissions and classes */
function Application() {
  return (
    <Page title="Ishaan Verma" sub="Application ADM-27-0142 · Class 6 · sent on 17 December" actions={<><ConfirmButton label="Reject" variant="danger" danger title="Reject this application?" text="The parent gets a polite message." confirm="Reject" done="Application rejected" /><ConfirmButton label="Give admission" variant="primary" title="Give admission to Ishaan?" text="The parent gets a fee link. The seat is held for 7 days." confirm="Give admission" done="Admission offered · fee link sent" /></>}>
      <Split side={<><Card title="Progress"><Timeline items={[{ time: "17 Dec", title: "Form received", tone: "green" }, { time: "18 Dec", title: "Papers checked", tone: "green" }, { time: "22 Dec, 10 am", title: "Interview", tone: "amber" }, { time: "Next", title: "Decision" }]} /></Card><Card title="Interview"><FormFields fields={[{ label: "Reading", type: "select", options: ["Good", "Very good", "Needs help"] }, { label: "Maths", type: "select", options: ["Good", "Very good", "Needs help"] }, { label: "Notes", type: "textarea" }]} /></Card></>}>
        <Card title="Child"><KV cols={3} items={[["Name", "Ishaan Verma"], ["Born", "4 May 2015"], ["Last school", "Govt. PS Supela"], ["Last result", "82%"], ["Category", "OBC"], ["Languages", "Hindi, English"]]} /></Card>
        <Card title="Parents"><KV cols={3} items={[["Mother", "Rekha Verma"], ["Father", "Mohan Verma"], ["Phone", "+91 98261 20455"], ["Address", "Supela, Bhilai"], ["Brother or sister here", "Yes, Class 8-A"], ["Needs bus", "Yes, Supela stop"]]} /></Card>
        <Card title="Papers"><List icon={FileText} items={[["Birth certificate", "PDF", "Approved"], ["Last report card", "PDF", "Approved"], ["Transfer certificate", "Not sent yet", "Pending"], ["Photo", "JPG", "Approved"]]} /><Do size="sm" icon={Send} label="Ask for the missing paper" done="Reminder sent to parent" /></Card>
      </Split>
    </Page>
  );
}
function FormBuilder() {
  const { toast } = useToast();
  const [f, setF] = useState([["Child's name", "Text", true], ["Date of birth", "Date", true], ["Class", "Choice", true], ["Parent phone", "Phone", true], ["Last report card", "File", false], ["Needs school bus?", "Yes or no", false]] as [string, string, boolean][]);
  const move = (i: number, d: number) => { const n = [...f]; [n[i], n[i + d]] = [n[i + d], n[i]]; setF(n); };
  return (
    <Page title="Form builder" sub="The admission form parents fill in online" actions={<><Button href={`${HOST_URL}/apply`}>Open the form</Button><Do variant="primary" label="Publish" done="Form published" /></>}>
      <Split side={<><Card title="Add a question"><div className="grid grid-cols-2 gap-2">{["Text", "Number", "Date", "Choice", "Yes or no", "File"].map((t) => <Button key={t} size="sm" icon={Plus} onClick={() => { setF([...f, [`New ${t.toLowerCase()} question`, t, false]]); toast("Question added"); }}>{t}</Button>)}</div></Card><Card title="Form settings"><Toggle defaultOn label="Accept forms" sub="Until 31 March 2027" /><Toggle defaultOn label="Form fee ₹200" /><Toggle defaultOn label="Hindi and English" /></Card></>}>
        <Card title="Questions"><ul className="space-y-2">{f.map(([q, t, req], i) => <li key={i} className="flex flex-wrap items-center gap-2 rounded-xl border border-ink-200 p-2.5"><Input aria-label={`Question ${i + 1}`} value={q} onChange={(e) => setF(f.map((x, n) => n === i ? [e.target.value, x[1], x[2]] : x))} className="h-9 min-w-[160px] flex-1" /><Badge>{t}</Badge><label className="flex items-center gap-1.5 text-xs"><input type="checkbox" checked={req} onChange={() => setF(f.map((x, n) => n === i ? [x[0], x[1], !x[2]] : x))} className="accent-brand-600" />Must answer</label><Button size="sm" variant="ghost" icon={ArrowUp} aria-label={`Move ${q} up`} disabled={i === 0} onClick={() => move(i, -1)} /><Button size="sm" variant="ghost" icon={ArrowDown} aria-label={`Move ${q} down`} disabled={i === f.length - 1} onClick={() => move(i, 1)} /><Button size="sm" variant="ghost" icon={Trash2} aria-label={`Remove ${q}`} onClick={() => setF(f.filter((_, n) => n !== i))} /></li>)}</ul></Card>
      </Split>
    </Page>
  );
}
function Merit() {
  return (
    <Page title="Merit list" sub="Class 11 Science · 40 seats" actions={<><PrintButton label="Print" /><Do variant="primary" icon={Send} label="Publish list" done="List published · parents told" /></>}>
      <Stats><Stat label="Applied" value="112" /><Stat label="Selected" value="40" /><Stat label="Waiting list" value="20" /><Stat label="Last selected score" value="81.4%" /></Stats>
      <Card><Table search="Search name" badge={[5]} right={[0, 3, 4]} head={["Rank", "Student", "Category", "Class 10 %", "Test", "Result"]} rows={people(12, 63).map((n, i) => [i + 1, n, ["General", "OBC", "ST", "SC"][i % 4], (96 - i * 1.3).toFixed(1), 48 - i, i < 9 ? "Approved" : "Pending"])} /></Card>
    </Page>
  );
}
function SubjectsPage() {
  const t = staffList().filter((s) => s.role === "Teacher").map((s) => s.name);
  return (
    <Page title="Subjects and teachers" sub="Who teaches what, and for how many periods a week" actions={<Do variant="primary" label="Save" done="Teachers saved" />}>
      <div className="flex flex-wrap gap-2"><Pick options={["9-A", "9-B", "10-A", "10-B", "11-Sci"]} /></div>
      <Split side={<Card title="Teacher load" subtitle="Periods a week, 36 at most"><Stack>{t.slice(0, 7).map((n, i) => { const v = 22 + ((i * 7) % 16); return <div key={n}><div className="mb-1 flex justify-between text-xs"><span>{n}</span><b>{v}</b></div><Progress value={(v / 36) * 100} tone={v > 34 ? "red" : "brand"} label={`${n} load`} /></div>; })}</Stack></Card>}>
        <Card><Table head={["Subject", "Teacher", "Periods a week", "Needs lab"]} rows={SUBJECTS.map((s, i) => [s, <Select key="t" aria-label={`Teacher for ${s}`} options={t} defaultValue={t[i]} className="h-8 w-48" />, <Input key="p" type="number" aria-label={`Periods for ${s}`} defaultValue={[7, 6, 6, 6, 5, 3, 3][i]} className="h-8 w-20" />, <input key="l" type="checkbox" aria-label={`${s} needs a lab`} defaultChecked={i === 1 || i === 6} className="h-4 w-4 accent-brand-600" />])} /></Card>
      </Split>
    </Page>
  );
}
function Seating() {
  const [s, setS] = useState(() => people(30, 41));
  const [pick, setPick] = useState<number | null>(null);
  const tap = (i: number) => { if (pick === null) return setPick(i); const n = [...s]; [n[i], n[pick]] = [n[pick], n[i]]; setS(n); setPick(null); };
  return (
    <Page title="Seating plan" sub="Class 9-B. Tap one child, then another, to swap their seats." actions={<><Button icon={Sparkles} onClick={() => setS([...s].reverse())}>Mix seats</Button><PrintButton label="Print" /></>}>
      <Card><p className="mx-auto mb-4 w-2/3 rounded-lg bg-ink-900 py-1.5 text-center text-xs font-semibold text-white">Board</p>
        <div className="overflow-x-auto"><div className="grid min-w-[600px] grid-cols-6 gap-2">{s.map((n, i) => <button key={i} type="button" aria-pressed={pick === i} onClick={() => tap(i)} className={cn("flex flex-col items-center gap-1 rounded-xl p-2 text-xs font-medium ring-1 ring-ink-200", pick === i ? "bg-brand-50 ring-2 ring-brand-500" : "bg-white hover:bg-ink-50")}><Avatar name={n} size={28} /><span className="w-full truncate text-center">{n}</span></button>)}</div></div>
      </Card>
    </Page>
  );
}

/* ---------------------------------------------------------------- Timetable and attendance */
function TtBuilder() {
  return (
    <Page title="Auto-build timetable" sub="Tell Joy your rules. She builds it for all 14 classes in about a minute.">
      <Wizard finish="Use this timetable" done={{ title: "Timetable saved", text: "It starts on Monday 4 January. Teachers and students were told.", href: `${A}/timetable`, label: "See timetable" }} steps={[
        { title: "School day", content: <FormFields fields={[{ label: "Starts", type: "time", defaultValue: "08:00" }, { label: "Ends", type: "time", defaultValue: "15:00" }, { label: "Periods", type: "number", defaultValue: "8" }, { label: "Minutes in a period", type: "number", defaultValue: "45" }, { label: "Break after period", type: "select", options: ["3", "4"] }, { label: "Saturday", type: "select", options: ["Half day", "Full day", "Holiday"] }]} /> },
        { title: "Rules", content: <div className="divide-y divide-ink-100"><Toggle defaultOn label="No teacher has more than 3 periods in a row" /><Toggle defaultOn label="Maths and Science before lunch" /><Toggle defaultOn label="Labs get two periods together" /><Toggle defaultOn label="Every teacher gets one free period a day" /><Toggle label="Games in the last period" /></div> },
        { title: "Result", content: <Stack><Notice tone="green" icon={Check}>All 14 classes fit. No teacher is in two places at once.</Notice><Stats cols={3}><Stat label="Rules followed" value="4 of 4" tone="up" /><Stat label="Clashes" value="0" /><Stat label="Free periods a day" value="1.6" note="average per teacher" /></Stats><List items={[["Computer lab is full on Tuesday", "7-A was moved to Wednesday, period 5"], ["N. Rao has 34 periods", "Close to the limit of 36"]]} icon={AlertTriangle} /></Stack> },
      ]} />
    </Page>
  );
}
function Covers() {
  return (
    <Page title="Cover history" sub="Who covered for whom" actions={<Button icon={Download}>Excel</Button>}>
      <Stats cols={3}><Stat label="Covers this month" value="42" /><Stat label="Periods left empty" value="1" tone="warn" /><Stat label="Most covers" value="K. Sahu" note="7 periods" /></Stats>
      <Card><Table search="Search teacher or class" badge={[5]} head={["Date", "Period", "Class", "Away", "Covered by", "Status"]} rows={["21 Dec", "21 Dec", "19 Dec", "18 Dec", "18 Dec", "16 Dec"].map((d, i) => [d, `P${1 + (i % 6)}`, CLASSES[i + 3], ["S. Patel", "S. Patel", "A. Verma", "N. Rao", "N. Rao", "P. Gupta"][i], ["K. Sahu", "R. Sharma", "M. Tiwari", "K. Sahu", "—", "A. Verma"][i], i === 4 ? "Missed" : i < 2 ? "Scheduled" : "Done"])} /></Card>
    </Page>
  );
}
function Holidays() {
  return (
    <Page title="Holiday calendar" sub="Attendance, buses and reminders stop by themselves on these days" actions={<FormModal label="Add holiday" icon={Plus} title="Add a holiday" submit="Add" done="Holiday added · parents told" fields={[{ label: "Name", required: true, full: true }, { label: "From", type: "date", required: true }, { label: "To", type: "date" }, { label: "For", type: "select", options: ["Everyone", "Students only", "Classes 6–8"] }]} />}>
      <Split side={<Card title="Coming up"><List icon={Calendar} items={[["Winter vacation", "25 Dec – 1 Jan"], ["Makar Sankranti", "14 Jan"], ["Republic Day", "26 Jan"], ["Holi", "22 Mar"]]} /><p className="mt-3 text-xs text-ink-600">218 school days this year. The rule is at least 220.</p></Card>}>
        <MonthCalendar title="January 2027" offset={4} events={HOLIDAYS} />
      </Split>
    </Page>
  );
}
function StudentRegister() {
  return (
    <Page title="Monthly register" sub="December 2026" actions={<><Select aria-label="Class" options={CLASSES} defaultValue="9-B" className="h-9 w-28" /><Button icon={Download}>Excel</Button><PrintButton label="Print" /></>}>
      <Card title="Class 9-B"><Register names={people(16, 9)} /></Card>
    </Page>
  );
}
function StudentLeave() {
  return (
    <Page title="Student leave" sub="Leave asked by parents. Approved days do not count as absent.">
      <Card><Table search="Search student" head={["Student", "Days", "Reason", "Sent by", ""]} rows={people(5, 58).map((n, i) => [<Person key="p" name={n} sub={`Class ${CLASSES[i + 4]}`} size={28} />, ["22 Dec", "22–24 Dec", "23 Dec", "4–5 Jan", "24 Dec"][i], ["Fever", "Family wedding", "Doctor's visit", "Travel", "Exam elsewhere"][i], "Parent app", <Decide key="d" />])} /></Card>
      <Card title="Many days away"><List icon={AlertTriangle} items={[["Yash Netam · 8-B", "6 days this month · parent called once", "Review"], ["Meera Dhruw · 7-A", "5 days this month", "Review"]]} /></Card>
    </Page>
  );
}

/* ---------------------------------------------------------------- Exams */
function DateSheet() {
  return (
    <Page title="Date sheet" sub="Pre-board 1 · Class 10" actions={<><Button icon={Sparkles}>Joy, space it out</Button><Do variant="primary" icon={Send} label="Publish" done="Date sheet sent to students and parents" /></>}>
      <Split side={<><Card title="Exam"><FormFields fields={[{ label: "Name", defaultValue: "Pre-board 1", full: true }, { label: "Classes", type: "select", options: ["10", "12", "10 and 12"] }, { label: "Total marks", type: "number", defaultValue: "80" }]} /></Card><Notice tone="green" icon={Check}>No clashes. Every paper has at least one free day before it.</Notice></>}>
        <Card><Table head={["Subject", "Date", "Starts", "Hours", "Paper set by"]} rows={["Mathematics", "Science", "English", "Hindi", "Social Science"].map((s, i) => [s, <Input key="d" type="date" aria-label={`Date for ${s}`} defaultValue={`2027-01-${19 + i * 3 - (i > 3 ? 1 : 0)}`} className="h-8 w-40" />, <Input key="t" type="time" aria-label={`Start time for ${s}`} defaultValue="09:00" className="h-8 w-28" />, 3, people(5, 52)[i]])} /></Card>
      </Split>
    </Page>
  );
}
function HallSeating() {
  return (
    <Page title="Exam hall seating" sub="Pre-board 1 · 19 January · children from different classes sit side by side" actions={<><Button icon={Sparkles}>Arrange again</Button><PrintButton label="Print door lists" /></>}>
      <Stats><Stat label="Students" value="156" /><Stat label="Halls" value="4" /><Stat label="Watching teachers" value="8" /><Stat label="Extra time" value="3" note="students with special needs" /></Stats>
      <Card title="Hall 1 · Room 201" action={<Seg label="Hall" options={["1", "2", "3", "4"]} />}><div className="overflow-x-auto"><div className="grid min-w-[560px] grid-cols-8 gap-2">{Array.from({ length: 40 }, (_, i) => <div key={i} className={cn("rounded-lg p-1.5 text-center text-xs font-semibold ring-1 ring-inset", i % 2 ? "bg-sky-50 text-sky-800 ring-sky-200" : "bg-amber-50 text-amber-900 ring-amber-200")}>{i % 2 ? "12" : "10"}<span className="block text-[11px] font-normal">Roll {101 + i}</span></div>)}</div></div></Card>
      <Card title="Watching teachers"><Table head={["Hall", "Teacher 1", "Teacher 2"]} rows={[1, 2, 3, 4].map((h) => { const t = people(8, 52); return [`Hall ${h}`, t[h * 2 - 2], t[h * 2 - 1]]; })} /></Card>
    </Page>
  );
}
function ReportCardPage() {
  return (
    <Page title="Report card" sub="Check one card, then print or send the class" actions={<><Select aria-label="Class" options={CLASSES} defaultValue="9-B" className="h-9 w-24" /><Do icon={Send} label="Send to all parents" done="41 report cards sent" /><PrintButton /></>}><ReportCard /></Page>
  );
}
function Grading() {
  return (
    <Page title="Grading rules" sub="Used on every report card this year" actions={<Do variant="primary" label="Save rules" done="Grading rules saved" />}>
      <Split side={<Card title="How the total is made"><Meters items={[["Yearly exam", 50], ["Half-yearly exam", 30], ["Unit tests and class work", 20]]} /><p className="mt-3 text-xs text-ink-600">Adds up to 100%.</p></Card>}>
        <Card title="Grades"><Table pageSize={10} head={["Grade", "From %", "To %", "Points"]} rows={[["A1", 91, 100, 10], ["A2", 81, 90, 9], ["B1", 71, 80, 8], ["B2", 61, 70, 7], ["C1", 51, 60, 6], ["C2", 41, 50, 5], ["D", 33, 40, 4], ["E", 0, 32, "Needs to improve"]].map(([a, b, c, d]) => [a, <Input key="b" aria-label={`${a} from`} defaultValue={b} className="h-8 w-20" />, <Input key="c" aria-label={`${a} to`} defaultValue={c} className="h-8 w-20" />, d])} /></Card>
        <Card title="Pass rules"><div className="divide-y divide-ink-100"><Toggle defaultOn label="33% needed in every subject" /><Toggle defaultOn label="Up to 5 grace marks" sub="For one subject only" /><Toggle label="75% attendance needed for the yearly exam" /></div></Card>
      </Split>
    </Page>
  );
}

/* ---------------------------------------------------------------- Money */
const HEADS = [["Term 2 tuition", 18000], ["Transport, January", 1200], ["Late fee", 200]] as const;
function Collect() {
  const [on, setOn] = useState([true, true, false]);
  const [q, setQ] = useState("Priya Sahu");
  const tot = HEADS.reduce((a, h, i) => a + (on[i] ? h[1] : 0), 0);
  return (
    <Page title="Collect a fee" sub="At the counter, by cash, card, UPI or cheque">
      <Split side={<Card title="To collect"><p className="font-display text-3xl font-bold">{inr(tot)}</p><Field label="Paid by" className="mt-3"><Select options={["Cash", "UPI", "Card", "Cheque"]} /></Field><Field label="Note" className="mt-3"><Input placeholder="Cheque no. or UPI ID" /></Field><Button full className="mt-4" variant="primary" icon={IndianRupee} disabled={!tot} href={`${A}/fees/receipt`}>Take {inr(tot)}</Button></Card>}>
        <Card title="Student"><SearchBox value={q} onChange={setQ} placeholder="Name or admission no." /><div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-brand-50 p-3"><Person name="Priya Sahu" sub="Class 9-B · KVD/2021/4471 · mother Sunita" /><Badge tone="amber">₹19,400 due</Badge></div></Card>
        <Card title="What to pay"><ul className="divide-y divide-ink-100">{HEADS.map(([h, v], i) => <li key={h}><label className="flex cursor-pointer items-center gap-3 py-2.5 text-sm"><input type="checkbox" checked={on[i]} onChange={() => setOn(on.map((x, n) => n === i ? !x : x))} className="h-4 w-4 accent-brand-600" /><span className="flex-1 font-medium">{h}</span>{inr(v)}</label></li>)}</ul></Card>
        <Card title="Last payments"><List items={[["Term 1 tuition", "12 Jul · UPI · ₹18,000", "Paid"], ["Transport, December", "2 Dec · UPI · ₹1,200", "Paid"]]} /></Card>
      </Split>
    </Page>
  );
}
function Structure() {
  return (
    <Page title="Fee structure editor" sub="2027-28 · changes start on 1 April" actions={<ConfirmButton variant="primary" label="Send for approval" title="Send to the principal?" text="The new fees can be used after the principal approves." confirm="Send" done="Sent to the principal" />}>
      <Card><Table right={[]} head={["Fee", "Classes 6–8", "Classes 9–10", "Classes 11–12", "How often"]} rows={[["Tuition", 14000, 18000, 22000, "Each term"], ["Exam", 800, 1000, 1500, "Each year"], ["Computer lab", 1200, 1200, 1800, "Each year"], ["Science lab", 0, 900, 2400, "Each year"], ["Library", 300, 300, 300, "Each year"]].map(([a, ...r]) => [a, ...r.map((v, i) => i < 3 ? <Input key={i} aria-label={`${a}, ${["classes 6–8", "classes 9–10", "classes 11–12"][i]}`} defaultValue={v} inputMode="numeric" className="h-8 w-24" /> : <Select key={i} aria-label={`How often: ${a}`} options={["Each term", "Each year", "Each month"]} defaultValue={v as string} className="h-8 w-32" />)])} /></Card>
      <Grid cols={2}><Card title="Late fee"><FormFields fields={[{ label: "₹ per day", type: "number", defaultValue: "10" }, { label: "Starts after (days)", type: "number", defaultValue: "7" }]} /></Card><Card title="Total for one year"><KV cols={3} items={[["Classes 6–8", inr(30300)], ["Classes 9–10", inr(39400)], ["Classes 11–12", inr(50000)]]} /></Card></Grid>
    </Page>
  );
}
function Concessions() {
  return (
    <Page title="Concessions" sub="Lower fees for some students" actions={<FormModal label="New concession" icon={Plus} title="New concession" submit="Send for approval" done="Sent to the principal" fields={[{ label: "Student", type: "select", options: SCHOOL_STUDENTS.slice(0, 12).map((s) => s.name) }, { label: "Type", type: "select", options: ["Brother or sister", "Merit", "RTE", "Staff child", "Need help"] }, { label: "Percent off", type: "number", required: true }, { label: "Paper", type: "file" }]} />}>
      <Stats><Stat label="Students" value="164" /><Stat label="Given this year" value="₹21.8 L" /><Stat label="RTE seats" value="92" /><Stat label="Waiting" value="4" tone="warn" /></Stats>
      <Card><Table search="Search student" badge={[4]} right={[2, 3]} href={(i) => `${A}/students/${stuId(SCHOOL_STUDENTS[i].adm)}`} head={["Student", "Type", "Off", "A year", "Status"]} rows={SCHOOL_STUDENTS.slice(0, 8).map((s, i) => [s.name, ["RTE", "Merit", "Brother or sister", "Staff child"][i % 4], `${[100, 25, 10, 50][i % 4]}%`, inr([39400, 9850, 3940, 19700][i % 4]), i % 4 === 1 ? "Pending" : "Approved"])} /></Card>
    </Page>
  );
}
function Ledger() {
  return (
    <Page title="Ledger" sub="All money in and out, December 2026" actions={<Button icon={Download}>Tally file</Button>}>
      <Stats><Stat label="Opening balance" value="₹38.2 L" /><Stat label="Money in" value="₹52.0 L" tone="up" /><Stat label="Money out" value="₹31.4 L" /><Stat label="Closing balance" value="₹58.8 L" /></Stats>
      <Card><Table search="Search entry" right={[3, 4, 5]} head={["Date", "Details", "Account", "In", "Out", "Balance"]} rows={[["21 Dec", "Fees, counter and online", "HDFC ****4410", "₹4,12,000", "", "₹58,80,000"], ["19 Dec", "Electricity bill, Nov", "HDFC ****4410", "", "₹48,000", "₹54,68,000"], ["18 Dec", "Diesel, 6 buses", "HDFC ****4410", "", "₹64,200", "₹55,16,000"], ["16 Dec", "Lab chemicals", "Cash", "", "₹12,800", "₹55,80,200"], ["15 Dec", "Fees, online", "HDFC ****4410", "₹6,20,000", "", "₹55,93,000"]]} /></Card>
    </Page>
  );
}
function Budget() {
  const b = [["Salaries", 180, 131], ["Transport", 42, 33], ["Repairs", 18, 17.4], ["Electricity and water", 12, 8.1], ["Labs and books", 15, 7.9], ["Events", 6, 3.2]] as const;
  return (
    <Page title="Budget" sub="2026-27, in ₹ lakh" actions={<Do variant="primary" label="Save budget" done="Budget saved" />}>
      <Card title="Plan and spent"><BarsChart x="h" data={b.map(([h, p, s]) => ({ h, p, s }))} series={[{ key: "p", label: "Planned" }, { key: "s", label: "Spent" }]} /></Card>
      <Card><Table right={[2]} head={["For", "Planned, ₹ lakh", "Spent", "Used"]} rows={b.map(([h, p, s]) => [h, <Input key="p" aria-label={`Budget for ${h}`} defaultValue={p} className="h-8 w-24" />, s, <div key="u" className="flex w-40 items-center gap-2"><Progress value={(s / p) * 100} tone={s / p > 0.9 ? "red" : "brand"} label={`${h} used`} /><span className="text-xs">{Math.round((s / p) * 100)}%</span></div>])} /></Card>
      <Joy title="Joy's note">Repairs have used 97% of the budget with 3 months left. Move ₹3 lakh from Labs and books, which is only half used.</Joy>
    </Page>
  );
}
function Payslip() {
  return (
    <Page title="Payslip" sub="December 2026" actions={<><Select aria-label="Staff member" options={staffList().slice(0, 8).map((s) => s.name)} className="h-9 w-44" /><Do icon={Send} label="Send to all staff" done="Payslips sent" /><PrintButton /></>}>
      <Paper {...SCHOOL} title="Payslip" no="December 2026" sign="Accounts office">
        <KV cols={3} items={[["Name", staffList()[0].name], ["Staff ID", "EMP-101"], ["Role", "Teacher"], ["Days worked", "24 of 25"], ["PAN", "ABCPS••••K"], ["Bank", "SBI ****3301"]]} />
        <div className="grid gap-4 sm:grid-cols-2"><PaperTable head={["Earned", "₹"]} rows={[["Basic", "42,000"], ["House rent", "8,400"], ["Travel", "1,600"]]} total={["Total", "52,000"]} /><PaperTable head={["Taken out", "₹"]} rows={[["Provident fund", "5,040"], ["Income tax", "1,200"], ["Professional tax", "200"]]} total={["Total", "6,440"]} /></div>
        <p className="rounded-xl bg-ink-50 p-3 text-base font-bold">Paid to bank: ₹45,560</p>
      </Paper>
    </Page>
  );
}
function PurchaseOrders() {
  return (
    <Page title="Purchase orders" sub="Ask, approve, order, receive" actions={<FormModal label="New order" icon={Plus} title="New purchase order" submit="Send for approval" done="Order sent to the principal" fields={[{ label: "Item", type: "select", options: ["Beakers 250 ml", "Cricket kit", "A4 paper reams"] }, { label: "How many", type: "number", required: true }, { label: "Supplier", type: "select", options: ["Raipur Scientific Co.", "Durg Sports", "EduMart Stationery"] }, { label: "Needed by", type: "date" }, { label: "Why", type: "textarea" }]} />}>
      <Card><Table badge={[5]} right={[3]} head={["Order", "Items", "Supplier", "Amount", "Due", "Status", ""]} rows={[["PO-214", "Beakers × 30", "Raipur Scientific Co.", "₹5,400", "28 Dec", "Pending"], ["PO-213", "A4 paper × 40", "EduMart Stationery", "₹9,600", "23 Dec", "Shipped"], ["PO-212", "Cricket kit × 2", "Durg Sports", "₹7,800", "20 Dec", "Delayed"], ["PO-209", "Smart board × 2", "Kwark Technologies", "₹1,84,000", "2 Dec", "Delivered"]].map((r, i) => [...r, i === 1 || i === 2 ? <Do key="r" size="sm" label="Received" done={`${r[0]} received · stock updated`} /> : ""])} /></Card>
    </Page>
  );
}
function Library() {
  return (
    <Page title="Library issue desk" sub="Scan the student card, then the book">
      <Split side={<Card title="Late books" action={<Badge tone="red">14</Badge>}><List items={people(4, 66).map((n, i) => [n, `${["Panchatantra", "Wings of Fire", "Atlas", "Science 9"][i]} · ${4 + i * 3} days late`, `₹${(4 + i * 3) * 2}`])} /><Do full size="sm" icon={Bell} label="Remind all" done="Reminders sent" /></Card>}>
        <Stats cols={3}><Stat label="Books" value="8,420" /><Stat label="With students" value="612" /><Stat label="Issued today" value="38" /></Stats>
        <Card title="Issue or return"><Form submit="Save" done="Book issued until 4 January" fields={[{ label: "Student card", placeholder: "Scan or type", required: true }, { label: "Book code", placeholder: "Scan or type", required: true }, { label: "What", type: "select", options: ["Issue", "Return", "Keep longer"] }, { label: "Return by", type: "date", defaultValue: "2027-01-04" }]} /></Card>
        <Card title="Today"><Table badge={[3]} head={["Student", "Book", "Time", "Status"]} rows={people(5, 39).map((n, i) => [n, ["Wings of Fire", "Beehive 9", "Malgudi Days", "Vedic Maths", "Panchatantra"][i], `10:${12 + i * 7}`, i % 2 ? "Returned" : "Out"])} /></Card>
      </Split>
    </Page>
  );
}

/* ---------------------------------------------------------------- Transport and hostel */
function RouteEditor() {
  const [stops, setStops] = useState(["Civic Centre", "Supela", "Power House", "Nehru Nagar", "Junwani"]);
  const move = (i: number, d: number) => { const n = [...stops]; [n[i], n[i + d]] = [n[i + d], n[i]]; setStops(n); };
  return (
    <Page title="Route editor" sub="Route 1 · CG-07-1234" actions={<Do variant="primary" label="Save route" done="Route saved · parents told" />}>
      <div className="grid gap-3 md:gap-4 xl:grid-cols-2">
        <Card title="Stops" action={<Button size="sm" icon={Plus} onClick={() => setStops([...stops, `New stop ${stops.length + 1}`])}>Add stop</Button>}><ol className="space-y-2">{stops.map((s, i) => <li key={i} className="flex items-center gap-2 rounded-xl border border-ink-200 p-2"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-xs font-bold text-brand-700">{i + 1}</span><Input aria-label={`Stop ${i + 1}`} value={s} onChange={(e) => setStops(stops.map((x, n) => n === i ? e.target.value : x))} className="h-8" /><span className="shrink-0 text-xs text-ink-600">7:{14 + i * 8} am</span><Button size="sm" variant="ghost" icon={ArrowUp} aria-label={`Move ${s} up`} disabled={!i} onClick={() => move(i, -1)} /><Button size="sm" variant="ghost" icon={ArrowDown} aria-label={`Move ${s} down`} disabled={i === stops.length - 1} onClick={() => move(i, 1)} /><Button size="sm" variant="ghost" icon={X} aria-label={`Remove ${s}`} disabled={stops.length < 3} onClick={() => setStops(stops.filter((_, n) => n !== i))} /></li>)}</ol></Card>
        <Stack><BusMap stops={["School", ...stops]} progress={0} height={280} label="Route 1" /><Stats cols={3}><Stat label="Distance" value={`${(stops.length * 3.1).toFixed(1)} km`} /><Stat label="Time" value={`${stops.length * 8 + 4} min`} /><Stat label="Seats used" value="38 / 42" /></Stats></Stack>
      </div>
    </Page>
  );
}
function Trips() {
  return (
    <Page title="Trip history" sub="Every trip, with delays and safety alerts" actions={<Button icon={Download}>Excel</Button>}>
      <Stats><Stat label="Trips this month" value="204" /><Stat label="On time" value="93%" tone="up" /><Stat label="Speed alerts" value="5" tone="warn" /><Stat label="SOS" value="0" /></Stats>
      <Card><Table search="Search bus or route" badge={[6]} href={(i) => `${A}/transport/${encodeURIComponent(ADM_VEHICLES[i % 5].id)}`} head={["Date", "Bus", "Route", "Trip", "Left", "Reached", "Status"]} rows={Array.from({ length: 10 }, (_, i) => [i < 5 ? "21 Dec" : "19 Dec", ADM_VEHICLES[i % 5].no, ADM_VEHICLES[i % 5].route, "Morning", `7:${10 + i}`, `7:${46 + i}`, i % 5 === 1 ? "Delayed" : "On time"])} /></Card>
    </Page>
  );
}
function Drivers() {
  return (
    <Page title="Drivers" sub="Licences, police checks and training" actions={<FormModal label="Add driver" icon={Plus} title="Add a driver" submit="Add driver" done="Driver added" fields={[{ label: "Name", required: true }, { label: "Phone", type: "tel", required: true }, { label: "Licence no.", required: true }, { label: "Licence ends", type: "date", required: true }, { label: "Bus", type: "select", options: ADM_VEHICLES.map((v) => v.no) }, { label: "Police check", type: "file" }]} />}>
      <Grid cols={3}>{ADM_VEHICLES.map((v, i) => <Card key={v.no}><Person name={v.driver} sub={`${v.no} · ${v.route}`} /><div className="mt-3"><KV items={[["Licence ends", ["Aug 2029", "12 Jan 2027", "Mar 2028", "Nov 2030", "Jun 2028"][i]], ["Police check", i === 3 ? "Due" : "Done"], ["Safe driving", `${[96, 81, 94, 88, 97][i]} / 100`], ["First aid", i % 2 ? "Not yet" : "Trained"]]} /></div>{i === 1 && <div className="mt-3"><Notice tone="amber" icon={AlertTriangle}>Licence ends in 22 days</Notice></div>}</Card>)}</Grid>
    </Page>
  );
}
function Beds() {
  const names = people(48, 300);
  const [sel, setSel] = useState<string | null>(null);
  return (
    <Page title="Room and bed map" sub="Tap a bed to see who is there" actions={<Seg label="Hostel" options={["Girls · Sarojini", "Boys · Tagore"]} />}>
      <Split side={<Card title={sel ?? "Choose a bed"}>{sel ? <Stack><KV cols={1} items={[["Student", sel.endsWith("Free") ? "Nobody yet" : sel.split(" · ")[1]], ["Fee", "Paid until March"], ["Home", "Bastar"]]} />{sel.endsWith("Free") ? <Do variant="primary" label="Give to next in line" done="Bed given · parent told" /> : <Do label="Move to another bed" done="Move request saved" />}</Stack> : <p className="text-sm text-ink-600">Green beds are free.</p>}</Card>}>
        {[1, 2].map((f) => <Card key={f} title={`Floor ${f}`}><div className="grid gap-3 sm:grid-cols-3">{Array.from({ length: 6 }, (_, r) => <div key={r} className="rounded-xl bg-ink-50 p-2.5"><p className="mb-2 text-xs font-bold">Room {f}0{r + 1}</p><div className="grid grid-cols-4 gap-1.5">{"ABCD".split("").map((b, j) => { const free = (f * 5 + r * 4 + j) % 13 === 0; const id = `${f}0${r + 1}-${b} · ${free ? "Free" : names[((f - 1) * 24 + r * 4 + j) % 48]}`; return <button key={b} type="button" aria-label={`Bed ${id}`} aria-pressed={sel === id} onClick={() => setSel(id)} className={cn("rounded-lg py-2 text-xs font-bold ring-1 ring-inset", free ? "bg-emerald-50 text-emerald-800 ring-emerald-300" : "bg-white text-ink-700 ring-ink-200", sel === id && "ring-2 ring-brand-500")}>{b}</button>; })}</div></div>)}</div></Card>)}
      </Split>
    </Page>
  );
}
function MessBilling() {
  return (
    <Page title="Mess billing" sub="December · ₹110 a day, days on leave are taken off" actions={<ConfirmButton variant="primary" label="Send bills" title="Send 312 mess bills?" text="Parents see them in the app and can pay online." confirm="Send" done="Mess bills sent" />}>
      <Stats><Stat label="To collect" value="₹9.86 L" /><Stat label="Paid" value="₹8.76 L" tone="up" /><Stat label="Late" value="₹1.10 L" tone="warn" /><Stat label="Leave days taken off" value="214" /></Stats>
      <Card><Table search="Search student" badge={[5]} right={[1, 2, 3, 4]} head={["Student", "Days", "Leave", "Extras", "Bill", "Status"]} rows={people(9, 300).map((n, i) => { const l = i % 4, x = (i % 3) * 40; return [n, 31 - l, l, inr(x), inr((31 - l) * 110 + x), i % 4 === 2 ? "Due" : "Paid"]; })} /></Card>
    </Page>
  );
}

/* ---------------------------------------------------------------- Messages, events, reports, settings */
function SentMessages() {
  return (
    <Page title="Sent messages" sub="Who got it, who read it" actions={<Button variant="primary" icon={Send} href={`${A}/messages`}>New message</Button>}>
      <Card><Table search="Search messages" right={[3, 4]} badge={[5]} head={["Message", "To", "Sent", "Got it", "Read", "Status"]} rows={[["Winter vacation from 25 December", "All parents", "21 Dec", "1,704 / 1,712", "82%", "Delivered"], ["Fee reminder", "148 parents", "20 Dec", "146 / 148", "71%", "Delivered"], ["PTM on 26 December", "Classes 9–12", "18 Dec", "612 / 618", "88%", "Delivered"], ["Bus route 2 is late", "40 parents", "17 Dec", "40 / 40", "95%", "Delivered"], ["Annual day passes", "All parents", "24 Dec, 9 am", "—", "—", "Scheduled"]]} /></Card>
      <Card title="8 parents did not get the last message"><List items={people(3, 72).map((n) => [n, "Phone number is not working", <Button key="b" size="sm" href={`${A}/students`}>Fix number</Button>])} /></Card>
    </Page>
  );
}
function Templates() {
  return (
    <Page title="Templates" sub="Ready messages in Hindi and English" actions={<FormModal label="New template" icon={Plus} title="New template" submit="Save" done="Template saved" fields={[{ label: "Name", required: true, full: true }, { label: "Message in English", type: "textarea", required: true, hint: "Use {student}, {class} and {amount}" }, { label: "Message in Hindi", type: "textarea" }]} />}>
      <Grid cols={3}>{[["Absent today", "{student} of {class} is absent today. Please tell us if you know why."], ["Fee reminder", "The fee of {amount} for {student} is due on {date}."], ["School closed", "School is closed tomorrow because of heavy rain. Stay safe."], ["PTM", "Please come to meet the teachers on {date}. Book a time in the app."], ["Well done", "{student} did very well this week! You can be proud."], ["Bus late", "Bus {bus} is about {minutes} minutes late today."]].map(([t, s]) => <Card key={t} title={t}><p className="min-h-[60px] text-sm text-ink-700">{s}</p><Button size="sm" className="mt-3" href={`${A}/messages`}>Use this</Button></Card>)}</Grid>
    </Page>
  );
}
function EventCalendar() {
  return (
    <Page title="School calendar" sub="Exams, holidays and events in one place" actions={<Button icon={Download}>Add to phone calendar</Button>}>
      <MonthCalendar title="January 2027" offset={4} events={{ ...HOLIDAYS, 9: [["Science fair", "green"]], 16: [["Sports day", "green"]], 29: [["Class 12 farewell", "violet"]] }} />
      <Card title="Later"><List icon={Calendar} items={[["Yearly exam", "1–15 March 2027", "Scheduled"], ["Results", "28 March 2027", "Scheduled"], ["New session", "1 April 2027", "Scheduled"]]} /></Card>
    </Page>
  );
}
function EventPage() {
  return (
    <Page title="Annual day" sub="Sunday 27 December · 5 pm · School ground" actions={<Do variant="primary" icon={Send} label="Remind parents" done="Reminder sent to 1,712 parents" />}>
      <Stats><Stat label="Coming" value="1,240" /><Stat label="Not coming" value="182" /><Stat label="No reply" value="290" tone="warn" /><Stat label="Budget used" value="₹1.8 L" note="of ₹2.5 L" /></Stats>
      <Split side={<Card title="Team"><Stack>{people(4, 83).map((n, i) => <Person key={n} name={n} sub={["In charge", "Stage", "Food", "Safety"][i]} />)}</Stack></Card>}>
        <Card title="Programme"><Timeline items={[{ time: "5:00 pm", title: "Welcome song", sub: "Class 6" }, { time: "5:20 pm", title: "Panthi dance", sub: "Class 8" }, { time: "5:45 pm", title: "Science play: Newton's apple", sub: "Class 9" }, { time: "6:30 pm", title: "Prizes" }]} /></Card>
        <Card title="To do"><ul className="space-y-2 text-sm">{["Book the sound system", "Print passes", "Ask buses to leave at 8 pm", "Water and first aid"].map((t, i) => <li key={t}><label className="flex items-center gap-2.5"><input type="checkbox" defaultChecked={i < 2} className="h-4 w-4 accent-brand-600" />{t}</label></li>)}</ul></Card>
      </Split>
    </Page>
  );
}
function ReportBuilder() {
  const [n, setN] = useState(0);
  return (
    <Page title="Report builder" sub="Make your own report in three choices">
      <Split side={<Card title="Set up"><FormFields fields={[{ label: "About", type: "select", options: ["Attendance", "Marks", "Fees", "Transport"], full: true }, { label: "Group by", type: "select", options: ["Class", "Teacher", "Subject"], full: true }, { label: "From", type: "date" }, { label: "To", type: "date" }]} /><Button full className="mt-4" variant="primary" onClick={() => setN(n + 1)}>Make report</Button></Card>}>
        <Card title="Attendance by class" action={n > 0 ? <Button size="sm" icon={Download}>Excel</Button> : undefined}>{n > 0 ? <BarsChart x="c" data={CLASSES.slice(0, 10).map((c, i) => ({ c, v: 88 + ((i * 5) % 10) }))} series={[{ key: "v", label: "Present %" }]} /> : <p className="py-12 text-center text-sm text-ink-600">Choose on the side, then press Make report.</p>}</Card>
      </Split>
    </Page>
  );
}
function DailyReport() {
  return (
    <Page title="Daily report" sub="Made every day at 4 pm" actions={<><Do icon={Send} label="Send to principal" done="Report sent" /><PrintButton /></>}>
      <Paper {...SCHOOL} title="Daily report" no="Monday 21 December 2026" sign="School admin">
        <KV cols={3} items={[["Students present", "2,012 of 2,140 (94%)"], ["Staff present", "96%"], ["Fees collected", "₹4,12,000"], ["Buses on time", "4 of 5"], ["Visitors", "17"], ["Admission enquiries", "9"]]} />
        <PaperTable head={["Class group", "Students", "Present", "%"]} rows={[["6 – 8", 820, 779, "95%"], ["9 – 10", 760, 707, "93%"], ["11 – 12", 560, 526, "94%"]]} total={["Total", "2,140", "2,012", "94%"]} />
        <div><p className="font-bold">What needs attention</p><ul className="ml-5 mt-1 list-disc space-y-1"><li>Bus CG-07-5521 was 14 minutes late.</li><li>S. Patel was on leave. All 5 periods were covered.</li><li>148 students have late fees.</li></ul></div>
      </Paper>
    </Page>
  );
}
function AdEarnings() {
  return (
    <Page title="Ad earnings" sub="Your school gets 30% of what ads in your parent app earn">
      <Stats><Stat label="This month" value="₹6,240" tone="up" /><Stat label="This year" value="₹41,800" /><Stat label="Next payout" value="₹6,240" note="5 Jan" /><Stat label="Views" value="1.4 L" /></Stats>
      <Grid cols={2}><Card title="Earned each month, ₹"><TrendChart x="m" data={MONTHS.map((m, i) => ({ m, v: [2100, 3400, 4800, 5600, 5900, 6240][i] }))} series={[{ key: "v", label: "₹" }]} /></Card><Card title="By type"><DonutChart data={[{ name: "Uniforms", value: 48 }, { name: "Books", value: 34 }, { name: "Shoes", value: 18 }]} /></Card></Grid>
      <Card title="Payouts"><Table badge={[3]} right={[1]} head={["Month", "Amount", "Bank", "Status"]} rows={[["December", "₹6,240", "HDFC ****4410", "Scheduled"], ["November", "₹5,900", "HDFC ****4410", "Paid"], ["October", "₹5,600", "HDFC ****4410", "Paid"]]} /></Card>
    </Page>
  );
}
function Branding() {
  const [c, setC] = useState("#4F46E5");
  const [n, setN] = useState("KV Durg");
  return (
    <Page title="Branding" sub="Your logo and colour in the app, on receipts and report cards" actions={<Do variant="primary" label="Save" done="Branding saved" />}>
      <Split side={<Card title="How it looks"><div className="overflow-hidden rounded-2xl ring-1 ring-ink-200"><div className="p-4 text-white" style={{ background: c }}><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/25 font-bold">{n.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span><p className="mt-2 font-display font-bold">{n || "School name"}</p></div><div className="space-y-2 bg-white p-4 text-sm"><p>Namaste, Sunita 🙏</p><span className="inline-block rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: c }}>Pay fees</span></div></div></Card>}>
        <Card><div className="grid gap-4 sm:grid-cols-2"><Field label="Name on the app"><Input value={n} onChange={(e) => setN(e.target.value)} /></Field><Field label="Web address" hint="Parents can sign in here"><Input defaultValue="kvdurg.aigurukul.in" /></Field></div><Field label="Main colour" className="mt-4"><div className="flex flex-wrap gap-2">{["#4F46E5", "#0E7490", "#047857", "#B45309", "#BE123C", "#6D28D9"].map((x) => <button key={x} type="button" aria-label={`Colour ${x}`} aria-pressed={c === x} onClick={() => setC(x)} className={cn("h-10 w-10 rounded-xl ring-offset-2", c === x && "ring-2 ring-ink-900")} style={{ background: x }} />)}</div></Field><div className="mt-4"><FormFields fields={[{ label: "Logo", type: "file", placeholder: "PNG with a clear background" }, { label: "Principal's signature", type: "file" }]} /></div></Card>
      </Split>
    </Page>
  );
}
function AcademicYear() {
  return (
    <Page title="Academic year" sub="Set dates once. Fees, exams and reports follow them.">
      <Split side={<Card title="Start next year"><Timeline items={[{ time: "March", title: "Publish results" }, { time: "28 March", title: "Promote students" }, { time: "30 March", title: "Approve new fees" }, { time: "1 April", title: "2027-28 starts" }]} /><Button full className="mt-3" href={`${A}/students/promote`}>Promote students</Button></Card>}>
        <Card title="2026-27" action={<Badge tone="green">Now</Badge>}><Form submit="Save dates" done="Dates saved" fields={[{ label: "Starts", type: "date", defaultValue: "2026-04-01" }, { label: "Ends", type: "date", defaultValue: "2027-03-31" }, { label: "Term 1 ends", type: "date", defaultValue: "2026-09-30" }, { label: "Term 2 ends", type: "date", defaultValue: "2027-03-31" }]} /></Card>
        <Card title="All years"><List items={[["2027-28", "Being prepared", "Draft"], ["2026-27", "Now", "Active"], ["2025-26", "2,040 students", "Closed"]]} /></Card>
      </Split>
    </Page>
  );
}
function Roles() {
  const roles = ["Admin", "Accountant", "Teacher", "Librarian", "Transport"];
  return (
    <Page title="Staff roles" sub="What each role can open" actions={<><FormModal label="New role" variant="secondary" icon={Plus} title="New role" submit="Add role" done="Role added" fields={[{ label: "Role name", required: true, full: true }]} /><Do variant="primary" label="Save" done="Roles saved" /></>}>
      <Card><Table pageSize={12} head={["Module", ...roles]} rows={["Students", "Staff", "Attendance", "Exams", "Fees", "Accounts", "Library", "Transport", "Messages", "Settings"].map((m, i) => [m, ...roles.map((r, j) => <Select key={r} aria-label={`${r} access to ${m}`} options={["Full", "See only", "None"]} defaultValue={j === 0 || (j === 1 && (i === 4 || i === 5)) || (j === 2 && (i === 2 || i === 3)) || (j === 3 && i === 6) || (j === 4 && i === 7) ? "Full" : i === 0 ? "See only" : "None"} className="h-8 w-28" />)])} /></Card>
      <Notice icon={Shield}>Every change here is written in the audit trail.</Notice>
      <Button icon={BookOpen} href={`${A}/accounts`}>Open audit trail</Button>
    </Page>
  );
}

const Receipt = () => <Page title="Receipt" sub="Sent to the parent on WhatsApp" actions={<><Button icon={Printer} href={`${A}/fees/collect`}>Collect another</Button><PrintButton /></>}><FeeReceipt /></Page>;

export const pages: Record<string, ComponentType> = {
  "students/import": ImportStudents, "students/promote": Promote, "students/id-cards": IdCards, "staff/register": StaffRegister, "staff/leave": LeaveCalendar,
  "admissions/application": Application, "admissions/form-builder": FormBuilder, "admissions/merit-list": Merit, "classes/subjects": SubjectsPage, "classes/seating": Seating,
  "timetable/builder": TtBuilder, "timetable/covers": Covers, "timetable/holidays": Holidays, "attendance/register": StudentRegister, "attendance/leave": StudentLeave,
  "exams/schedule": DateSheet, "exams/hall-seating": HallSeating, "exams/report-card": ReportCardPage, "exams/grading": Grading,
  "fees/collect": Collect, "fees/receipt": Receipt, "fees/structure": Structure, "fees/concessions": Concessions,
  "accounts/ledger": Ledger, "accounts/budget": Budget, "accounts/payslip": Payslip, "inventory/purchase-orders": PurchaseOrders, "inventory/library": Library,
  "transport/route-editor": RouteEditor, "transport/trips": Trips, "transport/drivers": Drivers, "hostel/beds": Beds, "hostel/billing": MessBilling,
  "messages/history": SentMessages, "messages/templates": Templates, "events/calendar": EventCalendar, "events/event": EventPage,
  "reports/builder": ReportBuilder, "reports/viewer": DailyReport, "ads/earnings": AdEarnings,
  "settings/branding": Branding, "settings/academic-year": AcademicYear, "settings/roles": Roles,
};
