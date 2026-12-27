"use client";

import { SA_AFFILIATES, SA_BOOKS, SA_COUPONS, SA_DATA_REQUESTS, SA_DEVICES, SA_LOG, SA_PAYOUTS, SA_REFUNDS, SA_SELLERS, SA_TEMPLATES, SA_USERS, recordHref } from "@ai-gurukul/utilities/sample/records";
import { useRouter } from "next/navigation";
import { AlertTriangle, BookOpen, Bot, Building2, Camera, CheckCircle2, Cloud, Database, Download, FileUp, Globe, HardDrive, KeyRound, Lock, MessageSquare, Phone, Plus, Radio, RefreshCw, School, Send, Server, Shield, Smartphone, Upload, Users, Wifi } from "lucide-react";
import { Badge, Button, Card, ConfirmButton, DataTable, DetailPage, Field, FormModal, GlassBadge, Grid, Hero, type FormField, Input, Joy, KV, Notice, PageHeader, Person, Progress, Rows, Select, Stack, Stat, Stats, Tabs, Timeline, Toggle, inr, type Column } from "@ai-gurukul/ui-components/ui";
import { BarsChart, DonutChart, TrendChart } from "@ai-gurukul/ui-components/charts";
import { CHAPTERS_SCI9, MARKET_COURSES, MONTHS, SCHOOLS, people } from "@ai-gurukul/utilities/sample/mock";
import { detailHref } from "@ai-gurukul/utilities/details";
import { statusTone } from "@ai-gurukul/ui-components/shared/widgets";

const ADD_SCHOOL: FormField[] = [
  { label: "School name", placeholder: "e.g. Govt. HSS Arang", required: true, full: true },
  { label: "Board", type: "select", options: ["CGBSE", "CBSE", "ICSE", "State other"] },
  { label: "District", type: "select", options: ["Raipur", "Durg", "Bilaspur", "Korba", "Bastar"] },
  { label: "UDISE code", placeholder: "11-digit code", required: true },
  { label: "Plan", type: "select", options: ["Pilot", "School plan", "Ad-free plan"] },
  { label: "Students (approx.)", type: "number", placeholder: "e.g. 1200" },
  { label: "Licence ends", type: "date" },
  { label: "School admin email or phone", placeholder: "admin@school.in", hint: "They get a sign-in link to finish setup", required: true, full: true },
];
const addSchool = (variant: "primary" | "light" = "primary") => (
  <FormModal label="Add school" icon={Plus} variant={variant} title="Add a school" subtitle="The school admin gets a link to finish setup" fields={ADD_SCHOOL} submit="Create school" done="School created" />
);

/* ------------------------------------------------------------------ Overview */
function Overview() {
  return (
    <Stack>
      <Hero eyebrow="Sunday 20 December 2026" title="Platform overview" subtitle="All schools and the marketplace, in one place." emoji="🛰️" actions={<>{addSchool("light")}<Button variant="glass" icon={Download}>Export</Button></>} />
      <Stats cols={5}>
        <Stat label="Schools live" value="1,248" note="+36 this month" tone="up" icon={School} />
        <Stat label="Students" value="9.4 L" note="6.1 L active this week" icon={Users} />
        <Stat label="Online right now" value="2.86 L" note="Peak today 4.1 L at 11:20" icon={Radio} />
        <Stat label="AI answers today" value="6.8 L" note="31% from answer cache" icon={Bot} />
        <Stat label="Revenue, December" value="₹1.42 Cr" note="Licences, marketplace, ads, shop" tone="up" />
      </Stats>
      <Grid cols={3}>
        <Card title="Revenue by stream" subtitle="Last 6 months, ₹ lakh" className="xl:col-span-2">
          <BarsChart
            x="m" stacked
            data={MONTHS.map((m, i) => ({ m, lic: 62 + i * 4, mkt: 18 + i * 3.4, ads: 3 + i * 0.9, shop: 2 + i * 1.1 }))}
            series={[{ key: "lic", label: "School licences" }, { key: "mkt", label: "Marketplace" }, { key: "ads", label: "Ads" }, { key: "shop", label: "Parent Shop" }]}
          />
        </Card>
        <Card title="Waiting for you" action={<Badge tone="amber">14</Badge>}>
          <Rows items={[
            { icon: BookOpen, title: "6 courses to review", sub: "Oldest waiting 2 days", right: <Button size="sm">Open</Button> },
            { icon: AlertTriangle, title: "9 ads to approve", sub: "2 flagged by AI check", right: <Button size="sm">Open</Button> },
            { icon: Building2, title: "5 sellers to verify", sub: "GST and bank KYC", right: <Button size="sm">Open</Button> },
            { icon: FileUp, title: "1 textbook needs teacher review", sub: "Science 9, Hindi medium", right: <Button size="sm">Open</Button> },
          ]} />
        </Card>
      </Grid>
      <Grid cols={3}>
        <Card title="System health" action={<Badge tone="green">All services up</Badge>}>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {[["API p95", "182 ms"], ["Error rate", "0.04%"], ["AI gateway", "Healthy"], ["Video CDN", "99.98%"], ["DB primary", "Mumbai"], ["Standby", "Hyderabad"]].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-ink-50 p-3"><p className="text-xs text-ink-600">{k}</p><p className="font-semibold text-ink-900">{v}</p></div>
            ))}
          </div>
        </Card>
        <Card title="Schools needing attention" className="xl:col-span-2" pad>
          <DataTable
            pageSize={4}
            columns={[
              { key: "name", label: "School", render: (r) => <span className="font-medium text-ink-900">{r.name as string}</span> },
              { key: "district", label: "District" },
              { key: "issue", label: "Issue" },
              { key: "status", label: "Status", render: (r) => <Badge tone={statusTone(r.status as string)}>{r.status as string}</Badge> },
            ]}
            rows={[
              { name: "Saraswati Shishu Mandir", district: "Bastar", issue: "Licence suspended, fees unpaid", status: "Suspended" },
              { name: "Sunrise Public School", district: "Bilaspur", issue: "Renews in 9 days", status: "Renewal due" },
              { name: "Govt. HSS Abhanpur", district: "Raipur", issue: "Only 38% of students signed in", status: "Review" },
              { name: "KV Bilaspur", district: "Bilaspur", issue: "4 cameras offline for 2 days", status: "Review" },
            ]}
          />
        </Card>
      </Grid>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Institutes */
