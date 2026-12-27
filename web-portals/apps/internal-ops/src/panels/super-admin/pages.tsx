"use client";

import { useState, type ComponentType } from "react";
import { AlertTriangle, Check, Database, Download, FileText, Globe, HardDrive, Phone, Play, Plus, RefreshCw, Server, Shield, Sparkles, Upload, Wifi } from "lucide-react";
import { Badge, Button, Card, ConfirmButton, Field, FormFields, FormModal, Grid, Input, Joy, KV, Notice, Person, Progress, Select, Stack, Stat, Stats, Textarea, Timeline, Toggle, inr } from "@ai-gurukul/ui-components/ui";
import { BarsChart, DonutChart, LinesChart, TrendChart } from "@ai-gurukul/ui-components/charts";
import { Decide, Do, Form, List, Page, Pick, Seg, Split, Table, Wizard } from "@ai-gurukul/ui-components/kit";
import { MONTHS, SCHOOLS, people } from "@ai-gurukul/utilities/sample/mock";
import { SA_PAYOUTS } from "@ai-gurukul/utilities/sample/records";

const A = "/super-admin";

/* ---------------------------------------------------------------- Schools */
function Onboard() {
  return (
    <Page title="Onboard a school" sub="Five short steps. The school can start the same day.">
      <Wizard finish="Create school" done={{ title: "School created", text: "The school admin got a sign-in link by SMS and email.", href: `${A}/institutes`, label: "See all schools" }} steps={[
        { title: "School", content: <FormFields fields={[{ label: "School name", placeholder: "e.g. Govt. HSS Arang", full: true }, { label: "Board", type: "select", options: ["CGBSE", "CBSE", "ICSE"] }, { label: "District", type: "select", options: ["Raipur", "Durg", "Bilaspur", "Korba", "Bastar"] }, { label: "UDISE code", placeholder: "11-digit code" }, { label: "Students (approx.)", type: "number" }, { label: "Address", type: "textarea" }]} /> },
        { title: "Plan", content: <div className="grid gap-3 sm:grid-cols-3">{[["Pilot", "Free for 3 months", "All modules"], ["School plan", "₹12 per student a month", "Parent app shows ads"], ["Ad-free plan", "₹18 per student a month", "No ads anywhere"]].map(([t, s, x], i) => <label key={t} className="cursor-pointer rounded-xl border-2 border-ink-200 p-4 has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50"><input type="radio" name="plan" defaultChecked={i === 1} className="accent-brand-600" /><p className="mt-2 font-semibold">{t}</p><p className="text-sm text-ink-700">{s}</p><p className="text-xs text-ink-600">{x}</p></label>)}</div> },
        { title: "Modules", content: <div className="grid gap-x-8 sm:grid-cols-2">{["Attendance", "Fees", "Exams", "AI tutor", "Smart classroom", "Transport", "Hostel", "Accounts and payroll", "Parent Shop", "Admissions"].map((m, i) => <Toggle key={m} label={m} defaultOn={i !== 6 && i !== 4} />)}</div> },
        { title: "Admin", content: <FormFields fields={[{ label: "School admin name" }, { label: "Phone", type: "tel", placeholder: "98765 43210" }, { label: "Email", type: "email" }, { label: "Principal name" }]} /> },
        { title: "Check", content: <Stack><Notice tone="green" icon={Check}>Everything needed is filled in. You can change any of it later.</Notice><KV cols={3} items={[["Plan", "School plan"], ["Modules", "8 of 10"], ["First bill", "31 Jan 2027"], ["Data stored in", "India"], ["Sign-in link", "SMS and email"], ["Training", "Online, 45 minutes"]]} /></Stack> },
      ]} />
    </Page>
  );
}
function ImportSchools() {
  return (
    <Page title="Import schools" sub="Add many schools from one Excel file" actions={<Button icon={Download}>Excel template</Button>}>
      <Wizard finish="Import 46 schools" done={{ title: "46 schools imported", text: "2 rows were skipped. Sign-in links are on their way.", href: `${A}/institutes`, label: "See all schools" }} steps={[
        { title: "Upload", content: <FormFields fields={[{ label: "Excel or CSV file", type: "file", placeholder: "Up to 2,000 rows" }]} /> },
        { title: "Match columns", content: <Table head={["Column in your file", "Goes to", "Example"]} rows={[["School Name", "School name", "Govt. HSS Tilda"], ["UDISE", "UDISE code", "22110304501"], ["Dist", "District", "Raipur"], ["Mobile", "Admin phone", "98260 11223"], ["Strength", "Students", "812"]].map(([a, b, c]) => [a, <Select key={a} aria-label={`Field for ${a}`} options={[b, "Skip this column"]} className="h-8 w-44" />, c])} /> },
        { title: "Fix errors", content: <Stack><Notice tone="amber" icon={AlertTriangle}>48 rows read. 46 are fine, 2 need a fix or will be skipped.</Notice><Table head={["Row", "School", "Problem", "Fix"]} rows={[["12", "Govt. HS Kharora", "UDISE code has 10 digits", <Input key="a" aria-label="UDISE code for row 12" defaultValue="2211030450" className="h-8 w-40" />], ["31", "KV Durg", "Already in the system", <Badge key="b" tone="gray">Will be skipped</Badge>]]} /></Stack> },
      ]} />
    </Page>
  );
}
function Plans() {
  const plans = [["Pilot", 0, "blue"], ["School plan", 12, "green"], ["Ad-free plan", 18, "violet"]] as const;
  return (
    <Page title="Plans and pricing" sub="What each plan costs and includes" actions={<FormModal label="New plan" icon={Plus} title="New plan" submit="Save plan" done="Plan saved" fields={[{ label: "Plan name", required: true }, { label: "₹ per student a month", type: "number", required: true }, { label: "Shows ads", type: "select", options: ["Yes", "No"] }, { label: "Shortest term", type: "select", options: ["1 year", "2 years", "3 years"] }]} />}>
      <Grid cols={3}>{plans.map(([n, v, t], i) => <Card key={n}><Badge tone={t}>{[2, 8, 2][i]} schools</Badge><p className="mt-2 font-display text-lg font-bold">{n}</p><p><span className="font-display text-2xl font-bold">{v ? inr(v) : "Free"}</span>{v > 0 && <span className="text-sm text-ink-600"> per student a month</span>}</p><Button size="sm" className="mt-3" href={`${A}/institutes`}>See schools</Button></Card>)}</Grid>
      <Card title="What is included"><Table pageSize={12} head={["Feature", "Pilot", "School plan", "Ad-free plan"]} rows={[["AI tutor questions a day", "20", "20", "50"], ["Smart classroom rooms", "2", "10", "All"], ["Storage", "20 GB", "200 GB", "500 GB"], ["Ads in parent app", "No", "Yes", "No"], ["School's own logo and web address", "No", "Yes", "Yes"], ["Phone support", "Weekdays", "Every day", "Every day, own manager"]]} /></Card>
    </Page>
  );
}
function NewRole() {
  const areas = ["Schools", "Users", "Content", "AI settings", "Marketplace", "Finance", "Ads", "Reports", "Security"];
  return (
    <Page title="Create a role" sub="Choose exactly what people with this role can see and do">
      <Card title="About the role"><FormFields fields={[{ label: "Role name", placeholder: "e.g. Regional support" }, { label: "Copy from", type: "select", options: ["Start empty", "Kwark support", "Finance", "Content reviewer"] }, { label: "Works for", type: "select", options: ["All schools", "One district", "Chosen schools"] }, { label: "2-step sign-in", type: "select", options: ["Always needed", "Optional"] }]} /></Card>
      <Card title="Permissions"><Table pageSize={12} head={["Area", "See", "Add and edit", "Delete", "Export"]} rows={areas.map((a, i) => [a, ...[0, 1, 2, 3].map((c) => <input key={c} type="checkbox" aria-label={`${a}: ${["see", "add and edit", "delete", "export"][c]}`} defaultChecked={c === 0 ? i < 5 : c === 1 && i < 2} className="h-4 w-4 accent-brand-600" />)])} /></Card>
      <div className="flex justify-end gap-2"><Button href={`${A}/users`}>Cancel</Button><Do variant="primary" label="Create role" done="Role created" /></div>
    </Page>
  );
}
function Sessions() {
  return (
    <Page title="Signed-in devices" sub="Who is signed in now. Sign out anything that looks wrong." actions={<ConfirmButton label="Sign everyone out" variant="danger" danger title="Sign out all Kwark staff?" text="Everyone has to sign in again with a code. Schools are not affected." confirm="Sign out all" done="All staff signed out" />}>
      <Stats><Stat label="Signed in now" value="38" /><Stat label="New devices today" value="4" /><Stat label="Blocked attempts" value="12" tone="warn" note="last 24 h" /><Stat label="Without 2-step" value="2" tone="down" note="fix soon" /></Stats>
      <Card><Table search="Search person or place" head={["Person", "Device", "Place", "Last used", ""]} rows={people(7, 91).map((n, i) => [<Person key="p" name={n} sub={["Support", "Finance", "Content"][i % 3]} size={28} />, ["Chrome · Windows", "Android app", "Safari · Mac"][i % 3], ["Raipur", "Durg", "Raipur", "Pune (new)"][i % 4], ["now", "5 min ago", "2 h ago"][i % 3], <Do key="d" size="sm" label="Sign out" done={`${n} signed out`} />])} /></Card>
    </Page>
  );
}
function Pair() {
  return (
    <Page title="Pair a device" sub="Connect a classroom edge box and camera to a school room">
      <Wizard finish="Finish pairing" done={{ title: "Room is ready", text: "Face templates will copy to the box within 10 minutes, only for children with consent.", href: `${A}/devices`, label: "All devices" }} steps={[
        { title: "Room", content: <FormFields fields={[{ label: "School", type: "select", options: SCHOOLS.map((s) => s.name) }, { label: "Room", placeholder: "e.g. 9-B" }]} /> },
        { title: "Box code", content: <div className="flex flex-col items-center gap-3 py-4 text-center"><p className="text-sm text-ink-700">Type this code on the box&apos;s setup screen</p><p className="rounded-2xl bg-brand-50 px-6 py-3 font-display text-3xl font-bold tracking-[.3em] text-brand-700">7K2 P91</p><p className="text-xs text-ink-600">Works for 10 minutes</p></div> },
        { title: "Camera", content: <FormFields fields={[{ label: "Camera make", type: "select", options: ["Hikvision", "CP Plus", "Dahua", "Other"] }, { label: "Camera address on school network", placeholder: "192.168.1.40" }, { label: "Camera user name" }, { label: "Camera password", type: "password" }]} /> },
        { title: "Test", content: <List icon={Wifi} items={[["Box is online", "42 Mbps", "Done"], ["Camera picture", "4 MP, clear", "Done"], ["Light in the room", "Good", "Done"], ["Clock", "Matches India time", "Done"]]} /> },
      ]} />
    </Page>
  );
}
function DeviceAlerts() {
  return (
    <Page title="Device alerts" sub="Boxes and cameras that need someone to look">
      <Split side={<Card title="Alert rules"><Toggle defaultOn label="Box offline for 15 minutes" sub="School hours only" /><Toggle defaultOn label="Camera picture is blurry" /><Toggle defaultOn label="Less than 80% faces matched" /><Toggle label="Box is too hot" sub="Above 75 °C" /><Field label="Tell" className="mt-2"><Select options={["Kwark support and school admin", "Kwark support only"]} /></Field></Card>}>
        <Card title="Open alerts"><Table badge={[3]} head={["Room", "Problem", "Since", "Status", ""]} rows={[["SSM Jagdalpur · 9", "Offline", "06:12", "Urgent"], ["Sunrise · 12-Sci", "Blurry picture, 22 of 36 matched", "08:40", "Open"], ["Holy Cross · 6-A", "Clock is 4 minutes slow", "Yesterday", "Open"]].map((r, i) => [...r, <Do key={i} size="sm" label="Assign to me" done="Assigned to you" />])} /></Card>
        <Card title="Alerts in the last 6 months"><BarsChart x="m" height={200} data={MONTHS.map((m, i) => ({ m, v: [41, 38, 30, 22, 19, 14][i] }))} series={[{ key: "v", label: "Alerts" }]} /></Card>
      </Split>
    </Page>
  );
}

