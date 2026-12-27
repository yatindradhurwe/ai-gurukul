"use client";

import { ADM_EXAMS, ADM_EXPENSES, ADM_HOSTEL_WAITING, ADM_INVENTORY, ADM_PAYROLL, ADM_TCS, ADM_VEHICLES, recordHref } from "@ai-gurukul/utilities/sample/records";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, BedDouble, Bus, CalendarDays, Camera, CheckCircle2, ClipboardCheck, Download, FileSpreadsheet, FileText, IndianRupee, KeyRound, Mail, MapPin, MessageSquare, Plus, Printer, Receipt, Send, Settings, Shield, ShieldAlert, Sparkles, Upload, UserPlus, Users, Wrench } from "lucide-react";
import { Avatar, Badge, Button, Card, Chips, ConfirmButton, DataTable, DetailPage, Field, FormModal, GlassBadge, Grid, Hero, type FormField, Input, Joy, KV, Modal, Notice, PageHeader, Person, Progress, Rows, Segmented, Select, Stack, Stat, Stats, Tabs, Textarea, Timeline, Toggle, inr, useToast } from "@ai-gurukul/ui-components/ui";
import { BarsChart, DonutChart, LinesChart, TrendChart } from "@ai-gurukul/ui-components/charts";
import { CLASSES, MONTHS, SCHOOL_STUDENTS, SUBJECTS, people, staffList, stuId } from "@ai-gurukul/utilities/sample/mock";
import { detailHref } from "@ai-gurukul/utilities/details";
import { BusMap, TimetableGrid, statusTone } from "@ai-gurukul/ui-components/shared/widgets";

const STU = SCHOOL_STUDENTS;
const ADD_STUDENT: FormField[] = [
  { label: "Full name", required: true, full: true },
  { label: "Class", type: "select", options: CLASSES },
  { label: "Roll no.", placeholder: "e.g. 24" },
  { label: "Date of birth", type: "date", required: true },
  { label: "Gender", type: "select", options: ["Girl", "Boy", "Other"] },
  { label: "Parent name", required: true },
  { label: "Parent phone", type: "tel", placeholder: "98765 43210", required: true },
  { label: "Bus route", type: "select", options: ["No bus", "Route 1", "Route 2", "Route 3", "Route 4"] },
  { label: "Aadhaar (optional)", placeholder: "XXXX XXXX XXXX" },
  { label: "Address", type: "textarea" },
];

