"use client";

import { useState, type ComponentType } from "react";
import { AlertTriangle, ArrowRight, Check, FileText, Headset, MessageCircle, Phone, PhoneOff, QrCode, Send, Sparkles, Star } from "lucide-react";
import { Avatar, Badge, Button, Card, Chips, Field, FormFields, Grid, Joy, KV, Notice, Person, Progress, Select, Stack, Stat, Stats, Textarea, Timeline, Toggle, cn, inr, useToast, type Tone } from "@ai-gurukul/ui-components/ui";
import { BarsChart } from "@ai-gurukul/ui-components/charts";
import { Do, Form, List, Meters, MonthCalendar, Page, Paper, PrintButton, Split, Table, Thread, Wizard } from "@ai-gurukul/ui-components/kit";
import { CO_APPLICATIONS, CO_CLASSES, CO_CRM, CO_DOCS, CO_ENQUIRIES, CO_FEES, CO_FOLLOWUPS, CO_LEADS, CO_REGISTRATIONS, CO_SESSIONS, CO_SOURCES, CO_STAGES, coHistory, recordHref } from "@ai-gurukul/utilities/sample/records";
import { statusTone } from "@ai-gurukul/ui-components/shared/widgets";

const C = "/counsellor";
const reached = (step: number) => CO_LEADS.filter((l) => l.step >= step).length;

