"use client";

import { useState } from "react";
import { AlertTriangle, CalendarClock, Check, FileText, Headset, IdCard, IndianRupee, MessageCircle, Phone, Plus, Search, Send, Target, Upload, UserPlus, Users } from "lucide-react";
import { Badge, Button, Card, Chips, DataTable, Field, FormModal, Grid, Hero, Input, Joy, Notice, PageHeader, Person, Progress, Rows, Select, Stack, Stat, Stats, Tabs, Textarea, Toggle, inr, useToast, type FormField } from "@ai-gurukul/ui-components/ui";
import { BarsChart, DonutChart, TrendChart } from "@ai-gurukul/ui-components/charts";
import { Do } from "@ai-gurukul/ui-components/kit";
import { CO_APPLICATIONS, CO_CLASSES, CO_CRM, CO_ENQUIRIES, CO_FEE_ROWS, CO_FOLLOWUPS, CO_LEADS, CO_REGISTRATIONS, CO_SESSIONS, CO_SOURCES, CO_STAGES, recordHref } from "@ai-gurukul/utilities/sample/records";
import { statusTone } from "@ai-gurukul/ui-components/shared/widgets";
import { HOST_URL } from "@ai-gurukul/utilities/config";

const C = "/counsellor";
const to = (slug: string) => (r: { id: string }) => recordHref("counsellor", slug, r.id);
const badge = (s: string) => <Badge tone={statusTone(s)}>{s}</Badge>;
const LEAD_NAMES = CO_LEADS.filter((l) => l.step < 4 && l.status !== "Lost").map((l) => `${l.n} · ${l.cls}`);
const NEW_ENQ = CO_ENQUIRIES.filter((e) => !e.lead);
const TODAY = CO_FOLLOWUPS.filter((f) => f.status !== "Upcoming");
const PENDING_DOCS = CO_APPLICATIONS.filter((a) => a.status === "Pending");
const OPEN_LEADS = CO_LEADS.filter((l) => l.step < 4 && l.status !== "Lost");
/** How many leads got at least this far. */
const reached = (step: number) => CO_LEADS.filter((l) => l.step >= step).length;

const FOLLOWUP_FIELDS: FormField[] = [
  { label: "Child", type: "select", options: LEAD_NAMES, full: true },
  { label: "Type", type: "select", options: ["Call", "WhatsApp", "Meeting", "School visit", "Reminder"] },
  { label: "Date", type: "date", required: true },
  { label: "Time", type: "time", required: true },
  { label: "Remind me", type: "select", options: ["10 minutes before", "1 hour before", "1 day before"] },
  { label: "What to talk about", type: "textarea" },
];
const AddFollowUp = ({ variant = "primary" }: { variant?: "primary" | "secondary" | "glass" }) => (
  <FormModal label="Add follow-up" icon={Plus} variant={variant} title="Add a follow-up" submit="Save follow-up" done="Follow-up added" fields={FOLLOWUP_FIELDS} />
);

