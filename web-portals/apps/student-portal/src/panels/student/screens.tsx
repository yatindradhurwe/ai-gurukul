"use client";

import Link from "next/link";
import { useState } from "react";
import { Award, BookOpen, Box, Brain, Camera, ChevronRight, Clock, Download, Flame, Focus, Lock, Mic, Moon, Pause, Play, Plus, Sparkles, Star, Target, Timer, Trophy, Upload, Utensils, Video, Wifi, WifiOff, X, Zap } from "lucide-react";
import { Badge, Button, Card, DataTable, Field, Grid, Hero, Input, KV, Notice, PageHeader, heroBtn, heroBtnGhost, Progress, Rows, Segmented, Select, Stack, Stat, Stats, Tabs, Textarea, cn, useToast, FormModal } from "@ai-gurukul/ui-components/ui";
import { BarsChart } from "@ai-gurukul/ui-components/charts";
import { CHAPTERS_SCI9, MONTHS } from "@ai-gurukul/utilities/sample/mock";
import { COURSES, CourseCard, JoyChat, statusTone } from "@ai-gurukul/ui-components/shared/widgets";

const SUBJECTS = [
  { s: "Science", e: "🔬", c: "bg-gradient-to-br from-emerald-400 to-teal-600", p: 62, ch: "Ch 8 · Force and Laws of Motion" },
  { s: "Maths", e: "📐", c: "bg-gradient-to-br from-violet-500 to-indigo-600", p: 58, ch: "Ch 7 · Triangles" },
  { s: "English", e: "📖", c: "bg-gradient-to-br from-sky-400 to-blue-600", p: 71, ch: "Beehive · Ch 6" },
  { s: "Hindi", e: "✍️", c: "bg-gradient-to-br from-amber-400 to-orange-600", p: 66, ch: "Kshitij · Ch 5" },
  { s: "Social Science", e: "🌍", c: "bg-gradient-to-br from-rose-400 to-pink-600", p: 54, ch: "History · Ch 3" },
  { s: "Sanskrit", e: "🪔", c: "bg-gradient-to-br from-fuchsia-500 to-purple-600", p: 49, ch: "Shemushi · Ch 4" },
];