/* ---------------------------------------------------------------- Enquiries and leads */
function NewEnquiry() {
  const [ch, setCh] = useState("Phone call");
  return (
    <Page title="Log an enquiry" sub="Takes about a minute. Only the starred boxes are needed.">
      <Split side={<><Card title="Ask the parent"><List icon={Headset} items={[["Which class and session?"], ["What does the child enjoy?"], ["Do they need a bus or hostel?"], ["When can they visit?"]]} /></Card><Notice tone="amber" icon={AlertTriangle}>Ask before you save a phone number, and say what we use it for.</Notice></>}>
        <Card title="How did they reach us?"><Chips options={CO_SOURCES} value={ch} onChange={setCh} /></Card>
        <Card title="Details"><Form submit="Save enquiry" done={`Enquiry saved · ${ch}`} fields={[{ label: "Child name", required: true }, { label: "Class", type: "select", options: CO_CLASSES }, { label: "Parent name", required: true }, { label: "Parent phone", type: "tel", required: true }, { label: "Email", type: "email" }, { label: "Town" }, { label: "What they asked", type: "textarea" }]}><div className="divide-y divide-ink-100"><Toggle defaultOn label="Make a lead now" sub="Adds it to your list" /><Toggle defaultOn label="Send a thank you message" sub="WhatsApp, with the school brochure" /></div></Form></Card>
      </Split>
    </Page>
  );
}
function Sources() {
  const rows = CO_SOURCES.map((s) => ({ s, e: CO_ENQUIRIES.filter((x) => x.channel === s).length, a: CO_LEADS.filter((l) => l.source === s && l.step >= 4).length }));
  return (
    <Page title="Where enquiries come from" sub="See which channel brings students, not only calls">
      <Card title="Enquiries and admissions"><BarsChart x="s" data={rows} series={[{ key: "e", label: "Enquiries" }, { key: "a", label: "Admitted" }]} /></Card>
      <Card title="Channels"><Table right={[1, 2]} badge={[3]} head={["Channel", "Enquiries", "Admitted", "Status"]} rows={rows.map((r) => [r.s, r.e, r.a, "Active"])} /></Card>
      <Card title="Joined to this list"><Toggle defaultOn label="School website form" sub="New enquiries come in at once" /><Toggle defaultOn label="WhatsApp number" sub="+91 98••• ••100" /><Toggle defaultOn label="Missed calls" sub="A missed call makes a new enquiry" /></Card>
    </Page>
  );
}
function Board() {
  const [step, setStep] = useState<Record<string, number>>(() => Object.fromEntries(CO_LEADS.map((l) => [l.id, l.step])));
  const { toast } = useToast();
  const open = CO_LEADS.filter((l) => l.status !== "Lost");
  return (
    <Page title="Lead board" sub="Move a card when the family takes the next step">
      <div className="no-scrollbar -mx-3 flex gap-3 overflow-x-auto px-3 pb-2">
        {CO_STAGES.map((s, si) => {
          const list = open.filter((l) => step[l.id] === si);
          return (
            <section key={s} aria-label={s} className="w-60 shrink-0 rounded-2xl bg-ink-100 p-2.5">
              <div className="mb-2 flex items-center justify-between px-1"><h2 className="text-[13px] font-semibold text-ink-800">{s}</h2><Badge>{list.length}</Badge></div>
              <div className="space-y-2">
                {list.length === 0 && <p className="px-1 py-3 text-xs text-ink-600">No leads here</p>}
                {list.map((l) => (
                  <div key={l.id} className="rounded-xl bg-white p-2.5 shadow-card ring-1 ring-ink-200/60">
                    <Person name={l.n} sub={l.cls} size={28} />
                    <div className="mt-2 flex items-center justify-between gap-2"><Badge tone={statusTone(l.heat)}>{l.heat}</Badge>
                      <select aria-label={`Stage of ${l.n}`} value={s} onChange={(e) => { setStep({ ...step, [l.id]: CO_STAGES.indexOf(e.target.value as (typeof CO_STAGES)[number]) }); toast(`${l.n} moved to ${e.target.value}`); }} className="h-7 min-w-0 rounded-lg border border-ink-200 bg-white px-1.5 text-xs font-semibold text-ink-700">{CO_STAGES.map((o) => <option key={o}>{o}</option>)}</select>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </Page>
  );
}
function ImportLeads() {
  return (
    <Page narrow title="Import leads" sub="Bring in a list from a school fair or an old Excel file">
      <Wizard finish="Import 46 leads" done={{ title: "46 leads added", text: "Each one has a first call set for this week.", href: `${C}/leads`, label: "See leads" }} steps={[
        { title: "File", content: <FormFields fields={[{ label: "Excel or CSV file", type: "file" }, { label: "Came by", type: "select", options: CO_SOURCES, defaultValue: "School fair" }, { label: "Give to", type: "select", options: ["Me", "Share between counsellors"] }]} /> },
        { title: "Match columns", content: <Table head={["Your column", "Goes to", "Example"]} rows={[["Student", "Child name", "Ananya Rao"], ["Std", "Class", "Class 6"], ["Father/Mother", "Parent name", "Sunil Rao"], ["Mobile", "Parent phone", "98••• ••210"]]} /> },
        { title: "Check", content: <Stack><Notice tone="green" icon={Check}>46 rows are ready.</Notice><Notice tone="amber" icon={AlertTriangle}>3 rows are skipped: 2 are already leads, and 1 has no phone number.</Notice></Stack> },
      ]} />
    </Page>
  );
}

/* ---------------------------------------------------------------- Follow-ups */
function Calendar() {
  const events: Record<number, [string, Tone][]> = {};
  const add = (when: string, text: string, tone: Tone) => { const d = when.startsWith("Today") ? 21 : parseInt(when); (events[d] ??= []).push([text, tone]); };
  CO_FOLLOWUPS.forEach((f) => add(f.when, `${f.type}: ${f.n}`, f.status === "Overdue" ? "red" : f.status === "Due today" ? "amber" : "blue"));
  CO_SESSIONS.filter((s) => s.status === "Scheduled").forEach((s) => add(s.when, `Session: ${s.n}`, "violet"));
  return (
    <Page title="Calendar" sub="Red: late. Yellow: today. Blue: coming up. Purple: counselling.">
      <MonthCalendar title="December 2026" offset={1} events={events} today={21} />
    </Page>
  );
}
function CallScreen() {
  const calls = CO_FOLLOWUPS.filter((f) => f.type === "Call" && f.status !== "Upcoming");
  const [n, setN] = useState(0);
  const [out, setOut] = useState("Interested");
  const { toast } = useToast();
  if (n >= calls.length) return <Page narrow title="Call screen"><Card><div className="py-6 text-center"><p className="text-4xl" aria-hidden>🎉</p><p className="mt-2 font-display text-lg font-bold">All calls done</p><p className="text-sm text-ink-600">Every call for today is recorded.</p><div className="mt-4 flex justify-center gap-2"><Button onClick={() => setN(0)}>Start again</Button><Button variant="primary" href={`${C}/followups`}>Back to follow-ups</Button></div></div></Card></Page>;
  const f = calls[n];
  const l = CO_LEADS.find((x) => x.id === f.lead)!;
  return (
    <Page title="Call screen" sub={`Call ${n + 1} of ${calls.length} for today`}>
      <Split side={<><Card title="So far"><Timeline items={coHistory(l)} /></Card><Joy title="What to say">Start with {l.interest.toLowerCase()}, then ask what matters most to the family. End by fixing a day to visit.</Joy></>}>
        <Card>
          <div className="flex flex-wrap items-center gap-4"><Avatar name={l.parent} size={56} /><div className="min-w-0 flex-1"><p className="font-display text-lg font-bold">{l.parent}</p><p className="text-sm text-ink-600">Parent of {l.n} · {l.cls} · {l.phone}</p></div><Button variant="success" icon={Phone} onClick={() => toast(`Calling ${l.parent}…`)}>Call now</Button></div>
          <div className="mt-4"><Notice icon={MessageCircle}>{f.why}</Notice></div>
        </Card>
        <Card title="How did it go?">
          <form key={f.id} className="space-y-4" onSubmit={(e) => { e.preventDefault(); toast(`Call saved · ${out}`); setN(n + 1); setOut("Interested"); }}>
            <Chips options={["Interested", "Call later", "Will visit", "No answer", "Not interested"]} value={out} onChange={setOut} />
            <Field label="Notes"><Textarea placeholder="What did they say?" /></Field>
            {out !== "Not interested" && <FormFields fields={[{ label: "Next follow-up", type: "date", defaultValue: "2026-12-23" }, { label: "Time", type: "time", defaultValue: "11:00" }]} />}
            <div className="flex justify-between gap-2"><Button icon={PhoneOff} onClick={() => setN(n + 1)}>Skip</Button><Button type="submit" variant="primary" icon={ArrowRight}>{n === calls.length - 1 ? "Save and finish" : "Save and next"}</Button></div>
          </form>
        </Card>
      </Split>
    </Page>
  );
}

/* ---------------------------------------------------------------- Counselling */
const COURSES: { name: string; cls: string; likes: string[]; leads: string }[] = [
  { name: "Physics, Chemistry, Maths", cls: "Class 11 Science", likes: ["Maths", "Science", "Computers"], leads: "Engineering, architecture, defence" },
  { name: "Physics, Chemistry, Biology", cls: "Class 11 Science", likes: ["Science", "Helping people"], leads: "Medicine, nursing, farming science" },
  { name: "Commerce with Computer", cls: "Class 11 Commerce", likes: ["Business", "Computers", "Maths"], leads: "Accounts, banking, own business" },
  { name: "Commerce with Physical Education", cls: "Class 11 Commerce", likes: ["Business", "Sports"], leads: "Sports management, trade" },
  { name: "Class 9 with sports coaching", cls: "Class 9", likes: ["Sports", "Science"], leads: "All streams stay open in Class 11" },
  { name: "Class 6 with the art and music club", cls: "Class 6", likes: ["Art", "Helping people"], leads: "All subjects, plus stage practice" },
];
const LIKES = ["Maths", "Science", "Computers", "Business", "Helping people", "Sports", "Art"];
function LikePicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return <div className="flex flex-wrap gap-2">{LIKES.map((l) => { const on = value.includes(l); return <button key={l} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== l) : [...value, l])} className={cn("inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-semibold", on ? "border-transparent bg-brand-gradient text-white" : "border-ink-200 bg-white text-ink-700 hover:border-brand-300")}>{on && <Check className="h-3.5 w-3.5" aria-hidden />}{l}</button>; })}</div>;
}
const matches = (likes: string[], cls = "Any class") => COURSES.filter((c) => cls === "Any class" || c.cls === cls).map((c) => ({ ...c, hit: c.likes.filter((l) => likes.includes(l)) })).filter((c) => c.hit.length > 0).sort((a, b) => b.hit.length - a.hit.length);
function Finder() {
  const [likes, setLikes] = useState(["Maths", "Computers"]);
  const [cls, setCls] = useState("Any class");
  const list = matches(likes, cls);
  return (
    <Page title="Course finder" sub="Pick what the child likes. The best match comes first.">
      <Card><Stack><div><p className="mb-1.5 text-xs font-semibold text-ink-700">The child likes</p><LikePicker value={likes} onChange={setLikes} /></div><Field label="Class" className="max-w-xs"><Select options={["Any class", "Class 6", "Class 9", "Class 11 Science", "Class 11 Commerce"]} value={cls} onChange={(e) => setCls(e.target.value)} /></Field></Stack></Card>
      {list.length === 0 && <Card><p className="py-4 text-center text-sm text-ink-600">No course matches yet. Pick one more thing the child likes, or choose “Any class”.</p></Card>}
      <Grid cols={2}>{list.map((c, i) => <Card key={c.name} title={c.name} subtitle={`${c.cls} · ${inr(CO_FEES[c.cls])} a year`} action={i === 0 ? <Badge tone="green"><Star className="h-3 w-3" aria-hidden />Best match</Badge> : undefined}><KV items={[["Fits because", `Likes ${c.hit.join(", ").toLowerCase()}`], ["Can lead to", c.leads]]} /><div className="mt-3"><Do size="sm" icon={Send} label="Send to parent" done={`${c.name} sent to parent`} /></div></Card>)}</Grid>
    </Page>
  );
}
function Session() {
  const s = CO_SESSIONS.find((x) => x.status === "Scheduled")!;
  const [likes, setLikes] = useState(["Sports", "Science"]);
  const best = matches(likes, s.cls)[0]?.name ?? s.advice;
  return (
    <Page title={`Session with ${s.n}`} sub={`${s.cls} · ${s.when} · ${s.mode}`} actions={<Button href={recordHref("counsellor", "leads", s.lead)}>Open lead</Button>}>
      <Wizard finish="Save session" done={{ title: "Session saved", text: "The parent gets a short summary. The lead is ready for an application.", href: `${C}/counselling`, label: "Back to counselling" }} steps={[
        { title: "Get to know", content: <Stack><div><p className="mb-1.5 text-xs font-semibold text-ink-700">What does the child like?</p><LikePicker value={likes} onChange={setLikes} /></div><FormFields fields={[{ label: "Last result", placeholder: "e.g. 78%" }, { label: "Best subject" }, { label: "What worries the family?", type: "textarea" }]} /></Stack> },
        { title: "Suggest", content: <Stack><Joy title="Joy's idea"><b>{best}</b> suits this child, going by {likes.length ? likes.join(" and ").toLowerCase() : "the class they asked for"}. It is only an idea; you decide.</Joy><FormFields fields={[{ label: "Your suggestion", defaultValue: best, full: true }, { label: "Why", type: "textarea" }]} /></Stack> },
        { title: "Next step", content: <FormFields fields={[{ label: "What happens next", type: "select", options: ["Send application form", "Visit the school", "Talk again", "Not joining"], full: true }, { label: "Follow-up date", type: "date" }, { label: "Time", type: "time" }]} /> },
      ]} />
    </Page>
  );
}

/* ---------------------------------------------------------------- Admissions and registration */
function Documents() {
  const list = CO_APPLICATIONS.filter((a) => a.step !== "Approved");
  const [id, setId] = useState(list[0].id);
  const [ok, setOk] = useState<Record<string, boolean>>(() => Object.fromEntries(list.flatMap((a) => CO_DOCS.slice(0, a.docs).map((d) => [`${a.id}/${d}`, true]))));
  const { toast } = useToast();
  const a = list.find((x) => x.id === id)!;
  const count = (x: string) => CO_DOCS.filter((d) => ok[`${x}/${d}`]).length;
  const ready = count(id) === CO_DOCS.length;
  return (
    <Page title="Document check" sub="Match each paper with the form, then mark it as checked">
      <div className="grid gap-3 md:gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Card title="Applications"><ul className="space-y-2">{list.map((x) => <li key={x.id}><button type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)} className={cn("w-full rounded-xl p-2.5 text-left ring-1", x.id === id ? "bg-brand-50 ring-brand-300" : "ring-ink-200/70 hover:bg-ink-50")}><Person name={x.n} sub={`${x.cls} · ${count(x.id)} of 5 checked`} size={28} /><Progress className="mt-2 h-1.5" value={count(x.id) * 20} label={`${x.n} papers checked`} tone={count(x.id) === 5 ? "green" : "amber"} /></button></li>)}</ul></Card>
        <Card title={a.n} subtitle={`${a.id} · ${a.cls}`} action={<Badge tone={ready ? "green" : "amber"}>{ready ? "All checked" : `${5 - count(id)} left`}</Badge>}>
          <ul className="divide-y divide-ink-100">{CO_DOCS.map((d, i) => { const key = `${id}/${d}`; const has = i < a.docs; return <li key={d} className="flex flex-wrap items-center gap-3 py-2.5"><FileText className="h-5 w-5 text-brand-500" aria-hidden /><span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{d}</span><span className="text-xs text-ink-600">{has ? "PDF from parent" : ok[key] ? "Paper copy seen at the desk" : "Not sent yet"}</span></span><Badge tone={statusTone(ok[key] ? "Verified" : "Missing")}>{ok[key] ? "Verified" : has ? "Not checked" : "Missing"}</Badge><Button size="sm" onClick={() => { setOk({ ...ok, [key]: !ok[key] }); toast(ok[key] ? `${d} unmarked` : `${d} checked`); }}>{ok[key] ? "Undo" : has ? "Mark checked" : "Seen on paper"}</Button></li>; })}</ul>
          <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-ink-100 pt-4"><Button icon={MessageCircle} disabled={ready} onClick={() => toast(`Upload link sent to ${a.parent}`)}>Ask for papers</Button><Button variant="primary" icon={Send} disabled={!ready} onClick={() => toast(`${a.n} sent to the principal`)}>Send for approval</Button></div>
        </Card>
      </div>
    </Page>
  );
}
function Approvals() {
  const wait = CO_APPLICATIONS.filter((a) => a.status === "Review"), done = CO_APPLICATIONS.filter((a) => a.step === "Approved");
  return (
    <Page title="Approvals" sub="The principal decides. You can follow each one here.">
      <Card title="Waiting for the principal"><List items={wait.map((a) => [`${a.n} · ${a.cls}`, "All 5 papers checked · Dr. S. Mishra", <Do key={a.id} size="sm" icon={Send} label="Remind" done="Principal reminded" />])} /></Card>
      <Card title="Approved"><Table badge={[3]} head={["Child", "Class", "Approved by", "Status"]} rows={done.map((a) => [a.n, a.cls, "Dr. S. Mishra", a.status])} href={(i) => recordHref("counsellor", "admissions", done[i].id)} /></Card>
    </Page>
  );
}
function Register() {
  const list = CO_REGISTRATIONS.filter((r) => r.enrol === "—");
  const [i, setI] = useState(0);
  const r = list[i], l = CO_LEADS.find((x) => x.id === r.lead)!;
  const no = `KVD/2027/${1190 + i}`;
  return (
    <Page narrow title="Register a student" sub="For children the principal has approved">
      <Wizard finish="Register student" done={{ title: `${r.n} is registered`, text: `Enrolment number ${no}. The parent gets the slip on WhatsApp.`, href: `${C}/registration/slip`, label: "See a slip" }} steps={[
        { title: "Student", content: <Stack><Field label="Approved student"><Select options={list.map((x) => `${x.n} · ${x.id}`)} value={`${r.n} · ${r.id}`} onChange={(e) => setI(e.target.selectedIndex)} /></Field><KV items={[["Class", r.cls], ["Parent", r.parent], ["Phone", l.phone], ["Papers", "5 of 5 checked"]]} /></Stack> },
        { title: "Class and needs", content: <FormFields key={r.id} fields={[{ label: "Section", type: "select", options: ["A", "B"] }, { label: "House", type: "select", options: ["Red", "Blue", "Green", "Yellow"] }, { label: "School bus", type: "select", options: ["No", "Route 1", "Route 3"] }, { label: "Hostel", type: "select", options: ["No", "Yes"] }, { label: "Blood group", type: "select", options: ["Not known", "A+", "B+", "O+", "AB+"] }, { label: "Emergency phone", type: "tel" }]} /> },
        { title: "Check", content: <Stack><KV items={[["Student", r.n], ["Class", r.cls], ["Session", "2027-28"], ["Enrolment no.", no]]} /><Notice tone="amber" icon={AlertTriangle}>The first fee payment is still due. You can register now; accounts will follow up by 28 December.</Notice></Stack> },
      ]} />
    </Page>
  );
}
function Slip() {
  const list = CO_REGISTRATIONS.filter((r) => r.enrol !== "—");
  const [i, setI] = useState(0);
  const r = list[i], l = CO_LEADS.find((x) => x.id === r.lead)!;
  return (
    <Page narrow title="Enrolment slip" actions={<><Select aria-label="Student" className="h-9 w-48" options={list.map((x) => `${x.n} · ${x.id}`)} value={`${r.n} · ${r.id}`} onChange={(e) => setI(e.target.selectedIndex)} /><PrintButton label="Print" /></>}>
      <Paper org="KV Durg" line="Admissions desk · session 2027-28" title="Enrolment slip" no={r.id} sign="Principal">
        <div className="flex flex-wrap items-start justify-between gap-4"><KV items={[["Student", r.n], ["Enrolment no.", r.enrol], ["Class", r.cls], ["Registered on", r.on], ["Parent", r.parent], ["Phone", l.phone]]} /><QrCode className="h-20 w-20" aria-label="QR code of the enrolment slip" /></div>
        <p className="text-xs text-ink-600">Bring this slip on the first day, 1 April 2027. Scan the code to sign in to the app.</p>
      </Paper>
    </Page>
  );
}

/* ---------------------------------------------------------------- Fees */
function Quote() {
  const [cls, setCls] = useState(CO_CLASSES[2]);
  const [bus, setBus] = useState("No bus");
  const [off, setOff] = useState("None");
  const base = CO_FEES[cls], b = bus === "No bus" ? 0 : 14400, d = off === "None" ? 0 : Math.round(base * (off.startsWith("Brother") ? 0.1 : 0.15));
  const total = base + b - d;
  return (
    <Page title="Fee quote" sub="Work out the fee while the parent is with you">
      <Split side={<Card title="For the year"><p className="font-display text-3xl font-bold" aria-live="polite">{inr(total)}</p><p className="text-xs text-ink-600">4 payments of {inr(total / 4)}</p><div className="mt-4 space-y-2 text-sm">{([["School fee", base], ["Bus", b], ["Discount", -d]] as [string, number][]).map(([k, v]) => <div key={k} className="flex justify-between"><span className="text-ink-600">{k}</span><span className="font-semibold tabular-nums">{v < 0 ? `− ${inr(-v)}` : inr(v)}</span></div>)}</div><div className="mt-4"><Do full variant="primary" icon={Send} label="Send to parent" done="Fee quote sent to parent" /></div></Card>}>
        <Card title="Choose"><div className="grid gap-3 sm:grid-cols-2"><Field label="Class"><Select options={CO_CLASSES} value={cls} onChange={(e) => setCls(e.target.value)} /></Field><Field label="School bus"><Select options={["No bus", "Bus, ₹14,400 a year"]} value={bus} onChange={(e) => setBus(e.target.value)} /></Field><Field label="Discount" hint="Accounts must agree before it is final"><Select options={["None", "Brother or sister here, 10%", "Merit, 15%"]} value={off} onChange={(e) => setOff(e.target.value)} /></Field></div></Card>
        <Card title="Fee for each class"><Table right={[1, 2]} head={["Class", "Year", "Each payment"]} rows={CO_CLASSES.map((c) => [c, inr(CO_FEES[c]), inr(CO_FEES[c] / 4)])} /></Card>
      </Split>
    </Page>
  );
}
function Accounts() {
  const [a, b] = CO_REGISTRATIONS;
  return (
    <Page title="Ask accounts" sub="Questions about payments, discounts and receipts">
      <Split side={<Card title="Open requests"><List items={[[`Receipt for ${a.n}`, "Asked today", "Open"], [`10% discount for ${b.n}`, "Waiting for the principal", "Pending"], ["Bus fee for Route 3", "Answered on 18 December", "Resolved"]]} /></Card>}>
        <Thread who="Accounts team" sub="KV Durg · replies in about an hour" initial={[["me", `Hello, can you check if the fee for ${a.n} has come in?`, "10:02 am"], ["them", "Yes, it came this morning. I will send the receipt by noon.", "10:20 am"], ["me", "Thank you. I will tell the parent.", "10:21 am"]]} />
      </Split>
    </Page>
  );
}

/* ---------------------------------------------------------------- Messages, records, reports */
function Templates() {
  const t: [string, string, string][] = [["Thank you for your enquiry", "Thank you for asking about KV Durg. Nidhi from our admissions desk will call you today.", "Approved"], ["Visit the school", "We would love to show you the school. Please choose a day that suits you.", "Approved"], ["Papers missing", "Please upload the missing papers so we can finish the application.", "Approved"], ["Admission approved", "Good news! The admission is approved. Please register within 7 days.", "Approved"], ["Winter open day", "Come and see our labs and sports ground on 9 January, 10 am.", "Pending"]];
  return (
    <Page title="Templates" sub="Ready messages in English and Hindi">
      <Grid cols={2}>{t.map(([n, m, s]) => <Card key={n} title={n} action={<Badge tone={statusTone(s)}>{s}</Badge>}><Textarea aria-label={`Text of ${n}`} defaultValue={m} /><div className="mt-2 flex gap-2"><Do size="sm" label="Save" done="Template saved" /><Button size="sm" variant="primary" href={`${C}/messages`}>Use</Button></div></Card>)}</Grid>
    </Page>
  );
}
function Sent() {
  return (
    <Page title="Sent messages" sub="Who got them and who read them" actions={<Button variant="primary" icon={Send} href={`${C}/messages`}>New message</Button>}>
      <Card><Table search="Search message" right={[4]} badge={[3]} head={["Message", "To", "Sent", "Status", "Read"]} rows={[["Admissions are open", "All open leads", "18 Dec, 11:00 am", "Delivered", "82%"], ["Papers missing", "Parents with papers left", "17 Dec, 10:00 am", "Delivered", "100%"], ["Admission approved", "Approved students", "2 Dec, 3:30 pm", "Delivered", "100%"], ["Winter open day", "All open leads", "28 Dec, 10:00 am", "Scheduled", "—"]]} /></Card>
    </Page>
  );
}
function Duplicates() {
  const [gone, setGone] = useState<Record<string, string>>({});
  const { toast } = useToast();
  const rows = CO_CRM.slice(1, 4).map((c, i) => ({ ...c, other: `${c.n.split(" ")[0]} ${c.n.split(" ")[1][0]}.`, why: ["Same phone number", "Same parent and class", "Same name and town"][i] }));
  const set = (id: string, v: string) => { setGone({ ...gone, [id]: v }); toast(v); };
  return (
    <Page title="Duplicate records" sub="Two records that may be the same child. Joining keeps the history of both.">
      {rows.map((r) => <Card key={r.id} title={r.why} action={gone[r.id] ? <Badge tone="green">{gone[r.id]}</Badge> : undefined}>
        <div className="grid gap-3 sm:grid-cols-2">{[[r.n, `${r.id} · ${r.talks} talks · ${r.stage}`], [r.other, `Website form · 1 enquiry · ${r.cls}`]].map(([n, s]) => <div key={s} className="rounded-xl p-3 ring-1 ring-ink-200/70"><Person name={n} sub={s} size={30} /></div>)}</div>
        {!gone[r.id] && <div className="mt-3 flex justify-end gap-2"><Button size="sm" onClick={() => set(r.id, "Kept as two")}>Not the same</Button><Button size="sm" variant="primary" onClick={() => set(r.id, "Joined")}>Join records</Button></div>}
      </Card>)}
    </Page>
  );
}
function Conversion() {
  const pct = (n: number) => Math.round((n / CO_LEADS.length) * 100);
  return (
    <Page title="Lead conversion" sub="How far leads get, and where they stop" actions={<PrintButton label="Print" />}>
      <Stats><Stat label="Leads" value={CO_LEADS.length} /><Stat label="Counselled" value={`${pct(reached(2))}%`} /><Stat label="Applied" value={`${pct(reached(3))}%`} /><Stat label="Admitted" value={`${pct(reached(4))}%`} /></Stats>
      <Split side={<><Card title="Out of all leads"><Meters items={CO_STAGES.slice(1).map((s, i): [string, number] => [s, pct(reached(i + 1))])} /></Card><Joy title="Joy's idea"><Sparkles className="mr-1 inline h-4 w-4" aria-hidden />Families who visit the school are more likely to apply. Offer a visit on the first call.</Joy></>}>
        <Card title="Leads at each step"><BarsChart x="s" data={CO_STAGES.map((s, i) => ({ s, v: reached(i) }))} series={[{ key: "v", label: "Leads" }]} /></Card>
        <Card title="By class"><Table right={[1, 2, 3]} head={["Class", "Leads", "Applied", "Admitted"]} rows={CO_CLASSES.map((c) => { const l = CO_LEADS.filter((x) => x.cls === c); return [c, l.length, l.filter((x) => x.step >= 3).length, l.filter((x) => x.step >= 4).length]; })} /></Card>
      </Split>
    </Page>
  );
}
function Builder() {
  const [about, setAbout] = useState("Enquiries");
  const data: Record<string, { head: string[]; rows: (string | number)[][] }> = {
    Enquiries: { head: ["Child", "Class", "Came by", "Received"], rows: CO_ENQUIRIES.map((e) => [e.n, e.cls, e.channel, e.came]) },
    Leads: { head: ["Child", "Class", "Came by", "Stage"], rows: CO_LEADS.map((l) => [l.n, l.cls, l.source, l.status]) },
    Counselling: { head: ["Child", "Likes", "Suggested", "Status"], rows: CO_SESSIONS.map((s) => [s.n, s.interest, s.advice, s.status]) },
    Admissions: { head: ["Child", "Class", "Now at", "Status"], rows: CO_APPLICATIONS.map((a) => [a.n, a.cls, a.step, a.status]) },
    Registrations: { head: ["Student", "Class", "Enrolment no.", "Status"], rows: CO_REGISTRATIONS.map((r) => [r.n, r.cls, r.enrol, r.status]) },
  };
  const d = data[about];
  return (
    <Page title="Report builder" sub="Choose what you want to see, then save or send it">
      <Split side={<Card title="Send it"><FormFields fields={[{ label: "File", type: "select", options: ["Excel", "PDF"], full: true }, { label: "Send to", type: "select", options: ["Me", "Principal", "School office"], full: true }, { label: "How often", type: "select", options: ["Only once", "Every Monday", "Every month"], full: true }]} /><div className="mt-3"><Do key={about} full variant="primary" icon={Send} label="Make report" done={`${about} report is ready`} /></div></Card>}>
        <Card title="Report about"><Chips options={Object.keys(data)} value={about} onChange={setAbout} /></Card>
        <Card title="Preview" subtitle={`${d.rows.length} rows`}><Table key={about} badge={about === "Enquiries" ? [] : [3]} head={d.head} rows={d.rows} pageSize={8} /></Card>
      </Split>
    </Page>
  );
}

export const pages: Record<string, ComponentType> = {
  "enquiries/new": NewEnquiry, "enquiries/sources": Sources, "leads/board": Board, "leads/import": ImportLeads, "followups/calendar": Calendar, "followups/call": CallScreen,
  "counselling/session": Session, "counselling/finder": Finder, "admissions/documents": Documents, "admissions/approvals": Approvals, "registration/new": Register, "registration/slip": Slip,
  "fees/quote": Quote, "fees/accounts": Accounts, "messages/templates": Templates, "messages/history": Sent, "crm/duplicates": Duplicates, "reports/conversion": Conversion, "reports/builder": Builder,
};
