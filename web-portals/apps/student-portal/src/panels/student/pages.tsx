"use client";

import { useState, type ComponentType } from "react";
import { Award, Bookmark, Camera, ChevronLeft, ChevronRight, Clock, Download, Flame, Focus, GraduationCap, Highlighter, Image as ImageIcon, Moon, Music, Play, Plus, RotateCcw, Scissors, Send, Sparkles, Star, Sun, Target, Trophy, Type, Volume2 } from "lucide-react";
import { Badge, Button, Card, Field, FormModal, Grid, Input, Joy, KV, Notice, Progress, SearchBox, Select, Stack, Stat, Stats, Textarea, Timeline, Toggle, cn, useToast } from "@ai-gurukul/ui-components/ui";
import { BarsChart } from "@ai-gurukul/ui-components/charts";
import { Do, List, LiveRoom, Meters, MonthCalendar, Page, Pick, PrintButton, Quiz, SCIENCE_QUIZ, Split, Table } from "@ai-gurukul/ui-components/kit";
import { people } from "@ai-gurukul/utilities/sample/mock";
import { TimetableGrid } from "@ai-gurukul/ui-components/shared/widgets";
import { CollisionLab } from "@ai-gurukul/ui-components/shared/lab";
import { HOLIDAYS, ReportCard } from "@ai-gurukul/ui-components/shared/papers";

const S = "/student";