type SchoolRow = (typeof SCHOOLS)[number];
function Institutes() {
  const router = useRouter();
  const cols: Column<SchoolRow>[] = [
    { key: "name", label: "School", render: (r) => <div><p className="font-medium text-ink-900">{r.name}</p><p className="text-xs text-ink-500">{r.code}</p></div> },
    { key: "board", label: "Board" },
    { key: "district", label: "District" },
    { key: "plan", label: "Plan" },
    { key: "students", label: "Students", align: "right", render: (r) => r.students.toLocaleString("en-IN") },
    { key: "modules", label: "Modules on", render: (r) => `${r.modules} of 12` },
    { key: "ends", label: "Licence ends" },
    { key: "status", label: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
  ];
  return (
    <Stack>
      <PageHeader title="Institutes and licences" subtitle="Add schools, manage plans and turn modules on or off for each school" actions={<><Button icon={Upload} href="/super-admin/institutes/import">Import schools</Button>{addSchool()}</>} />
      <Stats>
        <Stat label="Schools" value="1,248" note="12 on pilot" />
        <Stat label="Renewals in 30 days" value="41" note="₹38.2 L to collect" tone="warn" />
        <Stat label="Ad-free plan" value="96" note="7.7% of schools" />
        <Stat label="Billing this year" value="₹6.8 Cr" note="92% collected" tone="up" />
      </Stats>
      <Card>
        <DataTable columns={cols} rows={SCHOOLS} searchKeys={["name", "code", "district"]} searchPlaceholder="Search school or code" filter={{ key: "status", options: ["Active", "Pilot", "Renewal due", "Suspended"] }} onRowClick={(r) => router.push(detailHref("super-admin", "institutes", r.code))} toolbar={<Button size="sm" icon={Download}>Excel</Button>} />
      </Card>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Users and roles */
function UsersRoles() {
  const perms = ["View students", "Edit students", "Collect fees", "See finance reports", "Edit timetable", "Approve content", "Manage devices", "View camera insights", "Export data"];
  const roles = ["School admin", "Principal", "Teacher", "Accountant", "Transport manager", "Warden"];
  return (
    <Stack>
      <PageHeader title="Users and roles" subtitle="Admins, principals and government officers, and what each role can do" actions={<FormModal label="Invite user" icon={Plus} title="Invite a user" subtitle="They get a sign-in link by SMS and email" submit="Send invite" done="Invite sent" fields={[{ label: "Full name", required: true, full: true }, { label: "Phone", type: "tel", placeholder: "98765 43210", required: true }, { label: "Email", type: "email", placeholder: "name@school.in" }, { label: "Role", type: "select", options: ["School admin", "Principal", "Government officer", "Kwark ops", "Content reviewer"] }, { label: "School or office", type: "select", options: SCHOOLS.map((x) => x.name) }]} />} />
      <Tabs tabs={[
        { id: "people", label: "People", count: 3842, content: (
          <Card><DataTable rows={SA_USERS} rowHref={(r) => recordHref("super-admin", "users", r.id)} searchKeys={["name", "scope"]} filter={{ key: "role", options: ["School admin", "Principal", "District officer"] }} columns={[
            { key: "name", label: "Name", render: (r) => <Person name={r.name} sub={r.role} /> },
            { key: "scope", label: "Access to" },
            { key: "last", label: "Last sign-in" },
            { key: "mfa", label: "Two-step sign-in", render: (r) => r.mfa ? <Badge tone="green">On</Badge> : <Badge tone="amber">Off</Badge> },
          ]} /></Card>
        ) },
        { id: "roles", label: "Role permissions", content: (
          <Card title="Permission editor" subtitle="Changes apply to every school using the standard roles">
            <div className="-mx-5 overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead><tr className="border-y border-ink-200 bg-ink-50 text-left text-xs text-ink-600"><th className="px-5 py-2.5">Permission</th>{roles.map((r) => <th key={r} className="px-3 py-2.5 text-center">{r}</th>)}</tr></thead>
                <tbody>{perms.map((p, i) => (
                  <tr key={p} className="border-b border-ink-100"><td className="px-5 py-2.5 text-ink-800">{p}</td>{roles.map((r, j) => <td key={r} className="px-3 text-center"><input type="checkbox" aria-label={`${r}: ${p}`} defaultChecked={j === 0 || (j === 1 && i !== 2) || (j === 2 && [0, 4].includes(i)) || (j === 3 && [2, 3].includes(i))} className="h-4 w-4 accent-brand-600" /></td>)}</tr>
                ))}</tbody>
              </table>
            </div>
          </Card>
        ) },
        { id: "gov", label: "Government hierarchy", content: (
          <Grid cols={2}>
            <Card title="Chhattisgarh state" subtitle="Who can see which schools">
              <div className="space-y-2 text-sm">
                {[["State: Samagra Shiksha CG", 0, "1,248 schools"], ["District: Raipur", 1, "214 schools"], ["Block: Abhanpur", 2, "38 schools"], ["Block: Arang", 2, "41 schools"], ["District: Durg", 1, "188 schools"], ["Block: Patan", 2, "29 schools"]].map(([n, l, c]) => (
                  <div key={n as string} className="flex items-center justify-between rounded-lg border border-ink-200 px-3 py-2" style={{ marginLeft: (l as number) * 20 }}><span className="font-medium">{n}</span><span className="text-ink-600">{c}</span></div>
                ))}
              </div>
            </Card>
            <Card title="Add an officer">
              <Stack>
                <Field label="Name"><Input placeholder="Officer name" /></Field>
                <Field label="Level"><Select options={["State", "District", "Block"]} /></Field>
                <Field label="Area"><Select options={["Raipur district", "Durg district", "Abhanpur block"]} /></Field>
                <Notice icon={Lock}>Government users only see totals and averages. They never see a child&apos;s name, photo or marks.</Notice>
                <Button variant="primary">Send invite</Button>
              </Stack>
            </Card>
          </Grid>
        ) },
      ]} />
    </Stack>
  );
}

/* ------------------------------------------------------------------ Content */
function Content() {
  const steps = ["Upload", "Read text", "Split chapters", "AI notes", "Teacher review"];
  const jobs = [
    { t: "Science, Class 9 (CGBSE, Hindi medium)", m: "184 pages · scanned", at: 3, note: "Waiting for teacher review" },
    { t: "Mathematics, Class 10 (NCERT)", m: "312 pages · text layer", at: 2, note: "Chapter notes 6 of 14" },
    { t: "Social Science, Class 8 (CGBSE)", m: "226 pages · scanned", at: 1, note: "Reading page 140 of 226" },
  ];
  return (
    <Stack>
      <PageHeader title="Content and books" subtitle="One shared library for all schools: textbooks, notes, videos, 3D labs and the question bank" actions={<><Button icon={Upload} href="/super-admin/content/upload">Upload video</Button><FormModal label="Upload textbook PDF" icon={FileUp} title="Upload a textbook" subtitle="Joy splits it into chapters and makes notes and questions" submit="Upload" done="Textbook uploaded" fields={[{ label: "Book title", required: true, full: true, placeholder: "e.g. Science · Class 9" }, { label: "Board", type: "select", options: ["CGBSE", "CBSE", "ICSE"] }, { label: "Class", type: "select", options: ["6", "7", "8", "9", "10", "11", "12"] }, { label: "Subject", type: "select", options: ["Science", "Mathematics", "English", "Hindi", "Social Science", "Sanskrit"] }, { label: "Language", type: "select", options: ["English", "Hindi", "Hindi + English"] }, { label: "PDF file", type: "file", placeholder: "Choose the textbook PDF", required: true }]} /></>} />
      <Stats cols={5}>
        <Stat label="Textbooks" value="412" note="CGBSE, CBSE, NCERT" />
        <Stat label="Chapters" value="6,840" note="92% with notes" />
        <Stat label="Videos" value="3,120" note="English and Hindi" />
        <Stat label="3D labs" value="210" />
        <Stat label="Question bank" value="1.8 L" note="Tagged to chapters" />
      </Stats>
      <Grid cols={3}>
        <Card title="Textbook processing" subtitle="Each book is processed once and then powers Joy, quizzes and 3D videos in every school" className="xl:col-span-2">
          <div className="space-y-5">
            {jobs.map((j) => (
              <div key={j.t}>
                <div className="flex flex-wrap justify-between gap-2"><div><p className="font-semibold text-ink-900">{j.t}</p><p className="text-xs text-ink-600">{j.m}</p></div><p className="text-xs text-ink-600">{j.note}</p></div>
                <ol className="mt-3 grid grid-cols-5 gap-1.5">
                  {steps.map((s, i) => (
                    <li key={s} className={`rounded-lg px-2 py-2 text-[11px] font-semibold sm:text-xs ${i < j.at ? "bg-emerald-50 text-emerald-800" : i === j.at ? (j.at === 3 ? "bg-amber-50 text-amber-800" : "bg-brand-50 text-brand-700") : "bg-ink-100 text-ink-500"}`}>
                      {i + 1}. {s}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Teacher uploads" action={<Badge tone="amber">7 waiting</Badge>}>
          <Rows items={[
            { title: "Photosynthesis worksheet", sub: "Rohit Sharma · KV Durg", right: <div className="flex gap-1"><Button size="sm">Reject</Button><Button size="sm" variant="primary">Approve</Button></div> },
            { title: "Fractions on a number line", sub: "A. Khan · Holy Cross", right: <div className="flex gap-1"><Button size="sm">Reject</Button><Button size="sm" variant="primary">Approve</Button></div> },
            { title: "Heart 3D model", sub: "S. Patel · Sunrise", right: <div className="flex gap-1"><Button size="sm">Reject</Button><Button size="sm" variant="primary">Approve</Button></div> },
          ]} />
        </Card>
      </Grid>
      <Card title="Book catalogue">
        <DataTable rows={SA_BOOKS} rowHref={(r) => recordHref("super-admin", "content", r.id)} searchKeys={["book", "subject"]} filter={{ key: "board", options: ["CGBSE", "CBSE", "NCERT"] }} columns={[
          { key: "board", label: "Board" }, { key: "cls", label: "Class" }, { key: "subject", label: "Subject" },
          { key: "book", label: "Book", render: (r) => <span className="font-medium text-ink-900">{r.book}</span> },
          { key: "ch", label: "Chapters", align: "right" }, { key: "notes", label: "Notes" }, { key: "videos", label: "Videos", align: "right" }, { key: "labs", label: "3D labs", align: "right" },
          { key: "status", label: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
        ]} />
      </Card>
      <Card title="Chapters in Vigyan, Class 9" subtitle="Click a chapter to edit notes, mind map, videos and questions">
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {CHAPTERS_SCI9.map((c, i) => (
            <button key={c} className="flex items-center justify-between rounded-lg border border-ink-200 px-3 py-2.5 text-left text-sm hover:border-brand-200 hover:bg-brand-50">
              <span><span className="mr-2 text-ink-500">{i + 1}.</span>{c}</span>
              <span className="text-xs text-ink-500">{20 + i * 3} Qs</span>
            </button>
          ))}
        </div>
      </Card>
    </Stack>
  );
}

/* ------------------------------------------------------------------ AI settings */
function AISettings() {
  const tasks = [
    ["Doubt clearing (RAG)", "Student and teacher questions from the textbook", "Claude", "ChatGPT", "₹84,200"],
    ["Chapter notes", "Once per textbook", "Claude", "ChatGPT", "₹6,100"],
    ["Quiz and paper generation", "Second model checks the answer key", "ChatGPT", "Claude", "₹31,800"],
    ["Lesson planning", "Yearly, monthly and weekly plans", "Claude", "ChatGPT", "₹12,400"],
    ["3D animation scripts", "Scene-by-scene scripts", "Claude", "ChatGPT", "₹2,300"],
    ["Short chat replies", "High volume, small model", "ChatGPT", "Claude", "₹41,900"],
    ["Photo questions", "Reads photographed problems", "ChatGPT", "Claude", "₹13,300"],
  ];
  return (
    <Stack>
      <PageHeader title="AI settings" subtitle="Which model answers each task, daily limits, safety rules and cost" actions={<><Button icon={Download} href="/super-admin/ai/logs">AI logs</Button><Button variant="primary">Save settings</Button></>} />
      <Stats cols={5}>
        <Stat label="Answers today" value="6.8 L" note="31% from cache" tone="up" />
        <Stat label="Spend today" value="₹1.92 L" note="Budget ₹2.5 L a day" />
        <Stat label="Claude" value="58%" note="p95 2.1 s · healthy" tone="up" />
        <Stat label="ChatGPT" value="42%" note="p95 1.8 s · healthy" tone="up" />
        <Stat label="Off-syllabus" value="3.4%" note="Sent to teachers" />
      </Stats>
      <Card title="Model routing" subtitle="If the first model fails or is slow, the request moves to the backup automatically">
        <div className="-mx-5 overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead><tr className="border-y border-ink-200 bg-ink-50 text-left text-xs text-ink-600"><th className="px-5 py-2.5">Task</th><th className="px-3">First choice</th><th className="px-3">Backup</th><th className="px-3 text-right">Cost today</th></tr></thead>
            <tbody>{tasks.map(([t, d, p, f, c]) => (
              <tr key={t} className="border-b border-ink-100"><td className="px-5 py-3"><p className="font-medium text-ink-900">{t}</p><p className="text-xs text-ink-600">{d}</p></td>
                <td className="px-3"><Select aria-label={`First choice for ${t}`} options={["Claude", "ChatGPT"]} defaultValue={p} className="h-9 w-32" /></td>
                <td className="px-3"><Select aria-label={`Backup for ${t}`} options={["ChatGPT", "Claude"]} defaultValue={f} className="h-9 w-32" /></td>
                <td className="px-3 text-right tabular-nums">{c}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </Card>
      <Grid cols={3}>
        <Card title="Daily limits by role">
          <Stack>
            {[["Student", 20], ["Teacher", 60], ["Principal and admin", 40], ["Learner (paid course)", 30]].map(([r, v]) => (
              <div key={r} className="flex items-center justify-between gap-3"><span className="text-sm">{r}</span><span className="flex items-center gap-2 text-sm text-ink-600"><Input type="number" defaultValue={v} className="h-9 w-20" aria-label={`${r} daily limit`} />per day</span></div>
            ))}
          </Stack>
        </Card>
        <Card title="Safety and privacy">
          <div className="divide-y divide-ink-100">
            <Toggle defaultOn label="Answer only from the syllabus" sub="Other questions go to the teacher" />
            <Toggle defaultOn label="Child-safety filter" sub="Blocks unsafe topics for under-18s" />
            <Toggle defaultOn label="Remove personal details" sub="No names or phone numbers reach the AI" />
            <Toggle defaultOn label="Teacher approves exam papers" />
          </div>
        </Card>
        <Card title="Spend by task, today">
          <DonutChart data={[{ name: "Doubts", value: 84200 }, { name: "Chat", value: 41900 }, { name: "Quizzes", value: 31800 }, { name: "Photos", value: 13300 }, { name: "Other", value: 20800 }]} height={150} center={{ value: "₹1.92 L", label: "today" }} />
        </Card>
      </Grid>
      <Card title="AI spend, last 6 months" subtitle="₹ lakh per month">
        <TrendChart x="m" data={MONTHS.map((m, i) => ({ m, spend: 28 + i * 5, saved: 6 + i * 3 }))} series={[{ key: "spend", label: "Spend" }, { key: "saved", label: "Saved by cache" }]} />
      </Card>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Marketplace */
function Marketplace() {
  const router = useRouter();
  const courses = MARKET_COURSES;
  return (
    <Stack>
      <PageHeader title="Courses and providers" subtitle="Approve courses, set royalty rules, coupons and affiliate commission" actions={<FormModal label="New coupon" icon={Plus} title="New coupon" submit="Create coupon" done="Coupon created" fields={[{ label: "Code", placeholder: "e.g. NEWYEAR27", required: true }, { label: "Offer type", type: "select", options: ["% off", "₹ off", "Bundle price"] }, { label: "Value", type: "number", placeholder: "e.g. 20", required: true }, { label: "Applies to", type: "select", options: ["All courses", "Class 10 and 12", "JEE / NEET", "One provider"] }, { label: "Starts", type: "date" }, { label: "Ends", type: "date" }, { label: "Usage limit", type: "number", placeholder: "Leave empty for no limit" }]} />} />
      <Tabs tabs={[
        { id: "courses", label: "Course approvals", count: 6, content: (
          <Card><DataTable rows={courses} searchKeys={["course", "provider"]} filter={{ key: "status", options: ["Review", "Approved", "Rejected"] }} onRowClick={(r) => router.push(detailHref("super-admin", "marketplace", String(r.id)))} columns={[
            { key: "course", label: "Course", render: (r) => <span className="font-medium text-ink-900">{r.course}</span> },
            { key: "provider", label: "Provider" }, { key: "price", label: "Price", align: "right", render: (r) => inr(r.price) },
            { key: "lessons", label: "Lessons", align: "right" }, { key: "submitted", label: "Submitted" },
            { key: "status", label: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
          ]} /></Card>
        ) },
        { id: "royalty", label: "Royalty rules", content: (
          <Grid cols={2}>
            <Card title="Royalty slabs" subtitle="Provider share of net revenue">
              <div className="-mx-5 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-y border-ink-200 bg-ink-50 text-left text-xs text-ink-600"><th className="px-5 py-2">Paid learners in month</th><th className="px-3">Watch time</th><th className="px-5 text-right">Provider share</th></tr></thead>
                <tbody>{[["0 – 500", "Any", "60%"], ["501 – 2,000", "Above 40%", "65%"], ["2,001 – 10,000", "Above 50%", "70%"], ["Over 10,000", "Above 55%", "75%"]].map((r) => <tr key={r[0]} className="border-b border-ink-100"><td className="px-5 py-2.5">{r[0]}</td><td className="px-3">{r[1]}</td><td className="px-5 text-right font-semibold">{r[2]}</td></tr>)}</tbody></table></div>
            </Card>
            <Card title="Who sold it" subtitle="Who gets credit when a sale happens">
              <div className="divide-y divide-ink-100">
                <Toggle defaultOn label="Provider's own link: provider keeps 90%" />
                <Toggle defaultOn label="Kwark marketplace search: normal slabs apply" />
                <Toggle defaultOn label="School teacher's link: school gets 5%" />
                <Toggle label="Affiliates: 10% for 30 days after click" />
              </div>
            </Card>
          </Grid>
        ) },
        { id: "coupons", label: "Coupons and bundles", content: (
          <Card><DataTable rows={SA_COUPONS} rowHref={(r) => recordHref("super-admin", "marketplace", r.id)} columns={[
            { key: "code", label: "Code", render: (r) => <span className="font-mono font-semibold">{r.code}</span> }, { key: "type", label: "Offer" }, { key: "scope", label: "Applies to" },
            { key: "used", label: "Used", align: "right" }, { key: "ends", label: "Ends" }, { key: "status", label: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
          ]} /></Card>
        ) },
        { id: "affiliates", label: "Affiliates", content: (
          <Card><DataTable rows={SA_AFFILIATES} rowHref={(r) => recordHref("super-admin", "marketplace", r.id)} columns={[
            { key: "name", label: "Affiliate", render: (r) => <Person name={r.name} /> }, { key: "clicks", label: "Clicks", align: "right" },
            { key: "sales", label: "Sales", align: "right" }, { key: "earned", label: "Commission", align: "right", render: (r) => inr(r.earned) },
          ]} /></Card>
        ) },
      ]} />
    </Stack>
  );
}

/* ------------------------------------------------------------------ Finance */
function Finance() {
  return (
    <Stack>
      <PageHeader title="Marketplace finance" subtitle="Course sales, GST, royalty, payouts, refunds and reconciliation · December 2026" actions={<><Button icon={Download}>Export to Tally</Button><Button variant="primary" href="/super-admin/finance/payout-run">Approve November payouts</Button></>} />
      <Stats cols={5}>
        <Stat label="Gross sales" value="₹38.4 L" note="9,812 orders" />
        <Stat label="Refunds" value="₹1.6 L" note="4.2% of orders" tone="warn" />
        <Stat label="GST on sales" value="₹5.6 L" />
        <Stat label="Gateway fees" value="₹0.7 L" />
        <Stat label="Net revenue" value="₹30.5 L" note="Providers ₹22.1 L · Kwark ₹8.4 L" tone="up" />
      </Stats>
      <Tabs tabs={[
        { id: "overview", label: "Overview", content: (
          <Stack>
            <Grid cols={3}>
              <Card title="How one sale is split">
                <div className="divide-y divide-ink-100 text-sm">
                  {[["Course price", "₹2,000"], ["GST included", "− ₹305"], ["Gateway fee", "− ₹40"], ["Net revenue", "₹1,655"], ["Provider at 70%", "₹1,158.50"], ["Kwark at 30%", "₹496.50"]].map(([k, v], i) => (
                    <div key={k} className={`flex justify-between py-2 ${i === 3 ? "font-semibold" : ""} ${i === 4 ? "text-emerald-700" : ""} ${i === 5 ? "text-brand-700" : ""}`}><span>{k}</span><span className="tabular-nums">{v}</span></div>
                  ))}
                </div>
                <p className="mt-3 text-xs text-ink-600">Earnings stay pending until the 7-day refund window ends.</p>
              </Card>
              <Card title="Revenue, last 6 months" className="xl:col-span-2">
                <BarsChart x="m" data={MONTHS.map((m, i) => ({ m, prov: 12 + i * 2, kwark: 5 + i * 0.8 }))} series={[{ key: "prov", label: "Providers" }, { key: "kwark", label: "Kwark" }]} stacked />
              </Card>
            </Grid>
            <Notice icon={Shield}>Marketplace money is kept in Kwark&apos;s own books, completely separate from every school&apos;s fee accounts.</Notice>
          </Stack>
        ) },
        { id: "payouts", label: "Payouts", count: 412, content: (
          <Grid cols={3}>
            <Card title="November batch" action={<Badge tone="green">Ready</Badge>}>
              <KV cols={1} items={[["Providers", "412"], ["Gross earnings", "₹23.9 L"], ["Tax withheld (TDS)", "₹2.3 L"], ["Net to banks", "₹21.6 L"], ["On hold for fraud review", "3 · ₹42,600"], ["KYC missing", "7 providers"]]} />
              <div className="mt-4 flex gap-2"><Button href="/super-admin/finance/payout-run">Review holds</Button><Button variant="primary" href="/super-admin/finance/payout-run">Approve batch</Button></div>
            </Card>
            <Card title="Provider earnings" className="xl:col-span-2">
              <DataTable rows={SA_PAYOUTS} rowHref={(r) => recordHref("super-admin", "finance", r.id)} columns={[
                { key: "p", label: "Provider", render: (r) => <span className="font-medium text-ink-900">{r.p}</span> }, { key: "sales", label: "Sales", align: "right", render: (r) => inr(r.sales, true) },
                { key: "refunds", label: "Refunds", align: "right", render: (r) => inr(r.refunds) }, { key: "pct", label: "Royalty" }, { key: "pending", label: "Pending", align: "right", render: (r) => inr(r.pending, true) },
                { key: "status", label: "Status", render: (r) => <Badge tone={r.status === "KYC done" ? "green" : r.status === "On hold" ? "amber" : "red"}>{r.status}</Badge> },
              ]} />
            </Card>
          </Grid>
        ) },
        { id: "refunds", label: "Refunds", count: 23, content: (
          <Card><DataTable rows={SA_REFUNDS} rowHref={(r) => recordHref("super-admin", "finance", r.id)} columns={[
            { key: "who", label: "Learner", render: (r) => <Person name={r.who} /> }, { key: "course", label: "Course" }, { key: "amt", label: "Amount", align: "right", render: (r) => inr(r.amt) }, { key: "reason", label: "Reason" },
            { key: "status", label: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
          ]} /></Card>
        ) },
        { id: "tax", label: "GST and TDS", content: (
          <Grid cols={2}>
            <Card title="GST on course sales, December">
              <KV items={[["Taxable value", "₹32.5 L"], ["CGST 9%", "₹1.9 L"], ["SGST 9%", "₹1.9 L"], ["IGST 18%", "₹1.8 L"], ["Invoices issued", "9,812"], ["Credit notes", "214"]]} />
              <Notice tone="amber" icon={AlertTriangle}><span className="font-semibold">For Kwark&apos;s CA:</span> confirm GST collected at source and TDS rules for marketplace payouts.</Notice>
            </Card>
            <Card title="Foreign currency sales">
              <KV items={[["USD sales", "$4,210"], ["AED sales", "AED 6,880"], ["Converted to INR", "₹5.1 L"], ["Export invoices", "188"]]} />
            </Card>
          </Grid>
        ) },
        { id: "recon", label: "Reconciliation", content: (
          <Card title="Gateway settlements">
            <Rows items={[
              { title: "19 Dec · ₹1,42,880", right: <Badge tone="green">Matched</Badge> },
              { title: "18 Dec · ₹1,38,410", right: <Badge tone="green">Matched</Badge> },
              { title: "17 Dec · ₹1,51,200", sub: "1 payment missing from settlement", right: <Badge tone="red">₹1,240 short</Badge> },
              { title: "16 Dec · ₹1,29,760", right: <Badge tone="green">Matched</Badge> },
              { title: "Chargebacks open", right: <Badge tone="amber">2</Badge> },
            ]} />
          </Card>
        ) },
      ]} />
    </Stack>
  );
}

/* ------------------------------------------------------------------ Ads */
function Ads() {
  const ads = [
    { brand: "Ganesh Uniforms", text: "Winter blazers for Classes 1–12", cat: "Uniforms", click: "In-app shop", area: "Raipur, Durg", check: "Passed", color: "bg-sky-100" },
    { brand: "StepRight Shoes", text: "Black school shoes, 20% off", cat: "Shoes", click: "Website link", area: "All districts", check: "Passed", color: "bg-amber-100" },
    { brand: "QuickLoan App", text: "Instant loans for school fees", cat: "Loans", click: "Website link", area: "All districts", check: "Blocked", color: "bg-red-100" },
    { brand: "Navneet Books", text: "Class 10 board practice papers", cat: "Books", click: "In-app shop", area: "Bilaspur", check: "Review", color: "bg-emerald-100" },
  ];
  return (
    <Stack>
      <PageHeader title="Ads manager" subtitle="Student products only, shown only in the parent app. Kwark approves every ad." actions={<FormModal label="New campaign" icon={Plus} title="New ad campaign" subtitle="Only student products, only in the parent app" submit="Send for approval" done="Campaign sent for approval" fields={[{ label: "Campaign name", required: true, full: true }, { label: "Advertiser", required: true }, { label: "Category", type: "select", options: ["Books and stationery", "Uniforms", "Coaching", "Sports", "Health"] }, { label: "Districts", type: "select", options: ["All Chhattisgarh", "Raipur", "Durg", "Bilaspur"] }, { label: "Classes", type: "select", options: ["All", "6–8", "9–10", "11–12"] }, { label: "Budget (₹)", type: "number", required: true }, { label: "Starts", type: "date" }, { label: "Ends", type: "date" }, { label: "Ad image", type: "file", placeholder: "1200 × 628 JPG or PNG" }]} />} />
      <Stats cols={4}>
        <Stat label="Ad revenue, December" value="₹4.6 L" note="1.9 Cr views · 0.8% clicks" tone="up" />
        <Stat label="Active campaigns" value="64" note="38 advertisers" />
        <Stat label="Waiting for approval" value="9" note="2 flagged" tone="warn" />
        <Stat label="Schools on ad-free plan" value="96" />
      </Stats>
      <Card title="Ads waiting for approval">
        <div className="grid gap-4 md:grid-cols-2">
          {ads.map((a) => (
            <div key={a.brand} className="flex gap-4 rounded-xl border border-ink-200 p-4">
              <div className={`h-20 w-24 shrink-0 rounded-lg ${a.color}`} aria-hidden />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2"><p className="font-semibold text-ink-900">{a.brand}</p><Badge tone={statusTone(a.check)}>{a.check === "Review" ? "Check claim" : a.check}</Badge></div>
                <p className="text-sm text-ink-700">{a.text}</p>
                <p className="mt-1 text-xs text-ink-500">{a.cat} · {a.click} · {a.area}</p>
                <div className="mt-3 flex gap-2"><Button size="sm">Reject</Button><Button size="sm" variant="primary" disabled={a.check === "Blocked"}>Approve</Button></div>
              </div>
            </div>
          ))}
        </div>
      </Card>
      <Grid cols={2}>
        <Card title="Allowed categories" subtitle="Ads follow ASCI rules for children">
          <div className="divide-y divide-ink-100">
            {["Uniforms and bags", "Shoes and socks", "Books and stationery", "Lunch boxes and bottles", "Coaching and tuition"].map((c) => <Toggle key={c} label={c} defaultOn />)}
            {["Junk food and soft drinks", "Loans and credit", "Gaming and betting"].map((c) => <Toggle key={c} label={c} sub="Blocked by policy" />)}
          </div>
        </Card>
        <Card title="Ad revenue by category" subtitle="December, ₹ thousand">
          <BarsChart horizontal x="c" height={260} data={[{ c: "Uniforms", v: 162 }, { c: "Books", v: 118 }, { c: "Coaching", v: 84 }, { c: "Shoes", v: 61 }, { c: "Stationery", v: 35 }]} series={[{ key: "v", label: "₹ thousand" }]} />
        </Card>
      </Grid>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Shop */
function Shop() {
  return (
    <Stack>
      <PageHeader title="Parent Shop sellers" subtitle="Verify sellers, watch orders and returns" actions={<Button icon={Download} href="/super-admin/shop/orders">Orders report</Button>} />
      <Stats>
        <Stat label="Orders, December" value="3,412" note="₹27.8 L sold" tone="up" />
        <Stat label="Kwark commission" value="₹2.9 L" note="Average 10.4%" />
        <Stat label="Sellers" value="86" note="5 waiting for KYC" tone="warn" />
        <Stat label="Return rate" value="3.1%" note="Mostly size exchange" />
      </Stats>
      <Card title="Sellers">
        <DataTable rows={SA_SELLERS} rowHref={(r) => recordHref("super-admin", "shop", r.id)} searchKeys={["s", "city"]} filter={{ key: "status", options: ["Active", "Pending", "Review"] }} columns={[
          { key: "s", label: "Seller", render: (r) => <div><p className="font-medium text-ink-900">{r.s}</p><p className="text-xs text-ink-500">{r.city} · {r.products} products</p></div> },
          { key: "gst", label: "GST", render: (r) => <Badge tone={r.gst === "Verified" ? "green" : "amber"}>{r.gst}</Badge> },
          { key: "bank", label: "Bank", render: (r) => <Badge tone={r.bank === "Verified" ? "green" : "amber"}>{r.bank}</Badge> },
          { key: "rating", label: "Rating", align: "right", render: (r) => (r.rating ? `★ ${r.rating}` : "—") }, { key: "returns", label: "Returns", align: "right" },
          { key: "status", label: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
        ]} />
      </Card>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Reports */
function Reports() {
  return (
    <Stack>
      <PageHeader title="Reports" subtitle="Compare schools, districts and boards" actions={<><Select aria-label="Period" options={["This term", "This year", "Last year"]} className="w-36" /><Button variant="primary" icon={Download}>Download</Button></>} />
      <Grid cols={2}>
        <Card title="Average attendance by district"><BarsChart x="d" data={[{ d: "Raipur", v: 91 }, { d: "Durg", v: 93 }, { d: "Bilaspur", v: 88 }, { d: "Korba", v: 86 }, { d: "Bastar", v: 79 }, { d: "Kanker", v: 84 }]} series={[{ key: "v", label: "Attendance %" }]} /></Card>
        <Card title="Weekly active students"><TrendChart x="m" data={MONTHS.map((m, i) => ({ m, a: 4.2 + i * 0.4 }))} series={[{ key: "a", label: "Lakh students" }]} /></Card>
      </Grid>
      <Card title="Saved reports">
        <Rows items={[
          ["School-wise usage", "Every Monday · Excel"], ["Syllabus progress by district", "Monthly · PDF"], ["AI usage and cost by school", "Monthly · Excel"], ["Licence renewals due", "Weekly · Excel"],
        ].map(([t, s]) => ({ title: t, sub: s, icon: Download, right: <Button size="sm">Run now</Button> }))} />
      </Card>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Platform */
function Platform() {
  const svcs = ["Auth", "School ERP", "Attendance", "Timetable", "Fees", "Content", "AI gateway", "Book processing", "3D and avatar", "Live class", "Assessment", "Marketplace", "Payments", "Ads", "Shop", "Notifications", "Reports", "Classroom vision", "Transport and hostel", "Search"];
  return (
    <Stack>
      <PageHeader title="Platform health" subtitle="Cloud regions, services, load and backups" actions={<Button icon={RefreshCw}>Refresh</Button>} />
      <Stats cols={5}>
        <Stat label="Users online" value="2.86 L" note="Tested up to 10 L" icon={Users} />
        <Stat label="Requests per second" value="18,400" icon={Globe} />
        <Stat label="API p95" value="182 ms" tone="up" icon={Server} />
        <Stat label="Last backup" value="02:00" note="Restore tested 14 Dec" icon={HardDrive} />
        <Stat label="Open alerts" value="2" tone="warn" icon={AlertTriangle} />
      </Stats>
      <Grid cols={3}>
        <Card title="Regions">
          <Rows items={[
            { icon: Cloud, title: "Mumbai · primary", sub: "48 nodes · 61% CPU", right: <Badge tone="green">Healthy</Badge> },
            { icon: Cloud, title: "Hyderabad · standby", sub: "Data copied every 30 s", right: <Badge tone="green">In sync</Badge> },
            { icon: Globe, title: "CDN and firewall", sub: "1.2 L blocked requests today", right: <Badge tone="green">Healthy</Badge> },
            { icon: Database, title: "Database shards", sub: "8 school shards, 4 other clusters", right: <Badge tone="green">Healthy</Badge> },
          ]} />
        </Card>
        <Card title="Traffic today" className="xl:col-span-2">
          <TrendChart x="h" data={["6", "8", "10", "12", "14", "16", "18", "20", "22"].map((h, i) => ({ h: `${h}:00`, u: [0.3, 2.1, 3.9, 4.1, 2.8, 1.9, 2.6, 3.2, 1.1][i] }))} series={[{ key: "u", label: "Lakh users online" }]} />
        </Card>
      </Grid>
      <Card title="Services">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {svcs.map((s, i) => (
            <div key={s} className="flex items-center justify-between rounded-lg border border-ink-200 px-3 py-2 text-sm">
              <span className="truncate">{s}</span>
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${i === 7 ? "bg-amber-500" : "bg-emerald-500"}`} aria-label={i === 7 ? "Slow" : "Healthy"} />
            </div>
          ))}
        </div>
      </Card>
      <Card title="Recent alerts">
        <Timeline items={[
          { time: "13:42", title: "Book processing queue slow", sub: "OCR workers at 92%, adding 4 more", tone: "amber" },
          { time: "11:20", title: "Peak load 4.1 L users handled", sub: "Auto-scaled from 36 to 48 nodes", tone: "green" },
          { time: "09:05", title: "Release 2.14 deployed", sub: "Canary 5% → 100% in 40 minutes", tone: "green" },
        ]} />
      </Card>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Notifications and offline */
function Notifications() {
  return (
    <Stack>
      <PageHeader title="Notifications and offline" subtitle="Message templates, channels, offline packs and phone lessons" />
      <Stats>
        <Stat label="Sent today" value="14.2 L" icon={Send} />
        <Stat label="WhatsApp delivery" value="97.8%" icon={MessageSquare} />
        <Stat label="School hubs online" value="182 / 190" icon={Wifi} />
        <Stat label="Phone-call lessons" value="8,420" note="Today" icon={Phone} />
      </Stats>
      <Tabs tabs={[
        { id: "tpl", label: "Templates", content: (
          <Card><DataTable rows={SA_TEMPLATES} rowHref={(r) => recordHref("super-admin", "notifications", r.id)} columns={[
            { key: "t", label: "Template", render: (r) => <span className="font-medium text-ink-900">{r.t}</span> }, { key: "ch", label: "Channels" }, { key: "lang", label: "Languages" },
            { key: "sent", label: "Sent today", align: "right" }, { key: "status", label: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
          ]} /></Card>
        ) },
        { id: "offline", label: "Offline and low network", content: (
          <Grid cols={2}>
            <Card title="Offline lesson packs">
              <div className="divide-y divide-ink-100">
                <Toggle defaultOn label="Let students download chapters" sub="Notes, videos (360p) and quizzes; syncs when online" />
                <Toggle defaultOn label="Lite mode for 2G" sub="Text first, images on tap, no autoplay video" />
                <Toggle defaultOn label="School hub (Gurukul Box)" sub="Local server in school serves content without internet" />
              </div>
            </Card>
            <Card title="Phone and SMS lessons">
              <KV items={[["IVR number", "1800-200-4242"], ["Languages", "Hindi, Chhattisgarhi"], ["Calls today", "8,420"], ["Average call", "6 min 40 s"]]} />
              <div className="mt-4"><Button icon={Smartphone} href="/super-admin/notifications/call-menu">Edit call menu</Button></div>
            </Card>
          </Grid>
        ) },
      ]} />
    </Stack>
  );
}

/* ------------------------------------------------------------------ Security */
function Security() {
  return (
    <Stack>
      <PageHeader title="Security and privacy" subtitle="Activity log, consent records and data requests under the DPDP Act" actions={<Button icon={Download}>Export log</Button>} />
      <Stats>
        <Stat label="Consents on record" value="8.7 L" note="94% of students" icon={CheckCircle2} />
        <Stat label="Data requests open" value="12" note="Due within 30 days" tone="warn" icon={KeyRound} />
        <Stat label="Admins with two-step" value="96%" icon={Lock} />
        <Stat label="Blocked sign-ins today" value="342" icon={Shield} />
      </Stats>
      <Tabs tabs={[
        { id: "log", label: "Activity log", content: (
          <Card><DataTable searchKeys={["who", "what"]} rows={SA_LOG} rowHref={(r) => recordHref("super-admin", "security", r.id)} columns={[{ key: "at", label: "Time" }, { key: "who", label: "Who", render: (r) => <Person name={r.who} size={28} /> }, { key: "what", label: "What" }, { key: "where", label: "Where" }, { key: "ip", label: "IP" }]} /></Card>
        ) },
        { id: "dpdp", label: "Data requests", count: 12, content: (
          <Card><DataTable rows={SA_DATA_REQUESTS} rowHref={(r) => recordHref("super-admin", "security", r.id)} columns={[{ key: "req", label: "Request" }, { key: "who", label: "From" }, { key: "due", label: "Due" }, { key: "status", label: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> }]} /></Card>
        ) },
        { id: "policy", label: "Policies", content: (
          <Card>
            <div className="divide-y divide-ink-100">
              <Toggle defaultOn label="Two-step sign-in required for all admins" />
              <Toggle defaultOn label="Government users see totals only" sub="No names, photos or individual marks" />
              <Toggle defaultOn label="Delete face data 30 days after a student leaves" />
              <Toggle defaultOn label="Keep all data in Indian cloud regions" />
              <Toggle label="Allow data export by school admins" sub="Off: only principals can export" />
            </div>
          </Card>
        ) },
      ]} />
    </Stack>
  );
}

/* ------------------------------------------------------------------ Devices */
function Devices() {
  return (
    <Stack>
      <PageHeader title="Devices and cameras" subtitle="Classroom cameras, edge boxes and smart boards across all schools" actions={<><Button icon={Download}>Camera list</Button><Button variant="primary">Push update</Button></>} />
      <Stats cols={5}>
        <Stat label="Edge boxes" value="1,184" note="1,161 online" tone="up" icon={Server} />
        <Stat label="Cameras" value="9,420" note="98.1% online" tone="up" icon={Camera} />
        <Stat label="Offline now" value="23" note="Most in Bastar" tone="down" />
        <Stat label="Update v2.4" value="71%" note="Wave 2 of 3" />
        <Stat label="Consent coverage" value="94%" />
      </Stats>
      <Card title="Camera registry">
        <DataTable rows={SA_DEVICES} rowHref={(r) => recordHref("super-admin", "devices", r.id)} searchKeys={["room", "box"]} filter={{ key: "health", options: ["Online", "Offline", "Review"] }} columns={[
          { key: "room", label: "Classroom", render: (r) => <span className="font-medium text-ink-900">{r.room}</span> }, { key: "cam", label: "Camera" }, { key: "box", label: "Edge box" },
          { key: "health", label: "Health", render: (r) => <Badge tone={statusTone(r.health)}>{r.health === "Review" ? "Blurry image" : r.health}</Badge> },
          { key: "faces", label: "Faces matched" }, { key: "sw", label: "Software" }, { key: "seen", label: "Last seen" },
        ]} />
      </Card>
      <Grid cols={2}>
        <Card title="Software update v2.4" subtitle="Rolls back by itself if a box fails health checks">
          <Stack>
            {[["Wave 1 · 50 pilot schools", 100, "Done"], ["Wave 2 · 400 schools", 78, "Running"], ["Wave 3 · the rest", 0, "Starts 23 Dec"]].map(([l, v, s]) => (
              <div key={l as string}><div className="mb-1.5 flex justify-between text-sm"><span>{l}</span><span className="text-ink-600">{s}</span></div><Progress value={v as number} label={l as string} /></div>
            ))}
          </Stack>
        </Card>
        <Card title="Privacy rules on every box">
          <ul className="space-y-2.5 text-sm text-ink-700">
            {["Video is processed in the classroom and never leaves the school", "Only attendance and attention scores go to the cloud", "No camera feature works without parent consent", "Face templates are encrypted on the box", "Face data deleted 30 days after a student leaves"].map((t) => <li key={t} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{t}</li>)}
          </ul>
        </Card>
      </Grid>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Detail pages */
const MODULES = ["LMS and Joy AI", "School ERP", "Fees and GST finance", "Transport", "Hostel", "Live classes", "Ads on parent app", "Parent Shop", "Face attendance", "Attentiveness tracking", "Teachers selling courses", "Government reporting"];

function InstituteDetail({ id }: { id: string }) {
  const s = SCHOOLS.find((x) => x.code === id)!;
  const admins = people(4, s.students % 50);
  return (
    <DetailPage
      back={{ href: "/super-admin/institutes", label: "All institutes" }}
      title={s.name}
      subtitle={`${s.code} · ${s.board} · ${s.district} district`}
      avatar={<span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 font-display text-lg font-bold ring-1 ring-white/30">{s.name.slice(0, 2).toUpperCase()}</span>}
      badges={<><GlassBadge>{s.status}</GlassBadge><GlassBadge>{s.plan}</GlassBadge><GlassBadge>Licence ends {s.ends}</GlassBadge></>}
      actions={<>
        <ConfirmButton label={s.status === "Suspended" ? "Restore school" : "Suspend school"} variant="glass" title={`${s.status === "Suspended" ? "Restore" : "Suspend"} ${s.name}?`} text={s.status === "Suspended" ? "Students, teachers and parents can sign in again straight away." : "No one at this school can sign in until you restore it. Their data is kept."} confirm={s.status === "Suspended" ? "Restore" : "Suspend"} done={`${s.name} ${s.status === "Suspended" ? "restored" : "suspended"}`} danger={s.status !== "Suspended"} />
        <Button variant="light">Save changes</Button>
      </>}
      stats={[["Students", s.students.toLocaleString("en-IN")], ["Modules on", `${s.modules} of 12`], ["Active this week", `${Math.round(s.students * 0.82).toLocaleString("en-IN")}`], ["Yearly bill", inr(s.students * 420, true)]]}
    >
      <Tabs tabs={[
        { id: "overview", label: "Overview", content: (
          <Grid cols={3}>
            <Card title="Daily active students" className="xl:col-span-2"><TrendChart x="m" data={MONTHS.map((m, i) => ({ m, v: Math.round(s.students * (0.6 + i * 0.04)) }))} series={[{ key: "v", label: "Students" }]} height={220} /></Card>
            <Card title="School details"><KV cols={1} items={[["UDISE code", `22${String(s.students).padStart(9, "0")}`], ["Board", s.board], ["District", s.district], ["Address", `Station Road, ${s.district}, Chhattisgarh`], ["Onboarded", "Apr 2025"]]} /></Card>
          </Grid>
        ) },
        { id: "plan", label: "Plan and billing", content: (
          <Grid cols={2}>
            <Card title="Plan">
              <Stack>
                <KV items={[["Plan", s.plan], ["Licence ends", s.ends], ["Price", "₹420 per student per year"], ["Last invoice", "INV-2026-1182 · Paid"]]} />
                <Field label="Change plan"><Select options={["Pilot", "School plan", "Ad-free plan", "Government bulk"]} defaultValue={s.plan} /></Field>
                <Field label="AI answers per student per day"><Input type="number" defaultValue={20} /></Field>
              </Stack>
            </Card>
            <Card title="Invoices"><Rows items={["INV-2026-1182", "INV-2026-0744", "INV-2025-2210"].map((n, i) => ({ title: n, sub: ["1 Oct 2026", "1 Apr 2026", "1 Oct 2025"][i], right: <Badge tone="green">{inr(Math.round((s.students * 420) / 2))}</Badge> }))} /></Card>
          </Grid>
        ) },
        { id: "modules", label: "Modules", content: (
          <Card title="Modules for this school" subtitle="Turn features on or off just for this school">
            <div className="grid gap-x-8 divide-y divide-ink-100 md:grid-cols-2 md:divide-y-0">
              {MODULES.map((m, i) => <Toggle key={m} label={m} sub={i === 8 || i === 9 ? "Needs parent consent before it works" : undefined} defaultOn={i < s.modules} />)}
            </div>
          </Card>
        ) },
        { id: "people", label: "Admins", content: (
          <Card title="Admins and principal"><Rows items={admins.map((n, i) => ({ title: <Person name={n} sub={["Principal", "School admin", "Accountant", "IT in-charge"][i]} />, right: <Badge tone="green">Active</Badge> }))} /></Card>
        ) },
        { id: "brand", label: "Branding", content: (
          <Card title="Branding">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-center gap-4"><div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-gradient font-display text-xl font-bold text-white">{s.name.slice(0, 2).toUpperCase()}</div><Button size="sm" icon={Upload}>Upload logo</Button></div>
              <Field label="App name shown to parents"><Input defaultValue={`${s.name} Learning`} /></Field>
              <Field label="Brand colour"><Input defaultValue="#B45309" /></Field>
              <Field label="Web address"><Input defaultValue={`${s.code}.aigurukul.in`} /></Field>
            </div>
          </Card>
        ) },
      ]} />
    </DetailPage>
  );
}

function CourseDetail({ id }: { id: string }) {
  const c = MARKET_COURSES.find((x) => x.id === id)!;
  return (
    <DetailPage
      back={{ href: "/super-admin/marketplace", label: "Courses and providers" }}
      title={c.course}
      subtitle={`${c.provider} · submitted ${c.submitted}`}
      avatar={<span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-2xl ring-1 ring-white/30" aria-hidden>🎬</span>}
      badges={<><GlassBadge>{c.status}</GlassBadge><GlassBadge>Hindi and English</GlassBadge></>}
      actions={c.status === "Review" ? <>
        <FormModal label="Reject" variant="glass" title="Reject this course" subtitle="The provider sees your reason and can resubmit" submit="Reject course" done="Course rejected and provider told" fields={[{ label: "Reason", type: "select", options: ["Poor audio or video", "Copied content", "Wrong price", "Not suitable for students", "Other"] }, { label: "Note to provider", type: "textarea", required: true }]} />
        <ConfirmButton label="Approve and publish" variant="light" title="Publish this course?" text="It goes live in the marketplace straight away." confirm="Publish" done="Course published" />
      </> : undefined}
      stats={[["Price", inr(c.price)], ["Lessons", c.lessons], ["Length", `${Math.round(c.lessons * 0.9)} h`], ["Provider rating", "4.6 ★"]]}
    >
      <Grid cols={3}>
        <Stack className="xl:col-span-2">
          <div className="flex aspect-video flex-col justify-end rounded-2xl bg-gradient-to-br from-ink-900 to-brand-800 p-6 text-white shadow-card"><p className="font-display text-xl font-bold">{c.course}</p><p className="mt-1 text-sm opacity-80">Preview lesson · 4:12</p></div>
          <Card title="Lessons"><Rows items={["Introduction", "Core ideas", "Worked examples", "Practice set 1", "Revision and test"].map((l, i) => ({ title: `${i + 1}. ${l}`, sub: `${8 + i * 3} min`, right: i === 1 ? <Badge tone="amber">Low audio</Badge> : <Badge tone="green">OK</Badge> }))} /></Card>
        </Stack>
        <Stack>
          <Joy title="AI review">No copied content found. 2 lessons have poor audio (lesson 7 and 12). Price is in line with similar courses.</Joy>
          <Card title="Course details"><KV cols={1} items={[["Provider", c.provider], ["Price", inr(c.price)], ["Lessons", String(c.lessons)], ["Language", "Hindi and English"], ["Royalty slab", "60% to provider"]]} /></Card>
        </Stack>
      </Grid>
    </DetailPage>
  );
}


export const screens = {
  "": Overview, institutes: Institutes, users: UsersRoles, devices: Devices, content: Content, ai: AISettings,
  marketplace: Marketplace, finance: Finance, ads: Ads, shop: Shop, reports: Reports, platform: Platform,
  notifications: Notifications, security: Security,
};

export const details = { institutes: InstituteDetail, marketplace: CourseDetail };
