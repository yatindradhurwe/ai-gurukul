"use client";

import { TE_COURSES, TE_HOMEWORK, TE_LIVE, recordHref } from "@ai-gurukul/utilities/sample/records";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BookOpen, Box, Calendar, Camera, Check, ChevronLeft, ChevronRight, CircleDot, Clock, EyeOff, FileText, Film, Image as ImageIcon, Maximize2, Mic, MonitorPlay, Network, Play, Plus, Projector, Radio, Send, Sparkles, Upload, Users, Video, Wand2 } from "lucide-react";
import { Badge, Button, Card, Chips, DataTable, Field, Grid, Hero, Input, heroBtn, heroBtnGhost, Joy, Notice, PageHeader, Person, Progress, Rows, Segmented, Select, Stack, Stat, Stats, Tabs, Textarea, Timeline, Toggle, cn, inr, useToast, FormModal, Modal } from "@ai-gurukul/ui-components/ui";
import { BarsChart, DonutChart, LinesChart } from "@ai-gurukul/ui-components/charts";
import { CHAPTERS_SCI9, people, students } from "@ai-gurukul/utilities/sample/mock";
import { AttendanceMarker, JoyChat, statusTone } from "@ai-gurukul/ui-components/shared/widgets";

const CLASS_NAMES = people(40, 9);
const MY = [
  { cls: "9-A", subject: "Science", students: 40, ch: 8, of: 15, exam: 38, avg: 71 },
  { cls: "9-B", subject: "Science", students: 41, ch: 7, of: 15, exam: 38, avg: 66 },
  { cls: "10-B", subject: "Science", students: 39, ch: 9, of: 16, exam: 59, avg: 74 },
  { cls: "8-A", subject: "Science", students: 42, ch: 10, of: 16, exam: 38, avg: 69 },
];

