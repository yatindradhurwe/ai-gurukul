"use client";

// Building blocks for the sub-pages in screens/pages: short ways to write a page,
// a table, a step-by-step form, a printable paper, a quiz, a calendar and a chat.

import { useEffect, useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock, Flag, Hand, MessageSquare, Mic, MicOff, PhoneOff, Printer, Send, Users, Video, VideoOff } from "lucide-react";
import { Avatar, Badge, Button, Card, Chips, DataTable, FormFields, PageHeader, Progress, Rows, Segmented, Stack, cn, useToast, type FormField, type Tone } from "@ai-gurukul/ui-components/ui";
import { statusTone } from "@ai-gurukul/ui-components/shared/widgets";

/* ---------- Page ---------- */
export function Page({ title, sub, actions, narrow, children }: { title: string; sub?: string; actions?: ReactNode; narrow?: boolean; children: ReactNode }) {
  return (
    <Stack className={narrow ? "mx-auto w-full max-w-3xl" : undefined}>
      <div className="-mb-3 print:hidden"><PageHeader title={title} subtitle={sub} actions={actions} /></div>
      {children}
    </Stack>
  );
}

/** Main column plus a narrower side column. */
export function Split({ children, side }: { children: ReactNode; side: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-3 md:gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
      <Stack className="min-w-0">{children}</Stack>
      <Stack className="min-w-0">{side}</Stack>
    </div>
  );
}

/* ---------- Table from plain arrays ---------- */
const num = (v: unknown) => {
  if (typeof v === "number") return v;
  if (typeof v !== "string") return "";
  const n = Number(v.replace(/[₹,%\s]/g, ""));
  return v.trim() === "" || Number.isNaN(n) ? v : n;
};
/** `badge` and `right` are column numbers, starting at 0. */
export function Table({ head, rows, badge = [], right = [], search, pageSize = 10, href, toolbar }: {
  head: string[]; rows: ReactNode[][]; badge?: number[]; right?: number[]; search?: string; pageSize?: number; href?: (i: number) => string; toolbar?: ReactNode;
}) {
  const data: Record<string, unknown>[] = rows.map((r, i) => ({ i, ...Object.fromEntries(r.map((c, j) => [`c${j}`, c])) }));
  return (
    <DataTable
      rows={data} pageSize={pageSize} toolbar={toolbar}
      searchKeys={search ? head.map((_, j) => `c${j}`) : undefined} searchPlaceholder={search}
      rowHref={href ? (r) => href(r.i as number) : undefined}
      columns={head.map((label, j) => ({
        key: `c${j}`, label, align: right.includes(j) ? "right" as const : undefined, sort: (r) => num(r[`c${j}`]),
        render: (r) => {
          const v = r[`c${j}`] as ReactNode;
          if (badge.includes(j) && typeof v === "string") return <Badge tone={statusTone(v)}>{v}</Badge>;
          return j === 0 && typeof v === "string" ? <span className="font-medium text-ink-900">{v}</span> : v;
        },
      }))}
    />
  );
}