function Reader() {
  const pages = [["8.4 Third law of motion", "When one object pushes another, the second object pushes back on the first at the same moment. The two forces are equal in size and opposite in direction."], ["Look around you", "When you walk, your foot pushes the ground back and the ground pushes you forward. When you swim, your hands push water back and the water pushes you forward."], ["8.5 Conservation of momentum", "When two balls hit each other and no other force acts, their total momentum before and after the hit is the same."]];
  const [n, setN] = useState(0);
  const [fs, setFs] = useState(17);
  const [dark, setDark] = useState(false);
  const [hl, setHl] = useState<Record<number, boolean>>({});
  const [mark, setMark] = useState(false);
  return (
    <Page title="Science, Class 9" sub={`Ch 8 · page ${112 + n} of 128`}>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" aria-label="Smaller text" onClick={() => setFs(Math.max(14, fs - 1))}>A−</Button><Button size="sm" aria-label="Bigger text" onClick={() => setFs(Math.min(26, fs + 1))}>A+</Button>
        <Button size="sm" icon={dark ? Sun : Moon} onClick={() => setDark(!dark)}>{dark ? "Light page" : "Dark page"}</Button>
        <Button size="sm" variant={hl[n] ? "primary" : "secondary"} icon={Highlighter} onClick={() => setHl({ ...hl, [n]: !hl[n] })}>Highlight</Button>
        <Button size="sm" variant={mark ? "primary" : "secondary"} icon={Bookmark} onClick={() => setMark(!mark)}>{mark ? "Bookmarked" : "Bookmark"}</Button>
        <Button size="sm" icon={Volume2}>Read to me</Button>
      </div>
      <Split side={<><Card title="Ask about this page"><div className="flex flex-col gap-2">{["Explain in Hindi", "Give me an example", "Ask me 3 questions"].map((q) => <Button key={q} icon={Sparkles} href={`${S}/tutor`}>{q}</Button>)}</div></Card><Card title="My note"><Textarea key={n} aria-label="My note" placeholder="Write something to remember" /><div className="mt-2"><Do size="sm" key={n} label="Save note" done="Note saved" /></div></Card></>}>
        <article className={cn("min-h-[340px] rounded-2xl p-6 font-serif leading-relaxed shadow-card ring-1 ring-ink-200/60 md:p-10", dark ? "bg-ink-900 text-ink-100" : "bg-white")} style={{ fontSize: fs }}>
          <h2 className="mb-4 font-display text-xl font-bold">{pages[n][0]}</h2><p><span className={hl[n] ? "bg-yellow-200 text-ink-900" : undefined}>{pages[n][1]}</span></p><p className={cn("mt-8 text-xs", dark ? "text-ink-300" : "text-ink-600")}>(Sample text for the design build.)</p>
        </article>
        <div className="flex items-center justify-between"><Button icon={ChevronLeft} disabled={n === 0} onClick={() => setN(n - 1)}>Back</Button><span className="text-sm text-ink-600">Page {112 + n}</span>{n < 2 ? <Button variant="primary" icon={ChevronRight} onClick={() => setN(n + 1)}>Next page</Button> : <Button variant="primary" href={`${S}/chapter/quiz`}>Take the quiz</Button>}</div>
      </Split>
    </Page>
  );
}
function Bookmarks() {
  const [q, setQ] = useState("");
  const all = [["Third law of motion", "Science · page 112", "Forces are always in pairs!", "🔬"], ["Triangles: SAS rule", "Maths · page 116", "Two sides and the angle between them", "📐"], ["Letter to the editor", "English · page 64", "Start with date and address", "📖"], ["Subhashitani", "Sanskrit · page 22", "Learn verses 3 and 4", "🪔"]];
  const l = all.filter((x) => x.join(" ").toLowerCase().includes(q.toLowerCase()));
  return (
    <Page title="Bookmarks and notes" sub="Everything you saved, from all your books">
      <SearchBox value={q} onChange={setQ} placeholder="Search my notes" className="max-w-md" />
      <Grid cols={2}>{l.map(([t, s, n, e]) => <Card key={t}><div className="flex gap-3"><span className="text-3xl" aria-hidden>{e}</span><div className="min-w-0 flex-1"><p className="font-semibold">{t}</p><p className="text-xs text-ink-600">{s}</p><p className="mt-2 rounded-xl bg-amber-50 p-2.5 text-sm text-amber-950">{n}</p><Button size="sm" className="mt-3" href={`${S}/library/reader`}>Open page</Button></div></div></Card>)}</Grid>
      {!l.length && <p className="text-sm text-ink-600">No note has these words.</p>}
    </Page>
  );
}
const Lab = () => <Page title="3D lab: collision carts" sub="Play with the carts and find the secret of momentum"><CollisionLab /></Page>;
function Flashcards() {
  const cards = [["Force", "A push or a pull"], ["Inertia", "A body does not like to change how it is moving"], ["Momentum", "Mass × velocity"], ["1 newton", "The force that gives 1 kg an acceleration of 1 m/s²"], ["Third law", "Every action has an equal and opposite reaction"]];
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [ok, setOk] = useState(0);
  const next = (k: boolean) => { if (k) setOk(ok + 1); setFlip(false); setI(i + 1); };
  if (i >= cards.length) return <Page narrow title="Flashcards"><Card><div className="flex flex-col items-center py-6 text-center"><p className="text-5xl" aria-hidden>🌟</p><p className="mt-3 font-display text-xl font-bold">You knew {ok} of {cards.length}</p><p className="text-sm text-ink-600">The rest will come back tomorrow.</p><Button className="mt-4" variant="primary" icon={RotateCcw} onClick={() => { setI(0); setOk(0); }}>Go again</Button></div></Card></Page>;
  return (
    <Page narrow title="Flashcards" sub="Ch 8 · think of the answer, then tap the card">
      <Progress value={(i / cards.length) * 100} label="Cards done" />
      <button type="button" onClick={() => setFlip(!flip)} className={cn("flex min-h-[260px] w-full flex-col items-center justify-center rounded-3xl p-8 text-center shadow-lift transition", flip ? "bg-white ring-2 ring-brand-300" : "bg-brand-gradient text-white")}><span className={cn("text-xs font-semibold", flip ? "text-ink-600" : "text-white/80")}>{flip ? "Answer" : `Card ${i + 1} of ${cards.length}`}</span><span className="mt-3 font-display text-2xl font-bold">{cards[i][flip ? 1 : 0]}</span><span className={cn("mt-4 text-xs", flip ? "text-ink-600" : "text-white/80")}>Tap to turn</span></button>
      <div className="grid grid-cols-2 gap-3"><Button size="lg" disabled={!flip} onClick={() => next(false)}>Show me again</Button><Button size="lg" variant="success" disabled={!flip} onClick={() => next(true)}>I knew it</Button></div>
    </Page>
  );
}
const ChapterQuiz = () => <Page title="Chapter quiz" sub="Ch 8 · 6 questions · take your time"><Quiz questions={SCIENCE_QUIZ} back={{ href: `${S}/chapter`, label: "Back to chapter" }} /></Page>;
const TakeTest = () => <Page title="Force and motion test" sub="Science · 6 questions · 10 minutes"><Quiz minutes={10} questions={SCIENCE_QUIZ} back={{ href: `${S}/homework/result`, label: "See full result" }} /></Page>;
const Session = () => <Page title="Practice now" sub="Joy picked these from your weak topics"><Quiz questions={[...SCIENCE_QUIZ].reverse()} back={{ href: `${S}/practice`, label: "Back to practice" }} /></Page>;