/* ------------------------------------------------------------------ Home */
function Home() {
  const [ans, setAns] = useState<number | null>(null);
  const { toast } = useToast();
  return (
    <Stack>
      <Hero
        eyebrow="Monday 21 December · Class 9-A"
        title={<>Hi Priya! <span aria-hidden>👋</span> Ready for an adventure?</>}
        subtitle="You are 320 XP away from Level 8. Finish today's recall to keep your streak alive!"
        emoji="🦉"
        actions={<><button type="button" onClick={() => toast("Opening Science · Ch 8")} className={heroBtn}><Play className="h-4 w-4" />Continue learning</button><button type="button" onClick={() => toast("Joy is ready to help")} className={heroBtnGhost}><Sparkles className="h-4 w-4" />Ask Joy</button></>}
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[[Flame, "12 days", "Streak", "text-orange-200"], [Zap, "2,480", "XP points", "text-yellow-200"], [Trophy, "#3", "In class", "text-amber-200"], [Star, "Level 7", "Space Explorer", "text-sky-200"]].map(([I, v, l, c]) => {
            const Icon = I as typeof Flame;
            return (
              <div key={l as string} className="flex items-center gap-2.5 rounded-xl bg-white/15 px-3 py-2 ring-1 ring-white/20 backdrop-blur">
                <Icon className={cn("h-5 w-5 shrink-0", c as string)} aria-hidden />
                <div className="min-w-0"><p className="font-display text-base font-bold leading-tight">{v as string}</p><p className="truncate text-xs text-white/75">{l as string}</p></div>
              </div>
            );
          })}
        </div>
        <div className="mt-3">
          <div className="flex justify-between text-xs font-semibold text-white/80"><span>Level 7</span><span>Level 8</span></div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/20"><div className="h-full w-[68%] rounded-full bg-gradient-to-r from-yellow-200 to-white" /></div>
        </div>
      </Hero>
      <Notice tone="red" icon={Timer}><b>Test open now:</b> Motion quiz · Science · closes at 6 pm. <Link href="/student/homework/test" className="ml-1 font-semibold underline">Start test</Link></Notice>
      <Grid cols={3}>
        <Card title={<span className="flex items-center gap-2"><Brain className="h-5 w-5 text-brand-600" />2-minute daily recall</span>} subtitle="Question 1 of 3 · from what you learnt yesterday" className="xl:col-span-2" action={<Badge tone="violet">+10 XP</Badge>}>
          <p className="font-medium text-ink-900">When you jump off a boat, the boat moves backwards. Which law explains this?</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {["First law of motion", "Second law of motion", "Third law of motion", "Law of gravitation"].map((o, i) => (
              <button key={o} onClick={() => setAns(i)} className={cn("flex items-center gap-2.5 rounded-xl border-2 px-3 py-2 text-left text-[13px] font-semibold transition", ans === null && "border-ink-200 hover:-translate-y-0.5 hover:border-brand-400 hover:bg-brand-50", ans !== null && i === 2 && "border-emerald-500 bg-emerald-50 text-emerald-900", ans === i && i !== 2 && "border-red-400 bg-red-50 text-red-900", ans !== null && ans !== i && i !== 2 && "border-ink-200 opacity-60")}><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-100 font-display text-xs font-bold text-brand-700">{"ABCD"[i]}</span>{o}</button>
            ))}
          </div>
          {ans !== null && <p className={cn("animate-pop mt-3 rounded-2xl px-4 py-3 text-sm", ans === 2 ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900")}>{ans === 2 ? "🎉 Correct! +10 XP. " : "🤔 Not quite. "}Every action has an equal and opposite reaction: you push the boat back, it pushes you forward.</p>}
        </Card>
        <Card title="Continue reading"><Rows items={[{ icon: BookOpen, title: "Science · Ch 8", sub: "Page 112 of 128", href: "/student/library/reader", right: <ChevronRight className="h-4 w-4" /> }, { icon: Video, title: "Triangles one-shot", sub: "18 of 42 min", href: "/student/live/recording", right: <ChevronRight className="h-4 w-4" /> }]} /></Card>
      </Grid>
      <div>
        <h2 className="mb-2.5 font-display text-base font-bold">Your subjects</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {SUBJECTS.map((s) => (
            <Link key={s.s} href="/student/chapter" className="group rounded-2xl bg-white p-3.5 text-left shadow-card ring-1 ring-ink-200/60 transition duration-300 hover:-translate-y-1 hover:shadow-lift">
              <span className={cn("mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl text-2xl shadow-md transition group-hover:rotate-6 group-hover:scale-110", s.c)} aria-hidden>{s.e}</span>
              <p className="font-display text-base font-bold">{s.s}</p><p className="truncate text-xs text-ink-600">{s.ch}</p>
              <div className="mt-3 flex items-center gap-2"><Progress value={s.p} label={`${s.s} progress`} /><span className="text-xs font-bold text-ink-700">{s.p}%</span></div>
            </Link>
          ))}
        </div>
      </div>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Library */
function Library() {
  const [lite, setLite] = useState(false);
  return (
    <Stack>
      <PageHeader title="Library" subtitle="Your textbooks, downloads for offline study and what class is reading now" actions={<Button icon={lite ? WifiOff : Wifi} onClick={() => setLite(!lite)}>{lite ? "Lite mode on" : "Lite mode off"}</Button>} />
      <Notice tone="green" icon={BookOpen}><b>In class now:</b> Science · page 112, Third law of motion. <Link href="/student/library/reader" className="ml-1 font-semibold underline">Open the same page</Link></Notice>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {SUBJECTS.map((s, i) => (
          <div key={s.s}>
            <div className={cn("relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-2xl p-3 text-white shadow-lift transition hover:-translate-y-1", s.c)}><span aria-hidden className="absolute left-3 top-3 text-4xl drop-shadow">{s.e}</span><span aria-hidden className="absolute inset-y-0 left-0 w-2 bg-black/15" /><p className="font-display text-lg font-semibold leading-tight">{s.s}</p><p className="text-xs opacity-80">Class 9 · CGBSE</p>{i < 2 && <span className="absolute right-2 top-2 rounded-full bg-white/25 px-2 py-0.5 text-[10px] font-semibold">Downloaded</span>}</div>
            <p className="mt-2 text-xs text-ink-600">{s.p}% read</p>
          </div>
        ))}
      </div>
      <Card title="Chapters · Science" action={<Button size="sm" icon={Download}>Download all (210 MB)</Button>}>
        <Rows items={CHAPTERS_SCI9.slice(0, 9).map((c, i) => ({ title: i === 7 ? <Link href="/student/chapter" className="hover:text-brand-700">{`${i + 1}. ${c}`}</Link> : `${i + 1}. ${c}`, sub: i < 7 ? "Done" : i === 7 ? "Reading · page 112" : "Not started", right: i < 3 ? <Badge tone="green">Offline</Badge> : <Button size="sm" variant="ghost" icon={Download} aria-label={`Download ${c}`} /> }))} />
      </Card>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Chapter study */
function Chapter() {
  const [tab, setTab] = useState("Notes");
  return (
    <Stack>
      <PageHeader title="Ch 8 · Force and Laws of Motion" subtitle="Science · Class 9" actions={<Segmented label="Study mode" options={["See it in a minute", "Notes", "One-shot video", "3D lesson"]} value={tab} onChange={setTab} />} />
      {tab === "See it in a minute" && (
        <Card><div className="grid gap-4 md:grid-cols-3">{["A force is a push or pull.", "Things keep doing what they are doing unless a force acts (inertia).", "Every action has an equal and opposite reaction."].map((t, i) => <div key={t} className="rounded-xl bg-gradient-to-br from-brand-50 to-white p-5"><p className="text-xs font-semibold text-brand-700">{i + 1} / 3</p><p className="mt-2 font-display text-lg font-semibold">{t}</p></div>)}</div></Card>
      )}
      {tab === "Notes" && (
        <Grid cols={3}>
          <Card title="Study notes" className="xl:col-span-2">
            <article className="space-y-3 text-[15px] leading-relaxed">
              <h3 className="font-semibold">Newton&apos;s third law</h3>
              <p>When object A pushes object B, object B pushes back on A with the same force in the opposite direction.</p>
              <div className="rounded-xl border-2 border-dashed border-brand-200 bg-brand-50 p-4"><p className="flex items-center gap-2 text-sm font-semibold text-brand-700"><Pause className="h-4 w-4" />Pause and try</p><p className="mt-1 text-sm">A swimmer pushes water backwards. Which way does the swimmer move and why?</p><Input className="mt-2" placeholder="Type your answer" /></div>
              <p>Examples: a gun recoils, a rocket rises, you walk by pushing the ground back.</p>
            </article>
          </Card>
          <Card title="Key words"><div className="flex flex-wrap gap-2">{["Force", "Inertia", "Mass", "Acceleration", "Momentum", "Action", "Reaction"].map((k) => <Badge key={k} tone="blue">{k}</Badge>)}</div></Card>
        </Grid>
      )}
      {(tab === "One-shot video" || tab === "3D lesson") && (
        <Grid cols={3}>
          <Card pad={false} className="overflow-hidden xl:col-span-2">
            <div className={cn("relative flex aspect-video items-center justify-center text-white", tab === "3D lesson" ? "bg-gradient-to-br from-violet-800 to-fuchsia-600" : "bg-gradient-to-br from-ink-900 to-brand-800")}>
              <button aria-label="Play" className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 hover:bg-white/30"><Play className="h-7 w-7" /></button>
              <span className="absolute left-3 top-3 flex items-center gap-1 rounded bg-black/40 px-2 py-0.5 text-xs">{tab === "3D lesson" ? <><Box className="h-3.5 w-3.5" />3D · drag to rotate</> : "One-shot · 42 min"}</span>
            </div>
          </Card>
          <Card title="Jump to"><Rows items={["0:00 What is force", "6:20 First law", "14:05 Second law, F = ma", "25:40 Third law", "33:10 Momentum", "39:00 Quick revision"].map((t) => ({ title: t, icon: Play }))} /></Card>
        </Grid>
      )}
    </Stack>
  );
}

/* ------------------------------------------------------------------ Tutor */
function Tutor() {
  const [lang, setLang] = useState("English");
  const [avatar, setAvatar] = useState(false);
  return (
    <Stack>
      <PageHeader title="Ask Joy" subtitle="Just you and Joy. Ask in your own language, by typing, speaking or a photo." actions={<><Segmented label="Language" options={["English", "हिंदी", "छत्तीसगढ़ी"]} value={lang} onChange={setLang} /><Button icon={Sparkles} variant={avatar ? "primary" : "secondary"} onClick={() => setAvatar(!avatar)}>Avatar tutor</Button></>} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_320px]">
        <div>
          {avatar && (
            <div className="mb-4 flex aspect-[21/9] items-center justify-center rounded-xl bg-gradient-to-br from-brand-800 via-brand-600 to-violet-500 text-white">
              <div className="text-center"><div className="mx-auto mb-3 flex h-24 w-24 items-center justify-center rounded-full bg-white/20 ring-4 ring-white/30"><Sparkles className="h-10 w-10" /></div><p className="font-semibold">Joy is explaining…</p><p className="text-sm opacity-80">Speaks in {lang}</p></div>
            </div>
          )}
          <JoyChat avatar height={avatar ? 420 : 560} suggestions={["Explain inertia with an example", "Why does a rocket go up?", "Give me 3 practice questions"]} initial={[
            { from: "me", text: "Why do we fall forward when a bus suddenly stops?" },
            { from: "joy", text: "Because of inertia of motion. Your body was moving with the bus. When the bus stops, your feet stop with it, but the upper body keeps moving forward for a moment. That's Newton's first law.", cite: "Science 9 · Ch 8, page 104" },
            { from: "me", text: "What is the capital of Australia?" },
            { from: "joy", text: "That's not in your Class 9 syllabus, so I've sent it to your teacher. You'll get a reply in Messages." },
            { from: "teacher", text: "Good curiosity, Priya! It's Canberra. Ask me more in class 🙂" },
          ]} />
        </div>
        <Stack>
          <Card title="Today"><KV cols={1} items={[["Questions left today", "14 of 20"], ["Answered from your books", "100%"], ["Sent to teacher", "1"]]} /></Card>
          <Card title="Recent doubts"><Rows items={["Difference between mass and weight", "How to find acceleration", "Why is the sky blue?"].map((t) => ({ title: t, sub: "Science", href: "/student/tutor/history", right: <ChevronRight className="h-4 w-4" /> }))} /></Card>
        </Stack>
      </div>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Practice */
function Practice() {
  return (
    <Stack>
      <PageHeader title="Practice and plan" subtitle="Exam readiness, fix your mistakes and adaptive practice" actions={<Button variant="primary" icon={Target} href="/student/practice/session">Practise weak topics</Button>} />
      <Grid cols={3}>
        <Card title="Pre-board readiness" subtitle="38 days to go">
          <div className="flex items-center gap-5"><div className="relative h-28 w-28"><svg viewBox="0 0 36 36" className="h-full w-full -rotate-90"><circle cx="18" cy="18" r="15.9" fill="none" stroke="#F2F4F7" strokeWidth="3.5" /><circle cx="18" cy="18" r="15.9" fill="none" stroke="#3730A3" strokeWidth="3.5" strokeDasharray="64 100" strokeLinecap="round" /></svg><span className="absolute inset-0 flex items-center justify-center font-display text-2xl font-semibold">64%</span></div><p className="text-sm text-ink-700">You&apos;re on track. Finish Ch 8 and 9 practice to reach 75% by January.</p></div>
        </Card>
        <Card title="Chapter readiness" className="xl:col-span-2">
          <Stack className="gap-3">{CHAPTERS_SCI9.slice(4, 10).map((c, i) => { const v = [88, 76, 71, 48, 35, 20][i]; return <div key={c}><div className="mb-1 flex justify-between text-sm"><span>{c}</span><span className="font-semibold">{v}%</span></div><Progress value={v} tone={v < 50 ? "red" : v < 70 ? "amber" : "green"} label={c} /></div>; })}</Stack>
        </Card>
      </Grid>
      <Grid cols={2}>
        <Card title="Fix your mistakes" action={<Badge tone="red">7</Badge>}>
          <Rows items={["Momentum of a 2 kg ball at 3 m/s", "Unit of force", "Inertia depends on…"].map((t, i) => ({ icon: X, title: t, sub: ["You wrote 5 kg m/s", "You chose Joule", "You chose speed"][i], right: <Button size="sm" href="/student/practice/mistakes">Try again</Button> }))} />
        </Card>
        <Card title="My private goals" action={<FormModal label="Add" icon={Plus} variant="secondary" size="sm" title="Add a goal" subtitle="Only you can see your goals" submit="Add goal" done="Goal added · you got this! 💪" fields={[{ label: "My goal", required: true, full: true, placeholder: "e.g. Finish Maths Ch 7" }, { label: "By", type: "date" }, { label: "Remind me", type: "select", options: ["Every day", "Every week", "Never"] }]} />}>
          <Stack className="gap-3">{[["Finish Science Ch 8 practice", 70], ["30 minutes Maths daily", 45], ["Score 80% in pre-boards", 64]].map(([g, v]) => <div key={g as string}><div className="mb-1 flex justify-between text-sm"><span>{g}</span><span>{v}%</span></div><Progress value={v as number} label={g as string} /></div>)}</Stack>
        </Card>
      </Grid>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Live */
function Live() {
  return (
    <Stack>
      <PageHeader title="Live classes" subtitle="Join live classes or watch recordings" />
      <Card className="border-red-200 bg-red-50/40"><div className="flex flex-wrap items-center gap-4"><span className="flex items-center gap-2 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white"><span className="h-2 w-2 animate-pulse rounded-full bg-white" />LIVE</span><div className="min-w-0 flex-1"><p className="font-semibold">Doubt session: Motion</p><p className="text-sm text-ink-600">Rohit Sharma · 112 watching</p></div><Button variant="primary" icon={Play} href="/student/live/room">Join</Button></div></Card>
      <Card title="Recordings"><Rows items={["Force and laws · 18 Dec · 42 min", "Triangles revision · 16 Dec · 38 min", "Atoms recap · 11 Dec · 35 min"].map((t) => ({ icon: Video, title: t, right: <Button size="sm" icon={Play} href="/student/live/recording">Watch</Button> }))} /></Card>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Homework and tests */
function Homework() {
  return (
    <Stack>
      <PageHeader title="Homework and tests" subtitle="Submit homework with a photo of your notebook; see your marks and class rank" />
      <Tabs tabs={[
        { id: "hw", label: "Homework", count: 2, content: (
          <Stack>{[["Science · Ch 8 numericals", "Due tomorrow · 10 questions picked for you", "Pending"], ["Maths · Triangles exercise 7.2", "Due 23 Dec", "Pending"], ["English · Letter writing", "Submitted 18 Dec · 8/10", "Done"]].map(([t, s, b]) => (
            <Card key={t}><div className="flex flex-wrap items-center gap-3"><div className="min-w-0 flex-1"><p className="font-semibold">{t}</p><p className="text-sm text-ink-600">{s}</p></div>{b === "Pending" && <Button href="/student/homework/submit">Open</Button>}{b === "Pending" ? <FormModal label="Upload notebook photo" icon={Camera} variant="primary" title="Upload notebook photo" subtitle="Joy checks it and your teacher sees it" submit="Submit" done="Homework submitted · +20 XP 🎉" fields={[{ label: "Photo of your work", type: "file", placeholder: "Take a clear photo of each page", required: true }, { label: "Note for teacher", type: "textarea" }]} /> : <Badge tone="green">Done</Badge>}</div></Card>
          ))}</Stack>
        ) },
        { id: "marks", label: "Marks", content: (
          <Card><DataTable rows={["Science", "Maths", "English", "Hindi", "Social Science"].map((s, i) => ({ s, ut: [16, 13, 17, 15, 14][i], hy: [64, 58, 71, 68, 60][i], rank: [4, 11, 3, 6, 9][i] }))} columns={[{ key: "s", label: "Subject" }, { key: "ut", label: "Unit test 3 /20", align: "right" }, { key: "hy", label: "Half-yearly /80", align: "right" }, { key: "rank", label: "Class rank", align: "right", render: (r) => `#${r.rank}` }]} /></Card>
        ) },
        { id: "rank", label: "Class ranking", content: <Card><Notice icon={Lock}>Only your own rank is shown. Others see theirs, not yours.</Notice><div className="mt-4 text-center"><p className="font-display text-5xl font-semibold text-brand-700">#5</p><p className="text-sm text-ink-600">of 41 in Class 9-B · up 3 places</p></div></Card> },
      ]} />
    </Stack>
  );
}

/* ------------------------------------------------------------------ School */
function School() {
  return (
    <Stack>
      <PageHeader title="Attendance and notices" subtitle="Your attendance, fees, notices and progress report" actions={<Button icon={Download} href="/student/school/report-card">Progress report</Button>} />
      <Stats><Stat label="Attendance" value="94%" note="3 days absent" tone="up" /><Stat label="Fees" value="Paid" note="Next due 15 Jan" /><Stat label="Notices" value="3 new" /><Stat label="Overall grade" value="A2" /></Stats>
      <Grid cols={2}>
        <Card title="Notices"><Rows items={[["Winter vacation from 25 December", "Today"], ["Annual day rehearsals at 2 pm", "Yesterday"], ["Pre-board timetable", "18 Dec"]].map(([t, s], i) => ({ title: t, sub: s, href: i === 0 ? "/student/school/notice" : i === 2 ? "/student/school/calendar" : undefined }))} /></Card>
        <Card title="Attendance by month"><BarsChart x="m" data={MONTHS.map((m, i) => ({ m, v: [96, 92, 95, 97, 90, 94][i] }))} series={[{ key: "v", label: "%" }]} height={200} /></Card>
      </Grid>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Hostel */
function Hostel() {
  const { toast } = useToast();
  return (
    <Stack>
      <PageHeader title="Hostel" subtitle="Sarojini girls hostel · Room 204, bed B" />
      <Grid cols={3}>
        <Card title="Ask for out-pass">
          <Stack><Field label="Going to"><Input defaultValue="Home, Bhilai" /></Field><div className="grid grid-cols-2 gap-3"><Field label="Leave"><Input type="date" /></Field><Field label="Return"><Input type="date" /></Field></div><Field label="Reason"><Select options={["Weekend home", "Medical", "Family function", "Other"]} /></Field><Button variant="primary" onClick={() => toast("Request sent to parent and warden")}>Send request</Button><p className="text-xs text-ink-600">Your parent approves first, then the warden.</p></Stack>
        </Card>
        <Card title="Today's mess menu"><Rows items={[["Breakfast", "Poha, banana, milk"], ["Lunch", "Dal, rice, aloo sabzi, roti, salad"], ["Snacks", "Sprouts chaat, tea"], ["Dinner", "Rajma, rice, roti, kheer"]].map(([t, s]) => ({ icon: Utensils, title: t, sub: s }))} /></Card>
        <Card title="Raise a complaint"><Stack><Field label="Type"><Select options={["Room repair", "Water", "Electricity", "Food", "Other"]} /></Field><Field label="Details"><Textarea placeholder="What is the problem?" /></Field><Button>Send to warden</Button></Stack></Card>
      </Grid>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Career */
function Career() {
  return (
    <Stack>
      <PageHeader title="Career" subtitle="Your skills profile, career ideas and exam prep courses" />
      <Grid cols={3}>
        <Card title="Your strengths" subtitle="From your marks, quizzes and activities">
          <Stack className="gap-3">{[["Logical reasoning", 82], ["Science concepts", 78], ["Language and writing", 74], ["Creativity", 69], ["Maths problem solving", 61]].map(([s, v]) => <div key={s as string}><div className="mb-1 flex justify-between text-sm"><span>{s}</span><span>{v}</span></div><Progress value={v as number} label={s as string} /></div>)}</Stack>
        </Card>
        <Card title="Careers that fit" className="xl:col-span-2">
          <div className="grid gap-3 md:grid-cols-3">{[["Doctor (MBBS)", "NEET after Class 12 · Biology"], ["Engineer", "JEE · Maths and Physics"], ["Science journalist", "Writing + science"]].map(([t, s]) => <div key={t} className="rounded-xl border border-ink-200 p-4"><Award className="h-5 w-5 text-brand-600" /><p className="mt-2 font-semibold">{t}</p><p className="text-xs text-ink-600">{s}</p><Button size="sm" className="mt-3" href="/student/career/path">Learn more</Button></div>)}</div>
        </Card>
      </Grid>
      <h2 className="text-base font-semibold">Exam prep and skill courses</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{COURSES.slice(0, 4).map((c, i) => <CourseCard key={c.title} c={c} i={i} />)}</div>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Create */
function Create() {
  return (
    <Stack>
      <PageHeader title="Create and share" subtitle="Make short videos or teach a mini-lesson. Your teacher approves before anyone sees it." actions={<FormModal label="New post" icon={Upload} variant="primary" title="New post" subtitle="Your teacher approves it before anyone sees it" submit="Send to teacher" done="Sent to your teacher for approval" fields={[{ label: "Title", required: true, full: true }, { label: "Type", type: "select", options: ["Short video", "Mini-lesson", "Poster", "Story"] }, { label: "Subject", type: "select", options: ["Science", "Maths", "English", "Hindi", "Social Science"] }, { label: "Your file", type: "file", placeholder: "Video, photo or PDF" }, { label: "Description", type: "textarea" }]} />} />
      <div className="grid gap-4 md:grid-cols-3">
        {[["Newton's laws with toy cars", "Approved · 214 views", "Approved"], ["Photosynthesis song", "Waiting for teacher", "Pending"], ["Student as Teacher: Fractions", "Draft", "Draft"]].map(([t, s, b], i) => (
          <Card key={t}><div className={cn("flex aspect-video items-center justify-center rounded-lg text-white", ["bg-gradient-to-br from-violet-600 to-fuchsia-400", "bg-gradient-to-br from-emerald-600 to-teal-400", "bg-gradient-to-br from-amber-500 to-orange-400"][i])}><Play className="h-8 w-8" /></div><p className="mt-3 font-semibold">{t}</p><div className="mt-1 flex items-center justify-between"><p className="text-xs text-ink-600">{s}</p><Badge tone={statusTone(b)}>{b}</Badge></div></Card>
        ))}
      </div>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Coach */
function Coach() {
  const [rec, setRec] = useState(false);
  return (
    <Stack>
      <PageHeader title="Speaking coach" subtitle="Practise speaking English or Hindi. Joy listens and gives friendly tips." />
      <Grid cols={2}>
        <Card title="Today's topic: Introduce yourself in 1 minute">
          <div className="flex flex-col items-center py-6">
            <button onClick={() => setRec(!rec)} aria-pressed={rec} aria-label={rec ? "Stop recording" : "Start recording"} className={cn("flex h-24 w-24 items-center justify-center rounded-full text-white shadow-pop transition", rec ? "bg-red-600" : "bg-brand-600")}><Mic className="h-10 w-10" /></button>
            <p className="mt-3 text-sm text-ink-600">{rec ? "Listening… 0:24" : "Tap to start speaking"}</p>
          </div>
        </Card>
        <Card title="Last attempt">
          <Stats cols={3}><Stat label="Fluency" value="7/10" /><Stat label="Pace" value="Good" /><Stat label="Filler words" value="6" tone="warn" /></Stats>
          <Rows items={[{ icon: Star, title: "Great opening sentence" }, { icon: Brain, title: "Try fewer 'umm's; pause instead" }, { icon: Sparkles, title: "Use one example about your hobby" }]} />
        </Card>
      </Grid>
    </Stack>
  );
}

/* ------------------------------------------------------------------ Focus */
function FocusMode() {
  const [on, setOn] = useState(false);
  return (
    <Stack>
      <PageHeader title="Focus mode" subtitle="Hide distractions and study in timed blocks" />
      <Card>
        <div className="flex flex-col items-center py-8 text-center">
          <p className="font-display text-6xl font-semibold tabular-nums">{on ? "24:12" : "25:00"}</p>
          <p className="mt-2 text-sm text-ink-600">{on ? "Focusing on Science · notifications paused" : "One block = 25 minutes study + 5 minutes break"}</p>
          <Button size="lg" variant={on ? "danger" : "primary"} className="mt-6" icon={on ? Pause : Focus} onClick={() => setOn(!on)}>{on ? "Stop" : "Start focus"}</Button>
        </div>
      </Card>
      <Grid cols={3}><Stat label="Focus time today" value="1 h 15 m" icon={Clock} /><Stat label="This week" value="6 h 40 m" icon={Trophy} /><Stat label="Screen time limit" value="2 h" note="Set by your parent" icon={Moon} /></Grid>
    </Stack>
  );
}

export const screens = {
  "": Home, library: Library, chapter: Chapter, tutor: Tutor, practice: Practice, live: Live, homework: Homework, school: School,
  hostel: Hostel, career: Career, create: Create, coach: Coach, focus: FocusMode,
};