/* ---------- Lists, meters, pickers ---------- */
/** Each item: title, line below, badge. */
export function List({ items, icon, href, tone }: { items: [ReactNode, ReactNode?, ReactNode?][]; icon?: LucideIcon; href?: string; tone?: Tone }) {
  return <Rows items={items.map(([title, sub, b]) => ({ icon, title, sub, href, right: typeof b === "string" ? <Badge tone={tone ?? statusTone(b)}>{b}</Badge> : b }))} />;
}
export function Meters({ items, unit = "%" }: { items: [string, number][]; unit?: string }) {
  return (
    <Stack className="gap-3 md:gap-3">
      {items.map(([l, v]) => (
        <div key={l}>
          <div className="mb-1 flex justify-between gap-3 text-[13px]"><span className="text-ink-700">{l}</span><span className="font-semibold tabular-nums">{v}{unit}</span></div>
          <Progress value={v} tone={v < 50 ? "red" : v < 70 ? "amber" : "green"} label={l} />
        </div>
      ))}
    </Stack>
  );
}
export function Pick({ options, initial }: { options: string[]; initial?: string }) {
  const [v, setV] = useState(initial ?? options[0]);
  return <Chips options={options} value={v} onChange={setV} />;
}
export function Seg({ options, label }: { options: string[]; label: string }) {
  const [v, setV] = useState(options[0]);
  return <Segmented label={label} options={options} value={v} onChange={setV} />;
}
/** A button that does its thing once, then shows it is done. */
export function Do({ label, done, icon, variant, size, full }: { label: string; done: string; icon?: LucideIcon; variant?: "primary" | "secondary" | "danger" | "success"; size?: "sm" | "md" | "lg"; full?: boolean }) {
  const [ok, setOk] = useState(false);
  const { toast } = useToast();
  return <Button size={size} full={full} variant={ok ? "secondary" : variant} icon={ok ? Check : icon} disabled={ok} onClick={() => { setOk(true); toast(done); }}>{ok ? "Done" : label}</Button>;
}
/** Two buttons that settle to one result, for approve and decline. */
export function Decide({ yes = "Approve", no = "Decline" }: { yes?: string; no?: string }) {
  const [r, setR] = useState<string | null>(null);
  const { toast } = useToast();
  if (r) return <span className="inline-flex items-center gap-2"><Badge tone={r === yes ? "green" : "red"}>{r === yes ? "Accepted" : "Declined"}</Badge><button type="button" className="text-xs font-semibold text-brand-700 underline" onClick={() => setR(null)}>Undo</button></span>;
  const go = (v: string) => () => { setR(v); toast(`${v} · saved`); };
  return <span className="inline-flex gap-2"><Button size="sm" onClick={go(no)}>{no}</Button><Button size="sm" variant="primary" onClick={go(yes)}>{yes}</Button></span>;
}
export function Form({ fields, submit, done, children }: { fields: FormField[]; submit: string; done: string; children?: ReactNode }) {
  const { toast } = useToast();
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); toast(done); }}>
      <FormFields fields={fields} />
      {children}
      <div className="flex justify-end"><Button type="submit" variant="primary">{submit}</Button></div>
    </form>
  );
}

/* ---------- Step by step ---------- */
export function Wizard({ steps, finish, done }: { steps: { title: string; content: ReactNode }[]; finish: string; done: { title: string; text: string; href: string; label: string } }) {
  const [n, setN] = useState(0);
  if (n >= steps.length) {
    return (
      <Card>
        <div className="animate-pop flex flex-col items-center py-8 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-lg"><CheckCircle2 className="h-7 w-7" aria-hidden /></span>
          <p className="mt-3 font-display text-lg font-bold">{done.title}</p>
          <p className="mt-1 max-w-md text-sm text-ink-600">{done.text}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2"><Button onClick={() => setN(0)}>Start again</Button><Button variant="primary" href={done.href}>{done.label}</Button></div>
        </div>
      </Card>
    );
  }
  return (
    <Card>
      <ol className="no-scrollbar mb-5 flex gap-2 overflow-x-auto">
        {steps.map((s, i) => (
          <li key={s.title} className="min-w-[120px] flex-1">
            <button type="button" disabled={i > n} onClick={() => setN(i)} aria-current={i === n ? "step" : undefined} className="w-full text-left disabled:cursor-default">
              <span className={cn("block h-1.5 rounded-full", i <= n ? "bg-brand-gradient" : "bg-ink-100")} />
              <span className={cn("mt-1.5 flex items-center gap-1 text-xs font-semibold", i === n ? "text-brand-700" : i < n ? "text-ink-700" : "text-ink-500")}>{i < n && <Check className="h-3.5 w-3.5" aria-label="Done" />}{i + 1}. {s.title}</span>
            </button>
          </li>
        ))}
      </ol>
      {steps.map((s, i) => <div key={s.title} hidden={i !== n}>{s.content}</div>)}
      <div className="mt-5 flex justify-between border-t border-ink-100 pt-4">
        <Button icon={ArrowLeft} disabled={n === 0} onClick={() => setN(n - 1)}>Back</Button>
        <Button variant="primary" icon={n === steps.length - 1 ? Check : ArrowRight} onClick={() => setN(n + 1)}>{n === steps.length - 1 ? finish : "Next"}</Button>
      </div>
    </Card>
  );
}

