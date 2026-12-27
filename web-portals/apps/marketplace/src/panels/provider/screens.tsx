"use client";

import { PV_COURSES, PV_SEMINARS, recordHref } from "@ai-gurukul/utilities/sample/records";
import { Copy, Download, FileText, GripVertical, Image as ImageIcon, KeyRound, Play, Plus, Upload, Video, Webhook } from "lucide-react";
import { Badge, Button, Card, DataTable, Field, Grid, Hero, Input, KV, Notice, PageHeader, Progress, Rows, Select, Stack, Stat, Stats, Tabs, Textarea, Toggle, inr, FormModal, type FormField } from "@ai-gurukul/ui-components/ui";
import { DonutChart, TrendChart } from "@ai-gurukul/ui-components/charts";
import { MONTHS } from "@ai-gurukul/utilities/sample/mock";
import { statusTone } from "@ai-gurukul/ui-components/shared/widgets";

const NEW_COURSE: FormField[] = [
  { label: "Course title", required: true, full: true },
  { label: "Category", type: "select", options: ["School exams", "JEE / NEET", "Coding", "Languages", "Govt jobs", "Hobbies"] },
  { label: "Class or level", type: "select", options: ["Class 9–10", "Class 11–12", "College", "Anyone"] },
  { label: "Language", type: "select", options: ["Hindi", "English", "Hindi + English"] },
  { label: "Price (₹)", type: "number", required: true },
  { label: "About the course", type: "textarea" },
  { label: "Cover image", type: "file", placeholder: "16:9 JPG or PNG" },
];
const newCourse = (variant: "primary" | "light" = "primary") => (
  <FormModal label="New course" icon={Plus} variant={variant} title="New course" subtitle="Save a draft, add lessons, then send it for review" fields={NEW_COURSE} submit="Create draft" done="Course draft created" />
);

function Dashboard() {
  return (
    <Stack>
      <Hero eyebrow="Provider dashboard · December 2026" title="Pathshala Academy" subtitle="Your courses, learners and earnings this month." emoji="🎬" actions={newCourse("light")} />
      <Stats cols={5}>
        <Stat label="Sales this month" value="₹6.82 L" tone="up" note="+18% vs Nov" /><Stat label="Paid learners" value="2,312" /><Stat label="Watch time" value="58%" note="Royalty slab 72%" tone="up" />
        <Stat label="Pending earnings" value="₹3.9 L" note="Clears after refund window" /><Stat label="Rating" value="4.7 ★" />
      </Stats>
      <Grid cols={3}>
        <Card title="Sales" className="xl:col-span-2"><TrendChart x="m" data={MONTHS.map((m, i) => ({ m, v: [3.1, 3.6, 4.2, 4.9, 5.8, 6.8][i] }))} series={[{ key: "v", label: "₹ lakh" }]} /></Card>
        <Card title="Where sales came from"><DonutChart height={150} data={[{ name: "Your own link", value: 38 }, { name: "Marketplace search", value: 44 }, { name: "School teachers", value: 11 }, { name: "Affiliates", value: 7 }]} /></Card>
      </Grid>
      <Card title="Top courses"><DataTable rows={PV_COURSES.filter((c) => c.sales > 0)} rowHref={(r) => recordHref("provider", "courses", r.id)} columns={[{ key: "c", label: "Course", render: (r) => <span className="font-medium text-ink-900">{r.c}</span> }, { key: "sales", label: "Sales", align: "right", render: (r) => inr(r.sales, true) }, { key: "learners", label: "Learners", align: "right" }, { key: "rating", label: "Rating", align: "right", render: (r) => `★ ${r.rating}` }]} /></Card>
    </Stack>
  );
}

function Courses() {
  return (
    <Stack>
      <PageHeader title="My courses" subtitle="Status of every course and what reviewers said" actions={newCourse()} />
      <Card><DataTable rows={PV_COURSES} rowHref={(r) => recordHref("provider", "courses", r.id)} columns={[{ key: "c", label: "Course", render: (r) => <span className="font-medium text-ink-900">{r.c}</span> }, { key: "price", label: "Price", align: "right", render: (r) => inr(r.price) }, { key: "status", label: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> }, { key: "note", label: "Note" }]} /></Card>
    </Stack>
  );
}

