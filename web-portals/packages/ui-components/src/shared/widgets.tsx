"use client";

import Link from "next/link";
import { useState } from "react";
import { Bus, Mic, Paperclip, Send, Sparkles, Star, Volume2 } from "lucide-react";
import { Avatar, Badge, Button, cn, inr, type Tone } from "@ai-gurukul/ui-components/ui";
import { DAYS } from "@ai-gurukul/utilities/sample/mock";

export const statusTone = (s: string): Tone =>
  (({
    Active: "green", Live: "green", Online: "green", Matched: "green", Approved: "green", Passed: "green", Paid: "green", Present: "green", Done: "green", Delivered: "green", Published: "green", Boarded: "green", "On time": "green", Resolved: "green", Returned: "green", Open: "blue",
    "Renewal due": "amber", Pending: "amber", Review: "amber", Due: "amber", Late: "amber", Leave: "amber", "In progress": "amber", Shipped: "blue", Processing: "blue", Pilot: "blue", Scheduled: "blue", Upcoming: "blue", New: "blue", Out: "amber",
    Suspended: "red", Offline: "red", Rejected: "red", Blocked: "red", Absent: "red", Overdue: "red", Cancelled: "red", Missed: "red", Delayed: "red", Urgent: "red",
    Draft: "gray", Closed: "gray",
    Contacted: "blue", Counselling: "violet", Applied: "amber", Admitted: "green", Registered: "green", Lost: "gray", Hot: "red", Warm: "amber", Cold: "blue", "Lead created": "green", "Due today": "amber", "Part paid": "amber", "Not started": "gray", Verified: "green", Missing: "red", "Ready to register": "blue",
  }) as Record<string, Tone>)[s] ?? "gray";

/* ---------- Timetable ---------- */
const PERIODS = ["8:00", "8:45", "9:30", "10:30", "11:15", "12:00", "1:30", "2:15"];
const SUBJ = ["Maths", "Science", "English", "Hindi", "SSt", "Sanskrit", "Computer", "Games", "Library", "Art"];
const SUBJ_COLOR: Record<string, string> = {
  Maths: "bg-brand-50 text-brand-700 border-brand-100", Science: "bg-emerald-50 text-emerald-800 border-emerald-100", English: "bg-sky-50 text-sky-800 border-sky-100",
  Hindi: "bg-amber-50 text-amber-800 border-amber-100", SSt: "bg-rose-50 text-rose-800 border-rose-100", Sanskrit: "bg-violet-50 text-violet-800 border-violet-100",
  Computer: "bg-teal-50 text-teal-800 border-teal-100", Games: "bg-lime-50 text-lime-800 border-lime-100", Library: "bg-ink-100 text-ink-700 border-ink-200", Art: "bg-fuchsia-50 text-fuchsia-800 border-fuchsia-100",
};
const TEACHERS = ["R. Sharma", "A. Verma", "S. Patel", "M. Tiwari", "K. Sahu", "P. Gupta", "N. Rao"];

