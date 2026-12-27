"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { AlertTriangle, Camera, Check, Download, Eraser, Eye, FileText, Mic, Play, Plus, RotateCcw, Send, Sparkles, Undo2 } from "lucide-react";
import { Avatar, Badge, Button, Card, Field, FormFields, FormModal, Grid, Input, Joy, KV, Notice, Person, Progress, Select, Stack, Stat, Stats, Textarea, Timeline, Toggle, cn, inr, useToast } from "@ai-gurukul/ui-components/ui";
import { BarsChart, LinesChart, TrendChart } from "@ai-gurukul/ui-components/charts";
import { Decide, Do, Form, List, LiveRoom, Meters, Page, Paper, Pick, PrintButton, SCIENCE_QUIZ, Split, Table, Wizard } from "@ai-gurukul/ui-components/kit";
import { CHAPTERS_SCI9, MONTHS, people } from "@ai-gurukul/utilities/sample/mock";
import { CollisionLab } from "@ai-gurukul/ui-components/shared/lab";

const T = "/teacher";
const KIDS = people(40, 9);

function CameraCheck() {
  return (
    <Page title="Camera check" sub="Class 9-B · Period 4 · faces the camera was not sure about" actions={<Do variant="primary" icon={Check} label="Finish check" done="Attendance updated" />}>
      <Notice icon={Eye}>Only you see these pictures. They are deleted when you finish.</Notice>
      <Grid cols={3}>{KIDS.slice(4, 10).map((n, i) => <Card key={n}><div className="flex items-center gap-4"><span className="flex h-16 w-16 items-center justify-center rounded-xl bg-ink-100"><Camera className="h-6 w-6 text-ink-500" aria-label="Picture from class" /></span><span className="text-ink-400" aria-hidden>→</span><Avatar name={n} size={56} /></div><p className="mt-3 font-semibold">{n}?</p><p className="mb-3 text-xs text-ink-600">{61 + i * 5}% sure · seat {i + 11}</p><Decide yes="Yes, present" no="Not them" /></Card>)}</Grid>
    </Page>
  );
}
function LeaveRequests() {
  return (
    <Page title="Leave requests" sub="From parents of Class 9-A, where you are class teacher">
      <Card><Table head={["Student", "Days", "Reason", "Leave taken", ""]} rows={KIDS.slice(12, 16).map((n, i) => [<Person key="p" name={n} sub={`Roll ${i + 13}`} size={28} />, ["22 Dec", "22–24 Dec", "4 Jan", "23 Dec"][i], ["Fever", "Family wedding", "Doctor's visit", "Travel"][i], `${i + 1} days this year`, <Decide key="d" />])} /></Card>
    </Page>
  );
}
function StudentReport() {
  return (
    <Page title="Priya Sahu" sub="Class 9-B · Science" actions={<><Select aria-label="Student" options={["Priya Sahu", ...KIDS.slice(0, 8)]} className="h-9 w-40" /><Button icon={Send} href={`${T}/messages`}>Message parent</Button></>}>
      <Stats><Stat label="Average" value="81%" tone="up" note="class 66%" /><Stat label="Attendance" value="94%" /><Stat label="Homework done" value="17 / 18" /><Stat label="Doubts asked" value="23" /></Stats>
      <Split side={<><Card title="Topics"><Meters items={[["Motion", 88], ["Atoms", 81], ["Momentum", 63], ["Third law", 42]]} /></Card><Card title="Private note" subtitle="Only teachers see this"><Textarea aria-label="Private note" placeholder="e.g. learns best with examples" /><div className="mt-2"><Do size="sm" label="Save note" done="Note saved" /></div></Card></>}>
        <Card title="Marks compared with the class"><LinesChart x="t" domain={[40, 100]} data={["UT1", "UT2", "Half-yearly", "UT3"].map((t, i) => ({ t, p: [68, 72, 80, 80][i], c: [61, 63, 66, 66][i] }))} series={[{ key: "p", label: "Priya" }, { key: "c", label: "Class average" }]} /></Card>
        <Joy title="Joy's idea">Priya understands ideas quickly but mixes up which force acts on which body. Give her two drawing questions on action and reaction pairs.</Joy>
        <Card title="Recent work"><List items={[["Unit test 3", "16 of 20 · 18 Dec", "Done"], ["Ch 7 graphs homework", "9 of 10 · 15 Dec", "Done"], ["Ch 8 numericals", "Due tomorrow", "Pending"]]} /></Card>
      </Split>
    </Page>
  );
}
function Groups() {
  const [g, setG] = useState<Record<string, number>>(() => Object.fromEntries(KIDS.slice(0, 15).map((n, i) => [n, i % 3])));
  const names = ["Needs help", "Doing OK", "Ready for more"];
  return (
    <Page title="Learning groups" sub="Class 9-B · made from the last test. Tap a name to move it to the next group." actions={<Do variant="primary" label="Save groups" done="Groups saved" />}>
      <Grid cols={3}>{names.map((t, k) => <Card key={t} title={t} subtitle={["Extra practice and a recap video", "Normal homework", "Challenge questions"][k]} action={<Badge tone={(["red", "amber", "green"] as const)[k]}>{Object.values(g).filter((x) => x === k).length}</Badge>}><div className="flex flex-wrap gap-2">{Object.entries(g).filter(([, v]) => v === k).map(([n]) => <button key={n} type="button" onClick={() => setG({ ...g, [n]: (k + 1) % 3 })} className="flex items-center gap-1.5 rounded-full border border-ink-200 py-1 pl-1 pr-3 text-xs font-semibold hover:border-brand-400"><Avatar name={n} size={22} />{n}</button>)}</div><Button size="sm" className="mt-4" href={`${T}/homework/builder`}>Give homework</Button></Card>)}</Grid>
    </Page>
  );
}