function Builder() {
  return (
    <Stack>
      <PageHeader title="Course builder" subtitle="Class 11 Chemistry" actions={<><Button>Save draft</Button><Button variant="primary">Submit for review</Button></>} />
      <Tabs initial="content" tabs={[
        { id: "basics", label: "Basics", content: <Card><div className="grid gap-4 md:grid-cols-2"><Field label="Title"><Input defaultValue="Class 11 Chemistry" /></Field><Field label="Category"><Select options={["JEE / NEET", "School exams", "Coding"]} /></Field><Field label="Language"><Select options={["Hindi + English", "Hindi", "English"]} /></Field><Field label="Level"><Select options={["Beginner", "Intermediate", "Advanced"]} /></Field><Field label="Description" className="md:col-span-2"><Textarea rows={4} defaultValue="Complete Class 11 Chemistry for boards and JEE in Hindi and English." /></Field><Field label="Cover image"><div className="flex h-28 items-center justify-center rounded-lg border-2 border-dashed border-ink-300 text-sm text-ink-500"><ImageIcon className="mr-2 h-5 w-5" />Upload 1280 × 720</div></Field></div></Card> },
        { id: "content", label: "Content", content: (
          <Card title="Sections and lessons" action={<Button size="sm" icon={Plus}>Add section</Button>}>
            <Stack>
              {["Some basic concepts", "Structure of atom", "Classification of elements"].map((s, i) => (
                <div key={s} className="rounded-xl border border-ink-200">
                  <div className="flex items-center gap-2 border-b border-ink-200 bg-ink-50 px-4 py-2.5 font-semibold"><GripVertical className="h-4 w-4 text-ink-400" />Section {i + 1}: {s}</div>
                  <ul className="divide-y divide-ink-100">{Array.from({ length: 3 }, (_, j) => <li key={j} className="flex items-center gap-3 px-4 py-2.5 text-sm"><GripVertical className="h-4 w-4 text-ink-400" /><Video className="h-4 w-4 text-ink-500" /><span className="flex-1">Lesson {j + 1}</span>{i === 2 && j === 2 ? <span className="flex w-40 items-center gap-2 text-xs text-ink-600"><Progress value={62} label="Upload" />62%</span> : <Badge tone="green">Uploaded</Badge>}{j === 0 && i === 0 && <Badge tone="blue">Free preview</Badge>}</li>)}</ul>
                  <button className="flex w-full items-center gap-2 px-4 py-2.5 text-sm font-semibold text-brand-700"><Upload className="h-4 w-4" />Add lesson, PDF or quiz</button>
                </div>
              ))}
            </Stack>
          </Card>
        ) },
        { id: "price", label: "Pricing", content: (
          <Grid cols={2}>
            <Card title="Price"><Stack><Field label="Price (₹, including GST)"><Input defaultValue="1999" /></Field><Field label="Strike-through price"><Input defaultValue="2999" /></Field><Toggle label="Offer a monthly subscription" /><Toggle defaultOn label="Allow coupons" /><Notice tone="blue">You earn 60–75% of net revenue depending on learners and watch time.</Notice></Stack></Card>
            <Card title="Your coupons" action={<Button size="sm" icon={Plus}>New</Button>}><Rows items={[["CHEM20", "20% off · 112 used"], ["EARLYBIRD", "₹500 off · ends 31 Dec"]].map(([t, s]) => ({ title: <span className="font-mono">{t}</span>, sub: s }))} /></Card>
          </Grid>
        ) },
      ]} />
    </Stack>
  );
}

function Earnings() {
  return (
    <Stack>
      <PageHeader title="Earnings" subtitle="Royalty ledger, statements and payouts" actions={<Button icon={Download} href="/provider/earnings/statement">November statement (PDF)</Button>} />
      <Stats cols={4}><Stat label="Available" value="₹2.84 L" note="Paid on 7 Jan" tone="up" /><Stat label="Pending" value="₹3.9 L" note="In refund window" /><Stat label="Paid this year" value="₹31.2 L" /><Stat label="TDS deducted" value="₹3.1 L" note="Form 16A ready" /></Stats>
      <Card title="November statement">
        <div className="divide-y divide-ink-100 text-sm">{[["Gross sales", "₹5,82,000"], ["Refunds", "− ₹18,400"], ["GST", "− ₹85,900"], ["Gateway fees", "− ₹11,600"], ["Net revenue", "₹4,66,100"], ["Your royalty (72%)", "₹3,35,592"], ["TDS", "− ₹33,559"], ["Paid to bank", "₹3,02,033"]].map(([k, v], i) => <div key={k} className={`flex justify-between py-2 ${i === 4 || i === 7 ? "font-semibold" : ""}`}><span>{k}</span><span className="tabular-nums">{v}</span></div>)}</div>
      </Card>
      <Card title="Payouts"><Rows items={[["7 Dec 2026", "₹3,02,033 · HDFC ****4821", "Paid"], ["7 Nov 2026", "₹2,71,800 · HDFC ****4821", "Paid"], ["7 Jan 2027", "₹2,84,000 estimated", "Scheduled"]].map(([t, s, b]) => ({ title: t, sub: s, right: <Badge tone={statusTone(b)}>{b}</Badge> }))} /></Card>
    </Stack>
  );
}