function PastDoubts() {
  const [q, setQ] = useState("");
  const l = [["Why do we fall forward when a bus stops?", "Science", "Joy · today", "Because of inertia of motion."], ["What is the capital of Australia?", "General", "Mr. Sharma · today", "It is Canberra."], ["Difference between mass and weight", "Science", "Joy · yesterday", "Mass is how much matter you have. Weight is how hard gravity pulls it."], ["How to find the third angle?", "Maths", "Joy · 18 Dec", "All three angles add up to 180°."]].filter((x) => x.join(" ").toLowerCase().includes(q.toLowerCase()));
  return (
    <Page title="Past doubts" sub="Read an answer again before a test" actions={<Button variant="primary" icon={Sparkles} href={`${S}/tutor`}>Ask a new doubt</Button>}>
      <SearchBox value={q} onChange={setQ} placeholder="Search my doubts" className="max-w-md" />
      {l.map(([t, s, w, a]) => <details key={t} className="rounded-2xl bg-white p-4 shadow-card ring-1 ring-ink-200/60"><summary className="cursor-pointer text-sm font-semibold">{t}</summary><p className="mt-2 text-sm text-ink-700">{a}</p><p className="mt-1 text-xs text-ink-600">{s} · answered by {w}</p></details>)}
    </Page>
  );
}
function Mistakes() {
  const [fixed, setFixed] = useState<Record<number, boolean>>({});
  const m = [["Momentum of a 2 kg ball at 3 m/s", "5 kg m/s", "6 kg m/s", "Multiply mass and speed. Do not add them: 2 × 3 = 6."], ["Unit of force", "Joule", "Newton", "Joule is for energy. Force is in newtons."], ["Inertia depends on…", "Speed", "Mass", "A full cart is harder to push than an empty one."]];
  return (
    <Page title="Fix mistakes" sub="Read why, then try a new question of the same kind">
      <Progress value={(Object.keys(fixed).length / m.length) * 100} label="Fixed" />
      {m.map(([q, y, a, w], i) => <Card key={q} title={`${i + 1}. ${q}`} action={fixed[i] ? <Badge tone="green">Fixed</Badge> : undefined}><div className="grid gap-2 text-sm sm:grid-cols-2"><p className="rounded-xl bg-rose-50 p-3 text-rose-900">You wrote: <b>{y}</b></p><p className="rounded-xl bg-emerald-50 p-3 text-emerald-900">Answer: <b>{a}</b></p></div><p className="mt-3 text-sm text-ink-700">{w}</p><div className="mt-3 flex gap-2"><Button size="sm" variant="primary" onClick={() => setFixed({ ...fixed, [i]: true })} disabled={fixed[i]}>I got it now</Button><Button size="sm" href={`${S}/practice/session`}>Try a new one</Button></div></Card>)}
    </Page>
  );
}
function StudyPlan() {
  const [d, setD] = useState<Record<string, boolean>>({ "0-0": true });
  const days = [["Today", [["Science Ch 8 practice", "25 min"], ["Maths exercise 7.2", "30 min"]]], ["Tomorrow", [["English letter", "20 min"], ["Science Ch 8 quiz", "15 min"]]], ["Wednesday", [["Maths: congruence video", "18 min"], ["Hindi Ch 5", "25 min"], ["Flashcards", "10 min"]]], ["Thursday", [["Mock test: Science", "45 min"]]]] as [string, string[][]][];
  return (
    <Page title="Study plan" sub="38 days to pre-boards · about 1 hour a day" actions={<FormModal label="Change plan" title="Change my plan" submit="Make new plan" done="New plan ready" fields={[{ label: "Minutes a day", type: "select", options: ["60", "45", "90"] }, { label: "Best time", type: "select", options: ["Evening", "Morning"] }, { label: "Day off", type: "select", options: ["Sunday", "None"] }, { label: "Hardest subject", type: "select", options: ["Maths", "Sanskrit", "Science"] }]} />}>
      <Grid cols={2}>{days.map(([t, l], i) => <Card key={t} title={t}><ul className="space-y-1">{l.map(([a, b], j) => <li key={a}><label className="flex cursor-pointer items-center gap-3 rounded-xl p-2 text-sm hover:bg-brand-50"><input type="checkbox" checked={!!d[`${i}-${j}`]} onChange={() => setD({ ...d, [`${i}-${j}`]: !d[`${i}-${j}`] })} className="h-4 w-4 accent-brand-600" /><span className={cn("flex-1 font-medium", d[`${i}-${j}`] && "text-ink-500 line-through")}>{a}</span><span className="text-xs text-ink-600">{b}</span></label></li>)}</ul></Card>)}</Grid>
      <Joy title="Why this plan">You are strong in English, so most of your time goes to Maths and Science. Each topic comes back after 3 days so you remember it.</Joy>
    </Page>
  );
}
function Rewards() {
  const b = [["12-day streak", "🔥", 1], ["Quiz star", "⭐", 1], ["Helper", "🤝", 1], ["Bookworm", "📚", 1], ["Early bird", "🌅", 0], ["Maths hero", "📐", 0], ["Lab explorer", "🧪", 0], ["30-day streak", "🏆", 0]] as const;
  return (
    <Page title="XP and badges" sub="Learn a little every day and watch them grow">
      <Stats><Stat label="Level" value="7" icon={Trophy} /><Stat label="XP" value="6,680" note="320 to Level 8" /><Stat label="Streak" value="12 days" icon={Flame} tone="up" /><Stat label="Badges" value="4 of 8" icon={Award} /></Stats>
      <Split side={<Card title="Get XP today"><List items={[["Daily recall", "2 minutes", "+10"], ["Finish homework", "Science", "+20"], ["Focus for 25 minutes", undefined, "+15"], ["Fix a mistake", undefined, "+5"]]} tone="violet" /></Card>}>
        <Card title="My badges"><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{b.map(([t, e, on]) => <div key={t} className={cn("rounded-2xl p-3 text-center ring-1", on ? "bg-amber-50 ring-amber-200" : "bg-ink-50 ring-ink-200")}><p className={cn("text-3xl", !on && "opacity-40 grayscale")} aria-hidden>{e}</p><p className="mt-1 text-xs font-semibold">{t}</p><p className="text-[11px] text-ink-600">{on ? "You have it!" : "Not yet"}</p></div>)}</div></Card>
        <Card title="XP this week"><BarsChart height={180} x="d" data={["Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon"].map((d, i) => ({ d, v: [45, 60, 30, 75, 90, 20, 35][i] }))} series={[{ key: "v", label: "XP" }]} /></Card>
      </Split>
    </Page>
  );
}
const Room = () => <Page title="Class room"><LiveRoom title="Doubt session: Motion" host="Rohit Sharma" people={people(22, 9)} leave={`${S}/live`} /></Page>;
function Recording() {
  const [at, setAt] = useState(2);
  const [play, setPlay] = useState(false);
  const ch = ["0:00 Hello and recall", "4:10 What is a force pair", "11:30 Rocket and balloon", "22:05 Doubts", "36:40 Quick quiz"];
  return (
    <Page title="Force and laws" sub="Recorded on 18 December · 42 min · Rohit Sharma" actions={<Button icon={Download}>Save for offline (38 MB)</Button>}>
      <Split side={<Card title="Jump to"><ul className="space-y-1">{ch.map((c, i) => <li key={c}><button type="button" onClick={() => { setAt(i); setPlay(true); }} aria-current={i === at} className={cn("w-full rounded-xl px-3 py-2 text-left text-sm font-medium", i === at ? "bg-brand-50 text-brand-700" : "hover:bg-ink-50")}>{c}</button></li>)}</ul></Card>}>
        <div className="relative flex aspect-video items-center justify-center rounded-2xl bg-gradient-to-br from-ink-900 to-brand-800 text-white shadow-lift"><button type="button" onClick={() => setPlay(!play)} className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20" aria-label={play ? "Pause" : "Play"}>{play ? <span className="flex gap-1.5" aria-hidden><span className="h-6 w-2 rounded bg-white" /><span className="h-6 w-2 rounded bg-white" /></span> : <Play className="h-7 w-7" />}</button><span className="absolute left-3 top-3 rounded-lg bg-black/40 px-2 py-1 text-xs">{ch[at]}</span><div className="absolute inset-x-4 bottom-4 h-1.5 rounded-full bg-white/25"><div className="h-full rounded-full bg-white" style={{ width: `${[1, 10, 28, 53, 88][at]}%` }} /></div></div>
        <div className="flex flex-wrap gap-2"><Pick options={["1×", "1.25×", "1.5×", "0.75×"]} /></div>
        <Joy title="In short">Forces always come in pairs. The two forces act on different bodies, so they do not cancel. A rocket pushes gas down and the gas pushes the rocket up.</Joy>
      </Split>
    </Page>
  );
}
function Submit() {
  const [n, setN] = useState(1);
  const { toast } = useToast();
  return (
    <Page title="Submit homework" sub="Science · Ch 8 numericals · due tomorrow, 8 pm">
      <Split side={<><Card title="Send"><Field label="Words for your teacher"><Textarea placeholder="e.g. I am not sure about question 4" /></Field><Button full className="mt-3" variant="primary" icon={Send} disabled={n === 0} onClick={() => toast("Homework sent · +20 XP 🎉")}>Send {n} {n === 1 ? "page" : "pages"}</Button></Card><Card title="Joy looked at page 1"><List items={[["Photo is clear", undefined, "Done"], ["All 4 questions found", undefined, "Done"], ["Name and date", "Date is missing", "Review"]]} /></Card></>}>
        <Card title="Questions"><ol className="ml-5 list-decimal space-y-2 text-sm"><li>Find the force on a 2 kg body with acceleration 5 m/s².</li><li>Find the momentum of a 2 kg ball at 3 m/s.</li><li>A car goes from 4 m/s to 10 m/s in 3 s. Find the acceleration.</li><li>You push a wall with 20 N. What force acts on your hand?</li></ol></Card>
        <Card title="Your pages"><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{Array.from({ length: n }, (_, i) => <div key={i} className="relative flex aspect-[3/4] flex-col items-center justify-center gap-1 rounded-xl bg-ink-50 ring-1 ring-ink-200"><ImageIcon className="h-7 w-7 text-ink-500" aria-hidden /><span className="text-xs font-semibold">Page {i + 1}</span><button type="button" onClick={() => setN(n - 1)} className="text-xs font-semibold text-rose-700 underline">Remove</button></div>)}<button type="button" onClick={() => setN(n + 1)} className="flex aspect-[3/4] flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-brand-300 bg-brand-50 text-xs font-semibold text-brand-700"><Camera className="h-7 w-7" aria-hidden />Add a page</button></div></Card>
      </Split>
    </Page>
  );
}
function Result() {
  return (
    <Page title="Test result" sub="Unit test 3 · Science · 18 December" actions={<Button variant="primary" href={`${S}/practice/mistakes`}>Fix my mistakes</Button>}>
      <Stats><Stat label="You got" value="16 / 20" tone="up" note="2 more than last time" /><Stat label="Class average" value="13.2" /><Stat label="Your rank" value="#4" /><Stat label="Time" value="31 min" note="of 45" /></Stats>
      <Split side={<Card title="Topics"><Meters items={[["Speed", 100], ["Graphs", 85], ["Equations", 75], ["Third law", 40]]} /></Card>}>
        <Card title="Question by question"><Table right={[1]} head={["Question", "Marks", "What to know"]} rows={[["1. Find the speed", "2 / 2", "Perfect"], ["2. Name the law", "1 / 3", "You named it. Say why too."], ["3. Draw the graph", "5 / 5", "Very neat"], ["4. Bus problem", "4 / 5", "Small slip in the last line"], ["5. Third law pair", "4 / 5", "The forces act on two different bodies"]]} /></Card>
        <Joy title="Well done, Priya!">Your graphs are much better. Learn to write one line of reason for each law and you can reach 18.</Joy>
      </Split>
    </Page>
  );
}
const MyTimetable = () => <Page title="Timetable" sub="Class 9-B" actions={<PrintButton label="Print" />}><Notice icon={Clock}><b>Next:</b> English at 12:00 with S. Patel, Room 9-B</Notice><Card><TimetableGrid /></Card><Card title="Pack your bag for tomorrow"><List items={[["Science book and notebook"], ["Spring balance worksheet"], ["Sports shoes"]]} /></Card></Page>;
const MyReport = () => <Page title="Report card" sub="Half-yearly" actions={<PrintButton />}><ReportCard /></Page>;
const MyCalendar = () => <Page title="Calendar" sub="Tests, holidays and events"><MonthCalendar title="January 2027" offset={4} events={{ ...HOLIDAYS, 8: [["Project due", "violet"]], 9: [["Science fair", "green"]], 16: [["Sports day", "green"]] }} /></Page>;
function NoticePage() {
  return (
    <Page narrow title="Winter vacation from 25 December" sub="From the principal · today">
      <Card><div className="space-y-3 text-[15px] leading-relaxed"><p>Dear students,</p><p>School is closed from Friday 25 December to Friday 1 January. Classes start again on Monday 4 January at 8 am.</p><p>Do your holiday homework a little each day. Read one book you like. Rest and enjoy time with your family.</p><p className="font-semibold">Dr. S. Mishra, Principal</p></div></Card>
      <Card title="Files"><List icon={Download} items={[["Holiday homework, Class 9", "PDF · 1.2 MB", <Button key="b" size="sm">Download</Button>]]} /></Card>
      <Do full variant="primary" label="I have read this" done="Thank you! The school knows you read it." />
    </Page>
  );
}
function Requests() {
  return (
    <Page title="My requests" sub="Out-passes and complaints" actions={<Button variant="primary" icon={Plus} href={`${S}/hostel`}>New request</Button>}>
      <Split side={<Card title="Out-pass, 26–27 Dec"><Timeline items={[{ time: "20 Dec", title: "You asked", tone: "green" }, { time: "Waiting", title: "Parent says yes", tone: "amber" }, { time: "Then", title: "Warden approves" }, { time: "26 Dec", title: "Show the pass at the gate" }]} /></Card>}>
        <Card><List items={[["Out-pass: home, 26–27 Dec", "Waiting for your parent", "Pending"], ["Fan not working, Room 204", "Electrician comes today", "In progress"], ["Out-pass: home, 5–6 Dec", "Back on time", "Done"], ["Water cooler, 2nd floor", "Fixed on 2 Dec", "Resolved"]]} /></Card>
      </Split>
    </Page>
  );
}
function CareerPath() {
  return (
    <Page title="Doctor (MBBS)" sub="A career that fits your love for science and helping people" actions={<Do icon={Star} label="Save to my goals" done="Saved to your goals" />}>
      <Split side={<><Card title="How well it fits you"><Meters items={[["Science", 78], ["Memory", 74], ["Helping others", 88], ["Maths", 61]]} /></Card><Card title="Talk to a doctor"><p className="text-sm text-ink-700">Dr. Neha Rao, AIIMS Raipur, answers students on Saturday 9 January.</p><div className="mt-3"><Do full variant="primary" label="Join free" done="You are on the list" /></div></Card></>}>
        <Card title="Your path"><Timeline items={[{ time: "Now, Class 9", title: "Build strong Science basics", tone: "green" }, { time: "Class 11", title: "Choose Biology, Physics and Chemistry" }, { time: "Class 12", title: "Take the NEET exam" }, { time: "5½ years", title: "MBBS with one year in a hospital" }, { time: "After", title: "Work as a doctor, or study more" }]} /></Card>
        <Card title="Good to know"><KV cols={3} items={[["Exam", "NEET UG"], ["Study time", "5½ years"], ["In Chhattisgarh", "AIIMS Raipur and more"], ["Other paths", "Nurse, pharmacist"], ["Help with fees", "Scholarships"], ["You will like it if", "You are calm and caring"]]} /></Card>
      </Split>
    </Page>
  );
}
function Colleges() {
  return (
    <Page title="Colleges and exams" sub="Look, compare and save the ones you like">
      <Pick options={["All", "Medical", "Engineering", "Science", "Near me"]} />
      <Card><Table search="Search college" head={["College", "City", "Course", "Entry exam", ""]} rows={[["AIIMS Raipur", "Raipur", "MBBS", "NEET UG"], ["NIT Raipur", "Raipur", "B.Tech", "JEE Main"], ["IIT Bhilai", "Bhilai", "B.Tech", "JEE Advanced"], ["Pt. Ravishankar Shukla University", "Raipur", "B.Sc.", "CUET or university merit"], ["IGKV", "Raipur", "B.Sc. Agriculture", "State entrance"]].map((r) => [...r, <Do key="s" size="sm" icon={Star} label="Save" done={`${r[0]} saved`} />])} /></Card>
      <Notice icon={GraduationCap}>Dates and rules change every year. Always check the college&apos;s own website before you apply.</Notice>
    </Page>
  );
}
function Studio() {
  const [cap, setCap] = useState("Every action has a reaction!");
  return (
    <Page title="Video studio" sub="Cut, add words and music, then send to your teacher" actions={<Do variant="primary" icon={Send} label="Send to teacher" done="Sent to your teacher" />}>
      <Split side={<Card title="Tools"><Stack><Field label="Words on the video"><Input value={cap} maxLength={40} onChange={(e) => setCap(e.target.value)} /></Field><Field label="Music"><Select options={["Happy tabla", "Soft flute", "No music"]} /></Field><Toggle defaultOn label="Add captions" /><Toggle label="Blur faces of others" /></Stack></Card>}>
        <div className="relative flex aspect-video items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-400 text-white shadow-lift"><button type="button" aria-label="Play" className="flex h-16 w-16 items-center justify-center rounded-full bg-white/25"><Play className="h-7 w-7" /></button><p className="absolute inset-x-4 bottom-5 text-center font-display text-lg font-bold drop-shadow">{cap}</p></div>
        <Card title="Timeline" action={<Button size="sm" icon={Scissors}>Cut here</Button>}><div className="space-y-2 overflow-x-auto">{[[Play, "bg-violet-200", [30, 45, 25]], [Type, "bg-amber-200", [20, 55]], [Music, "bg-emerald-200", [100]]].map(([I, c, w], i) => { const Icon = I as typeof Play; return <div key={i} className="flex min-w-[480px] items-center gap-2"><Icon className="h-4 w-4 shrink-0 text-ink-600" aria-hidden /><div className="flex flex-1 gap-1">{(w as number[]).map((x, j) => <span key={j} className={cn("h-9 rounded-lg", c as string)} style={{ width: `${x}%` }} />)}</div></div>; })}</div></Card>
      </Split>
    </Page>
  );
}
function MyPost() {
  return (
    <Page title="Newton's laws with toy cars" sub="Approved by Mr. Sharma on 14 December">
      <Split side={<Card title="How it is doing"><Stats cols={3}><Stat label="Views" value="214" /><Stat label="Likes" value="48" /></Stats><p className="mt-3 text-xs text-ink-600">Seen by Classes 8 and 9 in your school.</p></Card>}>
        <div className="flex aspect-video items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-400 text-white shadow-lift"><Button variant="glass" size="lg" icon={Play}>Play · 1:48</Button></div>
        <Card title="Kind words" subtitle="A teacher checks each one first"><List items={people(3, 55).map((n, i) => [n, ["I understood the third law now!", "Which cars did you use?", "Super video 👏"][i]])} /></Card>
      </Split>
    </Page>
  );
}
function Speaking() {
  return (
    <Page title="Speaking report" sub="Introduce yourself · today · 58 seconds" actions={<Button variant="primary" href={`${S}/coach`}>Try again</Button>}>
      <Stats><Stat label="Overall" value="7.4" note="up from 6.8" tone="up" /><Stat label="Clear words" value="82%" /><Stat label="Speed" value="Good" /><Stat label="'Umm' count" value="6" tone="warn" /></Stats>
      <Split side={<Card title="Say these again"><List icon={Volume2} items={[["Engineer", "en-juh-NEER"], ["Interested", "IN-truh-sted"], ["Vegetable", "VEJ-tuh-bul"]]} /></Card>}>
        <Card title="What you said"><p className="text-[15px] leading-loose">Hello, my name is Priya. <mark className="rounded bg-amber-200 px-1">Umm</mark> I study in Class 9 in Durg. I am <mark className="rounded bg-rose-200 px-1">interest</mark> in science. <mark className="rounded bg-amber-200 px-1">Umm</mark> I like to make videos with my brother.</p><p className="mt-3 text-xs text-ink-600">Yellow: extra sounds. Red: say &ldquo;interested&rdquo;.</p></Card>
        <Joy title="One tip">Stop and breathe where you say &ldquo;umm&rdquo;. A short silence sounds confident.</Joy>
      </Split>
    </Page>
  );
}
function FocusStats() {
  return (
    <Page title="Focus history" sub="Your study blocks this week" actions={<Button variant="primary" icon={Focus} href={`${S}/focus`}>Start a block</Button>}>
      <Stats cols={3}><Stat label="This week" value="6 h 40 m" tone="up" note="50 min more" /><Stat label="Blocks finished" value="16 of 18" icon={Target} /><Stat label="Best time" value="6–7 pm" icon={Clock} /></Stats>
      <Card title="Minutes each day"><BarsChart x="d" data={["Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon"].map((d, i) => ({ d, v: [50, 75, 50, 25, 100, 25, 75][i] }))} series={[{ key: "v", label: "Minutes" }]} /></Card>
      <Card title="By subject"><Meters items={[["Science", 38], ["Maths", 32], ["English", 18], ["Others", 12]]} /></Card>
    </Page>
  );
}

export const pages: Record<string, ComponentType> = {
  "library/reader": Reader, "library/bookmarks": Bookmarks, "chapter/lab": Lab, "chapter/flashcards": Flashcards, "chapter/quiz": ChapterQuiz, "tutor/history": PastDoubts,
  "practice/session": Session, "practice/mistakes": Mistakes, "practice/plan": StudyPlan, "practice/rewards": Rewards, "live/room": Room, "live/recording": Recording,
  "homework/submit": Submit, "homework/test": TakeTest, "homework/result": Result, "school/timetable": MyTimetable, "school/report-card": MyReport, "school/calendar": MyCalendar, "school/notice": NoticePage,
  "hostel/requests": Requests, "career/path": CareerPath, "career/colleges": Colleges, "create/studio": Studio, "create/post": MyPost, "coach/result": Speaking, "focus/stats": FocusStats,
};