function Whiteboard() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ink, setInk] = useState("#1D4ED8");
  const [size, setSize] = useState(3);
  const strokes = useRef<{ c: string; s: number; p: [number, number][] }[]>([]);
  const down = useRef(false);
  const redraw = () => {
    const c = ref.current, x = c?.getContext("2d");
    if (!c || !x) return;
    x.clearRect(0, 0, c.width, c.height);
    x.lineCap = x.lineJoin = "round";
    for (const s of strokes.current) { x.strokeStyle = s.c; x.lineWidth = s.s * 2; x.beginPath(); s.p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); if (s.p.length === 1) x.lineTo(s.p[0][0] + 0.1, s.p[0][1]); x.stroke(); }
  };
  const at = (e: React.PointerEvent): [number, number] => { const r = ref.current!.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 1600, ((e.clientY - r.top) / r.height) * 900]; };
  return (
    <Page title="Whiteboard" sub="Write with a finger, pen or mouse. It shows on the class screen." actions={<Do icon={Send} variant="primary" label="Share with class" done="Board sent to 9-B" />}>
      <div className="flex flex-wrap items-center gap-2">
        {[["Blue", "#1D4ED8"], ["Black", "#111827"], ["Red", "#DC2626"], ["Green", "#059669"]].map(([n, c]) => <button key={c} type="button" aria-label={`${n} pen`} aria-pressed={ink === c} onClick={() => setInk(c)} className={cn("h-9 w-9 rounded-full ring-offset-2", ink === c && "ring-2 ring-ink-900")} style={{ background: c }} />)}
        <Button size="sm" variant={ink === "#FFFFFF" ? "primary" : "secondary"} icon={Eraser} onClick={() => setInk("#FFFFFF")}>Eraser</Button>
        <label className="flex items-center gap-2 text-xs font-semibold">Thickness<input type="range" min={1} max={14} value={size} onChange={(e) => setSize(Number(e.target.value))} className="accent-brand-600" /></label>
        <Button size="sm" icon={Undo2} onClick={() => { strokes.current.pop(); redraw(); }}>Undo</Button>
        <Button size="sm" icon={RotateCcw} onClick={() => { strokes.current = []; redraw(); }}>Clear</Button>
      </div>
      <canvas ref={ref} width={1600} height={900} aria-label="Drawing board" className="aspect-video w-full touch-none rounded-2xl bg-white shadow-card ring-1 ring-ink-200"
        onPointerDown={(e) => { down.current = true; e.currentTarget.setPointerCapture(e.pointerId); strokes.current.push({ c: ink, s: ink === "#FFFFFF" ? size * 4 : size, p: [at(e)] }); redraw(); }}
        onPointerMove={(e) => { if (down.current) { strokes.current[strokes.current.length - 1].p.push(at(e)); redraw(); } }}
        onPointerUp={() => { down.current = false; }} onPointerCancel={() => { down.current = false; }} />
    </Page>
  );
}
const Lab = () => <Page title="3D lab: collision carts" sub="Change the mass and speed, then let the carts meet"><CollisionLab /></Page>;
const Room = () => <Page title="Live room"><LiveRoom teacher title="Doubt session: Motion" host="Rohit Sharma" people={KIDS.slice(0, 18)} leave={`${T}/live`} /></Page>;
function Schedule() {
  return (
    <Page narrow title="Schedule a class" sub="Students get a reminder 15 minutes before">
      <Card><Form submit="Schedule class" done="Class scheduled · students told" fields={[{ label: "Topic", required: true, full: true, placeholder: "e.g. Doubt session: Gravitation" }, { label: "Class", type: "select", options: ["9-B", "9-A and 9-B", "10-B", "8-A"] }, { label: "Other schools", type: "select", options: ["No", "KV Bilaspur 10-A", "Any Kwark school"] }, { label: "Date", type: "date", required: true }, { label: "Time", type: "time", required: true, defaultValue: "16:00" }, { label: "Minutes", type: "select", options: ["40", "60", "90"] }, { label: "Book page", placeholder: "e.g. 128" }]}><div className="divide-y divide-ink-100"><Toggle defaultOn label="Record the class" /><Toggle defaultOn label="Students join with the mic off" /><Toggle label="Parents can watch" /></div></Form></Card>
    </Page>
  );
}
function PastLessons() {
  return (
    <Page title="Past lessons" sub="How attention changed over the last weeks. Class totals only.">
      <Card title="Average attention"><LinesChart x="d" domain={[60, 100]} data={Array.from({ length: 12 }, (_, i) => ({ d: `${i + 7} Dec`, a: 80 + ((i * 7) % 12), b: 76 + ((i * 5) % 13) }))} series={[{ key: "a", label: "9-A" }, { key: "b", label: "9-B" }]} /></Card>
      <Card><Table right={[3]} head={["Date", "Class", "Lesson", "Attention", "Best moment"]} rows={[["21 Dec", "9-B", "Third law", "86%", "Rocket video"], ["18 Dec", "9-A", "Second law", "88%", "Class quiz"], ["17 Dec", "10-B", "Heredity", "91%", "Pea plant story"], ["16 Dec", "9-B", "First law", "79%", "Coin and card trick"]]} /></Card>
    </Page>
  );
}
function LessonEditor() {
  const [p, setP] = useState([["Recall", 5, "Three questions on the second law"], ["Story", 5, "Why does a boat move back when you jump?"], ["Activity 8.5", 12, "Two spring balances, in pairs"], ["Video", 7, "Rocket launch in 3D"], ["Practice", 8, "Questions 4 to 7"], ["Wrap up", 3, "Each child says one example"]] as [string, number, string][]);
  const tot = p.reduce((a, x) => a + x[1], 0);
  return (
    <Page title="Edit a lesson" sub="Mon · Period 4 · Class 9-B · Ch 8, Third law" actions={<><Button icon={Play} href={`${T}/teach`}>Teach this</Button><Do variant="primary" label="Save" done="Lesson saved" /></>}>
      <Split side={<><Card title="Time"><p className="font-display text-2xl font-bold">{tot} of 45 min</p><Progress value={(tot / 45) * 100} tone={tot > 45 ? "red" : "brand"} label="Time used" />{tot > 45 && <p className="mt-2 text-xs font-semibold text-rose-700">{tot - 45} minutes too long</p>}</Card><Card title="Take to class"><List items={[["6 spring balances", "Science lab", "Pending"], ["Rocket video", "Works offline", "Done"]]} /></Card></>}>
        <Card title="Goal"><Textarea aria-label="Goal" defaultValue="Every child can name the two forces in a pair and say which body each acts on." /></Card>
        <Card title="Steps" action={<Button size="sm" icon={Plus} onClick={() => setP([...p, ["New step", 5, ""]])}>Add step</Button>}><ul className="space-y-2">{p.map(([t, m, s], i) => <li key={i} className="flex flex-wrap gap-2 rounded-xl border border-ink-200 p-2.5"><Input aria-label={`Step ${i + 1} name`} defaultValue={t} className="h-9 w-36 font-semibold" /><Input aria-label={`Step ${i + 1} minutes`} type="number" min={0} value={m} onChange={(e) => setP(p.map((x, n) => n === i ? [x[0], Number(e.target.value), x[2]] : x))} className="h-9 w-20" /><Input aria-label={`Step ${i + 1} details`} defaultValue={s} className="h-9 min-w-[180px] flex-1" /></li>)}</ul></Card>
      </Split>
    </Page>
  );
}
function Syllabus() {
  return (
    <Page title="Syllabus tracker" sub="Planned and real dates for Class 9 Science" actions={<PrintButton label="Print" />}>
      <Stats cols={3}><Stat label="Done" value="7 of 15" /><Stat label="Plan for today" value="8 of 15" tone="warn" note="1 chapter behind" /><Stat label="Will finish" value="18 Feb" note="exam on 1 March" /></Stats>
      <Card><Table pageSize={12} badge={[4]} head={["Chapter", "Planned", "Finished", "Periods", "Status"]} rows={CHAPTERS_SCI9.map((c, i) => [`${i + 1}. ${c}`, `${["Jul", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Dec", "Jan", "Jan", "Feb", "Feb"][i]}`, i < 7 ? ["Jul", "Aug", "Aug", "Sep", "Oct", "Nov", "Dec"][i] : "—", 8 + (i % 4), i < 7 ? "Done" : i === 7 ? "In progress" : "Upcoming"])} /></Card>
    </Page>
  );
}