/* ------------------------------------------------------------------ Home */
function Home() {
  const steps = [
    ["Add classes and sections", true], ["Import students from Excel", true], ["Add teachers", true], ["Build the timetable", true],
    ["Set fee structure", true], ["Send sign-in slips to parents", false], ["Connect classroom cameras", false],
  ] as const;
  return (
    <Stack>
      <Hero eyebrow="KV Durg · Sunday 20 December 2026" title="Good afternoon, Anita" subtitle="Here is how your school is doing today." emoji="🏫" actions={<><Button variant="light" icon={Send} href="/school-admin/messages">Send notice</Button><Button variant="glass" icon={Download} href="/school-admin/reports/viewer">Daily report</Button></>} />
      <Notice tone="green" icon={ClipboardCheck}><span className="font-semibold">Attendance today: 94.2%.</span> 2,016 of 2,140 students present. All 14 classes marked by 9:12 am. 38 absence messages sent to parents.</Notice>
      <Stats cols={5}>
        <Stat label="Students" value="2,140" note="+18 admissions this month" tone="up" />
        <Stat label="Teachers present" value="62 / 66" note="4 on leave, covers arranged" />
        <Stat label="Fees collected" value="₹1.84 Cr" note="86% of this term" tone="up" />
        <Stat label="Fees overdue" value="₹12.6 L" note="148 students" tone="warn" />
        <Stat label="Syllabus covered" value="68%" note="On track for March exams" />
      </Stats>
      <Grid cols={3}>
        <div className="xl:col-span-2"><Joy action={<Button size="sm" href="/school-admin/reports/viewer">Full summary</Button>}>
          Attendance in <b>Class 9-B</b> dropped to 81% this week, mostly on Saturdays. <b>Science 10</b> is 2 chapters behind the plan; Mr. Patel has 3 extra periods free next week. 22 parents have not opened the app in a month; a WhatsApp reminder could help. Fee collection is 4% ahead of last year.
        </Joy></div>
        <Card title="Finish setting up" subtitle="5 of 7 done">
          <Progress value={71} label="Setup progress" />
          <ul className="mt-4 space-y-2 text-sm">
            {steps.map(([s, d]) => <li key={s} className="flex items-center gap-2">{d ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <span className="h-4 w-4 rounded-full border-2 border-ink-300" />}<span className={d ? "text-ink-600 line-through" : "font-medium text-ink-900"}>{s}</span></li>)}
          </ul>
        </Card>
      </Grid>
      <Grid cols={3}>
        <Card title="Attendance this week" className="xl:col-span-2">
          <BarsChart x="d" data={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => ({ d, s: [95, 94, 96, 93, 94, 88][i], t: [97, 98, 95, 97, 96, 94][i] }))} series={[{ key: "s", label: "Students %" }, { key: "t", label: "Teachers %" }]} />
        </Card>
        <Card title="Today">
          <Timeline items={[
            { time: "9:00", title: "Morning assembly", tone: "green" },
            { time: "11:00", title: "PTM for Class 10", sub: "Hall 2 · 86 parents confirmed" },
            { time: "1:30", title: "Bus 4 back on Route 2", sub: "Repair finished" , tone: "green"},
            { time: "3:00", title: "Staff meeting", sub: "Half-yearly results" },
          ]} />
        </Card>
      </Grid>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Students */
function Students() {
  const router = useRouter();
  const [imp, setImp] = useState(false);
  return (
    <Stack>
      <PageHeader title="Students" subtitle="2,140 students in 14 classes" actions={<><Button icon={Printer} href="/school-admin/students/id-cards">Sign-in slips</Button><Button icon={FileSpreadsheet} onClick={() => setImp(true)}>Import Excel</Button><FormModal label="Add student" icon={Plus} title="Add a student" subtitle="The parent gets the app sign-in code by SMS" submit="Add student" done="Student added" fields={ADD_STUDENT} /></>} />
      <Stats>
        <Stat label="Signed in to app" value="1,884" note="88% of students" tone="up" />
        <Stat label="Never signed in" value="256" note="Send slips or reminders" tone="warn" />
        <Stat label="Parents on app" value="1,712" note="80%" />
        <Stat label="Parent phone missing" value="31" tone="warn" />
      </Stats>
      <Card>
        <DataTable rows={STU} searchKeys={["name", "adm"]} searchPlaceholder="Search name or admission no." filter={{ key: "signin", options: ["Signed in", "Never"] }} onRowClick={(r) => router.push(detailHref("school-admin", "students", stuId(r.adm)))} pageSize={10}
          toolbar={<><Select aria-label="Class" options={["All classes", ...CLASSES]} className="h-8 w-36 text-[13px]" /><Button size="sm" icon={MessageSquare}>Remind parents</Button></>}
          columns={[
            { key: "name", label: "Student", render: (r) => <Person name={r.name} sub={r.adm} size={32} /> },
            { key: "cls", label: "Class" },
            { key: "attendance", label: "Attendance", align: "right", render: (r) => <span className={r.attendance < 75 ? "font-semibold text-red-700" : ""}>{r.attendance}%</span> },
            { key: "fee", label: "Fees", render: (r) => <Badge tone={statusTone(r.fee)}>{r.fee}</Badge> },
            { key: "signin", label: "App", render: (r) => <Badge tone={r.signin === "Never" ? "amber" : "green"}>{r.signin}</Badge> },
            { key: "parent", label: "Parent phone" },
          ]} />
      </Card>
      <Modal open={imp} onClose={() => setImp(false)} title="Import students from Excel" footer={<><Button onClick={() => setImp(false)}>Cancel</Button><Button variant="primary" onClick={() => setImp(false)}>Check file</Button></>}>
        <Stack>
          <div className="flex flex-col items-center rounded-xl border-2 border-dashed border-ink-300 p-8 text-center"><Upload className="h-8 w-8 text-ink-500" /><p className="mt-2 font-semibold">Drop your Excel or CSV file</p><p className="text-sm text-ink-600">One row per student. We check for duplicates before saving.</p><Button size="sm" className="mt-3">Choose file</Button></div>
          <Button variant="ghost" icon={Download}>Download the template</Button>
        </Stack>
      </Modal>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Staff */
function Staff() {
  const staff = staffList();
  const router = useRouter();
  return (
    <Stack>
      <PageHeader title="Staff" subtitle="Teachers and non-teaching staff, from joining to leaving" actions={<><Button icon={Download}>Export</Button><FormModal label="Add staff" icon={UserPlus} title="Add staff" submit="Add staff" done="Staff added" fields={[{ label: "Full name", required: true, full: true }, { label: "Role", type: "select", options: ["Teacher", "Counsellor", "Accountant", "Clerk", "Librarian", "Driver", "Peon", "Lab assistant"] }, { label: "Subject", type: "select", options: ["—", ...SUBJECTS] }, { label: "Phone", type: "tel", required: true }, { label: "Email", type: "email" }, { label: "Joining date", type: "date", required: true }, { label: "Monthly salary (₹)", type: "number" }, { label: "Qualification" }]} /></>} />
      <Stats><Stat label="Teachers" value="66" /><Stat label="Other staff" value="28" /><Stat label="Present today" value="88 / 94" tone="up" /><Stat label="Leave requests" value="3" tone="warn" /></Stats>
      <Tabs tabs={[
        { id: "all", label: "All staff", content: <Card><DataTable rows={staff} searchKeys={["name", "subject"]} filter={{ key: "role", options: ["Teacher", "Accountant", "Driver"] }} onRowClick={(r) => router.push(detailHref("school-admin", "staff", r.id))} columns={[
          { key: "name", label: "Name", render: (r) => <Person name={r.name} sub={r.role} size={32} /> }, { key: "subject", label: "Subject" }, { key: "joined", label: "Joined" },
          { key: "today", label: "Today", render: (r) => <Badge tone={statusTone(r.today)}>{r.today}</Badge> }, { key: "phone", label: "Phone" },
        ]} /></Card> },
        { id: "att", label: "Staff attendance", content: <Card title="December"><BarsChart x="w" data={["Wk 1", "Wk 2", "Wk 3"].map((w, i) => ({ w, p: [96, 94, 97][i] }))} series={[{ key: "p", label: "Present %" }]} height={200} /></Card> },
        { id: "leave", label: "Leave requests", count: 3, content: <Card><Rows items={people(3, 77).map((n, i) => ({ title: n, sub: ["Sick leave · 21–22 Dec", "Casual leave · 24 Dec", "Earned leave · 2–6 Jan"][i], right: <div className="flex gap-2"><Button size="sm">Decline</Button><Button size="sm" variant="primary">Approve</Button></div> }))} /></Card> },
      ]} />
    </Stack>
  );
}

/* ------------------------------------------------------------------ Admissions */
function Admissions() {
  const cols = [
    ["New enquiry", 14], ["Form submitted", 22], ["Documents check", 9], ["Test / interview", 6], ["Admitted", 41],
  ] as const;
  const names = people(14, 90);
  return (
    <Stack>
      <PageHeader title="Admissions" subtitle="Online admission forms for 2027-28 and transfer certificates" actions={<><Button icon={Send}>Share form link</Button><FormModal label="New admission" icon={Plus} title="New admission" subtitle="For session 2027-28" submit="Save admission" done="Admission saved" fields={[{ label: "Child name", required: true, full: true }, { label: "Class applying for", type: "select", options: CLASSES }, { label: "Date of birth", type: "date", required: true }, { label: "Parent name", required: true }, { label: "Parent phone", type: "tel", required: true }, { label: "Previous school" }, { label: "Stage", type: "select", options: ["New enquiry", "Form submitted", "Documents check", "Test / interview", "Admitted"] }, { label: "Documents", type: "file", placeholder: "Birth certificate, TC, photos" }]} /></>} />
      <Tabs tabs={[
        { id: "pipe", label: "Admission pipeline", content: (
          <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-2">
            {cols.map(([c, n], ci) => (
              <div key={c} className="w-64 shrink-0 rounded-xl bg-ink-100 p-3">
                <div className="mb-3 flex items-center justify-between px-1"><p className="text-sm font-semibold text-ink-800">{c}</p><Badge>{n}</Badge></div>
                <div className="space-y-2">
                  {names.slice(ci * 2, ci * 2 + 3).map((s, i) => (
                    <div key={s} className="rounded-lg border border-ink-200 bg-white p-3 shadow-card">
                      <Person name={s} sub={`For Class ${["6", "9", "11 Sci", "1", "LKG"][(ci + i) % 5]}`} size={28} />
                      <p className="mt-2 text-xs text-ink-500">Applied {12 + i + ci} Dec · {i % 2 ? "Fee paid" : "Fee pending"}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) },
        { id: "tc", label: "Transfer certificates", content: (
          <Card><DataTable rows={ADM_TCS} rowHref={(r) => recordHref("school-admin", "admissions", r.id)} columns={[
            { key: "n", label: "Student", render: (r) => <Person name={r.n} size={28} /> }, { key: "cls", label: "Class" }, { key: "reason", label: "Reason" },
            { key: "dues", label: "Dues", render: (r) => <span className={r.dues === "Clear" ? "text-emerald-700" : "text-red-700"}>{r.dues}</span> },
            { key: "status", label: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
          ]} /></Card>
        ) },
      ]} />
    </Stack>
  );
}

/* ------------------------------------------------------------------ Classes */
function Classes() {
  const t = people(14, 52);
  return (
    <Stack>
      <PageHeader title="Classes" subtitle="14 classes and sections, class teachers and who teaches what" actions={<FormModal label="Add section" icon={Plus} title="Add a section" submit="Add section" done="Section added" fields={[{ label: "Class", type: "select", options: ["6", "7", "8", "9", "10", "11", "12"] }, { label: "Section", placeholder: "e.g. C", required: true }, { label: "Stream", type: "select", options: ["—", "Science", "Commerce", "Arts"] }, { label: "Room", placeholder: "e.g. 115" }, { label: "Class teacher", type: "select", options: t }, { label: "Seats", type: "number", defaultValue: "40" }]} />} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {CLASSES.map((c, i) => (
          <Link key={c} href={detailHref("school-admin", "classes", c)} className="rounded-2xl bg-white p-4 text-left shadow-card ring-1 ring-ink-200/60 transition hover:-translate-y-0.5 hover:shadow-lift hover:ring-brand-200">
            <div className="flex items-center justify-between"><p className="font-display text-xl font-semibold">Class {c}</p><Badge tone={i % 5 === 3 ? "amber" : "green"}>{90 + (i % 7)}% today</Badge></div>
            <p className="mt-1 text-sm text-ink-600">{38 + (i % 8)} students · Room {101 + i}</p>
            <div className="mt-3 flex items-center gap-2 text-sm"><Person name={t[i]} sub="Class teacher" size={28} /></div>
            <div className="mt-3"><div className="mb-1 flex justify-between text-xs text-ink-600"><span>Syllabus</span><span>{55 + ((i * 7) % 30)}%</span></div><Progress value={55 + ((i * 7) % 30)} label="Syllabus" /></div>
          </Link>
        ))}
      </div>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Timetable */
function Timetable() {
  const [cover, setCover] = useState(false);
  const [cls, setCls] = useState("9-A");
  const { toast } = useToast();
  return (
    <Stack>
      <PageHeader title="Timetable" subtitle="Yearly timetable, teacher absence covers and short days" actions={<><Button icon={CalendarDays}>Short day</Button><Button variant="danger" icon={AlertTriangle} onClick={() => setCover(true)}>Teacher absent</Button><Button variant="primary" icon={Sparkles} href="/school-admin/timetable/builder">Auto-build timetable</Button></>} />
      <Notice tone="amber" icon={AlertTriangle}><b>S. Patel is on leave today.</b> 3 periods need cover. <button className="font-semibold underline" onClick={() => setCover(true)}>Arrange cover</button></Notice>
      <Card title={`Class ${cls}`} action={<Select aria-label="Class" options={CLASSES} value={cls} onChange={(e) => setCls(e.target.value)} className="h-9 w-32" />}>
        <TimetableGrid absentTeacher="S. Patel" onCell={(d, p, s, t) => toast(`${d} ${p}: ${s} with ${t}`)} />
        <p className="mt-3 text-xs text-ink-600">Click a period to swap or change the teacher. Clashes are checked automatically.</p>
      </Card>
      <Modal wide open={cover} onClose={() => setCover(false)} title="Cover for S. Patel · Monday" subtitle="Pick who takes each period" footer={<><Button onClick={() => setCover(false)}>Cancel</Button><Button variant="primary" onClick={() => { setCover(false); toast("Covers confirmed and teachers told"); }}>Confirm covers</Button></>}>
        <Stack>
          {[["P2 · 8:45", "Science, 9-A"], ["P4 · 10:30", "Science, 10-B"], ["P7 · 1:30", "Science, 8-A"]].map(([p, c], i) => (
            <div key={p} className="rounded-xl border border-ink-200 p-4">
              <div className="flex justify-between"><p className="font-semibold">{p}</p><p className="text-sm text-ink-600">{c}</p></div>
              <p className="mt-3 flex items-center gap-1 text-xs font-semibold text-brand-700"><Sparkles className="h-3.5 w-3.5" />Joy suggests</p>
              <div className="mt-2 space-y-2">
                {[[people(1, 40 + i)[0], "Free this period · teaches Science 8"], [people(1, 50 + i)[0], "Free · 2 covers this week"], ["Live class from KV Bilaspur", "Same chapter, live now"], ["AI avatar lesson", "Chapter 8 · 35 min"]].map(([n, s], j) => (
                  <label key={n} className="flex cursor-pointer items-center gap-3 rounded-lg border border-ink-200 px-3 py-2 text-sm has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50">
                    <input type="radio" name={`c${i}`} defaultChecked={j === 0} className="accent-brand-600" /><span className="min-w-0 flex-1"><span className="block font-medium">{n}</span><span className="text-xs text-ink-600">{s}</span></span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </Stack>
      </Modal>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Attendance */
function Attendance() {
  return (
    <Stack>
      <PageHeader title="Attendance" subtitle="Whole school today, face attendance review and uniform checks" actions={<><Button icon={Download} href="/school-admin/attendance/register">Monthly register</Button><Button variant="primary" icon={Send}>Message absent students&apos; parents</Button></>} />
      <Stats cols={5}>
        <Stat label="Present" value="2,016" note="94.2%" tone="up" /><Stat label="Absent" value="102" tone="down" /><Stat label="Late" value="22" />
        <Stat label="Marked by camera" value="9 classes" icon={Camera} /><Stat label="Parents told" value="102 / 102" tone="up" />
      </Stats>
      <Tabs tabs={[
        { id: "today", label: "Today by class", content: <Card><DataTable rows={CLASSES.map((c, i) => ({ c, total: 38 + (i % 8), present: 36 + (i % 8) - (i % 3), by: i % 3 === 0 ? "Camera" : "Teacher app", at: `9:${String(2 + i).padStart(2, "0")}` }))} columns={[
          { key: "c", label: "Class", render: (r) => <span className="font-medium text-ink-900">{r.c}</span> }, { key: "total", label: "Students", align: "right" }, { key: "present", label: "Present", align: "right" },
          { key: "pct", label: "%", render: (r) => { const p = Math.round((r.present / r.total) * 100); return <div className="flex w-36 items-center gap-2"><Progress value={p} tone={p < 90 ? "amber" : "green"} label="Attendance" /><span className="text-xs">{p}%</span></div>; } },
          { key: "by", label: "Marked by" }, { key: "at", label: "At" },
        ]} /></Card> },
        { id: "face", label: "Face attendance review", count: 6, content: (
          <Card title="Not matched with confidence" subtitle="Check these before attendance is final">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {people(6, 33).map((n, i) => (
                <div key={n} className="flex gap-3 rounded-xl border border-ink-200 p-3">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-ink-100 text-xs text-ink-500">Photo</div>
                  <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{n}?</p><p className="text-xs text-ink-600">Class {CLASSES[i + 4]} · {62 + i * 4}% match</p><div className="mt-2 flex gap-1.5"><Button size="sm" variant="success">Present</Button><Button size="sm">Not them</Button></div></div>
                </div>
              ))}
            </div>
          </Card>
        ) },
        { id: "uniform", label: "Uniform and ID card", content: (
          <Card><Rows items={[
            { icon: ShieldAlert, title: "Class 8-B: 4 students without ID card", sub: "Camera check at 8:05", right: <Button size="sm">Notify class teacher</Button> },
            { icon: ShieldAlert, title: "Class 11-Sci: 2 students not in uniform", sub: "Camera check at 8:10", right: <Button size="sm">Notify class teacher</Button> },
          ]} /></Card>
        ) },
        { id: "alerts", label: "Absence alerts", content: (
          <Card><div className="divide-y divide-ink-100">
            <Toggle defaultOn label="Message parents when a child is absent" sub="Sent at 9:30 am by WhatsApp and app" />
            <Toggle defaultOn label="Alert class teacher after 3 absences in a row" />
            <Toggle label="Call parents automatically after 5 absences" sub="Phone call in Hindi" />
          </div></Card>
        ) },
      ]} />
    </Stack>
  );
}

/* ------------------------------------------------------------------ Exams */
function Exams() {
  return (
    <Stack>
      <PageHeader title="Exams and results" subtitle="Exam calendar, report cards and marksheet archive" actions={<><Button icon={Printer} href="/school-admin/exams/report-card">Print report cards</Button><Button variant="primary" icon={Plus} href="/school-admin/exams/schedule">Schedule exam</Button></>} />
      <Grid cols={3}>
        <Card title="Exam calendar" className="xl:col-span-2">
          <DataTable rows={ADM_EXAMS} rowHref={(r) => recordHref("school-admin", "exams", r.id)} columns={[{ key: "e", label: "Exam", render: (r) => <span className="font-medium text-ink-900">{r.e}</span> }, { key: "cls", label: "Classes" }, { key: "from", label: "From" }, { key: "to", label: "To" }, { key: "marks", label: "Marks entry" }, { key: "status", label: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> }]} />
        </Card>
        <Card title="Half-yearly results"><DonutChart data={[{ name: "A1–A2", value: 412 }, { name: "B1–B2", value: 860 }, { name: "C1–C2", value: 640 }, { name: "D–E", value: 228 }]} height={150} center={{ value: "71%", label: "average" }} /></Card>
      </Grid>
      <Card title="Report cards" subtitle="Half-yearly 2026-27">
        <DataTable rows={CLASSES.map((c, i) => ({ c, ready: i % 6 !== 4, avg: 62 + ((i * 5) % 20), topper: people(1, i + 100)[0] }))} columns={[
          { key: "c", label: "Class" }, { key: "avg", label: "Average", align: "right", render: (r) => `${r.avg}%` }, { key: "topper", label: "Topper" },
          { key: "ready", label: "Status", render: (r) => r.ready ? <Badge tone="green">Ready</Badge> : <Badge tone="amber">2 marks missing</Badge> },
          { key: "a", label: "", render: () => <Button size="sm" icon={Download}>PDF</Button> },
        ]} />
      </Card>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Fees */
function Fees() {
  const [collect, setCollect] = useState(false);
  const { toast } = useToast();
  return (
    <Stack>
      <PageHeader title="Fees" subtitle="Fee structure, collection, receipts and GST invoices" actions={<><Button icon={Send}>Send reminders</Button><Button variant="primary" icon={IndianRupee} onClick={() => setCollect(true)}>Collect fee</Button></>} />
      <Stats cols={4}>
        <Stat label="Collected this term" value="₹1.84 Cr" note="86% of ₹2.14 Cr" tone="up" />
        <Stat label="Overdue" value="₹12.6 L" note="148 students" tone="warn" />
        <Stat label="Paid online" value="72%" note="UPI 61%, cards 11%" />
        <Stat label="Today" value="₹3.4 L" note="96 payments" />
      </Stats>
      <Tabs tabs={[
        { id: "coll", label: "Collection", content: (
          <Grid cols={3}>
            <Card title="Collection by month" className="xl:col-span-2"><TrendChart x="m" data={MONTHS.map((m, i) => ({ m, v: [42, 18, 12, 38, 22, 52][i] }))} series={[{ key: "v", label: "₹ lakh" }]} /></Card>
            <Card title="Overdue by class"><BarsChart horizontal x="c" height={260} data={["10-A", "9-B", "12-Com", "7-A", "11-Sci"].map((c, i) => ({ c, v: [2.4, 2.1, 1.8, 1.2, 0.9][i] }))} series={[{ key: "v", label: "₹ lakh" }]} /></Card>
          </Grid>
        ) },
        { id: "due", label: "Overdue", count: 148, content: (
          <Card><DataTable rows={STU.filter((s) => s.fee === "Due").map((s, i) => ({ ...s, amt: 18000 - (i % 3) * 4000, days: 5 + i * 3 }))} rowHref={(r) => recordHref("school-admin", "students", stuId(r.adm))} searchKeys={["name"]} columns={[
            { key: "name", label: "Student", render: (r) => <Person name={r.name} sub={`Class ${r.cls}`} size={28} /> }, { key: "amt", label: "Due", align: "right", render: (r) => inr(r.amt) },
            { key: "days", label: "Overdue", render: (r) => <Badge tone={r.days > 20 ? "red" : "amber"}>{r.days} days</Badge> }, { key: "parent", label: "Parent" },
            { key: "x", label: "", render: () => <Button size="sm" icon={MessageSquare}>Remind</Button> },
          ]} /></Card>
        ) },
        { id: "struct", label: "Fee structure", content: (
          <Card><DataTable rows={[
            { h: "Tuition", cls: "6 – 8", amt: 32000, gst: "Exempt", freq: "2 terms" }, { h: "Tuition", cls: "9 – 10", amt: 36000, gst: "Exempt", freq: "2 terms" }, { h: "Tuition", cls: "11 – 12", amt: 42000, gst: "Exempt", freq: "2 terms" },
            { h: "Transport", cls: "All", amt: 1200, gst: "Exempt", freq: "Monthly" }, { h: "Hostel and mess", cls: "All", amt: 6500, gst: "Exempt", freq: "Monthly" }, { h: "Uniform kit", cls: "All", amt: 2400, gst: "12% GST", freq: "Once" }, { h: "Activity fee", cls: "All", amt: 1500, gst: "18% GST", freq: "Yearly" },
          ]} columns={[{ key: "h", label: "Fee head", render: (r) => <span className="font-medium text-ink-900">{r.h}</span> }, { key: "cls", label: "Classes" }, { key: "amt", label: "Amount", align: "right", render: (r) => inr(r.amt) }, { key: "gst", label: "GST" }, { key: "freq", label: "How often" }]} /></Card>
        ) },
        { id: "inv", label: "GST invoices", content: (
          <Card><Rows items={["GST-2026-0918 · Activity fee · 12 students", "GST-2026-0917 · Uniform kit · Priya Sahu", "GST-2026-0916 · Uniform kit · Aarav Verma"].map((t, i) => ({ icon: Receipt, title: t, sub: `${18 - i} Dec 2026`, right: <Button size="sm" icon={Download}>PDF</Button> }))} /></Card>
        ) },
      ]} />
      <Modal open={collect} onClose={() => setCollect(false)} title="Collect fee" subtitle="A receipt is printed and sent to the parent on WhatsApp" footer={<><Button onClick={() => setCollect(false)}>Cancel</Button><Button variant="primary" icon={Printer} onClick={() => { setCollect(false); toast("Fee saved · receipt printed and sent"); }}>Save and print receipt</Button></>}>
        <Stack>
          <Field label="Student"><Input placeholder="Type name or admission no." defaultValue="Priya Sahu · 9-A" /></Field>
          <div className="rounded-xl border border-ink-200 p-4"><KV items={[["Term 2 tuition", "₹18,000"], ["Transport, Dec", "₹1,200"], ["Late fee", "₹200"], ["Total", "₹19,400"]]} /></div>
          <Field label="Paid by"><Select options={["Cash", "UPI", "Cheque", "Bank transfer", "Card"]} /></Field>
          <Field label="Reference"><Input placeholder="UPI ref or cheque no." /></Field>
        </Stack>
      </Modal>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Accounts */
function Accounts() {
  return (
    <Stack>
      <PageHeader title="Accounts and payroll" subtitle="Expenses, purchase orders, salaries, GST reports and Tally export" actions={<><Button icon={Download}>Export to Tally</Button><FormModal label="Add expense" icon={Plus} title="Add an expense" submit="Save expense" done="Expense saved" fields={[{ label: "What was it for", required: true, full: true }, { label: "Head", type: "select", options: ["Repairs", "Electricity", "Stationery", "Transport fuel", "Events", "Other"] }, { label: "Amount (₹)", type: "number", required: true }, { label: "Date", type: "date", required: true }, { label: "Paid by", type: "select", options: ["Cash", "UPI", "Cheque", "Bank transfer"] }, { label: "GST (₹)", type: "number" }, { label: "Vendor" }, { label: "Bill photo", type: "file", placeholder: "Bill or receipt" }]} /></>} />
      <Joy title="Joy checked the books">3 things need a look: a ₹48,000 electricity bill is 40% higher than usual; 2 purchase orders have no bill attached; payroll for December has one teacher paid twice in the draft.</Joy>
      <Tabs tabs={[
        { id: "exp", label: "Expenses", content: (
          <Grid cols={3}>
            <Card title="Spend by head, this year"><DonutChart data={[{ name: "Salaries", value: 184 }, { name: "Utilities", value: 22 }, { name: "Transport", value: 31 }, { name: "Maintenance", value: 14 }, { name: "Supplies", value: 9 }]} height={150} center={{ value: "₹2.6 Cr", label: "spent" }} /></Card>
            <Card title="Recent expenses" className="xl:col-span-2"><DataTable rows={ADM_EXPENSES} rowHref={(r) => recordHref("school-admin", "accounts", r.id)} columns={[{ key: "d", label: "Date" }, { key: "what", label: "What" }, { key: "head", label: "Head" }, { key: "amt", label: "Amount", align: "right", render: (r) => inr(r.amt) }, { key: "status", label: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> }]} /></Card>
          </Grid>
        ) },
        { id: "pay", label: "Payroll", content: (
          <Card title="December payroll" action={<Badge tone="amber">Draft</Badge>}>
            <DataTable rows={ADM_PAYROLL} rowHref={(r) => recordHref("school-admin", "staff", r.id)} columns={[
              { key: "n", label: "Staff", render: (r) => <Person name={r.n} size={28} /> }, { key: "basic", label: "Gross", align: "right", render: (r) => inr(r.basic) }, { key: "pf", label: "PF", align: "right", render: (r) => inr(r.pf) }, { key: "tds", label: "TDS", align: "right", render: (r) => inr(r.tds) }, { key: "net", label: "Net pay", align: "right", render: (r) => <b>{inr(r.net)}</b> },
            ]} />
            <div className="mt-4 flex justify-end gap-2"><Button icon={FileText} href="/school-admin/accounts/payslip">Payslips</Button><Button variant="primary">Approve payroll</Button></div>
          </Card>
        ) },
        { id: "gst", label: "GST reports", content: (
          <Card><KV cols={3} items={[["Taxable supplies, Nov", "₹4.2 L"], ["GST collected", "₹62,400"], ["Input credit", "₹18,900"], ["Net payable", "₹43,500"], ["GSTR-1 data", "Ready"], ["GSTR-3B data", "Ready"]]} /><div className="mt-4 flex gap-2"><Button icon={Download}>GSTR-1 Excel</Button><Button icon={Download}>GSTR-3B Excel</Button></div></Card>
        ) },
        { id: "audit", label: "Audit trail", content: (
          <Card><Timeline items={[{ time: "19 Dec 14:02", title: "Anita Verma exported fee report" }, { time: "19 Dec 11:40", title: "Fee waiver ₹2,000 for Rohan Yadav", sub: "Approved by Principal", tone: "amber" }, { time: "18 Dec 16:10", title: "Expense ₹64,200 approved", tone: "green" }]} /></Card>
        ) },
      ]} />
    </Stack>
  );
}

/* ------------------------------------------------------------------ Inventory */
function Inventory() {
  return (
    <Stack>
      <PageHeader title="Inventory" subtitle="Lab equipment, furniture, books, sports kit and stock alerts" actions={<FormModal label="Add item" icon={Plus} title="Add an item" submit="Add item" done="Item added to inventory" fields={[{ label: "Item name", required: true, full: true }, { label: "Category", type: "select", options: ["Lab equipment", "Furniture", "Books", "Sports kit", "IT", "Other"] }, { label: "Quantity", type: "number", required: true }, { label: "Unit cost (₹)", type: "number" }, { label: "Kept in", placeholder: "e.g. Physics lab" }, { label: "Alert when below", type: "number" }]} />} />
      <Stats><Stat label="Items tracked" value="4,812" /><Stat label="Low stock" value="7" tone="warn" /><Stat label="Out for repair" value="12" /><Stat label="Asset value" value="₹1.2 Cr" /></Stats>
      <Card><DataTable searchKeys={["item"]} filter={{ key: "where", options: ["Science lab", "Library", "Sports room", "Office"] }} rows={ADM_INVENTORY} rowHref={(r) => recordHref("school-admin", "inventory", r.id)} columns={[{ key: "item", label: "Item", render: (r) => <span className="font-medium text-ink-900">{r.item}</span> }, { key: "where", label: "Location" }, { key: "qty", label: "In stock", align: "right" }, { key: "min", label: "Minimum", align: "right" }, { key: "status", label: "Status", render: (r) => <Badge tone={r.status === "Low" ? "amber" : "green"}>{r.status === "Low" ? "Low stock" : "OK"}</Badge> }]} /></Card>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Transport */
function Transport() {
  const vehicles = [
    { no: "CG-07-1234", route: "Route 1", driver: "Ramesh Yadav", seats: "38 / 42", status: "On time", docs: "OK" },
    { no: "CG-07-5521", route: "Route 2", driver: "Sunil Netam", seats: "40 / 42", status: "Delayed", docs: "Insurance in 12 days" },
    { no: "CG-07-8810", route: "Route 3", driver: "Mahesh Sahu", seats: "31 / 32", status: "On time", docs: "OK" },
    { no: "CG-07-2290", route: "Route 4", driver: "Vinod Kashyap", seats: "28 / 32", status: "On time", docs: "Fitness overdue" },
    { no: "CG-07-6612", route: "Route 5", driver: "Ajay Dhruw", seats: "36 / 42", status: "On time", docs: "OK" },
  ];
  return (
    <Stack>
      <PageHeader title="Transport" subtitle="Buses, routes, drivers, live tracking, safety and maintenance" actions={<><Button icon={Download} href="/school-admin/transport/trips">Transport report</Button><FormModal label="Add vehicle" icon={Plus} title="Add a vehicle" submit="Add vehicle" done="Vehicle added" fields={[{ label: "Registration no.", placeholder: "CG-07-AB-1234", required: true }, { label: "Type", type: "select", options: ["Bus", "Mini bus", "Van"] }, { label: "Seats", type: "number", required: true }, { label: "Route", type: "select", options: ["Route 1", "Route 2", "Route 3", "Route 4", "Not set"] }, { label: "Driver", placeholder: "Driver name" }, { label: "Driver phone", type: "tel" }, { label: "Insurance valid till", type: "date" }, { label: "Fitness valid till", type: "date" }, { label: "GPS device ID", placeholder: "Optional" }]} /></>} />
      <Stats cols={5}>
        <Stat label="Buses running" value="6 / 6" icon={Bus} tone="up" /><Stat label="Students on buses" value="742" /><Stat label="Boarded this morning" value="728" note="14 absent" />
        <Stat label="Alerts today" value="2" note="1 speeding, 1 delay" tone="warn" /><Stat label="Transport fee due" value="₹86,400" />
      </Stats>
      <Tabs tabs={[
        { id: "live", label: "Live", content: (
          <Grid cols={3}>
            <Card title="Route 2 · CG-07-5521" subtitle="8 minutes late · 40 students on board" className="xl:col-span-2"><BusMap progress={0.62} label="CG-07-5521" height={300} /></Card>
            <Card title="Safety alerts">
              <Rows items={[
                { icon: AlertTriangle, title: "Speed 62 km/h on GE Road", sub: "Route 4 · 7:42 am · limit 50", right: <Badge tone="red">Speed</Badge> },
                { icon: MapPin, title: "Left the route near Supela", sub: "Route 2 · 7:51 am · road closed", right: <Badge tone="amber">Route</Badge> },
                { icon: Shield, title: "No SOS today", right: <Badge tone="green">OK</Badge> },
              ]} />
            </Card>
          </Grid>
        ) },
        { id: "veh", label: "Vehicles and drivers", content: (
          <Card><DataTable rows={ADM_VEHICLES} rowHref={(r) => recordHref("school-admin", "transport", r.id)} columns={[
            { key: "no", label: "Vehicle", render: (r) => <span className="font-mono font-semibold">{r.no}</span> }, { key: "route", label: "Route" }, { key: "driver", label: "Driver", render: (r) => <Person name={r.driver} size={28} /> },
            { key: "seats", label: "Seats used" }, { key: "status", label: "Now", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
            { key: "docs", label: "Documents", render: (r) => <Badge tone={r.docs === "OK" ? "green" : r.docs.includes("overdue") ? "red" : "amber"}>{r.docs}</Badge> },
          ]} /></Card>
        ) },
        { id: "routes", label: "Routes and stops", content: (
          <Grid cols={2}>
            {["Route 1 · Civic Centre", "Route 2 · Supela", "Route 3 · Nehru Nagar", "Route 4 · Bhilai 3"].map((r, i) => (
              <Card key={r} title={r} subtitle={`${8 + i} stops · ${120 + i * 9} students · ${32 + i * 4} min`} action={<Button size="sm">Edit</Button>}>
                <ol className="flex flex-wrap gap-2 text-xs">{["School", "Gate 1", "Market", "Temple chowk", "Colony", "Sector 6", "Water tank"].slice(0, 5 + (i % 3)).map((s, j) => <li key={s} className="rounded-full bg-ink-100 px-2.5 py-1 font-medium text-ink-700">{j + 1}. {s}</li>)}</ol>
              </Card>
            ))}
          </Grid>
        ) },
        { id: "req", label: "Parent requests", count: 4, content: (
          <Card><Rows items={people(4, 66).map((n, i) => ({ title: `${n} · ${["Change stop to Market", "Opt out from January", "Add younger sibling", "Change to Route 3"][i]}`, sub: `Requested ${15 + i} Dec`, right: <div className="flex gap-2"><Button size="sm">Decline</Button><Button size="sm" variant="primary">Approve</Button></div> }))} /></Card>
        ) },
        { id: "maint", label: "Maintenance and fuel", content: (
          <Grid cols={2}>
            <Card title="Service and repairs"><Rows items={[{ icon: Wrench, title: "CG-07-2290 · brake pads", sub: "Due 22 Dec", right: <Badge tone="amber">Due</Badge> }, { icon: Wrench, title: "CG-07-1234 · oil change", sub: "Done 12 Dec · ₹3,800", right: <Badge tone="green">Done</Badge> }]} /></Card>
            <Card title="Fuel this month" subtitle="Litres per bus"><BarsChart x="b" height={200} data={vehicles.map((v, i) => ({ b: v.route, l: [212, 240, 188, 176, 230][i] }))} series={[{ key: "l", label: "Litres" }]} /></Card>
          </Grid>
        ) },
      ]} />
    </Stack>
  );
}

/* ------------------------------------------------------------------ Hostel */
function Hostel() {
  return (
    <Stack>
      <PageHeader title="Hostel" subtitle="Hostels, rooms and beds, allotment, wardens and reports" actions={<><Button icon={Download} href="/school-admin/hostel/billing">Hostel report</Button><FormModal label="Allot bed" icon={Plus} title="Allot a bed" submit="Allot bed" done="Bed allotted" fields={[{ label: "Student", placeholder: "Name or admission no.", required: true, full: true }, { label: "Hostel", type: "select", options: ["Sarojini girls hostel", "Vivekanand boys hostel"] }, { label: "Room", type: "select", options: ["101", "102", "103", "201", "202"] }, { label: "Bed", type: "select", options: ["A", "B", "C", "D"] }, { label: "From", type: "date", required: true }, { label: "Mess plan", type: "select", options: ["Veg", "Non-veg", "Jain"] }]} /></>} />
      <Stats cols={5}><Stat label="Boarders" value="312" icon={BedDouble} /><Stat label="Beds free" value="28" /><Stat label="Roll call tonight" value="304 / 312" note="8 on out-pass" /><Stat label="In sick bay" value="2" tone="warn" /><Stat label="Mess fee due" value="₹1.1 L" /></Stats>
      <Grid cols={2}>
        {[["Boys hostel · Tagore", 180, 164, "Mr. Rakesh Singh"], ["Girls hostel · Sarojini", 160, 148, "Mrs. Meena Thakur"]].map(([n, cap, used, w]) => (
          <Card key={n as string} title={n as string} subtitle={`Warden: ${w}`}>
            <div className="mb-2 flex justify-between text-sm"><span>{used} of {cap} beds used</span><span>{Math.round(((used as number) / (cap as number)) * 100)}%</span></div>
            <Progress value={((used as number) / (cap as number)) * 100} label="Beds used" />
            <div className="mt-4 grid grid-cols-8 gap-1.5 sm:grid-cols-12">
              {Array.from({ length: 48 }, (_, i) => <span key={i} title={`Bed ${i + 1}`} className={`h-5 rounded ${i % 11 === 3 ? "bg-white ring-1 ring-ink-300" : i % 17 === 5 ? "bg-amber-300" : "bg-brand-500"}`} />)}
            </div>
            <p className="mt-2 text-xs text-ink-600">Blue: occupied · White: free · Amber: on leave</p>
          </Card>
        ))}
      </Grid>
      <Card title="Waiting for a bed"><DataTable rows={ADM_HOSTEL_WAITING} rowHref={(r) => recordHref("school-admin", "hostel", r.id)} columns={[{ key: "n", label: "Student", render: (r) => <Person name={r.n} size={28} /> }, { key: "cls", label: "Class" }, { key: "from", label: "Home district" }, { key: "since", label: "Waiting since" }, { key: "x", label: "", render: () => <Button size="sm" variant="primary">Allot</Button> }]} /></Card>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Messages */
function Messages() {
  const [aud, setAud] = useState("All parents");
  return (
    <Stack>
      <PageHeader title="Messages" subtitle="Announcements, SMS and WhatsApp broadcasts" />
      <Grid cols={3}>
        <Card title="New announcement" className="xl:col-span-2">
          <Stack>
            <Field label="Send to"><Chips options={["All parents", "Class 10 parents", "All staff", "Bus Route 2", "Boarders"]} value={aud} onChange={setAud} /></Field>
            <Field label="Title"><Input defaultValue="Winter vacation from 25 December" /></Field>
            <Field label="Message"><Textarea rows={5} defaultValue="Dear parents, school will be closed from 25 December to 1 January for winter vacation. Classes resume on 2 January." /></Field>
            <div className="flex flex-wrap items-center gap-4 text-sm"><label className="flex items-center gap-2"><input type="checkbox" defaultChecked className="accent-brand-600" />App</label><label className="flex items-center gap-2"><input type="checkbox" defaultChecked className="accent-brand-600" />WhatsApp</label><label className="flex items-center gap-2"><input type="checkbox" className="accent-brand-600" />SMS</label><label className="flex items-center gap-2"><input type="checkbox" defaultChecked className="accent-brand-600" />Translate to Hindi</label></div>
            <div className="flex justify-end gap-2"><Button href="/school-admin/messages/history">Schedule</Button><Button variant="primary" icon={Send}>Send to 1,712 parents</Button></div>
          </Stack>
        </Card>
        <Card title="Sent recently"><Rows items={[["PTM for Class 10 on Saturday", "Read by 82%"], ["Bus Route 2 delayed 15 min", "Read by 96%"], ["Half-yearly results published", "Read by 91%"], ["Fee due on 15 December", "Read by 77%"]].map(([t, s]) => ({ icon: Mail, title: t, sub: s }))} /></Card>
      </Grid>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Events */
function Events() {
  return (
    <Stack>
      <PageHeader title="Events" subtitle="Seminars, workshops and school events, free or ticketed" actions={<FormModal label="Create event" icon={Plus} title="Create an event" submit="Create event" done="Event created" fields={[{ label: "Event name", required: true, full: true }, { label: "Type", type: "select", options: ["Seminar", "Workshop", "Sports", "Cultural", "PTM"] }, { label: "For", type: "select", options: ["Whole school", "Parents", "Class 9–12", "Teachers"] }, { label: "Date", type: "date", required: true }, { label: "Time", type: "time" }, { label: "Venue", placeholder: "e.g. School hall" }, { label: "Ticket price (₹)", type: "number", placeholder: "0 for free" }, { label: "Details", type: "textarea" }]} />} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[["Annual day 2026", "27 Dec · School ground", "Free", 1840], ["Career seminar for Class 12", "9 Jan · Hall 1", "₹99", 212], ["Science exhibition", "18 Jan · Labs", "Free", 640], ["Parent workshop: exam stress", "25 Jan · Online", "₹49", 96]].map(([t, w, p, n], i) => (
          <Card key={t as string}><p className="text-xs font-semibold uppercase tracking-wide text-brand-700">{(w as string).split(" · ")[0]}</p><p className="mt-1 font-display text-lg font-semibold">{t}</p><p className="text-sm text-ink-600">{(w as string).split(" · ")[1]}</p><div className="mt-4 flex items-center justify-between text-sm"><Badge tone={p === "Free" ? "green" : "blue"}>{p}</Badge><span className="text-ink-600">{(n as number).toLocaleString("en-IN")} registered</span></div>{i === 1 && <p className="mt-2 text-xs text-ink-500">Ticket money is paid out like marketplace sales.</p>}</Card>
        ))}
      </div>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Reports */
function Reports() {
  return (
    <Stack>
      <PageHeader title="Reports" subtitle="Academic, attendance, activity and finance reports" actions={<Button variant="primary" icon={Download}>Download all</Button>} />
      <Grid cols={2}>
        <Card title="Average marks by subject"><BarsChart x="s" data={SUBJECTS.slice(0, 6).map((s, i) => ({ s: s.slice(0, 7), v: [64, 71, 74, 78, 69, 81][i] }))} series={[{ key: "v", label: "Average %" }]} /></Card>
        <Card title="App use by students"><TrendChart x="m" data={MONTHS.map((m, i) => ({ m, v: 52 + i * 7 }))} series={[{ key: "v", label: "% active weekly" }]} /></Card>
      </Grid>
      <Card title="Report library"><Rows items={["Class-wise result analysis", "Attendance register (monthly)", "Teacher workload", "Fee collection and dues", "Library issue register", "Transport usage", "Hostel occupancy"].map((t) => ({ icon: FileText, title: t, right: <div className="flex gap-2"><Button size="sm">PDF</Button><Button size="sm">Excel</Button></div> }))} /></Card>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Ads */
function Ads() {
  return (
    <Stack>
      <PageHeader title="Parent app ads" subtitle="See which sponsored cards parents of this school see" />
      <Notice icon={Shield}>Kwark approves every ad. Only student products are shown, only in the parent app. Ask Kwark about the ad-free plan if your school prefers no ads.</Notice>
      <div className="grid gap-4 md:grid-cols-3">
        {[["Ganesh Uniforms", "Winter blazers, Classes 1–12", "bg-sky-100"], ["StepRight Shoes", "Black school shoes, 20% off", "bg-amber-100"], ["Navneet Books", "Board practice papers", "bg-emerald-100"]].map(([b, t, c]) => (
          <Card key={b}><div className={`h-28 rounded-lg ${c}`} aria-hidden /><p className="mt-3 text-xs font-semibold text-ink-500">Sponsored</p><p className="font-semibold">{b}</p><p className="text-sm text-ink-600">{t}</p></Card>
        ))}
      </div>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Settings */
function SettingsScreen() {
  const [lang, setLang] = useState("English");
  return (
    <Stack>
      <PageHeader title="Settings" subtitle="School profile, academic year, languages, cameras and consent" actions={<Button variant="primary">Save</Button>} />
      <Tabs tabs={[
        { id: "school", label: "School", content: (
          <Card><div className="grid gap-4 md:grid-cols-2">
            <Field label="School name"><Input defaultValue="Kendriya Vidyalaya Durg" /></Field><Field label="UDISE code"><Input defaultValue="22050112304" /></Field>
            <Field label="Board"><Select options={["CBSE", "CGBSE", "ICSE"]} /></Field><Field label="Academic year"><Select options={["2026-27", "2027-28"]} /></Field>
            <Field label="School timing"><Input defaultValue="8:00 am – 2:30 pm" /></Field><Field label="Working Saturdays"><Select options={["All", "1st and 3rd", "None"]} /></Field>
            <Field label="App language default"><Segmented label="Language" options={["English", "हिंदी", "छत्तीसगढ़ी"]} value={lang} onChange={setLang} /></Field>
          </div></Card>
        ) },
        { id: "cam", label: "Cameras and consent", content: (
          <Grid cols={2}>
            <Card title="Camera features"><div className="divide-y divide-ink-100">
              <Toggle defaultOn label="Face attendance" sub="Only for students with parent consent" />
              <Toggle defaultOn label="Attention tracking during lessons" sub="Scores only, no video saved" />
              <Toggle label="Uniform and ID card check" />
              <Toggle defaultOn label="Hide student names on the board" />
            </div></Card>
            <Card title="Parent consent"><Stack><div className="flex justify-between text-sm"><span>Consent given</span><b>1,996 of 2,140</b></div><Progress value={93} tone="green" label="Consent" /><Rows items={[{ title: "Declined", right: "44" }, { title: "Not answered", right: "100" }]} /><Button icon={Send}>Remind parents who haven&apos;t answered</Button></Stack></Card>
          </Grid>
        ) },
        { id: "roles", label: "Staff access", content: <Card><Rows items={[["Principal", "Everything, approves fee waivers"], ["Accountant", "Fees, accounts, payroll"], ["Counsellor", "Enquiries, leads, admissions and registration"], ["Transport manager", "Transport only"], ["Warden", "Hostel only"], ["Teacher", "Own classes"]].map(([t, s]) => ({ icon: Users, title: t, sub: s, right: <Button size="sm">Edit</Button> }))} /></Card> },
        { id: "int", label: "Integrations", content: <Card><Rows items={[["Payment gateway", "Razorpay · connected"], ["WhatsApp Business", "Connected · 1,712 parents"], ["Tally", "Export ready"], ["Classroom cameras", "9 rooms connected"]].map(([t, s]) => ({ icon: Settings, title: t, sub: s, right: <Badge tone="green">On</Badge> }))} /></Card> },
      ]} />
    </Stack>
  );
}

/* ------------------------------------------------------------------ Detail pages */
function StudentDetail({ id }: { id: string }) {
  const s = STU.find((x) => stuId(x.adm) === id)!;
  const parentName = "Sunita " + s.name.split(" ")[1];
  return (
    <DetailPage
      back={{ href: "/school-admin/students", label: "All students" }}
      title={s.name}
      subtitle={`Class ${s.cls} · Roll ${s.roll} · ${s.adm}`}
      avatar={<Avatar name={s.name} size={56} />}
      badges={<><GlassBadge>Fees: {s.fee}</GlassBadge><GlassBadge>App: {s.signin}</GlassBadge><GlassBadge>Day scholar</GlassBadge></>}
      actions={<>
        <ConfirmButton label="Reset sign-in" icon={KeyRound} variant="glass" title={`Reset sign-in for ${s.name}?`} text="A new sign-in slip is made and the parent gets the code by SMS." confirm="Reset" done="Sign-in reset and parent told" />
        <FormModal label="Edit" variant="light" title={`Edit ${s.name}`} submit="Save changes" done="Student updated" fields={[{ label: "Full name", defaultValue: s.name, required: true }, { label: "Class", type: "select", options: CLASSES, defaultValue: s.cls }, { label: "Roll no.", defaultValue: s.roll }, { label: "Date of birth", type: "date", defaultValue: "2011-03-14" }, { label: "Parent name", defaultValue: parentName }, { label: "Parent phone", type: "tel", defaultValue: s.parent }, { label: "Address", type: "textarea", defaultValue: "Ward 12, Power House, Bhilai" }]} />
      </>}
      stats={[["Attendance", `${s.attendance}%`], ["Average score", `${s.score}%`], ["Fees", s.fee === "Due" ? "₹18,000 due" : "All paid"], ["Bus", s.route]]}
    >
      <Tabs tabs={[
        { id: "p", label: "Profile", content: (
          <Grid cols={2}>
            <Card title="Student"><KV items={[["Admission no.", s.adm], ["Class", s.cls], ["Roll", s.roll], ["Date of birth", "14 Mar 2011"], ["Blood group", "B+"], ["Aadhaar", "XXXX XXXX 4821"], ["Hostel", "Day scholar"], ["Bus", s.route]]} /></Card>
            <Card title="Parent"><KV items={[["Parent", parentName], ["Phone", s.parent], ["Parent app", s.signin === "Never" ? "Not installed" : "Active"], ["Address", "Ward 12, Power House, Bhilai"]]} /></Card>
          </Grid>
        ) },
        { id: "a", label: "Attendance", content: (
          <Stack>
            <Stats cols={3}><Stat label="This month" value={`${s.attendance}%`} /><Stat label="Absent days" value="3" /><Stat label="Late" value="1" /></Stats>
            <Card title="Attendance by month"><LinesChart x="m" data={MONTHS.map((m, i) => ({ m, a: Math.min(100, s.attendance - 4 + i * 2) }))} series={[{ key: "a", label: "Attendance %" }]} domain={[60, 100]} height={220} /></Card>
          </Stack>
        ) },
        { id: "m", label: "Marks", content: (
          <Card><DataTable rows={SUBJECTS.slice(0, 5).map((x, i) => ({ s: x, ut: 14 + i, hy: 58 + i * 6, grade: ["B1", "A2", "B2", "A1", "B1"][i] }))} columns={[{ key: "s", label: "Subject" }, { key: "ut", label: "Unit test /20", align: "right" }, { key: "hy", label: "Half-yearly /80", align: "right" }, { key: "grade", label: "Grade" }]} /></Card>
        ) },
        { id: "f", label: "Fees", content: (
          <Card><Rows items={[{ title: "Term 1 tuition", sub: "Paid 12 Jul", right: <Badge tone="green">₹18,000</Badge> }, { title: "Term 2 tuition", sub: "Due 15 Dec", right: <Badge tone={s.fee === "Due" ? "amber" : "green"}>₹18,000</Badge> }, { title: "Transport, Dec", sub: s.route, right: <Badge tone="green">₹1,200</Badge> }]} /></Card>
        ) },
      ]} />
    </DetailPage>
  );
}

function StaffDetail({ id }: { id: string }) {
  const m = staffList().find((x) => x.id === id)!;
  const teacher = m.role === "Teacher";
  return (
    <DetailPage
      back={{ href: "/school-admin/staff", label: "All staff" }}
      title={m.name}
      subtitle={`${m.role}${teacher ? ` · ${m.subject}` : ""} · ${m.id}`}
      avatar={<Avatar name={m.name} size={56} />}
      badges={<><GlassBadge>Today: {m.today}</GlassBadge><GlassBadge>Joined {m.joined}</GlassBadge></>}
      actions={<FormModal label="Edit" variant="light" title={`Edit ${m.name}`} submit="Save changes" done="Staff record updated" fields={[{ label: "Full name", defaultValue: m.name, required: true }, { label: "Role", type: "select", options: ["Teacher", "Counsellor", "Accountant", "Clerk", "Librarian", "Driver", "Peon", "Lab assistant"], defaultValue: m.role }, { label: "Subject", type: "select", options: ["—", ...SUBJECTS], defaultValue: m.subject }, { label: "Phone", type: "tel", defaultValue: m.phone }]} />}
      stats={[["Attendance this year", "96%"], ["Leave left", "9 days"], ["Monthly salary", inr(teacher ? 48500 : 24000)], [teacher ? "Periods a week" : "Shift", teacher ? "28" : "8 am – 4 pm"]]}
    >
      <Grid cols={2}>
        <Card title="Details"><KV items={[["Staff ID", m.id], ["Role", m.role], ["Subject", m.subject], ["Joined", m.joined], ["Phone", m.phone], ["Qualification", teacher ? "M.Sc., B.Ed." : "Graduate"]]} /></Card>
        <Card title="Recent leave"><Timeline items={[{ time: "2–3 Dec", title: "Casual leave", sub: "Approved", tone: "green" }, { time: "14 Nov", title: "Sick leave", sub: "Approved", tone: "green" }, { time: "24 Dec", title: "Casual leave", sub: "Waiting for approval", tone: "amber" }]} /></Card>
        {teacher && <Card title="Classes taught" className="lg:col-span-2"><Rows items={["9-A", "9-B", "10-B"].map((c, i) => ({ title: `Class ${c} · ${m.subject}`, sub: `${6 - i} periods a week`, right: <Badge tone="green">{70 + i * 4}% avg.</Badge> }))} /></Card>}
      </Grid>
    </DetailPage>
  );
}

function ClassDetail({ id }: { id: string }) {
  const i = CLASSES.indexOf(id);
  const t = people(14, 52);
  const kids = STU.filter((s) => s.cls === id);
  const list = kids.length ? kids : STU.slice(0, 8);
  return (
    <DetailPage
      back={{ href: "/school-admin/classes", label: "All classes" }}
      title={`Class ${id}`}
      subtitle={`Room ${101 + i} · Class teacher ${t[i]}`}
      avatar={<span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 font-display text-lg font-bold ring-1 ring-white/30">{id}</span>}
      badges={<GlassBadge>{90 + (i % 7)}% present today</GlassBadge>}
      actions={<FormModal label="Add student" icon={Plus} variant="light" title={`Add a student to ${id}`} submit="Add student" done="Student added" fields={ADD_STUDENT} />}
      stats={[["Students", 38 + (i % 8)], ["Syllabus done", `${55 + ((i * 7) % 30)}%`], ["Average score", `${64 + (i % 9)}%`], ["Fees due", `${3 + (i % 5)} students`]]}
    >
      <Tabs tabs={[
        { id: "sub", label: "Subjects and teachers", content: <Card><DataTable rows={SUBJECTS.map((s, j) => ({ s, t: t[(j + 3) % t.length], periods: [7, 6, 6, 5, 6, 3, 2][j], done: 50 + j * 6 }))} columns={[{ key: "s", label: "Subject" }, { key: "t", label: "Teacher", render: (r) => <Person name={r.t} size={28} /> }, { key: "periods", label: "Periods / week", align: "right" }, { key: "done", label: "Syllabus", render: (r) => <div className="w-28"><Progress value={r.done} label="Syllabus" /></div> }]} /></Card> },
        { id: "stu", label: "Students", count: list.length, content: <Card><Rows items={list.map((s) => ({ title: <Link href={detailHref("school-admin", "students", stuId(s.adm))} className="hover:text-brand-700 hover:underline">{s.name}</Link>, sub: `Roll ${s.roll} · ${s.attendance}% attendance`, right: <Badge tone={statusTone(s.fee)}>{s.fee}</Badge> }))} /></Card> },
        { id: "tt", label: "Timetable", content: <Card><TimetableGrid compact /></Card> },
      ]} />
    </DetailPage>
  );
}

export const screens = {
  "": Home, students: Students, staff: Staff, admissions: Admissions, classes: Classes, timetable: Timetable, attendance: Attendance,
  exams: Exams, fees: Fees, accounts: Accounts, inventory: Inventory, transport: Transport, hostel: Hostel, messages: Messages,
  events: Events, reports: Reports, ads: Ads, settings: SettingsScreen,
};

export const details = { students: StudentDetail, staff: StaffDetail, classes: ClassDetail };
