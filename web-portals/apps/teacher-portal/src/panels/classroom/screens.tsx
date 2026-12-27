"use client";

import { useState } from "react";
import { Camera, Cpu, EyeOff, HardDrive, Projector, Shirt, Sparkles, Thermometer, Users, Wifi } from "lucide-react";
import { SCIENCE_QUIZ } from "@ai-gurukul/ui-components/kit";
import { Badge, Button, Card, Grid, KV, Rows, Segmented, Stack, Stat, Stats, cn } from "@ai-gurukul/ui-components/ui";
import { LinesChart } from "@ai-gurukul/ui-components/charts";

function Board() {
  const [out, setOut] = useState("Smart board");
  return (
    <Stack>
      <div className="overflow-hidden rounded-2xl bg-ink-900 text-white shadow-pop">
        <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-5 py-3 text-sm">
          <span className="font-semibold">Class 10-B · Science · Period 2</span>
          <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5"><Users className="h-3.5 w-3.5" />37 of 39 present · face attendance</span>
          <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-emerald-300"><span className="h-2 w-2 rounded-full bg-emerald-400" />Attention 88%</span>
          <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5"><EyeOff className="h-3.5 w-3.5" />Names hidden</span>
          <div className="ml-auto"><Segmented label="Output" options={["Smart board", "AI avatar", "Hologram"]} value={out} onChange={setOut} /></div>
        </div>
        <div className={cn("relative flex aspect-[16/8] items-center justify-center", out === "Hologram" ? "bg-black" : "bg-gradient-to-br from-brand-900 to-ink-900")}>
          {out === "Smart board" && <div className="max-w-2xl px-8 text-center"><p className="text-sm uppercase tracking-widest text-brand-200">Chapter 9 · Heredity</p><p className="mt-3 font-display text-4xl font-semibold md:text-5xl">Mendel&apos;s pea plant experiment</p><p className="mt-4 text-lg text-white/70">Tall (TT) × Short (tt) → all Tall (Tt) in F1</p></div>}
          {out !== "Smart board" && (
            <div className="text-center">
              <div className={cn("mx-auto flex h-40 w-40 items-center justify-center rounded-full", out === "Hologram" ? "bg-cyan-400/10 shadow-[0_0_80px_20px_rgba(34,211,238,.35)] ring-1 ring-cyan-300/40" : "bg-white/10 ring-4 ring-white/20")}><Sparkles className={cn("h-16 w-16", out === "Hologram" ? "text-cyan-300" : "text-white")} /></div>
              <p className="mt-4 font-semibold">{out === "Hologram" ? "Joy · 3D hologram output" : "Joy · AI avatar"}</p><p className="text-sm text-white/60">&ldquo;Let&apos;s see what happens when Mendel crossed a tall plant with a short one…&rdquo;</p>
            </div>
          )}
        </div>
      </div>
      <Grid cols={3}>
        <Stat label="Present" value="37 / 39" note="Marked by camera at 8:47" icon={Users} />
        <Stat label="Attention now" value="88%" tone="up" icon={Sparkles} />
        <Stat label="Uniform and ID check" value="2 without ID" tone="warn" icon={Shirt} />
      </Grid>
      <Card title="Attention this period" subtitle="Class total only"><LinesChart x="t" domain={[50, 100]} height={180} data={["8:45", "8:50", "8:55", "9:00", "9:05", "9:10", "9:15", "9:20"].map((t, i) => ({ t, a: [84, 87, 90, 92, 86, 82, 88, 88][i] }))} series={[{ key: "a", label: "Attention %" }]} /></Card>
    </Stack>
  );
}