export function TimetableGrid({ onCell, absentTeacher, compact }: { onCell?: (d: string, p: string, subj: string, t: string) => void; absentTeacher?: string; compact?: boolean }) {
  return (
    <div className="-mx-5 overflow-x-auto px-5">
      <table className="w-full min-w-[820px] border-separate border-spacing-1 text-xs">
        <thead>
          <tr>
            <th className="w-14 text-left font-semibold text-ink-500" />
            {PERIODS.map((p, i) => (
              <th key={p} className="px-1 py-1 text-left font-semibold text-ink-600">{i === 3 ? "" : ""}P{i + 1}<span className="ml-1 font-normal text-ink-500">{p}</span></th>
            ))}
          </tr>
        </thead>
        <tbody>
          {DAYS.map((d, di) => (
            <tr key={d}>
              <th className="pr-2 text-left text-[13px] font-semibold text-ink-700">{d}</th>
              {PERIODS.map((p, pi) => {
                const s = pi > 5 && (di + pi) % 3 === 0 ? SUBJ[7 + ((di + pi) % 3)] : SUBJ[(di * 2 + pi * 3 + ((di * pi) % 4)) % 7];
                const t = TEACHERS[(di + pi * 2) % TEACHERS.length];
                const cover = absentTeacher && t === absentTeacher && di === 0;
                return (
                  <td key={p}>
                    <button
                      onClick={() => onCell?.(d, p, s, t)}
                      className={cn("w-full rounded-md border px-2 text-left transition hover:ring-2 hover:ring-brand-200", compact ? "py-1" : "py-1.5", cover ? "border-red-200 bg-red-50 text-red-800" : SUBJ_COLOR[s])}
                    >
                      <span className="block font-semibold">{s}</span>
                      {!compact && <span className="block truncate opacity-80">{cover ? "Needs cover" : t}</span>}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Bus route map (schematic) ---------- */
export function BusMap({ progress = 0.55, stops = ["School", "Civic Centre", "Supela", "Power House", "Nehru Nagar", "Junwani"], height = 260, label = "CG-07-1234" }: { progress?: number; stops?: string[]; height?: number; label?: string }) {
  const pts = stops.map((_, i) => {
    const t = i / (stops.length - 1);
    return { x: 40 + t * 520, y: 130 + Math.sin(t * Math.PI * 1.6) * 70 };
  });
  const path = pts.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ");
  const seg = progress * (pts.length - 1);
  const a = pts[Math.floor(seg)], b = pts[Math.min(pts.length - 1, Math.floor(seg) + 1)];
  const f = seg - Math.floor(seg);
  const bus = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
  return (
    <div className="relative overflow-hidden rounded-xl border border-ink-200 bg-[#EEF3EC]" style={{ height }}>
      <svg viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" role="img" aria-label={`Bus ${label} between ${stops[Math.floor(seg)]} and ${stops[Math.min(stops.length - 1, Math.floor(seg) + 1)]}`}>
        <rect x="0" y="0" width="600" height="260" fill="#EEF3EC" />
        {[60, 140, 220].map((y) => <path key={y} d={`M0 ${y} L600 ${y + 20}`} stroke="#fff" strokeWidth="10" />)}
        {[120, 300, 470].map((x) => <path key={x} d={`M${x} 0 L${x - 30} 260`} stroke="#fff" strokeWidth="8" />)}
        <path d="M380 0 Q420 120 600 150 L600 0Z" fill="#D9E7F5" />
        <path d={path} stroke="#C7CBFE" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={path} stroke="#3730A3" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${progress * 900} 2000`} />
        {pts.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={i === 0 ? 8 : 6} fill={i / (pts.length - 1) <= progress ? "#3730A3" : "#fff"} stroke="#3730A3" strokeWidth="2.5" />
            <text x={p.x} y={p.y + (i % 2 ? -14 : 24)} textAnchor="middle" fontSize="12" fontWeight="600" fill="#344054" fontFamily="Inter">{stops[i]}</text>
          </g>
        ))}
        <g transform={`translate(${bus.x - 16} ${bus.y - 16})`}>
          <circle cx="16" cy="16" r="18" fill="#F79009" opacity="0.25" />
          <rect x="4" y="4" width="24" height="24" rx="7" fill="#F79009" />
        </g>
      </svg>
      <div className="pointer-events-none absolute" style={{ left: `${(bus.x / 600) * 100}%`, top: `${(bus.y / 260) * 100}%`, transform: "translate(-50%,-50%)" }}>
        <Bus className="h-4 w-4 text-white" aria-hidden />
      </div>
      <div className="absolute left-3 top-3 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink-800 shadow-card">{label} · live</div>
    </div>
  );
}

/* ---------- Joy chat ---------- */
export type ChatMsg = { from: "me" | "joy" | "teacher"; text: string; cite?: string };
export function JoyChat({ initial, placeholder = "Ask Joy a doubt…", suggestions = [], height = 460, avatar }: { initial: ChatMsg[]; placeholder?: string; suggestions?: string[]; height?: number; avatar?: boolean }) {
  const [msgs, setMsgs] = useState<ChatMsg[]>(initial);
  const [q, setQ] = useState("");
  const send = (text: string) => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { from: "me", text }, { from: "joy", text: "Good question! Let me explain from your textbook. (Sample answer: in the live app, Joy answers here using only the approved chapter.)", cite: "Science 9 · Ch 8, page 112" }]);
    setQ("");
  };
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-ink-200 bg-white" style={{ height }}>
      {avatar && (
        <div className="flex items-center gap-3 border-b border-ink-200 bg-gradient-to-r from-brand-700 to-brand-500 px-4 py-3 text-white">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20"><Sparkles className="h-5 w-5" /></span>
          <div className="min-w-0 flex-1"><p className="font-semibold">Joy · AI tutor</p><p className="text-xs opacity-80">Answers only from your syllabus</p></div>
          <Button size="sm" variant="ghost" icon={Volume2} className="text-white hover:bg-white/10" aria-label="Read aloud" />
        </div>
      )}
      <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={cn("flex gap-2", m.from === "me" && "justify-end")}>
            {m.from !== "me" && (m.from === "joy" ? <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white"><Sparkles className="h-4 w-4" /></span> : <Avatar name="Rohit Sharma" size={32} />)}
            <div className={cn("max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm", m.from === "me" ? "rounded-br-sm bg-brand-600 text-white" : "rounded-bl-sm bg-ink-100 text-ink-900")}>
              {m.from === "teacher" && <p className="mb-0.5 text-xs font-semibold text-ink-600">Teacher</p>}
              <p className="whitespace-pre-line">{m.text}</p>
              {m.cite && <p className="mt-1.5 text-xs text-ink-600">From: {m.cite}</p>}
            </div>
          </div>
        ))}
      </div>
      {suggestions.length > 0 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-2">
          {suggestions.map((s) => <button key={s} onClick={() => send(s)} className="shrink-0 rounded-full border border-ink-300 px-3 py-1 text-xs font-medium text-ink-700 hover:bg-ink-50">{s}</button>)}
        </div>
      )}
      <form onSubmit={(e) => { e.preventDefault(); send(q); }} className="flex items-center gap-2 border-t border-ink-200 p-3">
        <button type="button" aria-label="Attach photo" className="rounded-lg p-2 text-ink-600 hover:bg-ink-100"><Paperclip className="h-5 w-5" /></button>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label="Message" className="h-10 min-w-0 flex-1 rounded-lg border border-ink-300 px-3 text-sm focus:border-brand-500 focus:outline-none" />
        <button type="button" aria-label="Speak your doubt" className="rounded-lg p-2 text-ink-600 hover:bg-ink-100"><Mic className="h-5 w-5" /></button>
        <button type="submit" aria-label="Send" className="rounded-lg bg-brand-600 p-2.5 text-white hover:bg-brand-700"><Send className="h-4 w-4" /></button>
      </form>
    </div>
  );
}

/* ---------- Attendance marker ---------- */
export function AttendanceMarker({ names, onDone }: { names: string[]; onDone?: () => void }) {
  const [st, setSt] = useState<Record<number, "P" | "A" | "L">>(() => Object.fromEntries(names.map((_, i) => [i, i % 11 === 4 ? "A" : i % 17 === 6 ? "L" : "P"])));
  const counts = { P: 0, A: 0, L: 0 };
  Object.values(st).forEach((v) => counts[v]++);
  const next = (v: "P" | "A" | "L") => (v === "P" ? "A" : v === "A" ? "L" : "P");
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        <Badge tone="green">Present {counts.P}</Badge><Badge tone="red">Absent {counts.A}</Badge><Badge tone="amber">Late {counts.L}</Badge>
        <span className="text-xs text-ink-600">Tap a name to change: present → absent → late</span>
        <div className="ml-auto flex gap-2"><Button size="sm" onClick={() => setSt(Object.fromEntries(names.map((_, i) => [i, "P"])))}>All present</Button>{onDone && <Button size="sm" variant="primary" onClick={onDone}>Submit</Button>}</div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {names.map((n, i) => (
          <button key={i} onClick={() => setSt({ ...st, [i]: next(st[i]) })} aria-label={`${n}: ${st[i] === "P" ? "present" : st[i] === "A" ? "absent" : "late"}`} className={cn("flex items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm transition", st[i] === "P" && "border-emerald-200 bg-emerald-50", st[i] === "A" && "border-red-200 bg-red-50", st[i] === "L" && "border-amber-200 bg-amber-50")}>
            <span className="w-6 text-xs text-ink-500">{String(i + 1).padStart(2, "0")}</span>
            <Avatar name={n} size={28} />
            <span className="min-w-0 flex-1 truncate font-medium text-ink-900">{n}</span>
            <span className={cn("rounded px-1.5 text-xs font-bold", st[i] === "P" && "text-emerald-700", st[i] === "A" && "text-red-700", st[i] === "L" && "text-amber-700")}>{st[i]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Course card ---------- */
const GRADS = ["from-brand-700 to-brand-500", "from-emerald-700 to-teal-500", "from-amber-600 to-orange-400", "from-rose-600 to-pink-400", "from-sky-700 to-cyan-500", "from-violet-700 to-fuchsia-500"];
export type Course = { title: string; by: string; price: number; mrp?: number; rating: number; learners: string; lang: string; tag?: string; hours: number };
export function CourseCard({ c, i, href, progress }: { c: Course; i: number; href?: string; progress?: number }) {
  const cls = "group flex flex-col overflow-hidden rounded-xl border border-ink-200 bg-white text-left shadow-card transition hover:shadow-pop";
  const body = (
    <>
      <div className={cn("relative aspect-[16/9] bg-gradient-to-br p-4 text-white", GRADS[i % GRADS.length])}>
        {c.tag && <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-semibold">{c.tag}</span>}
        <p className="absolute bottom-3 left-4 right-4 font-display text-lg font-semibold leading-tight">{c.title}</p>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs text-ink-600">{c.by} · {c.lang}</p>
        <div className="mt-1 flex items-center gap-1 text-xs text-ink-700"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden /><span className="font-semibold">{c.rating}</span><span className="text-ink-500">({c.learners}) · {c.hours} h</span></div>
        {progress !== undefined ? (
          <div className="mt-auto pt-3"><div className="mb-1 flex justify-between text-xs text-ink-600"><span>{progress}% done</span></div><div className="h-1.5 rounded-full bg-ink-100"><div className="h-full rounded-full bg-brand-600" style={{ width: `${progress}%` }} /></div></div>
        ) : (
          <p className="mt-auto pt-3 text-sm"><span className="font-semibold text-ink-900">{c.price === 0 ? "Free" : inr(c.price)}</span>{c.mrp && <span className="ml-2 text-xs text-ink-500 line-through">{inr(c.mrp)}</span>}</p>
        )}
      </div>
    </>
  );
  return href ? <Link href={href} className={cls}>{body}</Link> : <div className={cls}>{body}</div>;
}

export const COURSES: Course[] = [
  { title: "JEE Physics crash course", by: "Pathshala Academy", price: 2999, mrp: 4999, rating: 4.7, learners: "12.4k", lang: "Hindi + English", tag: "Bestseller", hours: 64 },
  { title: "Class 10 Maths in Hindi", by: "Ravi Kumar", price: 499, mrp: 999, rating: 4.8, learners: "8.1k", lang: "Hindi", tag: "Board 2027", hours: 38 },
  { title: "Spoken English for beginners", by: "Spoken English Hub", price: 799, rating: 4.5, learners: "21k", lang: "Hindi + English", hours: 30 },
  { title: "Python for school students", by: "SkillUp Coding", price: 1499, mrp: 2499, rating: 4.6, learners: "5.6k", lang: "English", tag: "New", hours: 52 },
  { title: "NEET Biology one-shots", by: "Pathshala Academy", price: 3499, rating: 4.7, learners: "9.9k", lang: "Hindi + English", hours: 80 },
  { title: "Vedic maths tricks", by: "Anil Tiwari", price: 0, rating: 4.4, learners: "30k", lang: "Hindi", tag: "Free", hours: 6 },
  { title: "Chhattisgarh GK for exams", by: "CG Exam Guru", price: 399, rating: 4.3, learners: "3.2k", lang: "Hindi", hours: 20 },
  { title: "Drawing and sketching basics", by: "Rang Studio", price: 699, rating: 4.6, learners: "2.4k", lang: "Hindi", hours: 18 },
];
