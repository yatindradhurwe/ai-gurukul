"use client";

import { useState, type ComponentType } from "react";
import { Check, Copy, Download, FileText, Play, Plus, Radio, Send, Sparkles, Trash2, Users } from "lucide-react";
import { Badge, Button, Card, FormFields, FormModal, Grid, Input, Joy, KV, Notice, Person, Progress, Stat, Stats, Textarea, Toggle, inr, useToast } from "@ai-gurukul/ui-components/ui";
import { BarsChart, DonutChart, LinesChart } from "@ai-gurukul/ui-components/charts";
import { Do, List, LiveRoom, Meters, Page, Paper, PaperTable, PrintButton, SCIENCE_QUIZ, Seg, Split, Table, type Question } from "@ai-gurukul/ui-components/kit";
import { people } from "@ai-gurukul/utilities/sample/mock";
import { ReviewsBody } from "../learner/pages";

const V = "/provider";
const me = { org: "Pathshala Academy", line: "Raipur, Chhattisgarh · PAN ABCPA••••K (sample)" };

function Analytics() {
  return (
    <Page title="Course analytics" sub="JEE Physics crash course · last 30 days" actions={<Seg label="Period" options={["30 days", "90 days", "Year"]} />}>
      <Stats><Stat label="Page visits" value="18,400" /><Stat label="Bought" value="137" note="0.7% of visits" /><Stat label="Finish rate" value="46%" tone="up" /><Stat label="Watch time" value="4,210 h" /></Stats>
      <Grid cols={2}><Card title="Where learners stop, % still watching"><LinesChart x="l" domain={[0, 100]} data={["L1", "L10", "L20", "L30", "L40", "L50", "L64"].map((l, i) => ({ l, v: [100, 86, 78, 61, 57, 52, 46][i] }))} series={[{ key: "v", label: "Still watching %" }]} /></Card><Card title="How they found you"><DonutChart data={[{ name: "Search", value: 44 }, { name: "Short videos", value: 27 }, { name: "Friends", value: 18 }, { name: "Email", value: 11 }]} /></Card></Grid>
      <Joy title="Joy's tip">Many stop between lessons 20 and 30, in Rotational motion. Those lessons are twice as long as the rest. Try cutting each into two.</Joy>
    </Page>
  );
}
function Learners() {
  return (
    <Page title="Learners" sub="JEE Physics crash course · 1,380 people" actions={<FormModal label="Message everyone" icon={Send} title="Message all learners" submit="Send" done="Sent to 1,380 learners" fields={[{ label: "Message", type: "textarea", required: true }]} />}>
      <Card><Table search="Search learner" head={["Learner", "Joined", "Progress", "Last seen", "Tests"]} rows={people(9, 121).map((n, i) => [<Person key="p" name={n} size={28} />, `${20 - i} Dec`, <div key="b" className="flex w-32 items-center gap-2"><Progress value={(i * 37) % 100} label={`${n} progress`} /><span className="text-xs">{(i * 37) % 100}%</span></div>, ["Today", "Yesterday", "5 days ago"][i % 3], `${52 + ((i * 7) % 40)}%`])} /></Card>
    </Page>
  );
}
function Questions() {
  return (
    <Page title="Questions" sub="Joy answers easy ones. These need you.">
      {[["In lesson 14, why is tension the same on both sides?", "JEE Physics · 2 h ago"], ["Is this enough for JEE Advanced too?", "JEE Physics · 5 h ago"], ["Can I get Hindi notes for Human Physiology?", "NEET Biology · yesterday"]].map(([q, s], i) => <Card key={q}><Person name={people(3, 131)[i]} sub={s} size={32} /><p className="mt-3 text-sm font-semibold">{q}</p><Textarea aria-label={`Reply to: ${q}`} className="mt-3" placeholder="Write your reply" defaultValue={i === 0 ? "Because the rope has no mass and the pulley has no friction. So the pull is the same all along the rope." : ""} /><div className="mt-2 flex gap-2"><Do size="sm" variant="primary" icon={Send} label="Reply" done="Reply sent" /><Button size="sm" icon={Sparkles}>Joy, help me</Button></div></Card>)}
    </Page>
  );
}
const Reviews = () => <Page title="Reviews" sub="JEE Physics crash course"><ReviewsBody /></Page>;
function Lesson() {
  return (
    <Page title="Lesson editor" sub="Class 11 Chemistry · Atomic structure · lesson 3" actions={<><Button icon={Play} href={`${V}/builder/preview`}>Preview</Button><Do variant="primary" label="Save lesson" done="Lesson saved" /></>}>
      <Split side={<Card title="Settings"><Toggle label="Free preview" sub="Anyone can watch" /><Toggle defaultOn label="Joy answers doubts" /><Toggle defaultOn label="Can be saved for offline" /></Card>}>
        <Card><FormFields fields={[{ label: "Lesson name", defaultValue: "Bohr's model", full: true }, { label: "Video", type: "file", placeholder: "MP4 up to 4 GB" }, { label: "Notes", type: "file", placeholder: "PDF" }, { label: "About this lesson", type: "textarea", defaultValue: "How electrons move in fixed paths, and why atoms give coloured light." }]} /></Card>
        <Card title="Video chapters" action={<Button size="sm" icon={Sparkles}>Joy, find chapters</Button>}><div className="space-y-2">{[["0:00", "What Bohr saw"], ["4:20", "Fixed paths"], ["11:05", "Energy steps"]].map(([t, n]) => <div key={t} className="flex gap-2"><Input aria-label="Time" defaultValue={t} className="w-20" /><Input aria-label="Chapter name" defaultValue={n} /></div>)}</div></Card>
      </Split>
    </Page>
  );
}
function QuizEditor() {
  const [qs, setQs] = useState<Question[]>(SCIENCE_QUIZ.slice(0, 3));
  const edit = (i: number, f: Partial<Question>) => setQs(qs.map((q, n) => (n === i ? { ...q, ...f } : q)));
  return (
    <Page title="Quiz editor" sub="Shown after lesson 3" actions={<Do variant="primary" label="Save quiz" done="Quiz saved" />}>
      {qs.map((q, i) => <Card key={i} title={`Question ${i + 1}`} action={<Button size="sm" variant="ghost" icon={Trash2} aria-label={`Remove question ${i + 1}`} onClick={() => setQs(qs.filter((_, n) => n !== i))} />}><Input aria-label="Question" value={q.q} onChange={(e) => edit(i, { q: e.target.value })} /><fieldset className="mt-3 grid gap-2 sm:grid-cols-2"><legend className="mb-1 text-xs text-ink-600">Mark the right answer</legend>{q.options.map((o, j) => <div key={j} className="flex items-center gap-2"><input type="radio" name={`q${i}`} aria-label={`Option ${j + 1} is right`} checked={q.a === j} onChange={() => edit(i, { a: j })} className="h-4 w-4 accent-brand-600" /><Input aria-label={`Option ${j + 1}`} value={o} onChange={(e) => edit(i, { options: q.options.map((x, k) => (k === j ? e.target.value : x)) })} /></div>)}</fieldset></Card>)}
      <div className="flex gap-2"><Button icon={Plus} onClick={() => setQs([...qs, { q: "", options: ["", "", "", ""], a: 0, why: "" }])}>Add question</Button><Button icon={Sparkles}>Joy, write 5 from the video</Button></div>
    </Page>
  );
}
function Preview() {
  return (
    <Page title="Preview" sub="How learners will see your course page">
      <Split side={<Card><div className="flex aspect-video items-center justify-center rounded-xl bg-gradient-to-br from-emerald-700 to-teal-500 text-white"><Play className="h-8 w-8" aria-hidden /></div><p className="mt-3 font-display text-2xl font-bold">{inr(1999)}</p><Button full className="mt-3" variant="primary" disabled>Buy now</Button></Card>}>
        <Card><h2 className="font-display text-xl font-bold">Class 11 Chemistry</h2><p className="mt-1 text-sm text-ink-700">The full Class 11 syllabus in simple Hindi and English, with a quiz after every lesson.</p><p className="mt-3 text-xs text-ink-600">By Pathshala Academy · 42 lessons · 38 hours</p></Card>
        <Card title="Ready to send?"><List items={[["Cover image", undefined, "Done"], ["At least one free lesson", "None yet", "Pending"], ["Sound is clear in every lesson", undefined, "Done"], ["Price", undefined, "Done"]]} /><Button className="mt-3" href={`${V}/builder/lesson`}>Make a lesson free</Button></Card>
      </Split>
    </Page>
  );
}
function Statement() {
  return (
    <Page title="Statement" sub="Paid on 5 December 2026" actions={<PrintButton />}>
      <Paper {...me} title="Royalty statement" no="November 2026">
        <KV cols={3} items={[["Courses sold", "214"], ["Your share", "72%"], ["Bank", "HDFC ****8810"]]} />
        <PaperTable head={["", "₹"]} rows={[["Sales without GST", "5,20,000"], ["Refunds", "− 20,000"], ["Net sales", "5,00,000"], ["Your 72% share", "3,60,000"], ["TDS 1% (194-O)", "− 3,600"]]} total={["Sent to your bank", "3,56,400"]} />
      </Paper>
    </Page>
  );
}
function Tax() {
  return (
    <Page title="Tax papers" sub="For your accountant">
      <Stats cols={3}><Stat label="Earned this year" value="₹24.6 L" /><Stat label="TDS taken" value="₹24,600" /><Stat label="GST on your share" value="₹4.43 L" /></Stats>
      <Card><Table badge={[3]} head={["Paper", "For", "Ready on", "Status", ""]} rows={[["Form 16A", "July to September", "15 Nov", "Done"], ["Form 16A", "October to December", "15 Feb", "Upcoming"], ["GST summary", "November", "3 Dec", "Done"], ["GST summary", "December", "3 Jan", "Upcoming"]].map((r) => [...r, <Button key="d" size="sm" icon={Download} disabled={r[3] !== "Done"}>PDF</Button>])} /></Card>
    </Page>
  );
}
function Attendees() {
  return (
    <Page title="Attendees" sub="JEE 2027: last 100 days strategy · 10 January" actions={<Button icon={Download}>Excel</Button>}>
      <Stats><Stat label="Seats sold" value="1,240" /><Stat label="Seats left" value="760" /><Stat label="Sales" value="₹1.23 L" /><Stat label="Asked for refund" value="6" /></Stats>
      <Card><Table search="Search name" badge={[3]} head={["Name", "Ticket", "Bought", "Status"]} rows={people(8, 135).map((n, i) => [n, `EV-2201-0${418 + i}`, `${20 - i} Dec`, "Paid"])} /></Card>
    </Page>
  );
}
const Studio = () => <Page title="Go live" sub="NEET biology marathon" actions={<Badge tone="red"><Radio className="h-3 w-3" aria-hidden />On air</Badge>}><LiveRoom teacher title="NEET biology marathon" host="Pathshala Academy" people={people(24, 137)} leave={`${V}/events`} /></Page>;
function SocialStats() {
  return (
    <Page title="Video analytics" sub="Which short videos bring learners">
      <Stats><Stat label="Views" value="3.1 L" tone="up" /><Stat label="New followers" value="2,140" /><Stat label="Went to a course" value="4,820" /><Stat label="Bought" value="91" /></Stats>
      <Card title="Views, thousand"><BarsChart x="d" height={200} data={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => ({ d, v: [28, 34, 31, 42, 48, 66, 61][i] }))} series={[{ key: "v", label: "Views, thousand" }]} /></Card>
      <Card><Table right={[1, 2, 3]} head={["Video", "Views", "Watched to end", "Bought"]} rows={[["Trick for projectile motion", "1,12,000", "64%", 41], ["Heart in 60 seconds", "88,000", "71%", 29], ["3 mistakes in JEE maths", "64,000", "48%", 21]]} /></Card>
    </Page>
  );
}
function Webhooks() {
  return (
    <Page title="Webhooks" sub="We call your server when something happens" actions={<FormModal label="Add webhook" icon={Plus} title="Add a webhook" submit="Add" done="Webhook added · test sent" fields={[{ label: "Address", placeholder: "https://", required: true, full: true }, { label: "When", type: "select", options: ["Course bought", "Course finished", "Refund given", "Everything"] }]} />}>
      <Card><Table badge={[2]} head={["Address", "When", "Status", "Last call", ""]} rows={[["https://example.com/hooks/sales", "Course bought", "Active", "2 min ago"], ["https://example.com/hooks/crm", "Course finished", "Blocked", "Failed 5 times"]].map((r) => [...r, <Do key="t" size="sm" label="Send test" done="Test sent" />])} /></Card>
      <Card title="Last calls"><Table badge={[2]} head={["Time", "Event", "Result", "Took"]} rows={[["14:02:11", "course.bought", "Done", "120 ms"], ["13:58:40", "course.finished", "Missed", "timeout"], ["13:41:02", "course.bought", "Done", "98 ms"]]} /></Card>
    </Page>
  );
}
function Docs() {
  const { toast } = useToast();
  const code = `curl https://api.aigurukul.example/v1/courses \\\n  -H "Authorization: Bearer YOUR_KEY"`;
  return (
    <Page title="API guide" sub="Connect your own website or app">
      <Split side={<Card title="Limits"><Meters items={[["Calls used today", 34]]} /><p className="mt-3 text-xs text-ink-600">10,000 calls a day. 20 a second.</p></Card>}>
        <Card title="1. Make your first call" action={<Button size="sm" icon={Copy} onClick={() => navigator.clipboard.writeText(code).then(() => toast("Copied"), () => toast("Could not copy. Select the text instead."))}>Copy</Button>}><pre className="overflow-x-auto rounded-xl bg-ink-900 p-4 text-xs leading-relaxed text-ink-100">{code}</pre></Card>
        <Card title="2. What you can do"><Table head={["Address", "What it does"]} rows={[["GET /v1/courses", "List your courses"], ["GET /v1/learners", "List learners of a course"], ["POST /v1/coupons", "Make a coupon"], ["GET /v1/payouts", "List your payouts"]].map(([a, b]) => [<code key="c" className="text-xs font-semibold">{a}</code>, b])} /></Card>
        <Notice>This is sample text. The real addresses come when the API is built.</Notice>
      </Split>
    </Page>
  );
}
function Team() {
  return (
    <Page title="Team" sub="People who can work on your courses" actions={<FormModal label="Invite" icon={Users} title="Invite a person" submit="Send invite" done="Invite sent" fields={[{ label: "Name", required: true }, { label: "Email", type: "email", required: true }, { label: "Role", type: "select", options: ["Teacher", "Video editor", "Accounts", "Support"], full: true }]} />}>
      <Card><Table badge={[3]} head={["Person", "Role", "Can do", "Status"]} rows={people(4, 138).map((n, i) => [<Person key="p" name={n} size={28} />, ["Owner", "Teacher", "Video editor", "Accounts"][i], ["Everything", "Lessons and questions", "Lessons only", "Earnings only"][i], i === 3 ? "Pending" : "Active"])} /></Card>
    </Page>
  );
}
function Agreement() {
  return (
    <Page title="Agreement" sub="Between you and Kwark" actions={<PrintButton />}>
      <Paper org="Kwark Technologies Pvt. Ltd." line="Provider agreement" title="Signed" no="14 August 2026">
        {[["What you get", "72% of each sale after GST and refunds, paid on the 5th of every month."], ["Your content", "You own your lessons. You let us show them to people who buy them."], ["Quality", "Sound and video must be clear. We check each course before it goes live."], ["Refunds", "Learners can ask within 7 days if they watched less than 20%."], ["Ending", "Either side can end this with 30 days' notice. Learners keep what they bought."]].map(([t, s], i) => <div key={t}><p className="font-bold">{i + 1}. {t}</p><p>{s}</p></div>)}
        <p className="text-xs text-ink-600">Sample words for the design. Legal text comes from Kwark&apos;s lawyers.</p>
      </Paper>
      <Card className="print:hidden"><List icon={FileText} items={[["Signed by Pathshala Academy", "14 August 2026, by Aadhaar eSign", <Check key="c" className="h-4 w-4 text-emerald-600" aria-label="Done" />]]} /></Card>
    </Page>
  );
}
export const pages: Record<string, ComponentType> = {
  "courses/analytics": Analytics, "courses/learners": Learners, "courses/questions": Questions, "courses/reviews": Reviews, "builder/lesson": Lesson, "builder/quiz": QuizEditor, "builder/preview": Preview,
  "earnings/statement": Statement, "earnings/tax": Tax, "events/attendees": Attendees, "events/studio": Studio, "social/analytics": SocialStats, "integrations/webhooks": Webhooks, "integrations/docs": Docs,
  "account/team": Team, "account/agreement": Agreement,
};