function Device() {
  return (
    <Stack>
      <h1 className="font-display text-2xl font-semibold">Device status · Class 10-B</h1>
      <Stats cols={4}><Stat label="Edge box" value="EB-2207" note="Online · v2.4" icon={Cpu} tone="up" /><Stat label="Camera" value="4 MP" note="CP Plus · STQC" icon={Camera} /><Stat label="Network" value="42 Mbps" icon={Wifi} /><Stat label="Temperature" value="48°C" note="Normal" icon={Thermometer} /></Stats>
      <Grid cols={2}>
        <Card title="Checks today"><Rows items={[["Face attendance", "37 matched · 0 unsure"], ["Uniform check", "2 without ID card"], ["Camera view", "Clear · whole class visible"], ["Smart board link", "Connected"]].map(([t, s]) => ({ title: t, sub: s, right: <Badge tone={s.includes("without") ? "amber" : "green"}>{s.includes("without") ? "Check" : "OK"}</Badge> }))} /></Card>
        <Card title="Box details"><KV items={[["Storage used", "38%"], ["Face templates", "39 (encrypted)"], ["Video stored", "None"], ["Last sync", "1 min ago"], ["Outputs", "Smart board, hologram"], ["Update", "v2.4 installed 14 Dec"]]} /></Card>
      </Grid>
      <p className="flex items-center gap-2 text-xs text-ink-600"><HardDrive className="h-4 w-4" />Video is processed on this box and never leaves the classroom.<Projector className="ml-2 h-4 w-4" />Hologram output appears when Kwark installs the display.</p>
    </Stack>
  );
}

function ClassQuiz() {
  const [n, setN] = useState(0);
  const [show, setShow] = useState(false);
  const q = SCIENCE_QUIZ[n];
  const wrong = [14, 9, 6];
  const votes = q.options.map((_, i) => (i === q.a ? 71 : wrong[i > q.a ? i - 1 : i]));
  return (
    <div className="rounded-2xl bg-ink-900 p-5 text-white shadow-pop md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-white/80"><span>Science · question {n + 1} of {SCIENCE_QUIZ.length}</span><span>34 of 37 answered</span></div>
      <h1 className="mt-4 font-display text-2xl font-bold md:text-4xl">{q.q}</h1>
      <div className="mt-6 grid gap-3 md:grid-cols-2">{q.options.map((o, i) => <div key={o} className={cn("relative overflow-hidden rounded-2xl p-4 text-lg font-bold md:text-2xl", ["bg-rose-700", "bg-blue-700", "bg-amber-700", "bg-emerald-700"][i], show && i !== q.a && "opacity-40")}>{show && <span className="absolute inset-y-0 left-0 bg-white/20" style={{ width: `${votes[i]}%` }} aria-hidden />}<span className="relative flex items-center justify-between gap-3"><span>{"ABCD"[i]}. {o}</span>{show && <span>{i === q.a ? "✓ " : ""}{votes[i]}</span>}</span></div>)}</div>
      {show && <p className="animate-pop mt-5 rounded-2xl bg-white/10 p-4 text-base md:text-lg">{q.why}</p>}
      <div className="mt-6 flex justify-end gap-2"><Button size="lg" variant="glass" onClick={() => setShow(!show)}>{show ? "Hide answer" : "Show answer"}</Button><Button size="lg" variant="light" onClick={() => { setN((n + 1) % SCIENCE_QUIZ.length); setShow(false); }}>Next question</Button></div>
      {show && <p className="mt-3 text-right text-xs text-white/70">Number of students who chose each answer, in percent</p>}
    </div>
  );
}

function AvatarTeacher() {
  const [on, setOn] = useState(true);
  const [lang, setLang] = useState("English");
  return (
    <Stack>
      <div className="relative flex min-h-[420px] flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-brand-800 via-brand-600 to-violet-500 p-6 text-center text-white shadow-pop">
        <span className={cn("flex h-36 w-36 items-center justify-center rounded-full bg-white/20 ring-8 ring-white/20", on && "animate-float")}><Sparkles className="h-16 w-16" aria-hidden /></span>
        <h1 className="mt-4 font-display text-xl font-bold">Joy is {on ? "teaching" : "waiting"}</h1>
        <p className="mt-6 max-w-2xl rounded-2xl bg-black/30 px-5 py-3 text-lg md:text-2xl">{lang === "English" ? "The rocket pushes the gas down. The gas pushes the rocket up." : "रॉकेट गैस को नीचे धकेलता है। गैस रॉकेट को ऊपर धकेलती है।"}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2"><Button variant="primary" onClick={() => setOn(!on)}>{on ? "Pause Joy" : "Continue"}</Button><Segmented label="Language" options={["English", "हिंदी"]} value={lang} onChange={setLang} /><span className="text-sm text-ink-600">Rohit Sharma controls this from Teach mode.</span></div>
    </Stack>
  );
}

export const screens = { "": Board, quiz: ClassQuiz, avatar: AvatarTeacher, device: Device };