function Dashboard() {
  const [done, setDone] = useState<string[]>([]);
  const { toast } = useToast();
  const left = TODAY.filter((f) => !done.includes(f.id));
  const late = left.filter((f) => f.status === "Overdue").length;
  return (
    <Stack>
      <Hero eyebrow="Admissions desk · Monday 21 December" title="Good morning, Nidhi 👋" subtitle={`${NEW_ENQ.length} new enquiries and ${left.length} follow-ups need you today.`} emoji="🤝" actions={<><Button variant="light" icon={Plus} href={`${C}/enquiries/new`}>Log an enquiry</Button><AddFollowUp variant="glass" /></>} />
      <Stats>
        <Stat label="My open leads" value={OPEN_LEADS.length} icon={Target} note={`${OPEN_LEADS.filter((l) => l.heat === "Hot").length} hot`} />
        <Stat label="New enquiries" value={NEW_ENQ.length} icon={Headset} note="Not a lead yet" tone="warn" />
        <Stat label="Follow-ups today" value={left.length} icon={CalendarClock} note={late ? `${late} overdue` : "None overdue"} tone={late ? "down" : "up"} />
        <Stat label="Admitted for 2027-28" value={reached(4)} icon={IdCard} note={`${reached(5)} registered`} tone="up" />
      </Stats>
      <Grid cols={2}>
        <Card title="Follow-ups for today" action={<Button size="sm" href={`${C}/followups`}>See all</Button>}>
          {left.length === 0 ? <p className="py-4 text-center text-sm text-ink-600">All done for today. 🎉</p> : <Rows items={left.map((f) => ({
            icon: f.type === "WhatsApp" ? MessageCircle : f.type === "Call" ? Phone : Users, title: `${f.n} · ${f.type}`, sub: `${f.when} · ${f.why}`,
            right: <span className="flex items-center gap-2">{f.status === "Overdue" && badge("Overdue")}<Button size="sm" icon={Check} aria-label={`Mark ${f.n} as done`} onClick={() => { setDone([...done, f.id]); toast(`${f.n} · follow-up done`); }} /></span>,
          }))} />}
        </Card>
        <Stack>
          <Card title="New enquiries" action={<Button size="sm" href={`${C}/enquiries`}>See all</Button>}><Rows items={NEW_ENQ.map((e) => ({ icon: Headset, title: `${e.n} · ${e.cls}`, sub: `${e.channel} · ${e.came}`, href: to("enquiries")(e), right: badge("New") }))} /></Card>
          <Card title="Pending tasks"><Rows items={[
            { icon: FileText, title: `${PENDING_DOCS.length} applications need papers`, sub: "Ask parents to upload them", href: `${C}/admissions/documents`, right: badge("Pending") },
            { icon: IdCard, title: `${CO_REGISTRATIONS.filter((r) => r.enrol === "—").length} students ready to register`, sub: "Approved by the principal", href: `${C}/registration`, right: badge("New") },
            { icon: IndianRupee, title: `${CO_FEE_ROWS.filter((f) => f.status === "Due").length} first payments due`, sub: "Pay by 28 December", href: `${C}/fees`, right: badge("Due") },
          ]} /></Card>
        </Stack>
        <Card title="Admission status" subtitle="Leads that got this far"><BarsChart horizontal height={220} x="s" data={CO_STAGES.map((s, i) => ({ s, v: reached(i) }))} series={[{ key: "v", label: "Leads" }]} /></Card>
        <Joy title="Joy's idea" action={<Button size="sm" href={`${C}/leads`}>Open leads</Button>}>Call the hot leads before noon. Parents in this list answer most between 11 am and 1 pm. {TODAY[0].parent} is still waiting for a call from Saturday.</Joy>
      </Grid>
    </Stack>
  );
}

function Enquiries() {
  return (
    <Stack>
      <PageHeader title="Enquiries" subtitle="Website, phone, walk-in, WhatsApp and school fairs in one list" actions={<Button variant="primary" icon={Plus} href={`${C}/enquiries/new`}>Log an enquiry</Button>} />
      <Stats><Stat label="All enquiries" value={CO_ENQUIRIES.length} /><Stat label="Waiting for you" value={NEW_ENQ.length} tone="warn" note="Reply today" /><Stat label="Made into leads" value={CO_LEADS.length} /><Stat label="Usual first reply" value="42 min" note="12 min faster" tone="up" /></Stats>
      <Card><DataTable rows={CO_ENQUIRIES} rowHref={to("enquiries")} searchKeys={["n", "cls", "id"]} searchPlaceholder="Search name, class or number" filter={{ key: "channel", options: CO_SOURCES }} columns={[
        { key: "n", label: "Child", render: (r) => <Person name={r.n} sub={r.id} size={28} /> }, { key: "cls", label: "Class" }, { key: "channel", label: "Came by" }, { key: "ask", label: "Asked about" }, { key: "came", label: "Received" },
        { key: "status", label: "Status", render: (r) => badge(r.status) },
        { key: "x", label: "", render: (r) => r.lead ? null : <Do size="sm" variant="primary" label="Make a lead" done={`${r.n} is now a lead`} /> },
      ]} /></Card>
    </Stack>
  );
}