/* ---------------------------------------------------------------- Learning */
function Review() {
  return (
    <Page title="Review AI notes" sub="Hamara Itihas, Class 8 · Chapter 5 · section 2 of 6" actions={<Seg label="Language" options={["Hindi", "English"]} />}>
      <div className="grid gap-3 md:gap-4 lg:grid-cols-2">
        <Card title="From the textbook" subtitle="Page 58"><p className="text-sm leading-relaxed">The revolt began at Meerut on 10 May 1857. Soldiers marched to Delhi and declared Bahadur Shah Zafar their leader. It soon spread to Kanpur, Lucknow and Jhansi.</p><p className="mt-3 text-xs text-ink-600">(Sample text for the design build.)</p></Card>
        <Card title="Joy's notes" action={<Badge tone="amber">1 thing to check</Badge>}><Textarea aria-label="Joy's notes" className="min-h-[150px]" defaultValue={"• The revolt started in Meerut on 10 May 1857.\n• Soldiers reached Delhi and chose Bahadur Shah Zafar as leader.\n• It spread to Kanpur, Lucknow, Jhansi and Raipur."} /><Notice tone="amber" icon={AlertTriangle}><b>Raipur</b> is not on this page of the book. Remove it, or add where it comes from.</Notice></Card>
      </div>
      <Split side={<Card title="Checks"><List icon={Check} items={[["Facts match the book", "5 of 6", "Review"], ["Right level for Class 8", "Yes", "Done"], ["No copied sentences", "4% same", "Done"], ["Hindi spelling", "No mistakes", "Done"]]} /></Card>}>
        <Card title="Quiz made from this section"><List items={[["Where did the revolt begin?", "Answer: Meerut", <Decide key="1" />], ["Who was chosen as leader in Delhi?", "Answer: Bahadur Shah Zafar", <Decide key="2" />]]} /></Card>
      </Split>
      <div className="flex flex-wrap justify-end gap-2"><Button>Ask Joy to rewrite</Button><Do variant="primary" label="Approve and open next" done="Section approved" /></div>
    </Page>
  );
}
function ChapterEditor() {
  return (
    <Page title="Chapter editor" sub="Vigyan, Class 9 · Ch 8 Force and Laws of Motion" actions={<><Button icon={Play} href="/student/chapter">Preview as student</Button><Do variant="primary" label="Publish changes" done="Chapter published" /></>}>
      <Split side={<><Card title="Chapter settings"><FormFields fields={[{ label: "Status", type: "select", options: ["Live", "Draft"], full: true }, { label: "Weeks to teach", type: "number", defaultValue: "2" }, { label: "Marks in exam", type: "number", defaultValue: "8" }]} /></Card><Card title="Added to this chapter"><List items={[["Notes", "6 sections", "Live"], ["Videos", "4", "Live"], ["3D lab", "Collision carts", "Live"], ["Flashcards", "18", "Draft"]]} /></Card></>}>
        {["Balanced and unbalanced forces", "First law of motion", "Second law of motion", "Third law of motion", "Conservation of momentum"].map((s, i) => (
          <details key={s} open={i === 0} className="rounded-2xl bg-white p-4 shadow-card ring-1 ring-ink-200/60"><summary className="cursor-pointer text-sm font-semibold">8.{i + 1} {s}</summary><Textarea aria-label={`Text for ${s}`} className="mt-3 min-h-[120px]" defaultValue={`Short, clear notes about ${s.toLowerCase()} go here, with one example from daily life.`} /><div className="mt-2 flex flex-wrap gap-2"><Button size="sm" icon={Sparkles}>Joy, make it simpler</Button><Button size="sm" icon={Plus}>Add picture</Button><Button size="sm" icon={Plus}>Add video</Button></div></details>
        ))}
      </Split>
    </Page>
  );
}
function UploadVideo() {
  return (
    <Page title="Upload video" sub="Joy adds captions, chapters and a Hindi voice for you">
      <Split side={<Card title="In progress"><Stack>{[["Triangles one-shot.mp4", 72, "Uploading"], ["Heredity.mp4", 100, "Writing captions"]].map(([t, v, s]) => <div key={t as string}><p className="truncate text-sm font-semibold">{t}</p><p className="mb-1 text-xs text-ink-600">{s} · {v}%</p><Progress value={v as number} label={t as string} /></div>)}</Stack></Card>}>
        <Card><Form submit="Upload" done="Video added to the queue" fields={[{ label: "Video file", type: "file", placeholder: "MP4 up to 4 GB", required: true }, { label: "Title", required: true, full: true }, { label: "Book", type: "select", options: ["Vigyan, Class 9", "Mathematics, Class 10", "Beehive, Class 9"] }, { label: "Chapter", type: "select", options: ["Ch 8 · Force and Laws of Motion", "Ch 9 · Gravitation"] }, { label: "Type", type: "select", options: ["One-shot", "Short explainer", "3D lesson"] }, { label: "Spoken language", type: "select", options: ["Hindi", "English", "Both"] }]}><div className="divide-y divide-ink-100"><Toggle defaultOn label="Write captions in Hindi and English" /><Toggle defaultOn label="Split into chapters" /><Toggle defaultOn label="Make a small version for slow internet" sub="About 20 MB for each 10 minutes" /></div></Form></Card>
      </Split>
    </Page>
  );
}
function AiLogs() {
  return (
    <Page title="AI logs" sub="What was asked and answered. Names are hidden." actions={<Button icon={Download}>Export</Button>}>
      <Stats><Stat label="Answers today" value="48,210" /><Stat label="From the textbook" value="98.6%" tone="up" /><Stat label="Sent to a teacher" value="412" /><Stat label="Blocked for safety" value="9" tone="warn" /></Stats>
      <Card><Table search="Search questions" badge={[4]} right={[3]} head={["Question", "School and class", "Used for", "Seconds", "Result"]} rows={[["Why do we fall when a bus stops?", "KV Durg · 9", "Tutor", 1.8, "Approved"], ["What is the capital of Australia?", "KV Durg · 9", "Tutor", 0.9, "Out"], ["10 questions on heredity", "DPS Raipur · 10", "Quiz", 6.2, "Approved"], ["Write my essay for me", "Holy Cross · 8", "Tutor", 1.1, "Blocked"], ["Plan for Ch 9 in 40 minutes", "Sunrise · staff", "Planner", 7.4, "Approved"]].map((r) => [...r.slice(0, 4), r[4] === "Out" ? <Badge key="o" tone="blue">Sent to teacher</Badge> : r[4]])} /></Card>
      <Joy title="What Joy noticed">Questions about <b>Triangles: congruence</b> went up by 40% this week in Class 9. A short video may help.</Joy>
    </Page>
  );
}
function Playground() {
  const [run, setRun] = useState(false);
  return (
    <Page title="Try a prompt" sub="Test how Joy answers before you change it for everyone">
      <div className="grid gap-3 md:gap-4 lg:grid-cols-2">
        <Card title="Set up"><FormFields fields={[{ label: "Used for", type: "select", options: ["Tutor", "Quiz", "Notes", "Lesson plan"] }, { label: "Class", type: "select", options: ["Class 9", "Class 6", "Class 12"] }, { label: "Instructions", type: "textarea", defaultValue: "Answer only from the chapter. Use short sentences. Give one example from daily life in Chhattisgarh." }, { label: "Test question", type: "textarea", defaultValue: "Why does a boat move back when I jump off it?" }]} /><Button className="mt-4" variant="primary" icon={Play} onClick={() => setRun(true)}>Run test</Button></Card>
        <Card title="Answer">{run ? <Stack><p className="animate-pop rounded-xl bg-ink-50 p-3 text-sm leading-relaxed">When you jump, your feet push the boat back. The boat pushes you forward with the same force. That is Newton&apos;s third law. You may have seen it on the ghats of the Mahanadi.</p><p className="text-xs text-ink-600">From: Science 9 · Ch 8, page 112 · sample answer</p><KV cols={3} items={[["Time", "1.7 s"], ["Cost", "₹0.04"], ["Safety", "Passed"]]} /><Do variant="primary" label="Use these instructions" done="Saved for the tutor" /></Stack> : <p className="py-10 text-center text-sm text-ink-600">Run the test to see Joy&apos;s answer here.</p>}</Card>
      </div>
    </Page>
  );
}
function Costs() {
  return (
    <Page title="Usage and cost" sub="December so far" actions={<Seg label="Period" options={["Month", "Year"]} />}>
      <Stats><Stat label="Spent" value="₹3.42 L" note="68% of limit" /><Stat label="Per student" value="₹1.90" tone="up" note="₹0.30 less than Nov" /><Stat label="Questions answered" value="11.2 L" /><Stat label="Likely by month end" value="₹4.9 L" /></Stats>
      <Grid cols={2}><Card title="Cost by month, ₹ lakh"><TrendChart x="m" data={MONTHS.map((m, i) => ({ m, v: [2.1, 2.6, 3.3, 4.1, 4.4, 3.4][i] }))} series={[{ key: "v", label: "₹ lakh" }]} /></Card><Card title="Where it goes"><DonutChart data={[{ name: "Tutor", value: 54 }, { name: "Notes and quizzes", value: 22 }, { name: "Answer checking", value: 16 }, { name: "Voice", value: 8 }]} center={{ value: "₹3.42 L", label: "this month" }} /></Card></Grid>
      <Card title="Limits"><div className="grid gap-4 sm:grid-cols-3"><Field label="Monthly limit (₹)"><Input defaultValue="500000" inputMode="numeric" /></Field><Field label="Warn me at"><Select options={["80%", "70%", "90%"]} /></Field><Field label="At the limit"><Select options={["Use the lower-cost model", "Stop new requests"]} /></Field></div><div className="mt-4 flex justify-end"><Do variant="primary" label="Save limits" done="Limits saved" /></div></Card>
    </Page>
  );
}

