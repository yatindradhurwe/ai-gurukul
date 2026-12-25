"use client";

import { useState, type ComponentType } from "react";
import { AlertTriangle, BadgeCheck, Calendar, Check, CheckCircle2, ChevronLeft, ChevronRight, Download, Lock, MapPin, Pause, Play, QrCode, SearchX, Share2, Trash2, Users } from "lucide-react";
import { Avatar, Button, Card, Field, FormModal, Grid, Input, Joy, KV, Notice, Person, Progress, SearchBox, Stack, Stat, Stats, Textarea, Timeline, Toggle, cn, inr } from "@/components/ui";
import { Do, Form, List, Page, Paper, PaperTable, Pick, PrintButton, Quiz, SCIENCE_QUIZ, Split } from "@/components/kit";
import { people } from "@/data/mock";
import { COURSES, CourseCard, JoyChat } from "../shared";

const L = "/learner";

function Provider() {
  return (
    <Page title="Pathshala Academy" sub="Teaching JEE and NEET since 2014 · Raipur" actions={<Do icon={Check} label="Follow" done="You follow Pathshala Academy" />}>
      <Stats><Stat label="Learners" value="22,300" icon={Users} /><Stat label="Courses" value="12" /><Stat label="Rating" value="4.7 ★" /><Stat label="Replies in" value="5 hours" /></Stats>
      <Card title="Teachers"><Grid cols={3}>{people(3, 101).map((n, i) => <Person key={n} name={n} sub={["Physics · 14 years", "Chemistry · 9 years", "Biology · 11 years"][i]} size={44} />)}</Grid></Card>
      <h2 className="font-display text-base font-bold">Courses</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{COURSES.filter((c) => c.by === "Pathshala Academy").map((c, i) => <CourseCard key={c.title} c={c} i={i} href={`${L}/course`} />)}</div>
    </Page>
  );
}
export function ReviewsBody() {
  return (
    <Split side={<Card title="4.7 out of 5" subtitle="2,140 reviews"><Stack className="gap-2 md:gap-2">{[78, 15, 4, 2, 1].map((v, i) => <div key={i} className="flex items-center gap-2 text-xs"><span className="w-6 font-semibold">{5 - i} ★</span><Progress value={v} tone="amber" label={`${5 - i} stars`} /><span className="w-8 text-right">{v}%</span></div>)}</Stack></Card>}>
      <Pick options={["Most helpful", "Newest", "5 stars", "3 stars and below"]} />
      {people(4, 112).map((n, i) => <Card key={n}><div className="flex items-center gap-3"><Avatar name={n} size={34} /><div className="flex-1"><p className="text-sm font-semibold">{n}</p><p className="text-xs text-ink-600" aria-label={`${[5, 5, 4, 3][i]} of 5 stars`}>{"★".repeat([5, 5, 4, 3][i])}{"☆".repeat(5 - [5, 5, 4, 3][i])} · finished {[80, 100, 62, 24][i]}%</p></div></div><p className="mt-2 text-sm text-ink-700">{["Rotational motion finally makes sense. The short tricks save time in mocks.", "Best course in Hindi. Weekly tests are close to the real exam.", "Very good, but some notes come late.", "Teaching is fast. Better if you already know the basics."][i]}</p></Card>)}
    </Split>
  );
}
const Reviews = () => <Page title="Reviews" sub="JEE Physics crash course · only people who bought it can write one"><ReviewsBody /></Page>;
function Success() {
  return (
    <Page narrow title="Payment done">
      <Card><div className="flex flex-col items-center py-4 text-center"><CheckCircle2 className="h-14 w-14 text-emerald-600" aria-hidden /><p className="mt-3 font-display text-xl font-bold">You are in! 🎉</p><p className="text-sm text-ink-600">JEE Physics crash course is yours until December 2027.</p></div><KV cols={3} items={[["Paid", inr(2399)], ["Invoice", "INV-MKT-2026-48121"], ["Way", "UPI"]]} /><div className="mt-5 flex flex-wrap justify-center gap-2"><Button variant="primary" icon={Play} href={`${L}/learning/player`}>Start lesson 1</Button><Button href={`${L}/orders/invoice`}>See invoice</Button></div></Card>
      <Card title="Start well"><List icon={Calendar} items={[["Set 3 days a week", "People who do finish twice as often"], ["Join the learner group", "1,380 people"], ["You can ask for a refund until 27 December"]]} /></Card>
    </Page>
  );
}
function Failed() {
  return (
    <Page narrow title="Payment failed">
      <Card><div className="flex flex-col items-center py-4 text-center"><AlertTriangle className="h-14 w-14 text-amber-500" aria-hidden /><p className="mt-3 font-display text-xl font-bold">Your bank did not finish the payment</p><p className="max-w-md text-sm text-ink-600">You are not charged. If money has left your account, it comes back by itself in 3 to 5 days.</p><div className="mt-5 flex flex-wrap justify-center gap-2"><Button variant="primary" href={`${L}/checkout`}>Try again</Button><Button href={`${L}/help`}>Get help</Button></div></div></Card>
      <Card title="What often helps"><List icon={Check} items={[["Check your UPI limit for the day"], ["Try a card or net banking"], ["Your coupon is still saved"]]} /></Card>
    </Page>
  );
}
function Player() {
  const ls = ["Forces and free body diagrams", "Newton's first law", "Second law and pulleys", "Friction", "Circular motion", "Practice set 1"];
  const [n, setN] = useState(2);
  const [play, setPlay] = useState(false);
  const [done, setDone] = useState<Record<number, boolean>>({ 0: true, 1: true });
  const [tab, setTab] = useState("About");
  return (
    <Page title={ls[n]} sub={`JEE Physics crash course · Laws of motion · lesson ${n + 1} of ${ls.length}`}>
      <Split side={<Card title="Lessons" subtitle={`${Object.values(done).filter(Boolean).length} of ${ls.length} done`}><ul className="space-y-1">{ls.map((l, i) => <li key={l}><button type="button" aria-current={i === n} onClick={() => { setN(i); setPlay(false); }} className={cn("flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm", i === n ? "bg-brand-50 font-semibold text-brand-700" : "hover:bg-ink-50")}><span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold", done[i] ? "bg-emerald-500 text-white" : "bg-ink-100")}>{done[i] ? <Check className="h-3.5 w-3.5" aria-label="Done" /> : i + 1}</span><span className="flex-1">{l}</span><span className="text-xs text-ink-600">{12 + i * 3} min</span></button></li>)}</ul></Card>}>
        <div className="relative flex aspect-video items-center justify-center rounded-2xl bg-gradient-to-br from-ink-900 to-brand-800 text-white shadow-lift"><button type="button" aria-label={play ? "Pause" : "Play"} onClick={() => setPlay(!play)} className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 hover:bg-white/30">{play ? <Pause className="h-7 w-7" /> : <Play className="h-7 w-7" />}</button><div className="absolute inset-x-4 bottom-4"><div className="h-1.5 rounded-full bg-white/25"><div className="h-full w-1/3 rounded-full bg-white" /></div><p className="mt-1.5 text-xs">06:12 / {12 + n * 3}:40</p></div></div>
        <div className="flex flex-wrap justify-between gap-2"><Button icon={ChevronLeft} disabled={!n} onClick={() => setN(n - 1)}>Back</Button><div className="flex gap-2"><Button icon={Check} variant={done[n] ? "success" : "secondary"} onClick={() => setDone({ ...done, [n]: !done[n] })}>{done[n] ? "Done" : "Mark as done"}</Button><Button variant="primary" icon={ChevronRight} disabled={n === ls.length - 1} onClick={() => { setDone({ ...done, [n]: true }); setN(n + 1); }}>Next lesson</Button></div></div>
        <div className="flex gap-2">{["About", "Notes", "Ask Joy"].map((t) => <Button key={t} size="sm" variant={tab === t ? "primary" : "secondary"} onClick={() => setTab(t)}>{t}</Button>)}</div>
        {tab === "About" && <Card title="In this lesson"><p className="text-sm text-ink-700">Use F = ma for one body, two bodies and pulleys. Then solve 4 questions from past JEE papers.</p><div className="mt-3"><List icon={Download} items={[["Lesson notes", "PDF · 1.4 MB", <Button key="d" size="sm">Download</Button>], ["Formula sheet", "PDF · 300 KB", <Button key="d" size="sm">Download</Button>]]} /></div></Card>}
        {tab === "Notes" && <Card title="Note at 06:12"><Textarea aria-label="Note" placeholder="Write something to remember" /><div className="mt-2"><Do size="sm" label="Save note" done="Note saved" /></div></Card>}
        {tab === "Ask Joy" && <JoyChat height={360} placeholder="Ask about this lesson…" suggestions={["Explain pulleys again"]} initial={[{ from: "joy", text: "What part should we go over?" }]} />}
      </Split>
    </Page>
  );
}
const Mock = () => <Page title="Mock test 4" sub="Laws of motion · 6 questions · 12 minutes"><Quiz minutes={12} questions={SCIENCE_QUIZ} back={{ href: `${L}/learning`, label: "Back to my learning" }} /></Page>;
function Notes() {
  const [q, setQ] = useState("");
  const l = [["For pulleys, draw each body alone first", "Second law and pulleys · 06:12"], ["Friction is never more than μN", "Friction · 03:40"], ["HCF by prime factors is faster", "Class 10 Maths in Hindi · 11:05"]].filter((x) => x.join(" ").toLowerCase().includes(q.toLowerCase()));
  return <Page narrow title="My notes" sub="From all your courses" actions={<PrintButton label="Print" />}><SearchBox value={q} onChange={setQ} placeholder="Search my notes" />{l.map(([t, s]) => <Card key={t}><p className="text-sm font-medium">{t}</p><div className="mt-2 flex items-center justify-between"><p className="text-xs text-ink-600">{s}</p><Button size="sm" icon={Play} href={`${L}/learning/player`}>Go there</Button></div></Card>)}{!l.length && <p className="text-sm text-ink-600">No note has these words.</p>}</Page>;
}
export function VerifyBody() {
  const [id, setId] = useState("");
  const [res, setRes] = useState<boolean | null>(null);
  return (
    <Stack>
      <Card><form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); setRes(id.trim().toUpperCase() === "AGC-7K2P-91QX"); }}><Field label="Certificate number" hint="Try AGC-7K2P-91QX" className="min-w-[220px] flex-1"><Input required value={id} onChange={(e) => { setId(e.target.value); setRes(null); }} placeholder="AGC-XXXX-XXXX" /></Field><Button type="submit" variant="primary" className="mb-5 h-10">Check</Button></form></Card>
      {res === true && <Card className="animate-pop"><p className="flex items-center gap-2 font-display text-lg font-bold text-emerald-700"><BadgeCheck className="h-6 w-6" aria-hidden />This certificate is real</p><div className="mt-3"><KV cols={3} items={[["Name", "Kunal Patel"], ["Course", "Class 10 Maths in Hindi"], ["Teacher", "Ravi Kumar"], ["Finished", "12 December 2026"], ["Hours", "38"], ["Score", "86%"]]} /></div></Card>}
      {res === false && <Notice tone="red" icon={SearchX}>We have no certificate with this number. Check the letters and try again.</Notice>}
    </Stack>
  );
}
const Verify = () => <Page narrow title="Check a certificate" sub="Employers and colleges can check without signing in"><VerifyBody /></Page>;
function Invoice() {
  return (
    <Page title="Tax invoice" sub="JEE Physics crash course" actions={<PrintButton />}>
      <Paper org="Kwark Technologies Pvt. Ltd." line="Raipur, Chhattisgarh · GSTIN 22AAAAA0000A1Z5 (sample)" title="Tax invoice" no="INV-MKT-2026-48121">
        <KV cols={3} items={[["Bill to", "Kunal Patel"], ["State", "Chhattisgarh (22)"], ["Date", "20 December 2026"], ["Sold for", "Pathshala Academy"], ["SAC code", "999293"], ["Paid by", "UPI"]]} />
        <PaperTable head={["Details", "Amount"]} rows={[["JEE Physics crash course, 1 year", inr(2999)], ["Coupon NEWYEAR27", `− ${inr(600)}`], ["Taxable value", "₹2,033.05"], ["CGST 9%", "₹182.97"], ["SGST 9%", "₹182.98"]]} total={["Total, with tax", inr(2399)]} />
        <p className="text-xs text-ink-600">Made by computer. No signature is needed.</p>
      </Paper>
    </Page>
  );
}
function Refund() {
  return (
    <Page narrow title="Refund status" sub="Drawing and sketching basics · ₹699">
      <Card><Timeline items={[{ time: "9 Oct", title: "You asked for a refund", sub: "Reason: not what I expected", tone: "green" }, { time: "10 Oct", title: "Approved", sub: "You had watched 6% of the course", tone: "green" }, { time: "11 Oct", title: "Sent to your bank", tone: "green" }, { time: "14 Oct", title: "₹699 is in your UPI account", sub: "Bank number 6284 1190 2231", tone: "green" }]} /></Card>
      <Card title="Refund rules"><List icon={Check} items={[["Ask within 7 days of buying"], ["Less than 20% of the course watched"], ["Money goes back the way you paid"]]} /></Card>
    </Page>
  );
}
function EventPage() {
  return (
    <Page title="JEE 2027: last 100 days strategy" sub="By Pathshala Academy">
      <Split side={<Card><p className="font-display text-2xl font-bold">{inr(99)}</p><List icon={Calendar} items={[["Sunday 10 January", "6 pm to 7:30 pm"], ["Online", "Link comes a day before"], ["1,240 people are going", "760 seats left"]]} /><Button full className="mt-3" variant="primary" href={`${L}/events/ticket`}>Book my seat</Button></Card>}>
        <div className="flex aspect-[21/9] items-center justify-center rounded-2xl bg-brand-gradient text-6xl shadow-lift" aria-hidden>🎯</div>
        <Card title="What we will do"><Timeline items={[{ time: "6:00", title: "Which chapters give the most marks" }, { time: "6:30", title: "A day-by-day plan for 100 days" }, { time: "7:00", title: "Your questions" }]} /></Card>
        <Card title="Speaker"><Person name={people(3, 101)[0]} sub="Physics teacher for 14 years · 200+ students in IITs" size={48} /></Card>
      </Split>
    </Page>
  );
}
function Ticket() {
  return (
    <Page narrow title="My ticket" actions={<PrintButton label="Print" />}>
      <div className="overflow-hidden rounded-3xl bg-white shadow-lift ring-1 ring-ink-200/60"><div className="bg-brand-gradient p-5 text-white"><p className="text-xs font-semibold text-white/80">Pathshala Academy</p><p className="font-display text-xl font-bold">JEE 2027: last 100 days strategy</p></div><div className="flex flex-wrap items-center gap-6 border-t-2 border-dashed border-ink-200 p-5"><QrCode className="h-28 w-28" aria-label="Ticket QR code" /><KV items={[["Name", "Kunal Patel"], ["Ticket", "EV-2201-0418"], ["When", "Sun 10 January, 6 pm"], ["Where", "Online"]]} /></div></div>
      <div className="flex flex-wrap gap-2 print:hidden"><Button icon={Calendar}>Add to calendar</Button><Button icon={Share2}>Send to a friend</Button></div>
      <Notice icon={MapPin}>The join button shows here 10 minutes before the start.</Notice>
    </Page>
  );
}
function Wishlist() {
  const [l, setL] = useState([3, 4, 7]);
  return (
    <Page title="Wishlist" sub="We tell you when a price drops">
      {l.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{l.map((i) => <div key={i} className="flex flex-col gap-2"><CourseCard c={COURSES[i]} i={i} href={`${L}/course`} /><div className="flex gap-2"><Button size="sm" full variant="primary" href={`${L}/checkout`}>Buy</Button><Button size="sm" icon={Trash2} aria-label={`Remove ${COURSES[i].title}`} onClick={() => setL(l.filter((x) => x !== i))} /></div></div>)}</div> : <Card><div className="py-6 text-center"><p className="text-sm text-ink-600">Nothing saved yet.</p><Button className="mt-3" variant="primary" href={L}>Find a course</Button></div></Card>}
    </Page>
  );
}
function Preferences() {
  return (
    <Page narrow title="Preferences" sub="Helps us pick better courses for you">
      <Card title="About you"><Form submit="Save" done="Saved" fields={[{ label: "Name", defaultValue: "Kunal Patel" }, { label: "Email", type: "email", defaultValue: "kunal@example.com" }, { label: "I am in", type: "select", options: ["Class 12", "College", "Working"] }, { label: "Goal", type: "select", options: ["JEE", "NEET", "Coding", "Better English"] }]} /></Card>
      <Card title="Tell me about"><Toggle defaultOn label="Price drops on my wishlist" /><Toggle defaultOn label="New lessons in my courses" /><Toggle label="Offers" /></Card>
      <Card title="Money and privacy"><List icon={Lock} items={[["Saved UPI", "kunal@upi", <Do key="r" size="sm" label="Remove" done="UPI removed" />], ["Delete my account", "Courses and certificates are removed too", <FormModal key="d" label="Delete" size="sm" variant="danger" title="Delete your account?" subtitle="This cannot be undone" submit="Delete my account" done="We sent a code to confirm" fields={[{ label: "Type DELETE", required: true, full: true }]} />]]} /></Card>
      <Joy title="Why you see these courses">You follow JEE and finish Physics lessons the fastest. We never use your messages to pick courses.</Joy>
    </Page>
  );
}
export const pages: Record<string, ComponentType> = {
  "course/provider": Provider, "course/reviews": Reviews, "checkout/success": Success, "checkout/failed": Failed, "learning/player": Player, "learning/quiz": Mock, "learning/notes": Notes,
  "certificates/verify": Verify, "orders/invoice": Invoice, "orders/refund": Refund, "events/event": EventPage, "events/ticket": Ticket, "account/wishlist": Wishlist, "account/preferences": Preferences,
};