/* ---------- Printable paper ---------- */
export function PrintButton({ label = "Print or save PDF" }: { label?: string }) {
  return <Button variant="primary" icon={Printer} onClick={() => window.print()}>{label}</Button>;
}
export function Paper({ org, line, title, no, children, sign }: { org: string; line: string; title: string; no?: string; children: ReactNode; sign?: string }) {
  return (
    <article className="mx-auto w-full max-w-3xl rounded-2xl bg-white p-5 text-sm shadow-lift ring-1 ring-ink-200/60 print:shadow-none print:ring-0 md:p-8">
      <header className="flex items-start gap-3 border-b-2 border-ink-900 pb-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-gradient font-display font-bold text-white" aria-hidden>{org.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
        <div className="min-w-0 flex-1"><p className="font-display text-lg font-bold leading-tight">{org}</p><p className="text-xs text-ink-600">{line}</p></div>
        <div className="text-right"><p className="font-display font-bold">{title}</p>{no && <p className="text-xs text-ink-600">{no}</p>}</div>
      </header>
      <div className="space-y-4 pt-4">{children}</div>
      {sign && <footer className="mt-10 flex justify-between text-xs text-ink-600"><span className="border-t border-ink-400 px-2 pt-1">Prepared by</span><span className="border-t border-ink-400 px-2 pt-1">{sign}</span></footer>}
    </article>
  );
}
/** A simple bordered table for papers. The last row can be a total. */
export function PaperTable({ head, rows, total }: { head: string[]; rows: ReactNode[][]; total?: ReactNode[] }) {
  const cls = (i: number) => cn("border border-ink-200 px-2.5 py-1.5", i > 0 ? "text-right tabular-nums" : "text-left");
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[13px]">
        <thead><tr className="bg-ink-50">{head.map((h, i) => <th key={h} scope="col" className={cls(i)}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, n) => <tr key={n}>{r.map((c, i) => <td key={i} className={cls(i)}>{c}</td>)}</tr>)}</tbody>
        {total && <tfoot><tr className="font-bold">{total.map((c, i) => <td key={i} className={cls(i)}>{c}</td>)}</tr></tfoot>}
      </table>
    </div>
  );
}