/* ---------------------------------------------------------------- Business */
function Providers() {
  return (
    <Page title="Providers" sub="Academies and teachers who sell courses" actions={<FormModal label="Invite provider" icon={Plus} title="Invite a provider" submit="Send invite" done="Invite sent" fields={[{ label: "Name", required: true }, { label: "Phone or email", required: true }, { label: "Royalty", type: "select", options: ["70%", "68%", "72%"] }]} />}>
      <Stats><Stat label="Providers" value="184" /><Stat label="Waiting for KYC" value="7" tone="warn" /><Stat label="Average rating" value="4.5 ★" /><Stat label="Sales, Dec" value="₹18.6 L" tone="up" /></Stats>
      <Card><Table search="Search provider" badge={[5]} right={[1, 2, 3]} href={(i) => `${A}/finance/${SA_PAYOUTS[i % SA_PAYOUTS.length].id}`} head={["Provider", "Courses", "Learners", "Sales", "Rating", "KYC"]} rows={[["Pathshala Academy", 12, "22,300", "₹6,82,000", "4.7 ★", "Approved"], ["Ravi Kumar (teacher)", 2, "8,100", "₹48,900", "4.8 ★", "Approved"], ["SkillUp Coding", 6, "5,600", "₹3,10,000", "4.6 ★", "Review"], ["Spoken English Hub", 3, "21,000", "₹92,400", "4.5 ★", "Pending"]]} /></Card>
    </Page>
  );
}
function Categories() {
  return (
    <Page title="Categories and home page" sub="What learners see first in the marketplace" actions={<Button href="/learner">See it as a learner</Button>}>
      <Split side={<Card title="Top banner"><FormFields fields={[{ label: "Heading", full: true, defaultValue: "Learn from India's best teachers" }, { label: "Picture", type: "file" }, { label: "Opens", type: "select", options: ["All courses", "JEE / NEET", "One course"], full: true }]} /><div className="mt-4"><Do full variant="primary" label="Save banner" done="Banner saved" /></div></Card>}>
        <Card title="Categories" action={<FormModal label="Add" size="sm" variant="secondary" icon={Plus} title="Add a category" submit="Add" done="Category added" fields={[{ label: "Name", required: true, full: true }]} />}><Table right={[1]} head={["Category", "Courses", "On home page", "Order"]} rows={["School exams", "JEE / NEET", "Coding", "Languages", "Govt jobs", "Hobbies"].map((c, i) => [c, 40 - i * 6, <input key="c" type="checkbox" aria-label={`Show ${c} on home page`} defaultChecked={i < 5} className="h-4 w-4 accent-brand-600" />, <Input key="o" aria-label={`Order of ${c}`} defaultValue={i + 1} className="h-8 w-16" />])} /></Card>
        <Card title="Picked by Kwark"><List items={[["JEE Physics crash course", "Position 1", "Live"], ["Class 10 Maths in Hindi", "Position 2", "Live"], ["Python for school students", "Position 3 · from 1 Jan", "Scheduled"]]} /></Card>
      </Split>
    </Page>
  );
}
function PayoutRun() {
  const tot = SA_PAYOUTS.reduce((a, x) => a + x.pending, 0);
  return (
    <Page title="Payout run" sub="November royalties · pays on 5 January 2027">
      <Wizard finish={`Send ${inr(Math.round(tot * 0.99))}`} done={{ title: "Payout run approved", text: "The bank sends the money on 5 January. Providers get their statement by email.", href: `${A}/finance`, label: "Back to finance" }} steps={[
        { title: "Who is paid", content: <Table right={[2, 3]} badge={[4]} head={["Provider", "Royalty", "Sales", "To pay", "Status"]} rows={SA_PAYOUTS.map((p) => [p.p, p.pct, inr(p.sales), inr(p.pending), p.status === "KYC done" ? "Approved" : "Pending"])} /> },
        { title: "Tax", content: <Stack><Notice icon={Shield}>TDS of 1% under section 194-O is taken from each payout and paid to the tax department by the 7th.</Notice><KV cols={3} items={[["Total royalty", inr(tot)], ["TDS 1%", inr(Math.round(tot * 0.01))], ["To providers", inr(Math.round(tot * 0.99))]]} /></Stack> },
        { title: "Approve", content: <FormFields fields={[{ label: "Pay from", type: "select", options: ["HDFC ****4410", "SBI ****7712"] }, { label: "Pay on", type: "date", defaultValue: "2027-01-05" }, { label: "Code sent to your phone", placeholder: "6 digits" }]} /> },
      ]} />
    </Page>
  );
}
function Invoices() {
  return (
    <Page title="Tax invoices" sub="GST invoices to learners and schools" actions={<Button icon={Download}>Download December</Button>}>
      <Stats><Stat label="Invoices, Dec" value="4,812" /><Stat label="Taxable value" value="₹15.8 L" /><Stat label="GST collected" value="₹2.84 L" /><Stat label="Credit notes" value="61" /></Stats>
      <Card><Table search="Search invoice or name" badge={[5]} right={[3, 4]} href={() => "/learner/orders/invoice"} head={["Invoice", "To", "State", "Taxable", "GST", "Status"]} rows={people(8, 88).map((n, i) => [`INV-MKT-2026-${48121 - i}`, n, ["Chhattisgarh", "Maharashtra", "Odisha"][i % 3], inr(2033 - i * 110), inr(366 - i * 20), i === 4 ? "Returned" : "Paid"])} /></Card>
    </Page>
  );
}
function Disputes() {
  return (
    <Page title="Bank disputes" sub="A learner asked their bank to take the money back. Reply with proof before the date.">
      <Split side={<Card title="Proof for CB-118"><FormFields fields={[{ label: "What happened", type: "textarea", defaultValue: "The learner watched 41 of 80 lessons and downloaded 6 notes after paying." }, { label: "More proof", type: "file" }]} /><List items={[["Tax invoice", undefined, "Done"], ["Watch history", undefined, "Done"], ["Sign-in record", undefined, "Done"]]} /><div className="mt-3"><Do full variant="primary" label="Send to bank" done="Proof sent to the bank" /></div></Card>}>
        <Stats cols={3}><Stat label="Open" value="3" tone="warn" note="₹7,997" /><Stat label="Won this year" value="71%" /><Stat label="Dispute rate" value="0.06%" tone="up" /></Stats>
        <Card><Table badge={[4]} right={[2]} head={["Dispute", "Course", "Amount", "Reply by", "Status"]} rows={[["CB-118", "NEET Biology", "₹3,499", "26 Dec", "Urgent"], ["CB-117", "JEE Physics", "₹2,999", "2 Jan", "Open"], ["CB-115", "Python", "₹1,499", "4 Jan", "Open"], ["CB-109", "JEE Physics", "₹2,999", "Closed", "Resolved"]]} /></Card>
      </Split>
    </Page>
  );
}
function NewCampaign() {
  return (
    <Page title="New campaign" sub="Ads show only to parents, never to children">
      <Wizard finish="Start campaign" done={{ title: "Campaign scheduled", text: "It starts on 1 January after a last check.", href: `${A}/ads`, label: "All ads" }} steps={[
        { title: "Advertiser", content: <FormFields fields={[{ label: "Advertiser", type: "select", options: ["Ganesh Uniforms", "Navneet Books CG", "StepRight Shoes"] }, { label: "Campaign name", placeholder: "e.g. New year books" }, { label: "Total budget (₹)", type: "number" }, { label: "Price per 1,000 views (₹)", type: "number", defaultValue: "120" }, { label: "Starts", type: "date" }, { label: "Ends", type: "date" }]} /> },
        { title: "Who sees it", content: <Stack><Field label="Districts"><Pick options={["All", "Raipur", "Durg", "Bilaspur", "Korba"]} /></Field><Field label="Child's class"><Pick options={["Any class", "1–5", "6–8", "9–10", "11–12"]} /></Field><Notice tone="green" icon={Shield}>About 38,000 parents. Schools on the ad-free plan are left out.</Notice></Stack> },
        { title: "The ad", content: <FormFields fields={[{ label: "Headline", full: true, placeholder: "Up to 40 letters" }, { label: "Picture", type: "file" }, { label: "Opens", type: "select", options: ["Parent Shop product", "Website"] }, { label: "Button", type: "select", options: ["Shop", "Learn more"] }]} /> },
      ]} />
    </Page>
  );
}
function AdPerf() {
  return (
    <Page title="Ad performance" sub="Last 30 days" actions={<Button icon={Download}>Excel</Button>}>
      <Stats><Stat label="Views" value="12.4 L" /><Stat label="Clicks" value="1.2%" tone="up" /><Stat label="Earned" value="₹1.86 L" /><Stat label="Paid to schools" value="₹55,800" note="30% share" /></Stats>
      <Card title="Views and clicks"><LinesChart x="w" data={["W1", "W2", "W3", "W4"].map((w, i) => ({ w, v: [2.6, 3.0, 3.3, 3.5][i], c: [2.7, 3.4, 4.1, 4.4][i] }))} series={[{ key: "v", label: "Views, lakh" }, { key: "c", label: "Clicks, thousand" }]} /></Card>
      <Card title="By campaign"><Table badge={[5]} right={[1, 2, 3, 4]} head={["Campaign", "Views", "Clicks", "Click rate", "Spent", "Status"]} rows={[["Winter blazers", "4,82,000", "5,302", "1.1%", "₹58,000", "Live"], ["Class 10 guide books", "3,10,000", "4,650", "1.5%", "₹37,200", "Live"], ["School shoes", "2,04,000", "1,836", "0.9%", "₹24,480", "Closed"]]} /></Card>
    </Page>
  );
}
function ShopProducts() {
  return (
    <Page title="Product approvals" sub="Check each product before parents can buy it">
      <Grid cols={3}>{[["Girls pinafore", "Ganesh Uniforms", 640, "Matches the Holy Cross uniform"], ["Water bottle 1 L", "KidsKart", 349, "Safety mark is missing in the photo"], ["Class 6 atlas", "Navneet Books CG", 280, "Price is the same as MRP"]].map(([t, s, v, n], i) => <Card key={t as string}><div className={["bg-sky-100", "bg-rose-100", "bg-emerald-100"][i] + " flex h-28 items-center justify-center rounded-xl text-4xl"} aria-hidden>{["👗", "🧴", "🗺️"][i]}</div><p className="mt-3 font-semibold">{t}</p><p className="text-xs text-ink-600">{s} · {inr(v as number)}</p><Notice tone={i === 1 ? "amber" : "green"}>{n}</Notice><div className="mt-3"><Decide no="Send back" /></div></Card>)}</Grid>
      <Card title="Checked this week"><List items={[["KV winter blazer", "Approved by Kwark Ops · 18 Dec", "Approved"], ["Toy gun set", "Not a school product", "Rejected"]]} /></Card>
    </Page>
  );
}
function ShopOrders() {
  return (
    <Page title="All orders" sub="Parent Shop orders from every seller" actions={<Button icon={Download}>Excel</Button>}>
      <Stats><Stat label="Orders, Dec" value="3,204" tone="up" note="18% more" /><Stat label="Sales" value="₹27.4 L" /><Stat label="Delivered on time" value="94%" /><Stat label="Returned" value="1.9%" /></Stats>
      <Card><Table search="Search order, parent or seller" badge={[5]} right={[4]} head={["Order", "Parent", "Seller", "Item", "Amount", "Status"]} rows={people(10, 140).map((n, i) => [`PS-${48120 + i}`, n, ["Ganesh Uniforms", "StepRight Shoes", "Navneet Books CG"][i % 3], ["Winter blazer", "School shoes", "Practice papers"][i % 3], inr([1450, 899, 320][i % 3]), ["New", "Shipped", "Delivered", "Delivered", "Delayed"][i % 5]])} /></Card>
    </Page>
  );
}