function Leads() {
  return (
    <Stack>
      <PageHeader title="Leads" subtitle="Every family you are talking to for 2027-28" actions={<><Button icon={Upload} href={`${C}/leads/import`}>Import</Button><FormModal label="Add lead" icon={UserPlus} title="Add a lead" submit="Add lead" done="Lead added" fields={[{ label: "Child name", required: true, full: true }, { label: "Class", type: "select", options: CO_CLASSES }, { label: "Came by", type: "select", options: CO_SOURCES }, { label: "Parent name", required: true }, { label: "Parent phone", type: "tel", required: true }, { label: "How keen", type: "select", options: ["Hot", "Warm", "Cold"] }, { label: "First follow-up", type: "date" }, { label: "Notes", type: "textarea" }]} /></>} />
      <Stats><Stat label="Open" value={OPEN_LEADS.length} icon={Target} /><Stat label="Hot" value={OPEN_LEADS.filter((l) => l.heat === "Hot").length} note="Call first" tone="warn" /><Stat label="Admitted" value={reached(4)} tone="up" note={`${Math.round((reached(4) / CO_LEADS.length) * 100)}% of leads`} /><Stat label="Lost" value={CO_LEADS.filter((l) => l.status === "Lost").length} /></Stats>
      <Card><DataTable rows={CO_LEADS} rowHref={to("leads")} searchKeys={["n", "parent", "id"]} searchPlaceholder="Search child or parent" filter={{ key: "status", options: [...CO_STAGES, "Lost"] }} columns={[
        { key: "n", label: "Child", render: (r) => <Person name={r.n} sub={`Parent ${r.parent}`} size={28} /> }, { key: "cls", label: "Class" }, { key: "source", label: "Came by" }, { key: "heat", label: "How keen", render: (r) => badge(r.heat) }, { key: "status", label: "Stage", render: (r) => badge(r.status) },
        { key: "x", label: "", render: (r) => <FormModal label="Add note" size="sm" variant="secondary" title="Record a talk" subtitle={`${r.n} · parent ${r.parent}`} submit="Save" done="Talk recorded" fields={[{ label: "How", type: "select", options: ["Phone call", "WhatsApp", "Meeting", "Email"] }, { label: "Stage now", type: "select", options: [...CO_STAGES, "Lost"], defaultValue: r.status }, { label: "What was said", type: "textarea", required: true }, { label: "Next follow-up", type: "date" }]} /> },
      ]} /></Card>
    </Stack>
  );
}

function FollowUps() {
  const [done, setDone] = useState<string[]>([]);
  const { toast } = useToast();
  const list = (s: string) => CO_FOLLOWUPS.filter((f) => f.status === s && !done.includes(f.id));
  const table = (rows: typeof CO_FOLLOWUPS) => (
    <Card><DataTable rows={rows} rowHref={to("followups")} empty="Nothing left here" columns={[
      { key: "n", label: "Child", render: (r) => <Person name={r.n} sub={`Parent ${r.parent}`} size={28} /> }, { key: "type", label: "Type" }, { key: "when", label: "When" }, { key: "why", label: "What to do" }, { key: "stage", label: "Stage", render: (r) => badge(r.stage) },
      { key: "x", label: "", render: (r) => <span className="flex gap-2">{r.type === "Call" && <Button size="sm" icon={Phone} href={`${C}/followups/call`} aria-label="Open call screen" />}<Button size="sm" variant="primary" icon={Check} onClick={() => { setDone([...done, r.id]); toast(`${r.n} · follow-up done`); }}>Done</Button></span> },
    ]} /></Card>
  );
  return (
    <Stack>
      <PageHeader title="Follow-ups" subtitle="Calls, meetings, visits and reminders" actions={<AddFollowUp />} />
      {list("Overdue").length > 0 && <Notice tone="red" icon={AlertTriangle}>{list("Overdue").length} follow-ups are late. Please call these parents first.</Notice>}
      <Tabs tabs={[["Due today", "Today"], ["Overdue", "Overdue"], ["Upcoming", "Coming up"]].map(([s, label]) => ({ id: s, label, count: list(s).length, content: table(list(s)) }))} />
    </Stack>
  );
}