/* ---------- Quiz ---------- */
export type Question = { q: string; options: string[]; a: number; why: string };
export function Quiz({ questions, minutes, back }: { questions: Question[]; minutes?: number; back: { href: string; label: string } }) {
  const [n, setN] = useState(0);
  const [ans, setAns] = useState<Record<number, number>>({});
  const [flag, setFlag] = useState<Record<number, boolean>>({});
  const [left, setLeft] = useState((minutes ?? 0) * 60);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!minutes || done) return;
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [minutes, done]);
  const over = done || (!!minutes && left === 0);
  const score = questions.filter((q, i) => ans[i] === q.a).length;
  if (over) {
    return (
      <Stack>
        <Card>
          <div className="animate-pop flex flex-col items-center py-4 text-center">
            <p className="text-4xl" aria-hidden>{score / questions.length >= 0.6 ? "🎉" : "💪"}</p>
            <p className="mt-2 font-display text-2xl font-bold">{score} of {questions.length} correct</p>
            <p className="text-sm text-ink-600">{score / questions.length >= 0.6 ? "Well done! Read the ones you missed below." : "Good try. Read the answers, then have another go."}</p>
            <div className="mt-4 flex gap-2"><Button onClick={() => { setAns({}); setFlag({}); setN(0); setLeft((minutes ?? 0) * 60); setDone(false); }}>Try again</Button><Button variant="primary" href={back.href}>{back.label}</Button></div>
          </div>
        </Card>
        {questions.map((q, i) => (
          <Card key={q.q}>
            <p className="font-semibold">{i + 1}. {q.q}</p>
            <p className={cn("mt-1 text-sm font-medium", ans[i] === q.a ? "text-emerald-700" : "text-rose-700")}>{ans[i] === q.a ? "Correct" : ans[i] === undefined ? "Not answered" : `You chose: ${q.options[ans[i]]}`} · Answer: {q.options[q.a]}</p>
            <p className="mt-1 text-sm text-ink-600">{q.why}</p>
          </Card>
        ))}
      </Stack>
    );
  }
  const q = questions[n];
  return (
    <Split side={
      <Card title="Questions" action={minutes ? <Badge tone={left < 60 ? "red" : "blue"}><Clock className="h-3.5 w-3.5" aria-hidden />{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</Badge> : undefined}>
        <div className="grid grid-cols-6 gap-2">
          {questions.map((_, i) => <button key={i} type="button" onClick={() => setN(i)} aria-label={`Question ${i + 1}${ans[i] !== undefined ? ", answered" : ""}${flag[i] ? ", marked for later" : ""}`} aria-current={i === n} className={cn("h-9 rounded-lg text-sm font-bold ring-1 ring-ink-200", ans[i] !== undefined && "bg-emerald-50 text-emerald-800 ring-emerald-300", flag[i] && "bg-amber-50 text-amber-800 ring-amber-300", i === n && "ring-2 ring-brand-500")}>{i + 1}</button>)}
        </div>
        <p className="mt-3 text-xs text-ink-600">Green: answered. Yellow: marked for later.</p>
        <Button full className="mt-3" variant="primary" onClick={() => setDone(true)}>Finish and see score</Button>
      </Card>
    }>
      <Card>
        <p className="text-xs font-semibold text-ink-500">Question {n + 1} of {questions.length}</p>
        <Progress value={((n + 1) / questions.length) * 100} label="Quiz progress" className="mt-2 h-1.5" />
        <p className="mt-4 font-display text-base font-bold md:text-lg">{q.q}</p>
        <div role="radiogroup" aria-label={q.q} className="mt-4 grid gap-2 sm:grid-cols-2">
          {q.options.map((o, i) => (
            <button key={o} type="button" role="radio" aria-checked={ans[n] === i} onClick={() => setAns({ ...ans, [n]: i })} className={cn("flex items-center gap-2.5 rounded-xl border-2 px-3 py-2.5 text-left text-sm font-semibold transition", ans[n] === i ? "border-brand-500 bg-brand-50" : "border-ink-200 hover:border-brand-300")}>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-xs font-bold text-brand-700">{"ABCD"[i]}</span>{o}
            </button>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap justify-between gap-2">
          <Button icon={Flag} onClick={() => setFlag({ ...flag, [n]: !flag[n] })}>{flag[n] ? "Unmark" : "Mark for later"}</Button>
          <div className="flex gap-2"><Button disabled={n === 0} onClick={() => setN(n - 1)}>Back</Button>{n < questions.length - 1 ? <Button variant="primary" onClick={() => setN(n + 1)}>Next</Button> : <Button variant="primary" onClick={() => setDone(true)}>Finish</Button>}</div>
        </div>
      </Card>
    </Split>
  );
}
export const SCIENCE_QUIZ: Question[] = [
  { q: "A gun moves back when it is fired. Which law explains this?", options: ["First law", "Second law", "Third law", "Law of gravitation"], a: 2, why: "The gun pushes the bullet forward, so the bullet pushes the gun back with the same force." },
  { q: "What is the SI unit of force?", options: ["Joule", "Newton", "Watt", "Pascal"], a: 1, why: "1 newton gives a 1 kg object an acceleration of 1 m/s²." },
  { q: "A force of 10 N acts on a 2 kg body. What is its acceleration?", options: ["5 m/s²", "20 m/s²", "12 m/s²", "0.2 m/s²"], a: 0, why: "a = F ÷ m = 10 ÷ 2 = 5 m/s²." },
  { q: "Inertia of a body depends on its…", options: ["Speed", "Mass", "Shape", "Colour"], a: 1, why: "More mass means more inertia." },
  { q: "What is the momentum of a 2 kg ball moving at 3 m/s?", options: ["5 kg m/s", "1.5 kg m/s", "6 kg m/s", "9 kg m/s"], a: 2, why: "p = m × v = 2 × 3 = 6 kg m/s." },
  { q: "You fall forward when a bus stops suddenly because of…", options: ["Friction", "Inertia of motion", "Gravity", "Air pressure"], a: 1, why: "Your upper body keeps moving while your feet stop with the bus." },
];

/* ---------- Calendar ---------- */
/** `offset` is the weekday of day 1, with Monday as 0. */
export function MonthCalendar({ title, days = 31, offset, events, today }: { title: string; days?: number; offset: number; events: Record<number, [string, Tone][]>; today?: number }) {
  return (
    <Card title={title}>
      <div className="-mx-1 overflow-x-auto px-1">
        <div className="grid min-w-[620px] grid-cols-7 gap-1.5 text-xs">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <p key={d} className="px-1 font-semibold text-ink-500">{d}</p>)}
          {Array.from({ length: offset }, (_, i) => <span key={`b${i}`} />)}
          {Array.from({ length: days }, (_, i) => i + 1).map((d) => (
            <div key={d} className={cn("min-h-[68px] rounded-lg p-1.5 ring-1", d === today ? "bg-brand-50 ring-2 ring-brand-400" : (d + offset) % 7 === 0 ? "bg-ink-50 ring-ink-100" : "ring-ink-200/70")}>
              <p className="font-semibold text-ink-700">{d}</p>
              {events[d]?.map(([t, tone]) => <Badge key={t} tone={tone} className="mt-1 block truncate px-1.5 text-[11px]">{t}</Badge>)}
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

/* ---------- Chat between people ---------- */
export function Thread({ who, sub, initial, height = 440 }: { who: string; sub: string; initial: [("me" | "them"), string, string][]; height?: number }) {
  const [msgs, setMsgs] = useState(initial);
  const [t, setT] = useState("");
  return (
    <Card pad={false} className="overflow-hidden">
      <div className="flex items-center gap-3 border-b border-ink-100 px-4 py-3"><Avatar name={who} size={34} /><div><p className="text-sm font-semibold">{who}</p><p className="text-xs text-ink-600">{sub}</p></div></div>
      <div className="flex flex-col gap-2.5 overflow-y-auto p-4" style={{ height }} aria-live="polite">
        {msgs.map(([f, m, at], i) => <div key={i} className={cn("max-w-[80%] rounded-2xl px-3.5 py-2 text-sm", f === "me" ? "self-end rounded-br-sm bg-brand-600 text-white" : "self-start rounded-bl-sm bg-ink-100 text-ink-900")}><p>{m}</p><p className={cn("mt-0.5 text-[11px]", f === "me" ? "text-white/80" : "text-ink-600")}>{at}</p></div>)}
      </div>
      <form className="flex gap-2 border-t border-ink-100 p-3" onSubmit={(e) => { e.preventDefault(); if (t.trim()) { setMsgs([...msgs, ["me", t, "Now"]]); setT(""); } }}>
        <input aria-label="Message" value={t} onChange={(e) => setT(e.target.value)} placeholder="Write a message" className="h-10 min-w-0 flex-1 rounded-xl border border-ink-200 px-3 text-sm focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-100" />
        <Button type="submit" variant="primary" icon={Send} className="h-10">Send</Button>
      </form>
    </Card>
  );
}

/* ---------- Live class room ---------- */
export function LiveRoom({ title, host, people: list, teacher, leave }: { title: string; host: string; people: string[]; teacher?: boolean; leave: string }) {
  const [mic, setMic] = useState(!!teacher);
  const [cam, setCam] = useState(!!teacher);
  const [hand, setHand] = useState(false);
  const ctl = "flex h-11 w-11 items-center justify-center rounded-full ring-1 ring-white/30 transition";
  return (
    <Split side={<><Thread who="Class chat" sub={`${list.length} here now`} height={260} initial={[["them", "Sir, is the third law always true?", "4:06 pm"], ["me", teacher ? "Yes, for every pair of forces." : "I have the same doubt!", "4:07 pm"]]} />
      <Card title="People" action={<Badge tone="blue"><Users className="h-3 w-3" aria-hidden />{list.length}</Badge>}><List items={list.slice(0, 5).map((p, i) => [p, i === 1 ? "Hand raised" : "Listening", i === 1 && teacher ? <Do key="d" size="sm" label="Let speak" done={`${p} can speak now`} /> : undefined])} /></Card></>}>
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-ink-900 to-brand-800 text-white shadow-lift">
        <div className="flex aspect-video flex-col items-center justify-center gap-3 p-6 text-center">
          <Avatar name={host} size={72} /><p className="font-display text-lg font-bold">{title}</p><p className="text-sm text-white/80">{host} is teaching</p>
        </div>
        <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />LIVE · 12:40</span>
        <div className="flex flex-wrap items-center justify-center gap-3 bg-black/30 p-3">
          <button type="button" aria-pressed={mic} aria-label={mic ? "Mute" : "Unmute"} onClick={() => setMic(!mic)} className={cn(ctl, mic ? "bg-white/20" : "bg-rose-600")}>{mic ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}</button>
          <button type="button" aria-pressed={cam} aria-label={cam ? "Turn camera off" : "Turn camera on"} onClick={() => setCam(!cam)} className={cn(ctl, cam ? "bg-white/20" : "bg-rose-600")}>{cam ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}</button>
          {!teacher && <button type="button" aria-pressed={hand} aria-label={hand ? "Lower hand" : "Raise hand"} onClick={() => setHand(!hand)} className={cn(ctl, hand ? "bg-amber-500" : "bg-white/20")}><Hand className="h-5 w-5" /></button>}
          <Button href={leave} variant="danger" icon={PhoneOff}>{teacher ? "End class" : "Leave"}</Button>
        </div>
      </div>
      <Card title="In this class"><List icon={MessageSquare} items={[["Why a rocket goes up", "Covered at 4:02 pm"], ["Quick poll: action and reaction", "71% chose the right answer"], ["Doubts", "Now"]]} /></Card>
    </Split>
  );
}