/* ---------------------------------------------------------------- Reports and platform */
function Builder() {
  const [shown, setShown] = useState(false);
  return (
    <Page title="Report builder" sub="Pick what you want to see. No Excel needed.">
      <Split side={<Card title="Set up"><FormFields fields={[{ label: "About", type: "select", options: ["Schools", "Students", "AI use", "Marketplace", "Ads"], full: true }, { label: "Show", type: "select", options: ["App use", "Attendance", "Average marks", "Money"], full: true }, { label: "Group by", type: "select", options: ["District", "Board", "Plan"], full: true }, { label: "From", type: "date" }, { label: "To", type: "date" }]} /><Button full className="mt-4" variant="primary" onClick={() => setShown(true)}>Make report</Button></Card>}>
        <Card title="App use by district" action={shown ? <Button size="sm" icon={Download}>Excel</Button> : undefined}>{shown ? <Stack><BarsChart x="d" data={["Raipur", "Durg", "Bilaspur", "Korba", "Bastar"].map((d, i) => ({ d, v: [82, 78, 71, 64, 49][i] }))} series={[{ key: "v", label: "Students active, %" }]} /><Do label="Save and send every Monday" done="Report scheduled" /></Stack> : <p className="py-12 text-center text-sm text-ink-600">Choose on the side, then press Make report.</p>}</Card>
      </Split>
    </Page>
  );
}
function ScheduledReports() {
  return (
    <Page title="Scheduled reports" sub="Sent by themselves by email" actions={<Button variant="primary" icon={Plus} href={`${A}/reports/builder`}>New report</Button>}>
      <Card><Table badge={[4]} head={["Report", "How often", "Goes to", "Last sent", "Status", ""]} rows={[["School health", "Every Monday, 8 am", "3 people", "21 Dec", "Active"], ["Marketplace sales", "1st of the month", "Finance team", "1 Dec", "Active"], ["District summary", "Every Friday", "5 officers", "18 Dec", "Active"], ["AI cost", "Every day", "2 people", "Paused", "Draft"]].map((r) => [...r, <Do key="r" size="sm" label="Send now" done={`${r[0]} sent`} />])} /></Card>
    </Page>
  );
}
function Incidents() {
  return (
    <Page title="Incidents" sub="When something broke, and what we did" actions={<FormModal label="Report incident" icon={AlertTriangle} title="New incident" submit="Open incident" done="Incident opened · on-call person told" fields={[{ label: "What is broken?", required: true, full: true }, { label: "How bad", type: "select", options: ["Everyone affected", "Some schools", "Small problem"] }, { label: "Service", type: "select", options: ["Sign-in", "Joy", "Fees", "Live classes"] }, { label: "Message for schools", type: "textarea" }]} />}>
      <Split side={<Card title="Open now: slow live video" action={<Badge tone="amber">Being fixed</Badge>}><Timeline items={[{ time: "13:20", title: "3 schools reported it", tone: "red" }, { time: "13:26", title: "Neha took charge" }, { time: "13:41", title: "Moved classes to the second region", tone: "amber" }, { time: "Next update", title: "14:15" }]} /><Do full variant="primary" label="Mark as fixed" done="Marked fixed · schools told" /></Card>}>
        <Stats cols={3}><Stat label="Working, 90 days" value="99.94%" tone="up" /><Stat label="Incidents this month" value="2" /><Stat label="Average time to fix" value="34 min" /></Stats>
        <Card title="Past incidents"><Table badge={[3]} head={["Date", "What happened", "Lasted", "Status"]} rows={[["8 Dec", "SMS codes came late", "22 min", "Resolved"], ["19 Nov", "Fee payments failed with one bank", "1 h 10 min", "Resolved"], ["2 Nov", "Joy was slow in the evening", "41 min", "Resolved"]]} /></Card>
      </Split>
    </Page>
  );
}
function Backups() {
  return (
    <Page title="Backups" sub="Copies of all data, kept in two Indian cities" actions={<Do icon={Database} variant="primary" label="Back up now" done="Backup started" />}>
      <Stats><Stat label="Last backup" value="02:00" note="Today · complete" tone="up" /><Stat label="Size" value="4.8 TB" icon={HardDrive} /><Stat label="Can go back" value="35 days" /><Stat label="Last practice restore" value="6 Dec" note="took 38 min" /></Stats>
      <Card title="Recent backups"><Table badge={[4]} head={["When", "What", "Size", "Kept in", "Status", ""]} rows={["21 Dec 02:00", "20 Dec 02:00", "19 Dec 02:00", "18 Dec 02:00"].map((d, i) => [d, "All data", `${(4.8 - i * 0.02).toFixed(2)} TB`, "Mumbai, Hyderabad", "Done", <ConfirmButton key="c" label="Restore" icon={RefreshCw} title={`Restore the copy from ${d}?`} text="It opens in a test area first. Live data is not changed until a second person agrees." confirm="Restore to test area" done="Restore started in the test area" />])} /></Card>
      <Notice icon={Server}>If Mumbai stops working, Hyderabad takes over in about 5 minutes.</Notice>
    </Page>
  );
}
function Compose() {
  const [m, setM] = useState("The app will be updated tonight from 11 pm to 11:30 pm. You may not be able to sign in during this time.");
  return (
    <Page title="Send a message" sub="To schools, staff, parents or students">
      <Split side={<Card title="How it looks"><div className="mx-auto w-full max-w-[260px] rounded-[28px] border-8 border-ink-900 bg-ink-50 p-3"><p className="text-center text-xs text-ink-600">9:41</p><div className="mt-3 rounded-2xl bg-white p-3 shadow-card"><p className="text-xs font-bold text-brand-700">AI Gurukul</p><p className="mt-1 break-words text-[13px]">{m || "Your message shows here."}</p></div></div></Card>}>
        <Card><Stack>
          <Field label="Send to"><Pick options={["School admins", "Principals", "Teachers", "Parents", "Students"]} /></Field>
          <div className="grid gap-3 sm:grid-cols-2"><Field label="Which schools"><Select options={["All 1,240 schools", "Raipur district", "Pilot schools"]} /></Field><Field label="When"><Select options={["Now", "Today 6 pm", "Pick a time"]} /></Field></div>
          <Field label="Message" hint={`${m.length} letters · about ${Math.max(1, Math.ceil(m.length / 153))} SMS`}><Textarea value={m} onChange={(e) => setM(e.target.value)} /></Field>
          <div className="divide-y divide-ink-100"><Toggle defaultOn label="App" /><Toggle label="SMS" sub="₹0.18 each" /><Toggle label="WhatsApp" sub="₹0.70 each" /></div>
          <div className="flex justify-end gap-2"><Button>Send me a test</Button><ConfirmButton variant="primary" label="Send" title="Send this message?" text="It goes to 1,240 school admins right away." confirm="Send now" done="Message sent" /></div>
        </Stack></Card>
      </Split>
    </Page>
  );
}
function CallMenu() {
  return (
    <Page title="Call menu" sub="What parents without a smartphone hear when they call 1800-000-000" actions={<Do variant="primary" label="Save menu" done="Call menu saved" />}>
      <Split side={<><Card title="Calls this month"><Stats cols={3}><Stat label="Calls" value="8,412" /><Stat label="Finished" value="91%" /></Stats></Card><Card title="Voice"><FormFields fields={[{ label: "Languages", type: "select", options: ["Hindi, Chhattisgarhi, English", "Hindi, English"], full: true }, { label: "Voice", type: "select", options: ["Joy (woman)", "Man"], full: true }]} /><Button full className="mt-3" icon={Phone}>Call me to test</Button></Card></>}>
        <Card title="Welcome"><Textarea aria-label="Welcome words" defaultValue="Namaste! Welcome to AI Gurukul. Press 1 for Hindi, 2 for Chhattisgarhi, 3 for English." /></Card>
        {[["1", "Attendance", "Was my child in school today?"], ["2", "Homework", "Hear today's homework"], ["3", "Fees", "Hear the amount due and last date"], ["4", "Bus", "Hear when the bus will reach the stop"], ["9", "Talk to the school", "Sends the call to the school office"]].map(([k, t, s]) => <Card key={k}><div className="flex flex-wrap items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-gradient font-display text-lg font-bold text-white">{k}</span><div className="min-w-0 flex-1"><Input aria-label={`Name for key ${k}`} defaultValue={t} className="h-9 font-semibold" /></div><p className="w-full text-sm text-ink-600 sm:w-64">{s}</p></div></Card>)}
      </Split>
    </Page>
  );
}
function Breach() {
  return (
    <Page title="Data breach plan" sub="What to do, in order, if private data may have leaked" actions={<ConfirmButton label="Start the plan" variant="danger" danger icon={AlertTriangle} title="Start the data breach plan?" text="The security team, legal team and leadership are called at once." confirm="Start now" done="Practice run started" />}>
      <Notice tone="green" icon={Shield}>No breach is open. Last practice run was on 14 November and took 52 minutes.</Notice>
      <Split side={<Card title="Who to call"><Stack>{people(4, 95).map((n, i) => <Person key={n} name={n} sub={["Security lead", "Data protection officer", "Legal", "School relations"][i]} />)}</Stack></Card>}>
        <Card title="Steps"><Timeline items={[{ time: "First 15 minutes", title: "Stop the leak", sub: "Turn off the account, key or server" }, { time: "1 hour", title: "Find what was seen", sub: "Whose data, which fields, how many schools" }, { time: "6 hours", title: "Report to CERT-In" }, { time: "Without delay", title: "Tell the Data Protection Board and the people affected" }, { time: "7 days", title: "Write down the cause and the fix" }]} /></Card>
        <Card title="Letters ready to send"><List icon={FileText} items={[["To schools", "Hindi and English", "Approved"], ["To parents", "Hindi, Chhattisgarhi and English", "Approved"], ["To the Data Protection Board", "Form filled in part", "Draft"]]} /></Card>
      </Split>
    </Page>
  );
}
function Retention() {
  return (
    <Page title="How long data is kept" sub="Old data is deleted by itself after this time" actions={<Do variant="primary" label="Save" done="Rules saved" />}>
      <Card><Table pageSize={12} head={["Data", "Keep for", "Then", "Why"]} rows={[["Class camera video", "Not stored", "Never saved", "Only scores leave the box"], ["Face templates", "Until consent ends", "Delete in 1 hour", "Consent"], ["Attention scores", "1 year", "Delete", "Progress reports"], ["Questions to Joy", "2 years", "Remove names", "Make answers better"], ["Marks and certificates", "10 years", "Move to archive", "School rules"], ["Fee and tax records", "8 years", "Delete", "Tax law"], ["Bus location", "90 days", "Delete", "Safety checks"]].map(([a, b, c, d]) => [a, <Select key={a} aria-label={`Keep ${a} for`} options={[b, "6 months", "1 year", "5 years"].filter((x, i, l) => l.indexOf(x) === i)} className="h-8 w-40" />, c, d])} /></Card>
      <Card title="Next clean-up" action={<Badge tone="blue">1 Jan 2027</Badge>}><List icon={Globe} items={[["Bus location before 3 October", "12.4 GB"], ["Attention scores from 2025", "3.1 GB"]]} /><p className="mt-3 text-xs text-ink-600">You get an email a week before anything is deleted.</p></Card>
      <Button icon={Upload} href={`${A}/platform/backups`}>See backups</Button>
    </Page>
  );
}

export const pages: Record<string, ComponentType> = {
  "institutes/onboard": Onboard, "institutes/import": ImportSchools, "institutes/plans": Plans,
  "users/new-role": NewRole, "users/sessions": Sessions, "devices/pair": Pair, "devices/alerts": DeviceAlerts,
  "content/review": Review, "content/chapter": ChapterEditor, "content/upload": UploadVideo,
  "ai/logs": AiLogs, "ai/playground": Playground, "ai/costs": Costs,
  "marketplace/providers": Providers, "marketplace/categories": Categories,
  "finance/payout-run": PayoutRun, "finance/invoices": Invoices, "finance/disputes": Disputes,
  "ads/new-campaign": NewCampaign, "ads/performance": AdPerf, "shop/products": ShopProducts, "shop/orders": ShopOrders,
  "reports/builder": Builder, "reports/scheduled": ScheduledReports, "platform/incidents": Incidents, "platform/backups": Backups,
  "notifications/compose": Compose, "notifications/call-menu": CallMenu, "security/breach": Breach, "security/retention": Retention,
};