function Counselling() {
  const next = CO_SESSIONS.filter((s) => s.status === "Scheduled");
  return (
    <Stack>
      <PageHeader title="Counselling" subtitle="What each child likes, and which course suits them" actions={<><Button icon={Search} href={`${C}/counselling/finder`}>Course finder</Button><FormModal label="Book a session" icon={Plus} title="Book a counselling session" submit="Book session" done="Session booked · parent told" fields={[{ label: "Child", type: "select", options: LEAD_NAMES, full: true }, { label: "Date", type: "date", required: true }, { label: "Time", type: "time", required: true }, { label: "How", type: "select", options: ["At school", "Phone", "Video call"] }, { label: "Who comes", type: "select", options: ["Child and parent", "Parent only", "Child only"] }]} /></>} />
      <Card title="Next sessions"><Rows items={next.map((s) => ({ icon: Users, title: `${s.n} · ${s.cls}`, sub: `${s.when} · ${s.mode} · likes ${s.interest.toLowerCase()}`, right: <Button size="sm" variant="primary" href={`${C}/counselling/session`}>Start</Button> }))} /></Card>
      <Card title="Counselling records"><DataTable rows={CO_SESSIONS} rowHref={to("counselling")} searchKeys={["n", "interest", "advice"]} searchPlaceholder="Search child, interest or course" columns={[
        { key: "n", label: "Child", render: (r) => <Person name={r.n} sub={r.cls} size={28} /> }, { key: "interest", label: "Likes" }, { key: "advice", label: "Suggested" }, { key: "when", label: "When" }, { key: "status", label: "Status", render: (r) => badge(r.status) },
      ]} /></Card>
    </Stack>
  );
}

function Admissions() {
  const n = (s: string) => CO_APPLICATIONS.filter((a) => a.status === s).length;
  return (
    <Stack>
      <PageHeader title="Admissions" subtitle="Form, papers, check, approval, registration" actions={<><Button href={`${HOST_URL}/apply`}>Open the form</Button><FormModal label="Send form link" icon={Send} title="Send the admission form" submit="Send link" done="Form link sent" fields={[{ label: "Child", type: "select", options: LEAD_NAMES, full: true }, { label: "Send by", type: "select", options: ["WhatsApp", "SMS", "Email"] }, { label: "Language", type: "select", options: ["Hindi", "English"] }]} /></>} />
      <Stats><Stat label="Papers missing" value={n("Pending")} icon={FileText} tone="warn" /><Stat label="With principal" value={n("Review")} /><Stat label="Approved" value={n("Approved")} note="Ready to register" tone="up" /><Stat label="Registered" value={n("Registered")} icon={IdCard} /></Stats>
      <Card><DataTable rows={CO_APPLICATIONS} rowHref={to("admissions")} searchKeys={["n", "id"]} searchPlaceholder="Search name or application no." filter={{ key: "status", options: ["Pending", "Review", "Approved", "Registered"] }} pageSize={10} columns={[
        { key: "n", label: "Child", render: (r) => <Person name={r.n} sub={r.id} size={28} /> }, { key: "cls", label: "Class" }, { key: "sent", label: "Form sent" },
        { key: "docs", label: "Papers", render: (r) => <span className="flex items-center gap-2"><Progress value={r.docs * 20} label={`${r.n} papers`} tone={r.docs < 5 ? "amber" : "green"} className="w-16" />{r.docs}/5</span> },
        { key: "step", label: "Now at" }, { key: "status", label: "Status", render: (r) => badge(r.status) },
      ]} /></Card>
    </Stack>
  );
}

function Registration() {
  return (
    <Stack>
      <PageHeader title="Registration" subtitle="Turn an approved admission into an enrolled student" actions={<Button variant="primary" icon={IdCard} href={`${C}/registration/new`}>Register a student</Button>} />
      <Card><DataTable rows={CO_REGISTRATIONS} rowHref={to("registration")} columns={[
        { key: "n", label: "Student", render: (r) => <Person name={r.n} sub={r.id} size={28} /> }, { key: "cls", label: "Class" }, { key: "enrol", label: "Enrolment no." }, { key: "on", label: "Registered on" }, { key: "status", label: "Status", render: (r) => badge(r.status) },
        { key: "x", label: "", render: (r) => r.enrol === "—" ? <Button size="sm" variant="primary" href={`${C}/registration/new`}>Register</Button> : <Button size="sm" href={`${C}/registration/slip`}>Slip</Button> },
      ]} /></Card>
      <Joy title="What happens after registration">The student gets an enrolment number and a sign-in slip. The school office sees the new student, and the parent can use the app the same day.</Joy>
    </Stack>
  );
}