function CheckWork() {
  const list = KIDS.slice(0, 12);
  const [n, setN] = useState(0);
  const [m, setM] = useState<Record<number, string>>({});
  const { toast } = useToast();
  return (
    <Page title="Check submissions" sub="Ch 8 · Numerical problems · Class 9-B · 12 of 41 sent">
      <div className="grid gap-3 md:gap-4 lg:grid-cols-[220px_minmax(0,1fr)_320px]">
        <Card pad={false} className="overflow-hidden"><ul className="no-scrollbar flex overflow-x-auto lg:block">{list.map((s, i) => <li key={s} className="shrink-0"><button type="button" onClick={() => setN(i)} aria-current={i === n} className={cn("flex w-full items-center gap-2 px-3 py-2 text-left text-[13px]", i === n && "bg-brand-50 font-semibold text-brand-700")}><Avatar name={s} size={24} /><span className="flex-1 truncate">{s}</span>{m[i] && <Check className="h-4 w-4 text-emerald-600" aria-label="Checked" />}</button></li>)}</ul></Card>
        <Card title={list[n]} subtitle="Sent yesterday, 7:40 pm · 2 photos"><div className="rounded-xl bg-[repeating-linear-gradient(#fff,#fff_27px,#dbeafe_28px)] p-5 font-serif text-[15px] leading-[28px] ring-1 ring-ink-200"><p>1. F = m × a = 2 × 5 = 10 N ✓</p><p>2. p = m × v = 2 × 3 = 6 kg m/s ✓</p><p>3. a = (v − u) / t = (10 − 4) / 3 = 2 ✓</p><p>4. Force on wall = 20 N, force on hand = 0 N <span className="font-sans font-bold text-rose-600">✗</span></p></div></Card>
        <Stack><Joy title="Joy's check">3 of 4 correct. In question 4, the hand also feels 20 N. This is the third law again.</Joy><Card><Stack><Field label="Marks out of 10"><Input key={n} type="number" min={0} max={10} value={m[n] ?? "8"} onChange={(e) => setM({ ...m, [n]: e.target.value })} /></Field><Field label="Words for the student"><Textarea key={n} defaultValue="Good work! Look at question 4 again: both feel the same force." /></Field><Button variant="primary" onClick={() => { setM({ ...m, [n]: m[n] ?? "8" }); toast(`Sent to ${list[n]}`); setN((n + 1) % list.length); }}>Save and next</Button></Stack></Card></Stack>
      </div>
    </Page>
  );
}
function HwBuilder() {
  const [on, setOn] = useState<Record<number, boolean>>({ 0: true, 1: true, 2: true });
  return (
    <Page title="Homework builder" sub="Choose questions, or let Joy write them">
      <Wizard finish="Give homework" done={{ title: "Homework given", text: "41 students were told. You will see their work here as it comes.", href: `${T}/homework`, label: "All homework" }} steps={[
        { title: "Class and topic", content: <FormFields fields={[{ label: "Class", type: "select", options: ["9-B", "9-A", "10-B"] }, { label: "Chapter", type: "select", options: CHAPTERS_SCI9.slice(6, 10) }, { label: "Due", type: "date", defaultValue: "2026-12-23" }, { label: "Level", type: "select", options: ["Mixed", "Easy", "Hard"] }]} /> },
        { title: "Questions", content: <Stack><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold">{Object.values(on).filter(Boolean).length} chosen</p><Button size="sm" icon={Sparkles}>Joy, write 5 more</Button></div>{SCIENCE_QUIZ.map((q, i) => <label key={q.q} className="flex cursor-pointer gap-3 rounded-xl border border-ink-200 p-3 text-sm has-[:checked]:border-brand-400 has-[:checked]:bg-brand-50"><input type="checkbox" checked={!!on[i]} onChange={() => setOn({ ...on, [i]: !on[i] })} className="mt-0.5 h-4 w-4 accent-brand-600" /><span><span className="font-medium">{q.q}</span><span className="block text-xs text-ink-600">Answer: {q.options[q.a]}</span></span></label>)}</Stack> },
        { title: "Who gets what", content: <div className="divide-y divide-ink-100"><Toggle defaultOn label="Easier questions for the 7 students who need help" /><Toggle defaultOn label="2 challenge questions for strong students" /><Toggle defaultOn label="Joy checks the work first" /><Toggle label="Accept late work" /></div> },
      ]} />
    </Page>
  );
}
function QuestionPaper() {
  return (
    <Page title="AI question paper" sub="Joy writes it, you change what you like" actions={<><Button icon={Sparkles}>Write again</Button><PrintButton /></>}>
      <Split side={<Card title="Set up"><FormFields fields={[{ label: "Class", type: "select", options: ["Class 9 Science", "Class 10 Science"], full: true }, { label: "Chapters", type: "select", options: ["Ch 7 and 8", "Ch 1 to 8"], full: true }, { label: "Marks", type: "number", defaultValue: "20" }, { label: "Minutes", type: "number", defaultValue: "45" }]} /><div className="mt-4"><Meters items={[["Easy", 40], ["Medium", 40], ["Hard", 20]]} /></div></Card>}>
        <Paper org="KV Durg" line="Unit test 4 · Science · Class 9" title="20 marks" no="45 minutes">
          <p className="font-bold">Section A · 1 mark each</p>
          <ol className="ml-5 list-decimal space-y-3">{SCIENCE_QUIZ.slice(0, 5).map((q) => <li key={q.q}>{q.q}<span className="mt-0.5 grid grid-cols-2 gap-x-6 text-ink-700">{q.options.map((o, i) => <span key={o}>({"abcd"[i]}) {o}</span>)}</span></li>)}</ol>
          <p className="font-bold">Section B · 3 marks each</p>
          <ol start={6} className="ml-5 list-decimal space-y-2"><li>State the third law of motion. Give two examples from daily life.</li><li>A car of 1,000 kg speeds up from 10 m/s to 20 m/s in 5 s. Find the force.</li><li>Why do athletes run before a long jump?</li></ol>
          <p className="font-bold">Section C · 6 marks</p>
          <ol start={9} className="ml-5 list-decimal"><li>Show that momentum is conserved when two bodies collide. Draw a clear diagram.</li></ol>
        </Paper>
      </Split>
    </Page>
  );
}
function Bank() {
  return (
    <Page title="Question bank" sub="4,218 questions checked by teachers" actions={<FormModal label="Add question" icon={Plus} title="Add a question" submit="Save" done="Question added" fields={[{ label: "Question", type: "textarea", required: true }, { label: "Chapter", type: "select", options: CHAPTERS_SCI9 }, { label: "Marks", type: "number", defaultValue: "1" }, { label: "Level", type: "select", options: ["Easy", "Medium", "Hard"] }, { label: "Answer", required: true }]} />}>
      <Pick options={["All", "Easy", "Medium", "Hard", "Board exams", "Mine"]} />
      <Card><Table search="Search questions" right={[3]} head={["Question", "Chapter", "Level", "Answered right", ""]} rows={SCIENCE_QUIZ.map((q, i) => [q.q, "Force and Laws of Motion", ["Easy", "Easy", "Medium", "Easy", "Medium", "Easy"][i], `${[71, 84, 62, 58, 49, 80][i]}%`, <Do key="u" size="sm" label="Use" done="Added to your homework" />])} /></Card>
    </Page>
  );
}
function Analysis() {
  return (
    <Page title="Result analysis" sub="Unit test 3 · Class 9-B" actions={<><Button icon={Download}>Excel</Button><Do variant="primary" label="Share with parents" done="Results shared" /></>}>
      <Stats><Stat label="Average" value="13.2 / 20" /><Stat label="Highest" value="19" /><Stat label="Passed" value="38 / 41" tone="up" /><Stat label="Needs help" value="7" tone="warn" /></Stats>
      <Grid cols={2}><Card title="Right answers by question, %"><BarsChart x="q" data={[82, 71, 90, 38, 66, 44, 75, 58].map((v, i) => ({ q: `Q${i + 1}`, v }))} series={[{ key: "v", label: "Right %" }]} /></Card><Card title="By topic"><Meters items={[["Speed and velocity", 84], ["Graphs", 66], ["Equations of motion", 58], ["Third law", 41]]} /></Card></Grid>
      <Joy title="What to do next" action={<Button size="sm" href={`${T}/homework/builder`}>Make homework</Button>}>Question 4 was hard for most of the class. 19 students wrote that only the wall feels a force. Show the 3D lab once more on Monday.</Joy>
    </Page>
  );
}
function Viewer() {
  return (
    <Page title="Motion worksheet" sub="My file · PDF · 2 pages · used by 9-A and 9-B" actions={<><Button icon={Play} href={`${T}/teach`}>Show in class</Button><PrintButton /></>}>
      <Split side={<><Card title="Shared with"><Toggle defaultOn label="Class 9-A" /><Toggle defaultOn label="Class 9-B" /><Toggle label="Other teachers" /></Card><Card title="Opened by"><p className="font-display text-2xl font-bold">64 of 81</p><Progress value={79} label="Opened by" /></Card></>}>
        <Paper org="Motion worksheet" line="Class 9 Science · Rohit Sharma" title="Name: ____________"><ol className="ml-5 list-decimal space-y-8"><li>A cyclist goes 12 km in 40 minutes. Find the speed in km/h.</li><li>Draw a distance–time graph for a bus that stops for 5 minutes.</li><li>What does the slope of a velocity–time graph tell you?</li></ol><p className="pt-8 text-xs text-ink-600">Page 1 of 2</p></Paper>
      </Split>
    </Page>
  );
}
function Broadcast() {
  return (
    <Page narrow title="Message a class" sub="Goes to the app. Parents can also get it in Hindi.">
      <Card><Form submit="Send" done="Message sent to Class 9-B" fields={[{ label: "To", type: "select", options: ["9-B students", "9-B parents", "9-B students and parents", "All my classes"] }, { label: "When", type: "select", options: ["Now", "Today 5 pm", "Tomorrow 8 am"] }, { label: "Message", type: "textarea", required: true, placeholder: "e.g. Bring a ruler and graph paper tomorrow." }, { label: "File", type: "file" }]}><div className="flex flex-wrap gap-2"><Button size="sm" icon={Sparkles}>Joy, make it polite</Button><Button size="sm">Write in Hindi</Button></div></Form></Card>
      <Card title="Sent before"><List items={[["Bring spring balances from the lab", "9-B students · 18 Dec", "38 of 41 read"], ["Unit test 3 marks are out", "9-B parents · 18 Dec", "35 of 41 read"]]} tone="blue" /></Card>
    </Page>
  );
}
function Ptm() {
  const slots = ["10:00", "10:15", "10:30", "10:45", "11:00", "11:15", "11:30", "11:45"];
  const [open, setOpen] = useState<Record<string, boolean>>(() => Object.fromEntries(slots.map((s) => [s, true])));
  const taken = { "10:00": KIDS[0], "10:30": KIDS[3], "11:00": KIDS[7] } as Record<string, string>;
  return (
    <Page title="PTM slots" sub="Saturday 26 December · Room 9-B or video call">
      <Split side={<Card title={`Before you meet ${KIDS[0].split(" ")[0]}'s parent`}><List items={[["Marks", "74%, up from 68%"], ["Attendance", "91%"], ["Talk about", "Homework is often late on Mondays"]]} /><Button full className="mt-3" href={`${T}/classes/student`}>Open report</Button></Card>}>
        <Card title="Your times" subtitle="Tap a free time to close it"><div className="grid gap-2 sm:grid-cols-2">{slots.map((s) => taken[s] ? <div key={s} className="flex items-center gap-3 rounded-xl bg-brand-50 p-2.5"><b className="w-12 text-sm">{s}</b><Person name={taken[s]} sub="Parent is coming" size={28} /></div> : <button key={s} type="button" aria-pressed={open[s]} onClick={() => setOpen({ ...open, [s]: !open[s] })} className={cn("flex items-center gap-3 rounded-xl border p-2.5 text-left text-sm", open[s] ? "border-emerald-300 bg-emerald-50" : "border-ink-200 bg-ink-50 text-ink-600")}><b className="w-12">{s}</b>{open[s] ? "Free" : "Closed"}</button>)}</div></Card>
        <Do icon={Send} variant="primary" label="Remind parents to book" done="Reminder sent" />
      </Split>
    </Page>
  );
}
function LeaveHistory() {
  return (
    <Page title="Leave history" sub="April 2026 to March 2027">
      <Stats cols={3}><Stat label="Casual left" value="5 of 8" /><Stat label="Sick left" value="7 of 10" /><Stat label="Earned left" value="14" /></Stats>
      <Card><Table badge={[4]} head={["Dates", "Type", "Days", "Covered by", "Status"]} rows={[["2–6 Jan 2027", "Earned", 5, "Not planned yet", "Pending"], ["12 Nov", "Casual", 1, "K. Sahu", "Approved"], ["3–5 Sep", "Sick", 3, "A. Verma", "Approved"], ["18 Aug", "Casual", 1, "—", "Rejected"]]} /></Card>
    </Page>
  );
}
function ReviewPost() {
  return (
    <Page title="Review a post" sub="Photosynthesis song · by Priya Sahu, 9-B">
      <Split side={<><Card title="Joy's safety check"><List icon={Check} items={[["Kind and safe words", undefined, "Passed"], ["No phone number or address", undefined, "Passed"], ["Music is free to use", undefined, "Passed"], ["Other children in the video", "1 other child is seen", "Review"]]} /></Card><Card title="Your decision"><Field label="Words for Priya"><Textarea defaultValue="Lovely song! The part about chlorophyll is very clear." /></Field><div className="mt-3"><Decide no="Ask to change" /></div></Card></>}>
        <div className="flex aspect-video items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-400 text-white shadow-lift"><Button variant="glass" size="lg" icon={Play}>Play · 1:12</Button></div>
        <Card title="About this post"><KV cols={3} items={[["Type", "Short video"], ["Subject", "Science"], ["Shown to", "Class 9"], ["Sent", "19 Dec"], ["Parent said yes", "Yes"], ["Is it correct?", "Yes, by Joy"]]} /></Card>
        <Notice tone="amber" icon={AlertTriangle}>Diya Verma is also in the video. Her parent has not agreed to videos yet.</Notice>
      </Split>
    </Page>
  );
}
function SellEarnings() {
  return (
    <Page title="Earnings" sub="From the courses you sell">
      <Stats><Stat label="This month" value="₹28,300" tone="up" /><Stat label="All time" value="₹2.14 L" /><Stat label="Your share" value="70%" /><Stat label="Next payout" value="5 Jan" /></Stats>
      <Card title="Earned each month, ₹"><TrendChart x="m" data={MONTHS.map((m, i) => ({ m, v: [14200, 16800, 19400, 21000, 24600, 28300][i] }))} series={[{ key: "v", label: "₹" }]} /></Card>
      <Card title="By course"><Table right={[1, 2, 3]} head={["Course", "Sold", "Sales", "Your share"]} rows={[["Class 9 Science in Hindi", 72, inr(28728), inr(20110)], ["Physics numericals made easy", 39, inr(11661), inr(8163)]]} /></Card>
    </Page>
  );
}
function LearnerQuestions() {
  return (
    <Page title="Learner questions" sub="Reply within a day to keep your 4.7 rating">
      {[["How is mass different from weight on the Moon?", "Class 9 Science in Hindi · Lesson 14", 6], ["Can you solve example 8.7 again?", "Physics numericals · Lesson 3", 9]].map(([q, s, n], i) => <Card key={q as string}><Person name={people(3, n as number)[i]} sub={s} size={32} /><p className="mt-3 font-semibold">{q}</p><Textarea aria-label={`Reply to: ${q}`} className="mt-3" defaultValue={i ? "" : "Mass stays the same everywhere. Weight is less on the Moon because gravity is weaker there."} placeholder="Write your reply" /><div className="mt-3 flex gap-2"><Do variant="primary" size="sm" icon={Send} label="Reply" done="Reply sent" /><Button size="sm" icon={Sparkles}>Joy, help me answer</Button></div></Card>)}
    </Page>
  );
}
function CoachSession() {
  const [on, setOn] = useState(false);
  const [s, setS] = useState(0);
  useEffect(() => { if (!on) return; const t = setInterval(() => setS((x) => x + 1), 1000); return () => clearInterval(t); }, [on]);
  return (
    <Page title="Practice session" sub="Teach for 3 minutes. Joy listens and gives private tips.">
      <Split side={<Card title="Try to"><List items={[["Start with a question"], ["Wait 3 seconds after you ask"], ["Use one example from daily life"], ["Say a child's name when they answer"]]} icon={Check} /></Card>}>
        <Card><div className="flex flex-col items-center py-8 text-center"><p className="text-sm text-ink-600">Topic: Why do we fall forward in a bus?</p><p className="my-4 font-display text-4xl font-bold tabular-nums">{Math.floor(s / 60)}:{String(s % 60).padStart(2, "0")}</p><button type="button" aria-pressed={on} aria-label={on ? "Pause" : "Start speaking"} onClick={() => setOn(!on)} className={cn("flex h-20 w-20 items-center justify-center rounded-full text-white shadow-glow", on ? "bg-rose-600" : "bg-brand-gradient")}><Mic className="h-8 w-8" /></button><p className="mt-3 text-sm text-ink-600">{on ? "Listening…" : s ? "Paused" : "Tap to start"}</p>{s > 0 && !on && <Button className="mt-4" variant="primary" href={`${T}/coach/report`}>See my report</Button>}</div></Card>
      </Split>
    </Page>
  );
}
function CoachReport() {
  return (
    <Page title="Coach report" sub="Practice on 21 December · only you can see this" actions={<Button href={`${T}/coach/session`}>Practise again</Button>}>
      <Stats><Stat label="Speaking speed" value="142" note="words a minute · good" tone="up" /><Stat label="Questions asked" value="4" /><Stat label="Wait after a question" value="1.2 s" tone="warn" note="try 3 s" /><Stat label="You spoke" value="78%" note="of the time" /></Stats>
      <Split side={<Card title="Getting better"><LinesChart height={180} x="d" domain={[4, 10]} data={["1 Dec", "8 Dec", "15 Dec", "21 Dec"].map((d, i) => ({ d, v: [6.1, 6.6, 7.2, 7.8][i] }))} series={[{ key: "v", label: "Score out of 10" }]} /></Card>}>
        <Card title="Moments"><Timeline items={[{ time: "0:12", title: "Great start with the bus question", tone: "green" }, { time: "0:58", title: "You answered your own question", sub: "Wait a little longer for the class", tone: "amber" }, { time: "1:40", title: "Very clear example with a coin", tone: "green" }]} /></Card>
        <Joy title="One thing for tomorrow">After each question, count to three in your head. More children will put their hands up.</Joy>
      </Split>
      <Button icon={FileText} href={`${T}/planner/editor`}>Add this to my next lesson</Button>
    </Page>
  );
}

export const pages: Record<string, ComponentType> = {
  "attendance/camera-check": CameraCheck, "attendance/leave": LeaveRequests, "classes/student": StudentReport, "classes/groups": Groups,
  "teach/whiteboard": Whiteboard, "teach/lab": Lab, "live/room": Room, "live/schedule": Schedule, "insights/history": PastLessons,
  "planner/editor": LessonEditor, "planner/syllabus": Syllabus, "homework/check": CheckWork, "homework/builder": HwBuilder,
  "marks/paper": QuestionPaper, "marks/bank": Bank, "marks/analysis": Analysis, "materials/viewer": Viewer, "messages/broadcast": Broadcast, "messages/ptm": Ptm,
  "leave/history": LeaveHistory, "creators/review": ReviewPost, "sell/earnings": SellEarnings, "sell/questions": LearnerQuestions, "coach/session": CoachSession, "coach/report": CoachReport,
};