/* ------------------------------------------------------------------ Today */
function Today() {
  const periods = [
    ["8:00", "9-A", "Science", "Ch 8 · Force and Laws of Motion", "done"],
    ["8:45", "10-B", "Science", "Ch 9 · Heredity", "done"],
    ["10:30", "Free", "", "Use for marking 12 answer sheets", "free"],
    ["11:15", "9-B", "Science", "Ch 7 · Motion (revision)", "now"],
    ["12:00", "8-A", "Science", "Ch 10 · Reaching the age of adolescence", "next"],
    ["1:30", "9-A", "Science · cover", "For S. Patel", "next"],
  ];
  const router = useRouter();
  return (
    <Stack>
      <Hero
        eyebrow="Monday 21 December"
        title={<>Good morning, Rohit <span aria-hidden>☀️</span></>}
        subtitle="5 periods and 1 cover today. Class 9-B is up next at 11:15."
        emoji="🧑‍🏫"
        actions={<><button type="button" onClick={() => router.push("/teacher/teach")} className={heroBtn}><Projector className="h-4 w-4" />Start teaching</button><button type="button" onClick={() => router.push("/teacher/attendance")} className={heroBtnGhost}><Check className="h-4 w-4" />Take attendance</button></>}
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[["5", "Periods today"], ["12", "Sheets to mark"], ["71%", "Avg. class score"], ["94%", "Attendance"]].map(([v, l]) => (
            <div key={l} className="rounded-xl bg-white/15 px-3 py-2 ring-1 ring-white/20 backdrop-blur"><p className="font-display text-lg font-bold">{v}</p><p className="text-xs text-white/80">{l}</p></div>
          ))}
        </div>
      </Hero>
      <Grid cols={3}>
        <Card title="Today's periods" className="xl:col-span-2">
          <ul className="space-y-2">
            {periods.map(([t, c, s, d, st]) => (
              <li key={t} className={cn("flex flex-wrap items-center gap-3 rounded-xl border-2 p-2.5 transition", st === "now" ? "border-brand-400 bg-brand-50 shadow-glow" : "border-ink-100 hover:border-brand-200", st === "done" && "opacity-60")}>
                <span className={cn("flex h-10 w-12 shrink-0 items-center justify-center rounded-lg text-xs font-bold", st === "now" ? "bg-brand-gradient text-white" : "bg-ink-100 text-ink-700")}>{t}</span>
                <div className="min-w-0 flex-1"><p className="font-semibold text-ink-900">{c === "Free" ? "Free period" : `Class ${c} · ${s}`}</p><p className="text-sm text-ink-600">{d}</p></div>
                {st === "now" && <><Button size="sm" icon={Check} href="/teacher/attendance">Attendance</Button><Button size="sm" variant="primary" icon={Play} href="/teacher/teach">Teach</Button></>}
                {st === "done" && <Badge tone="green">Done</Badge>}
                {st === "next" && <Badge tone="blue">Later</Badge>}
              </li>
            ))}
          </ul>
        </Card>
        <Stack>
          <Joy title="Joy's tips for today">9-B scored 48% on the Motion quiz. Try the 3D lab on velocity–time graphs before moving on. 6 students in 9-A have not submitted homework.</Joy>
          <Card title="To do">
            <Rows items={[
              { icon: FileText, title: "Mark 12 answer sheets", sub: "Unit test 3 · 9-A", href: "/teacher/marks", right: <Badge tone="amber">Due today</Badge> },
              { icon: Check, title: "Approve 3 student posts", href: "/teacher/creators", right: <Badge>3</Badge> },
              { icon: Calendar, title: "Lesson plan for next week", sub: "Joy drafted it", href: "/teacher/planner/editor", right: <Badge tone="blue">Review</Badge> },
            ]} />
          </Card>
        </Stack>
      </Grid>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Attendance */
function Attendance() {
  const { toast } = useToast();
  return (
    <Stack>
      <PageHeader title="Attendance" subtitle="Class 9-B · Monday 21 December · Period 4" actions={<Select aria-label="Class" options={["9-B", "9-A", "10-B", "8-A"]} className="w-28" />} />
      <Notice tone="blue" icon={Camera}><b>Camera marked 37 present.</b> Check and confirm. 2 faces were not matched with confidence and are shown as absent.</Notice>
      <Tabs tabs={[
        { id: "mark", label: "Mark today", content: <Card><AttendanceMarker names={CLASS_NAMES.slice(0, 41)} onDone={() => toast("Attendance saved. Parents of absent students will be told at 9:30.")} /></Card> },
        { id: "month", label: "Monthly register", content: (
          <Card>
            <div className="-mx-5 overflow-x-auto">
              <table className="w-full min-w-[900px] text-xs">
                <thead><tr className="border-y border-ink-200 bg-ink-50"><th className="sticky left-0 bg-ink-50 px-4 py-2 text-left">Student</th>{Array.from({ length: 20 }, (_, d) => <th key={d} className="w-7 text-center font-semibold text-ink-600">{d + 1}</th>)}<th className="px-3 text-right">%</th></tr></thead>
                <tbody>{CLASS_NAMES.slice(0, 12).map((n, i) => (
                  <tr key={n} className="border-b border-ink-100"><td className="sticky left-0 bg-white px-4 py-1.5 font-medium">{n}</td>
                    {Array.from({ length: 20 }, (_, d) => { const v = (i * 7 + d * 3) % 19 === 0 ? "A" : (d + 1) % 7 === 0 ? "–" : "P"; return <td key={d} className={cn("text-center font-semibold", v === "A" && "text-red-600", v === "P" && "text-emerald-700", v === "–" && "text-ink-300")}>{v}</td>; })}
                    <td className="px-3 text-right font-semibold">{95 - (i % 4) * 3}%</td></tr>
                ))}</tbody>
              </table>
            </div>
          </Card>
        ) },
      ]} />
    </Stack>
  );
}

/* ------------------------------------------------------------------ My classes */
function Classes() {
  const [sel, setSel] = useState(MY[0]);
  return (
    <Stack>
      <PageHeader title="My classes" subtitle="Chapter pacing, exam countdown and class reports" />
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {MY.map((m) => (
          <button key={m.cls} onClick={() => setSel(m)} className={cn("shrink-0 rounded-xl border px-4 py-3 text-left", sel.cls === m.cls ? "border-brand-500 bg-brand-50" : "border-ink-200 bg-white")}>
            <p className="font-semibold">{m.cls} · {m.subject}</p><p className="text-xs text-ink-600">{m.students} students · exam in {m.exam} days</p>
          </button>
        ))}
      </div>
      <Stats><Stat label="Chapters done" value={`${sel.ch} of ${sel.of}`} /><Stat label="Exam in" value={`${sel.exam} days`} note="Pre-board 1" tone="warn" /><Stat label="Class average" value={`${sel.avg}%`} /><Stat label="Homework submitted" value="86%" /></Stats>
      <Grid cols={3}>
        <Card title="Chapter pacing" subtitle="Joy keeps the plan on track for the exam" className="xl:col-span-2">
          <ol className="space-y-2">
            {CHAPTERS_SCI9.slice(0, 12).map((c, i) => (
              <li key={c} className="flex items-center gap-3 text-sm">
                <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold", i < sel.ch ? "bg-emerald-100 text-emerald-800" : i === sel.ch ? "bg-brand-600 text-white" : "bg-ink-100 text-ink-500")}>{i + 1}</span>
                <span className={cn("min-w-0 flex-1 truncate", i < sel.ch ? "text-ink-600" : "font-medium text-ink-900")}>{c}</span>
                <span className="text-xs text-ink-500">{i < sel.ch ? `Quiz ${60 + ((i * 7) % 30)}%` : i === sel.ch ? "Teaching now" : `Week ${Math.floor(i / 2) + 1}`}</span>
                {i === sel.ch - 1 && <Button size="sm" icon={Sparkles} href="/teacher/homework/builder">Auto-quiz</Button>}
              </li>
            ))}
          </ol>
        </Card>
        <Card title="Class report">
          <DonutChart height={140} data={[{ name: "Strong", value: 14 }, { name: "Doing OK", value: 19 }, { name: "Needs help", value: 7 }]} />
          <p className="mt-4 text-sm font-semibold">Weak topics</p>
          <Stack className="mt-2 gap-2">{[["Newton's third law", 42], ["Momentum", 51], ["Inertia", 63]].map(([t, v]) => <div key={t as string}><div className="mb-1 flex justify-between text-xs"><span>{t}</span><span>{v}%</span></div><Progress value={v as number} tone={(v as number) < 50 ? "red" : "amber"} label={t as string} /></div>)}</Stack>
        </Card>
      </Grid>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Teach mode */
function Teach() {
  const [view, setView] = useState("Both");
  const [hide, setHide] = useState(true);
  const [panel, setPanel] = useState<"joy" | "quiz" | "lab" | null>("joy");
  const [out, setOut] = useState("Smart board");
  return (
    <Stack>
      <PageHeader title="Teach mode" subtitle="Class 9-B · Science · Ch 8 Force and Laws of Motion" actions={<><Segmented label="Show" options={["Book", "Video", "Both"]} value={view} onChange={setView} /><Button icon={Maximize2}>Full screen</Button></>} />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant={hide ? "primary" : "secondary"} icon={EyeOff} onClick={() => setHide(!hide)}>{hide ? "Names hidden" : "Names shown"}</Button>
        <Button size="sm" variant={panel === "joy" ? "primary" : "secondary"} icon={Sparkles} onClick={() => setPanel(panel === "joy" ? null : "joy")}>Ask Joy</Button>
        <Button size="sm" variant={panel === "quiz" ? "primary" : "secondary"} icon={CircleDot} onClick={() => setPanel(panel === "quiz" ? null : "quiz")}>Quiz the class</Button>
        <Button size="sm" variant={panel === "lab" ? "primary" : "secondary"} icon={Box} onClick={() => setPanel(panel === "lab" ? null : "lab")}>Mind map and 3D lab</Button>
        <div className="ml-auto flex items-center gap-2 rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-sm"><span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden /><span className="font-semibold">Attention 88%</span><span className="text-ink-500">· 37 present</span></div>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_380px]">
        <div className={cn("grid gap-4", view === "Both" && "lg:grid-cols-2")}>
          {view !== "Video" && (
            <Card pad={false} className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-ink-200 px-4 py-2 text-sm"><span className="font-semibold">Textbook · page 112</span><span className="flex gap-1"><button aria-label="Previous page" className="rounded p-1 hover:bg-ink-100"><ChevronLeft className="h-4 w-4" /></button><button aria-label="Next page" className="rounded p-1 hover:bg-ink-100"><ChevronRight className="h-4 w-4" /></button></span></div>
              <article className="space-y-3 p-6 font-serif text-[15px] leading-relaxed text-ink-900">
                <h3 className="font-display text-xl font-semibold">8.4 Third law of motion</h3>
                <p>When one object exerts a force on another object, the second object instantaneously exerts a force back on the first. These two forces are always equal in magnitude but opposite in direction.</p>
                <div className="rounded-lg bg-amber-50 p-3 text-sm"><b>Activity 8.5</b> · Take two spring balances, connect them together and pull from both ends…</div>
                <p className="text-sm text-ink-600">(Sample text for the design build.)</p>
              </article>
            </Card>
          )}
          {view !== "Book" && (
            <Card pad={false} className="overflow-hidden">
              <div className="relative flex aspect-video items-center justify-center bg-gradient-to-br from-ink-900 to-brand-800 text-white">
                <button aria-label="Play video" className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur hover:bg-white/30"><Play className="h-7 w-7" /></button>
                <span className="absolute left-3 top-3 rounded bg-black/40 px-2 py-0.5 text-xs">3D lesson · Rocket launch and Newton&apos;s third law</span>
                <span className="absolute bottom-3 right-3 rounded bg-black/40 px-2 py-0.5 text-xs">02:14 / 06:40</span>
              </div>
              <div className="flex flex-wrap gap-2 p-3 text-xs">{["0:00 Action and reaction", "1:20 Rocket", "3:05 Gun recoil", "4:40 Swimming"].map((t) => <button key={t} className="rounded-full bg-ink-100 px-2.5 py-1 font-medium hover:bg-ink-200">{t}</button>)}</div>
            </Card>
          )}
        </div>
        <Stack>
          {panel === "joy" && <JoyChat height={420} placeholder="Ask Joy for an example…" suggestions={["Give a real-life example", "Explain in Hindi", "Draw a diagram"]} initial={[{ from: "joy", text: "I'm ready. Ask me anything about Chapter 8 and I'll answer on the board in simple words." }]} />}
          {panel === "quiz" && (
            <Card title="Quick quiz · 5 questions" subtitle="Students answer on their phones or with cards">
              <p className="font-medium">Q1. A gun recoils when fired because of…</p>
              <div className="mt-3 space-y-2">{["Newton's first law", "Newton's second law", "Newton's third law", "Gravity"].map((o, i) => <div key={o} className="flex items-center gap-3"><span className="w-40 text-sm">{o}</span><Progress value={[8, 14, 71, 7][i]} tone={i === 2 ? "green" : "brand"} label={o} /><span className="w-10 text-right text-xs">{[8, 14, 71, 7][i]}%</span></div>)}</div>
              <div className="mt-4 flex justify-between"><span className="text-sm text-ink-600">33 of 37 answered</span><Button size="sm" variant="primary">Next question</Button></div>
            </Card>
          )}
          {panel === "lab" && (
            <Card title="Mind map · Laws of motion">
              <div className="relative h-64 rounded-lg bg-ink-50">
                {[["Laws of motion", 50, 50, true], ["1st: Inertia", 18, 20], ["2nd: F = ma", 82, 20], ["3rd: Action–reaction", 50, 88], ["Momentum", 15, 75], ["Examples", 85, 75]].map(([t, x, y, c]) => (
                  <span key={t as string} className={cn("absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold", c ? "bg-brand-600 text-white" : "border border-brand-200 bg-white text-brand-700")} style={{ left: `${x}%`, top: `${y}%` }}>{t}</span>
                ))}
              </div>
              <Button full className="mt-3" icon={Box} href="/teacher/teach/lab">Open 3D lab: collision carts</Button>
            </Card>
          )}
          <Card title="Show on">
            <Segmented label="Output" options={["Smart board", "AI avatar", "Hologram"]} value={out} onChange={setOut} />
            <p className="mt-2 text-xs text-ink-600">{out === "Hologram" ? "Sends the avatar to the 3D hologram display bought by Kwark for this room." : out === "AI avatar" ? "Joy's avatar explains the page aloud while you walk the class." : "Mirrors this screen to the classroom board."}</p>
          </Card>
        </Stack>
      </div>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Live classes */
function Live() {
  return (
    <Stack>
      <PageHeader title="Live classes" subtitle="Host live classes for your students or other schools; every class is recorded" actions={<Button variant="primary" icon={Radio} href="/teacher/live/room">Go live now</Button>} />
      <Grid cols={3}>
        <Card title="Scheduled" className="xl:col-span-2">
          <DataTable rows={TE_LIVE} rowHref={(r) => recordHref("teacher", "live", r.id)} columns={[{ key: "t", label: "Class", render: (r) => <span className="font-medium text-ink-900">{r.t}</span> }, { key: "who", label: "For" }, { key: "when", label: "When" }, { key: "joined", label: "Joined" }, { key: "status", label: "", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> }]} />
        </Card>
        <Card title="Recordings"><Rows items={["Force and laws · 18 Dec", "Atoms recap · 11 Dec", "Lab safety · 4 Dec"].map((t, i) => ({ icon: Video, title: t, sub: `${42 - i * 6} min · ${120 + i * 30} views` }))} /></Card>
      </Grid>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Attention summary */
function Insights() {
  return (
    <Stack>
      <PageHeader title="Attention summary" subtitle="End-of-lesson summary from the classroom camera · 9-B · Period 4" />
      <Notice icon={EyeOff}>You see the class total and moments, never individual names. Parents see their own child&apos;s score.</Notice>
      <Stats><Stat label="Average attention" value="86%" tone="up" /><Stat label="Highest" value="94%" note="3D video, 11:28" /><Stat label="Lowest" value="64%" note="Reading page 113, 11:41" tone="warn" /><Stat label="Present" value="37 / 41" /></Stats>
      <Card title="Attention during the lesson"><LinesChart x="t" domain={[50, 100]} data={["11:15", "11:20", "11:25", "11:30", "11:35", "11:40", "11:45", "11:55"].map((t, i) => ({ t, a: [90, 88, 92, 94, 85, 66, 78, 84][i] }))} series={[{ key: "a", label: "Attention %" }]} /></Card>
      <Joy title="Joy's suggestion">Attention dropped when reading the long paragraph on page 113. Next time, try the 2-minute recap video or a quick show of hands quiz at that point.</Joy>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Planner */
function Planner() {
  const [scope, setScope] = useState("Week");
  return (
    <Stack>
      <PageHeader title="Lesson planner" subtitle="Joy drafts yearly, monthly and weekly plans from the syllabus; you edit and approve" actions={<><Segmented label="Plan" options={["Year", "Month", "Week"]} value={scope} onChange={setScope} /><Button variant="primary" icon={Wand2} href="/teacher/planner/editor">Draft with Joy</Button></>} />
      <Grid cols={3}>
        <Card title={`${scope} plan · 9-B Science`} className="xl:col-span-2">
          <Timeline items={[
            { time: "Mon · P4", title: "Ch 8 · Third law, activity 8.5", sub: "Spring balances · 10 min demo · 3D rocket video" },
            { time: "Tue · P2", title: "Ch 8 · Momentum and conservation", sub: "Worked examples 8.6–8.8" },
            { time: "Thu · P4", title: "Ch 8 · Practice and auto-quiz", sub: "Personalised homework for 7 students below 50%" },
            { time: "Sat · P1", title: "Ch 9 · Gravitation intro", sub: "Hook: why does the Moon not fall?" },
          ]} />
        </Card>
        <Card title="Ask Joy">
          <Stack>
            {["Make a 40-minute plan for Ch 9", "Ideas for an activity on momentum", "Plan for students who are behind", "Make it bilingual (Hindi + English)"].map((p) => <button key={p} className="rounded-lg border border-ink-200 px-3 py-2 text-left text-sm hover:bg-brand-50">{p}</button>)}
            <Textarea aria-label="What you need" placeholder="Or type what you need…" />
            <Button variant="primary" icon={Sparkles}>Ask</Button>
          </Stack>
        </Card>
      </Grid>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Homework */
function Homework() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  return (
    <Stack>
      <PageHeader title="Homework" subtitle="Build homework with Joy, personalise it and check submissions" actions={<Button variant="primary" icon={Plus} onClick={() => setOpen(true)}>New homework</Button>} />
      <Card>
        <DataTable rows={TE_HOMEWORK} rowHref={(r) => recordHref("teacher", "homework", r.id)} columns={[{ key: "t", label: "Homework", render: (r) => <span className="font-medium text-ink-900">{r.t}</span> }, { key: "cls", label: "Class" }, { key: "due", label: "Due" }, { key: "sub", label: "Submitted" }, { key: "kind", label: "Type", render: (r) => <Badge tone={r.kind === "Personalised" ? "violet" : "gray"}>{r.kind}</Badge> }]} />
      </Card>
      <Modal open={open} onClose={() => setOpen(false)} title="New homework" subtitle="Joy writes the questions; you check and assign" wide footer={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button onClick={() => { setOpen(false); toast("Homework saved as draft"); }}>Save draft</Button><Button variant="primary" icon={Send} onClick={() => { setOpen(false); toast("Homework assigned · students told"); }}>Assign</Button></>}>
        <Stack>
          <div className="grid gap-3 sm:grid-cols-3"><Field label="Class"><Select options={["9-B", "9-A", "10-B"]} /></Field><Field label="Chapter"><Select options={CHAPTERS_SCI9.slice(6, 9)} /></Field><Field label="Due"><Input type="date" defaultValue="2026-12-23" /></Field></div>
          <div className="flex flex-wrap gap-2"><Button icon={Sparkles}>Joy writes 10 questions</Button><Button href="/teacher/marks/bank">Pick from question bank</Button></div>
          <Toggle defaultOn label="Personalise for each student" sub="Weaker students get more practice on their weak topics" />
          <Notice icon={Check} tone="green"><b>Two-model check passed.</b> ChatGPT checked the answers Claude wrote. 1 answer was corrected.</Notice>
          {["A force of 10 N acts on a 2 kg body. Find its acceleration.", "Why does a gun recoil? Name the law.", "State the law of conservation of momentum."].map((q, i) => (
            <div key={q} className="rounded-lg border border-ink-200 p-3 text-sm"><span className="font-semibold">Q{i + 1}.</span> {q}<div className="mt-2 flex gap-2"><Badge>{["Numerical", "Reasoning", "Recall"][i]}</Badge><Badge tone="blue">{["Medium", "Easy", "Easy"][i]}</Badge></div></div>
          ))}
        </Stack>
      </Modal>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Marks */
function Marks() {
  const st = students(12, 18);
  return (
    <Stack>
      <PageHeader title="Tests and marks" subtitle="Online tests, paper test marks, AI question papers and answer-sheet checking" actions={<><Button icon={Wand2} href="/teacher/marks/paper">AI question paper</Button><FormModal label="New online test" icon={Plus} variant="primary" title="New online test" subtitle="Joy can write the questions for you" submit="Create test" done="Test created and shared" fields={[{ label: "Test name", required: true, full: true }, { label: "Class", type: "select", options: ["9-A", "9-B", "10-B", "8-A"] }, { label: "Chapter", type: "select", options: CHAPTERS_SCI9.slice(5, 10) }, { label: "Questions", type: "number", defaultValue: "15" }, { label: "Time (minutes)", type: "number", defaultValue: "20" }, { label: "Opens", type: "date", required: true }, { label: "Closes at", type: "time", defaultValue: "18:00" }, { label: "Question source", type: "select", options: ["Joy writes them", "Question bank", "Mix of both"] }]} /></>} />
      <Tabs tabs={[
        { id: "enter", label: "Enter marks", content: (
          <Card title="Unit test 3 · 9-B · out of 20" action={<Button size="sm" icon={Upload}>Upload Excel</Button>}>
            <div className="-mx-5 overflow-x-auto"><table className="w-full min-w-[520px] text-sm"><thead><tr className="border-y border-ink-200 bg-ink-50 text-left text-xs text-ink-600"><th className="px-5 py-2">Roll</th><th>Student</th><th className="w-28">Marks</th><th>Note</th></tr></thead>
              <tbody>{st.map((s, i) => <tr key={s.name} className="border-b border-ink-100"><td className="px-5 py-2 text-ink-500">{s.roll}</td><td className="font-medium">{s.name}</td><td><Input aria-label={`Marks for ${s.name}`} defaultValue={i === 4 ? "" : String(8 + ((i * 7) % 12))} className="h-8 w-20" /></td><td className="text-xs text-ink-500">{i === 4 ? "Absent?" : ""}</td></tr>)}</tbody></table></div>
            <div className="mt-4 flex justify-end"><Button variant="primary">Save marks</Button></div>
          </Card>
        ) },
        { id: "check", label: "Answer-sheet checking", count: 12, content: (
          <Grid cols={2}>
            <Card title="Priya Sahu · page 1 of 3"><div className="flex aspect-[3/4] items-center justify-center rounded-lg bg-ink-100 text-sm text-ink-500"><ImageIcon className="mr-2 h-5 w-5" />Scanned answer sheet</div></Card>
            <Card title="Joy's suggested marks">
              <Stack>
                {[["Q1", "2 / 2", "Correct formula and answer"], ["Q2", "1 / 3", "Law named, reason missing"], ["Q3", "2 / 2", "Correct"], ["Q4", "3 / 5", "Calculation slip in step 3"]].map(([q, m, n]) => <div key={q} className="flex items-center gap-3 rounded-lg border border-ink-200 p-3 text-sm"><b className="w-8">{q}</b><span className="min-w-0 flex-1 text-ink-600">{n}</span><Input aria-label={`${q} marks`} defaultValue={m.split(" / ")[0]} className="h-8 w-14" /><span className="text-ink-500">/ {m.split(" / ")[1]}</span></div>)}
                <div className="flex justify-between"><span className="font-semibold">Total 8 / 12</span><Button variant="primary">Accept and next</Button></div>
              </Stack>
            </Card>
          </Grid>
        ) },
        { id: "online", label: "Online tests", content: <Card><Rows items={[["Motion · 15 questions", "9-A, 9-B · open till 6 pm", "Live"], ["Heredity · 20 questions", "10-B · results ready", "Done"]].map(([t, s, b]) => ({ title: t, sub: s, right: <Badge tone={statusTone(b)}>{b}</Badge> }))} /></Card> },
        { id: "res", label: "Results", content: <Card title="Unit test 3 · 9-B"><BarsChart x="r" data={["0–5", "6–10", "11–15", "16–20"].map((r, i) => ({ r, n: [3, 9, 18, 11][i] }))} series={[{ key: "n", label: "Students" }]} height={220} /></Card> },
      ]} />
    </Stack>
  );
}

/* ------------------------------------------------------------------ Materials */
function Materials() {
  const [f, setF] = useState("All");
  return (
    <Stack>
      <PageHeader title="Materials" subtitle="Books, videos, your files and uploads waiting for approval" actions={<FormModal label="Upload" icon={Upload} variant="primary" title="Upload material" subtitle="The principal approves uploads before students see them" submit="Upload" done="Uploaded · waiting for approval" fields={[{ label: "Title", required: true, full: true }, { label: "Type", type: "select", options: ["Notes PDF", "Video", "Worksheet", "Slides"] }, { label: "Class", type: "select", options: ["9-A", "9-B", "10-B", "8-A"] }, { label: "Chapter", type: "select", options: CHAPTERS_SCI9.slice(5, 10), full: true }, { label: "File", type: "file", required: true }]} />} />
      <Chips options={["All", "Books", "Videos", "3D labs", "My files", "Waiting approval"]} value={f} onChange={setF} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[["Science, Class 9", "Textbook · CGBSE", BookOpen], ["Rocket launch 3D", "Video · 6:40", Film], ["Collision carts", "3D lab", Box], ["Motion worksheet", "My file · PDF", FileText], ["Velocity graphs", "Video · 4:10", Film], ["Heredity mind map", "My file · waiting approval", Network], ["Science, Class 10", "Textbook · NCERT", BookOpen], ["Lab safety", "Video · 3:00", MonitorPlay]].map(([t, s, I], i) => {
          const Icon = I as typeof BookOpen;
          return <Card key={t as string}><div className={cn("mb-3 flex h-24 items-center justify-center rounded-lg", ["bg-brand-50", "bg-emerald-50", "bg-amber-50", "bg-rose-50"][i % 4])}><Icon className="h-8 w-8 text-ink-600" aria-hidden /></div><p className="font-semibold">{t as string}</p><p className="text-xs text-ink-600">{s as string}</p></Card>;
        })}
      </div>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Messages */
function Messages() {
  const threads = people(6, 70);
  const [sel, setSel] = useState(0);
  return (
    <Stack>
      <PageHeader title="Messages" subtitle="Parents, students and staff" />
      <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-ink-200 bg-white lg:grid-cols-[300px_1fr]">
        <ul className="border-b border-ink-200 lg:border-b-0 lg:border-r">
          {threads.map((n, i) => <li key={n}><button onClick={() => setSel(i)} className={cn("flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-ink-50", sel === i && "bg-brand-50")}><Person name={n} sub={["Parent of Priya", "Parent of Aarav", "Student 9-B", "A. Verma, staff", "Parent of Kavya", "Student 9-A"][i]} size={34} />{i < 2 && <span className="ml-auto h-2 w-2 rounded-full bg-brand-600" aria-label="Unread" />}</button></li>)}
        </ul>
        <div className="flex min-h-[420px] flex-col">
          <div className="border-b border-ink-200 px-5 py-3 font-semibold">{threads[sel]}</div>
          <div className="flex-1 space-y-3 p-5 text-sm">
            <div className="max-w-md rounded-2xl rounded-bl-sm bg-ink-100 px-4 py-2.5">Sir, Priya was unwell yesterday. Can she submit the homework on Wednesday?</div>
            <div className="ml-auto max-w-md rounded-2xl rounded-br-sm bg-brand-600 px-4 py-2.5 text-white">Yes, Wednesday is fine. I hope she feels better.</div>
          </div>
          <form onSubmit={(e) => e.preventDefault()} className="flex gap-2 border-t border-ink-200 p-3"><Input placeholder="Write a message" aria-label="Message" /><Button type="submit" variant="primary" icon={Send} aria-label="Send" /></form>
        </div>
      </div>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Leave */
function Leave() {
  return (
    <Stack>
      <PageHeader title="Leave" subtitle="Apply for leave and see your balance" />
      <Stats cols={4}><Stat label="Casual leave" value="6 left" note="of 12" /><Stat label="Sick leave" value="8 left" note="of 10" /><Stat label="Earned leave" value="14" /><Stat label="Pending" value="1" tone="warn" /></Stats>
      <Grid cols={2}>
        <Card title="Apply for leave"><Stack><Field label="Type"><Select options={["Casual", "Sick", "Earned", "Duty"]} /></Field><div className="grid grid-cols-2 gap-3"><Field label="From"><Input type="date" /></Field><Field label="To"><Input type="date" /></Field></div><Field label="Reason"><Textarea /></Field><Toggle defaultOn label="Let Joy suggest cover for my periods" /><Button variant="primary">Apply</Button></Stack></Card>
        <Card title="History"><Rows items={[["Sick leave · 2 Dec", "Approved"], ["Casual leave · 14 Nov", "Approved"], ["Earned leave · 2–6 Jan", "Pending"]].map(([t, s]) => ({ title: t, right: <Badge tone={statusTone(s)}>{s}</Badge> }))} /></Card>
      </Grid>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Creators */
function Creators() {
  return (
    <Stack>
      <PageHeader title="Student posts" subtitle="Approve videos and mini-lessons students made before others can see them" />
      <div className="grid gap-4 md:grid-cols-3">
        {people(3, 120).map((n, i) => (
          <Card key={n}><div className="flex aspect-[9/12] items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-fuchsia-400 text-white"><Play className="h-10 w-10" /></div><p className="mt-3 font-semibold">{["Newton's laws with toy cars", "How I remember the periodic table", "Solar system in 60 seconds"][i]}</p><p className="text-xs text-ink-600">{n} · Class {["9-B", "10-B", "8-A"][i]}</p><div className="mt-3 flex gap-2"><Button size="sm">Ask to change</Button><Button size="sm" variant="primary">Approve</Button></div></Card>
        ))}
      </div>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Sell */
function Sell() {
  return (
    <Stack>
      <PageHeader title="Sell courses" subtitle="Publish your own courses and seminars on the AI Gurukul marketplace" actions={<FormModal label="New course" icon={Plus} variant="primary" title="New course" subtitle="Kwark reviews it before it goes live" submit="Create draft" done="Course draft created" fields={[{ label: "Course title", required: true, full: true }, { label: "Category", type: "select", options: ["School exams", "JEE / NEET", "Languages", "Hobbies"] }, { label: "Language", type: "select", options: ["Hindi", "English", "Hindi + English"] }, { label: "Price (₹)", type: "number", required: true }, { label: "Lessons planned", type: "number" }, { label: "About the course", type: "textarea" }]} />} />
      <Stats cols={4}><Stat label="Courses live" value="2" /><Stat label="Learners" value="1,284" /><Stat label="Earned this month" value={inr(28300)} tone="up" /><Stat label="Next payout" value="7 Jan" /></Stats>
      <Card><DataTable rows={TE_COURSES} rowHref={(r) => recordHref("teacher", "sell", r.id)} columns={[{ key: "c", label: "Course", render: (r) => <span className="font-medium text-ink-900">{r.c}</span> }, { key: "price", label: "Price", align: "right", render: (r) => inr(r.price) }, { key: "learners", label: "Learners", align: "right" }, { key: "rating", label: "Rating", align: "right", render: (r) => (r.rating ? `★ ${r.rating}` : "—") }, { key: "status", label: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> }]} /></Card>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Coach */
function Coach() {
  return (
    <Stack>
      <PageHeader title="Teaching coach" subtitle="Private feedback from Joy on your lessons. Only you can see this." />
      <Grid cols={3}>
        <Stat label="Lessons reviewed" value="18" icon={Mic} /><Stat label="Questions asked per lesson" value="9" note="+3 from last month" tone="up" icon={Users} /><Stat label="Talk time vs student time" value="68 : 32" note="Aim for 60 : 40" tone="warn" icon={Clock} />
      </Grid>
      <Card title="This week's tips">
        <Rows items={[
          { icon: Sparkles, title: "Pause after asking a question", sub: "You waited 1.8 seconds on average. Try 3–5 seconds so more students answer." },
          { icon: Sparkles, title: "Use the 3D video earlier", sub: "Attention went up 12% when you showed it; start the lesson with it." },
          { icon: Sparkles, title: "Call on the back rows", sub: "Most answers came from the first 3 rows." },
        ]} />
      </Card>
      <Card title="Short courses for you"><div className="grid gap-3 md:grid-cols-3">{["Asking better questions", "Teaching mixed-level classes", "Using AI in class safely"].map((t, i) => <div key={t} className="rounded-xl border border-ink-200 p-4"><p className="font-semibold">{t}</p><p className="text-xs text-ink-600">{[12, 18, 9][i]} min · free</p><Button size="sm" className="mt-3" icon={Play} href="/teacher/coach/session">Start</Button></div>)}</div></Card>
    </Stack>
  );
}

export const screens = {
  "": Today, attendance: Attendance, classes: Classes, teach: Teach, live: Live, insights: Insights, planner: Planner, homework: Homework,
  marks: Marks, materials: Materials, messages: Messages, leave: Leave, creators: Creators, sell: Sell, coach: Coach,
};