function Fees() {
  const sum = (k: "total" | "paid" | "dues") => CO_FEE_ROWS.filter((f) => f.status !== "Not started").reduce((a, f) => a + f[k], 0);
  return (
    <Stack>
      <PageHeader title="Fee coordination" subtitle="You can see fees and remind parents. The accounts team takes the money." actions={<><Button href={`${C}/fees/quote`}>Fee quote</Button><Button variant="primary" icon={MessageCircle} href={`${C}/fees/accounts`}>Ask accounts</Button></>} />
      <Stats cols={3}><Stat label="Fees for the year" value={inr(sum("total"))} note="Approved students" /><Stat label="Paid" value={inr(sum("paid"))} icon={IndianRupee} /><Stat label="Pending" value={inr(sum("dues"))} /></Stats>
      <Card><DataTable rows={CO_FEE_ROWS} rowHref={to("fees")} pageSize={10} columns={[
        { key: "n", label: "Child", render: (r) => <Person name={r.n} sub={r.cls} size={28} /> }, { key: "total", label: "Year fee", align: "right", render: (r) => inr(r.total) }, { key: "paid", label: "Paid", align: "right", render: (r) => inr(r.paid) }, { key: "dues", label: "Pending", align: "right", render: (r) => inr(r.dues) }, { key: "by", label: "Pay by" }, { key: "status", label: "Status", render: (r) => badge(r.status) },
        { key: "x", label: "", render: (r) => r.dues > 0 ? <Do size="sm" icon={Send} label="Remind" done={`Reminder sent to ${r.parent}`} /> : null },
      ]} /></Card>
    </Stack>
  );
}

const GROUPS: Record<string, number> = {
  "All open leads": OPEN_LEADS.length, "Papers missing": PENDING_DOCS.length, "Ready to register": CO_REGISTRATIONS.filter((r) => r.enrol === "—").length, "Fee due": CO_FEE_ROWS.filter((f) => f.status === "Due").length,
};
const MESSAGES: Record<string, string> = {
  "All open leads": "Admissions for 2027-28 are open at KV Durg. Reply to this message to visit the school.",
  "Papers missing": "Your child's application is almost done. Please upload the missing papers with this link.",
  "Ready to register": "Good news! The admission is approved. Please visit us or tap the link to register.",
  "Fee due": "The first fee payment is due by 28 December. You can pay with this link.",
};
function Messages() {
  const [g, setG] = useState("Papers missing");
  const [text, setText] = useState(MESSAGES[g]);
  const { toast } = useToast();
  return (
    <Stack>
      <PageHeader title="Messages" subtitle="Admission news and reminders for students and parents" />
      <Grid cols={2}>
        <Card title="New message">
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); toast(`Message sent to ${GROUPS[g]} families`); }}>
            <div><p className="mb-1.5 text-xs font-semibold text-ink-700">Send to</p><Chips options={Object.keys(GROUPS)} value={g} onChange={(v) => { setG(v); setText(MESSAGES[v]); }} /></div>
            <div className="grid gap-3 sm:grid-cols-2"><Field label="Send by"><Select options={["WhatsApp and SMS", "WhatsApp", "SMS", "Email"]} /></Field><Field label="When"><Input type="datetime-local" defaultValue="2026-12-21T11:00" /></Field></div>
            <Field label="Message"><Textarea required value={text} onChange={(e) => setText(e.target.value)} /></Field>
            <Button type="submit" variant="primary" icon={Send}>{`Send to ${GROUPS[g]} families`}</Button>
          </form>
        </Card>
        <Card title="Sent by itself" subtitle="These go out without you doing anything"><div className="divide-y divide-ink-100"><Toggle defaultOn label="Thank you for your enquiry" sub="Right after an enquiry comes in" /><Toggle defaultOn label="Session reminder" sub="One day before counselling" /><Toggle defaultOn label="Papers missing" sub="Every 3 days, 3 times at most" /><Toggle defaultOn label="Admission approved" sub="With the fee link" /><Toggle label="Fee due" sub="3 days before the last date" /></div></Card>
      </Grid>
    </Stack>
  );
}