function Events() {
  return (
    <Stack>
      <PageHeader title="Seminars" subtitle="Run paid or free seminars and workshops" actions={<FormModal label="New seminar" icon={Plus} variant="primary" title="New seminar" submit="Create seminar" done="Seminar created" fields={[{ label: "Title", required: true, full: true }, { label: "Type", type: "select", options: ["Online", "In person"] }, { label: "Date", type: "date", required: true }, { label: "Time", type: "time" }, { label: "Seats", type: "number" }, { label: "Ticket price (₹)", type: "number", placeholder: "0 for free" }, { label: "About", type: "textarea" }]} />} />
      <Card><DataTable rows={PV_SEMINARS} rowHref={(r) => recordHref("provider", "events", r.id)} columns={[{ key: "e", label: "Seminar", render: (r) => <span className="font-medium text-ink-900">{r.e}</span> }, { key: "when", label: "When" }, { key: "price", label: "Ticket", align: "right", render: (r) => inr(r.price) }, { key: "sold", label: "Sold", align: "right" }, { key: "status", label: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> }]} /></Card>
    </Stack>
  );
}

function Social() {
  return (
    <Stack>
      <PageHeader title="Short videos" subtitle="Post short lessons to bring learners to your courses" actions={<FormModal label="Post video" icon={Upload} variant="primary" title="Post a short video" submit="Post" done="Video posted · waiting for review" fields={[{ label: "Title", required: true, full: true }, { label: "Links to course", type: "select", options: ["JEE Physics crash course", "NEET Biology one-shots", "None"] }, { label: "Language", type: "select", options: ["Hindi", "English"] }, { label: "Video", type: "file", placeholder: "Up to 90 seconds, vertical", required: true }]} />} />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{["3 tricks for projectile motion", "Mole concept in 60 s", "NEET: cell cycle", "Organic naming hack"].map((t, i) => <Card key={t}><div className="flex aspect-[9/14] items-center justify-center rounded-lg bg-gradient-to-br from-brand-700 to-violet-500 text-white"><Play className="h-8 w-8" /></div><p className="mt-2 text-sm font-semibold">{t}</p><p className="text-xs text-ink-600">{[12.4, 8.1, 22.6, 5.3][i]}k views · {[84, 41, 160, 22][i]} course clicks</p></Card>)}</div>
    </Stack>
  );
}

function Integrations() {
  return (
    <Stack>
      <PageHeader title="API and integrations" subtitle="Connect your own website or app to sell and track AI Gurukul courses" />
      <Grid cols={2}>
        <Card title="API keys"><Stack><div className="flex items-center gap-2 rounded-lg border border-ink-200 bg-ink-50 px-3 py-2 font-mono text-sm"><KeyRound className="h-4 w-4 text-ink-500" />pk_live_••••••••••••7c2e<Button size="sm" variant="ghost" icon={Copy} className="ml-auto" aria-label="Copy" /></div><FormModal label="Create new key" icon={Plus} variant="secondary" title="Create an API key" submit="Create key" done="API key created" fields={[{ label: "Key name", required: true, placeholder: "e.g. Website", full: true }, { label: "Access", type: "select", options: ["Read only", "Read and write"] }, { label: "Expires", type: "select", options: ["Never", "30 days", "90 days", "1 year"] }]} /><p className="text-xs text-ink-600">Keys are shown once. Store them safely.</p></Stack></Card>
        <Card title="Webhooks"><Rows items={[["order.paid", "https://pathshala.in/hooks/ag"], ["refund.created", "https://pathshala.in/hooks/ag"]].map(([t, s]) => ({ icon: Webhook, title: <span className="font-mono">{t}</span>, sub: s, right: <Badge tone="green">Active</Badge> }))} /></Card>
      </Grid>
    </Stack>
  );
}

function Account() {
  return (
    <Stack>
      <PageHeader title="KYC and tax" subtitle="Needed before we can pay you" />
      <Card><div className="mb-4 flex items-center gap-3"><Progress value={100} tone="green" label="KYC" /><span className="text-sm font-semibold text-emerald-700">Complete</span></div><KV cols={3} items={[["Business", "Pathshala Academy LLP"], ["PAN", "AAKFP••••L"], ["GSTIN", "22AAKFP••••1Z2"], ["Bank", "HDFC ****4821"], ["Signatory", "Vikas Agrawal"], ["Agreement", "Signed 1 Aug 2026"]]} /></Card>
      <Card title="Documents"><Rows items={["PAN card", "GST certificate", "Cancelled cheque", "Provider agreement"].map((d) => ({ icon: FileText, title: d, right: <Badge tone="green">Verified</Badge> }))} /></Card>
    </Stack>
  );
}

export const screens = { "": Dashboard, courses: Courses, builder: Builder, earnings: Earnings, events: Events, social: Social, integrations: Integrations, account: Account };