function Crm() {
  return (
    <Stack>
      <PageHeader title="Student records (CRM)" subtitle="One record for each child, from the first enquiry to admission and after" actions={<><Button href={`${C}/crm/duplicates`}>Check duplicates</Button><Do icon={Upload} label="Export to Excel" done="Export is ready" /></>} />
      <Stats><Stat label="All records" value={CO_CRM.length} icon={Users} /><Stat label="Prospective" value={CO_CRM.filter((c) => c.type === "Prospective").length} /><Stat label="Admitted" value={CO_CRM.filter((c) => c.type === "Admitted").length} tone="up" /><Stat label="Talks recorded" value={CO_CRM.reduce((a, c) => a + c.talks, 0)} icon={MessageCircle} /></Stats>
      <Card><DataTable rows={CO_CRM} rowHref={to("crm")} searchKeys={["n", "parent", "phone", "id"]} searchPlaceholder="Search child, parent or phone" filter={{ key: "type", options: ["Prospective", "Admitted", "Closed"] }} columns={[
        { key: "n", label: "Child", render: (r) => <Person name={r.n} sub={r.id} size={28} /> }, { key: "parent", label: "Parent" }, { key: "phone", label: "Phone" }, { key: "cls", label: "Class" }, { key: "stage", label: "Stage", render: (r) => badge(r.stage) }, { key: "talks", label: "Talks", align: "right" }, { key: "last", label: "Last talk" },
      ]} /></Card>
    </Stack>
  );
}

function Reports() {
  const trend = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m, i) => ({ m, e: [6, 9, 12, 17, 23, CO_ENQUIRIES.length][i], a: [1, 2, 2, 3, 4, reached(4)][i] }));
  const list: [string, string, string][] = [["Enquiries", `${CO_ENQUIRIES.length} received`, "enquiries"], ["Lead conversion", `${reached(4)} of ${CO_LEADS.length} leads admitted`, "reports/conversion"], ["Counselling", `${CO_SESSIONS.filter((s) => s.status === "Done").length} sessions done`, "counselling"], ["Admissions", `${CO_APPLICATIONS.length} applications`, "admissions"], ["Registrations", `${reached(5)} students registered`, "registration"]];
  return (
    <Stack>
      <PageHeader title="Reports" subtitle="Enquiries, conversion, counselling, admissions and registrations" actions={<Button variant="primary" icon={FileText} href={`${C}/reports/builder`}>Build a report</Button>} />
      <Stats><Stat label="Enquiries" value={CO_ENQUIRIES.length} /><Stat label="Counselled" value={reached(2)} /><Stat label="Applied" value={reached(3)} /><Stat label="Admitted" value={reached(4)} tone="up" note={`${Math.round((reached(4) / CO_LEADS.length) * 100)}% of leads`} /></Stats>
      <Grid cols={2}>
        <Card title="Enquiries and admissions by month"><TrendChart x="m" data={trend} series={[{ key: "e", label: "Enquiries" }, { key: "a", label: "Admitted" }]} /></Card>
        <Card title="Where enquiries come from"><DonutChart data={CO_SOURCES.map((name) => ({ name, value: CO_ENQUIRIES.filter((e) => e.channel === name).length }))} center={{ value: String(CO_ENQUIRIES.length), label: "enquiries" }} /></Card>
      </Grid>
      <Card title="Ready reports"><Rows items={list.map(([title, sub, slug]) => ({ icon: FileText, title, sub, href: `${C}/${slug}`, right: <span className="text-xs font-semibold text-brand-700">Open</span> }))} /></Card>
    </Stack>
  );
}

export const screens = { "": Dashboard, enquiries: Enquiries, leads: Leads, followups: FollowUps, counselling: Counselling, admissions: Admissions, registration: Registration, fees: Fees, messages: Messages, crm: Crm, reports: Reports };
