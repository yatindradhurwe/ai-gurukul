"use client";

import { useState, type ComponentType } from "react";
import { Bell, Calendar, CreditCard, Download, Heart, Minus, Play, Plus, QrCode, ShoppingCart, Smartphone, Star, Trash2, Truck } from "lucide-react";
import { Badge, Button, Card, ConfirmButton, Field, FormFields, Grid, Joy, KV, Notice, Segmented, Stack, Stat, Stats, Timeline, Toggle, cn, inr, useToast } from "@ai-gurukul/ui-components/ui";
import { BarsChart } from "@ai-gurukul/ui-components/charts";
import { Decide, Do, Form, List, MonthCalendar, Page, Pick, PrintButton, Table, Thread } from "@ai-gurukul/ui-components/kit";
import { FeeReceipt, HOLIDAYS, ReportCard } from "@ai-gurukul/ui-components/shared/papers";

const P = "/parent";

const Report = () => <Page narrow title="Report card" sub="Priya · Half-yearly" actions={<PrintButton />}><ReportCard /><Card title="Next step"><p className="text-sm text-ink-700">You can sign here instead of on paper.</p><div className="mt-3"><Do variant="primary" label="I have seen this report" done="Signed. The class teacher was told." /></div></Card></Page>;
function Homework() {
  return (
    <Page narrow title="Homework" sub="What Priya has to do, and what is done">
      <Stats cols={3}><Stat label="To do" value="2" tone="warn" /><Stat label="Done this month" value="17 / 18" /><Stat label="Average" value="8.4 / 10" /></Stats>
      <Card title="To do"><List items={[["Science · Ch 8 numericals", "Due tomorrow · about 25 minutes", "Pending"], ["Maths · Exercise 7.2", "Due 23 December · about 30 minutes", "Pending"]]} /></Card>
      <Card title="Checked"><List items={[["English · Letter writing", "“Lovely handwriting.” Mrs. Patel", "8 / 10"], ["Science · Motion graphs", "“Very neat.” Mr. Sharma", "9 / 10"]]} tone="green" /></Card>
      <Joy title="How you can help">Ask Priya to explain the third law with a balloon. You do not need to know the answer. Just listen.</Joy>
    </Page>
  );
}
function Talk() {
  return (
    <Page narrow title="Talk about it" sub="Small questions to ask at dinner. They change every week.">
      {[["What was the funniest thing in class today?", "Easy start"], ["Why does a balloon fly when you let it go?", "She learnt this in Science"], ["Which part of Maths feels hard right now?", "Triangles took longer this week"], ["Who did you help today?", "Her teacher says she helps others"]].map(([q, s]) => <Card key={q}><p className="font-display text-base font-bold">{q}</p><p className="mt-1 text-xs text-ink-600">{s}</p></Card>)}
      <Toggle defaultOn label="Send me one question every evening" sub="WhatsApp, 7:30 pm" />
    </Page>
  );
}
const Receipt = () => <Page narrow title="Receipt" sub="Also sent on WhatsApp" actions={<PrintButton />}><FeeReceipt term1 /></Page>;
function PayHistory() {
  return (
    <Page narrow title="Payment history" sub="Priya and Aarav · 2026-27" actions={<Button icon={Download}>For income tax</Button>}>
      <Stats cols={3}><Stat label="Paid this year" value="₹40,500" /><Stat label="Due" value="₹20,400" note="by 15 Jan" tone="warn" /><Stat label="Can be used for 80C" value="₹34,000" note="tuition only" /></Stats>
      <Card><Table right={[2]} badge={[3]} href={() => `${P}/fees/receipt`} head={["For", "Date", "Amount", "Status"]} rows={[["Hostel and mess, December · Priya", "2 Dec", "₹6,500", "Paid"], ["Term 1 tuition · Priya", "12 Jul", "₹18,000", "Paid"], ["Term 1 tuition · Aarav", "12 Jul", "₹16,000", "Paid"]]} /></Card>
    </Page>
  );
}
function FeePlan() {
  return (
    <Page narrow title="Fee plan" sub="All dates for the year, so there are no surprises">
      <Card><Timeline items={[{ time: "12 July", title: "Term 1 · ₹34,000", sub: "Paid", tone: "green" }, { time: "15 January", title: "Term 2 and transport · ₹20,400", sub: "Due in 25 days", tone: "amber" }, { time: "5 February", title: "Transport · ₹2,400" }, { time: "5 March", title: "Transport · ₹2,400" }]} /></Card>
      <Card title="Make it easy"><Toggle label="Pay by itself on the due date" sub="From your UPI. We tell you 3 days before." /><Toggle defaultOn label="Remind me a week before" /></Card>
      <Card title="Need more time?"><Form submit="Ask the school" done="Request sent to the school" fields={[{ label: "I would like to", type: "select", options: ["Pay in 2 parts", "Pay in 3 parts", "Pay later"] }, { label: "First payment", type: "date" }, { label: "Reason", type: "textarea" }]} /></Card>
    </Page>
  );
}
const Chat = () => <Page narrow title="Message teacher" sub="Mr. Sharma usually replies after 4 pm"><Thread who="Rohit Sharma" sub="Science · class teacher of 9-A" initial={[["me", "Namaste sir. Priya finds the third law hard. How can I help at home?", "Yesterday, 6:10 pm"], ["them", "Namaste! Try the balloon activity. Let it go and ask her which way the air goes.", "Yesterday, 7:02 pm"], ["me", "Thank you, we will do it today.", "7:05 pm"]]} /></Page>;
function BookPtm() {
  const [t, setT] = useState<string | null>(null);
  const { toast } = useToast();
  return (
    <Page narrow title="Book PTM" sub="Saturday 26 December">
      <Card title="Teacher"><Pick options={["Mr. Sharma · Science", "Mrs. Verma · Maths", "Mrs. Patel · English"]} /></Card>
      <Card title="Choose a time"><div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{["10:00", "10:15", "10:30", "10:45", "11:00", "11:15", "11:30", "11:45"].map((s, i) => <button key={s} type="button" disabled={i % 3 === 0} aria-pressed={t === s} onClick={() => setT(s)} className={cn("rounded-xl border py-2.5 text-sm font-semibold disabled:bg-ink-50 disabled:text-ink-400 disabled:line-through", t === s ? "border-transparent bg-brand-gradient text-white" : "border-ink-200 bg-white hover:border-brand-400")}>{s}</button>)}</div></Card>
      <Card><FormFields fields={[{ label: "How", type: "select", options: ["At school, Room 9-B", "Video call"] }, { label: "Language", type: "select", options: ["Hindi", "English", "Chhattisgarhi"] }, { label: "I want to talk about", type: "textarea" }]} /><Button full className="mt-4" variant="primary" disabled={!t} onClick={() => toast(`Booked for ${t}. Added to your calendar.`)}>{t ? `Book ${t}` : "Choose a time first"}</Button></Card>
    </Page>
  );
}
function Leave() {
  return (
    <Page narrow title="Apply for leave" sub="The class teacher replies in the app">
      <Card><Form submit="Send to teacher" done="Leave request sent" fields={[{ label: "Child", type: "select", options: ["Priya · 9-B", "Aarav · 6-A"] }, { label: "Reason", type: "select", options: ["Not well", "Family function", "Travel", "Other"] }, { label: "From", type: "date", required: true }, { label: "To", type: "date", required: true }, { label: "Note", type: "textarea" }, { label: "Doctor's paper (if you have it)", type: "file" }]} /></Card>
      <Card title="Before"><List items={[["8–10 October", "Fever", "Approved"], ["18 August", "Family function", "Approved"]]} /></Card>
    </Page>
  );
}
const Cal = () => <Page title="Calendar" sub="Holidays, exams and meetings" actions={<Button icon={Calendar}>Add to my phone</Button>}><MonthCalendar title="January 2027" offset={4} events={{ ...HOLIDAYS, 8: [["Project due", "violet"]], 15: [["Fee due", "red"]], 16: [["Sports day", "green"]] }} /></Page>;
function BusHistory() {
  return (
    <Page narrow title="Trip history" sub="Priya · Route 1">
      <Stats cols={3}><Stat label="On time" value="95%" tone="up" /><Stat label="Late days" value="2" note="this month" /><Stat label="Missed the bus" value="0" /></Stats>
      <Card><Table badge={[4]} head={["Day", "Got on", "At school", "Home stop", "Status"]} rows={[["21 Dec", "7:41", "7:56", "—", "On time"], ["19 Dec", "7:39", "7:55", "3:06", "On time"], ["18 Dec", "7:52", "8:09", "3:08", "Delayed"], ["17 Dec", "7:40", "7:56", "3:04", "On time"], ["16 Dec", "7:38", "7:54", "3:05", "On time"]]} /></Card>
    </Page>
  );
}
function BusAlerts() {
  return (
    <Page narrow title="Bus alerts" sub="Choose when we tell you">
      <Card><div className="divide-y divide-ink-100"><Toggle defaultOn label="Bus is near our stop" sub="5 minutes before" /><Toggle defaultOn label="Priya got on the bus" /><Toggle defaultOn label="Priya reached school" /><Toggle defaultOn label="Bus is late by 10 minutes" /><Toggle label="Bus goes over the speed limit" /></div></Card>
      <Card title="Who can pick up Priya"><List items={[["Sunita Sahu", "Mother", "Active"], ["Ramesh Sahu", "Father", "Active"], ["Geeta Sahu", "Grandmother", "Active"]]} /></Card>
      <Card title="Today"><List icon={Bell} items={[["Priya reached school", "7:56 am"], ["Priya got on the bus", "7:41 am"], ["Bus is 5 minutes away", "7:36 am"]]} /></Card>
    </Page>
  );
}
function Visit() {
  return (
    <Page narrow title="Plan a visit" sub="Visiting hours are 4 to 6 pm">
      <Card><Form submit="Ask for a visit" done="Visit booked · show the QR code at the gate" fields={[{ label: "Day", type: "date", required: true }, { label: "Time", type: "select", options: ["4:00 pm", "4:30 pm", "5:00 pm"] }, { label: "Who is coming", type: "select", options: ["Me", "Me and father", "Grandmother"] }, { label: "Bringing", placeholder: "e.g. home food, books" }]} /></Card>
      <Card title="Your next visit"><div className="flex items-center gap-4"><QrCode className="h-20 w-20" aria-label="Gate QR code" /><KV cols={1} items={[["When", "Sunday 3 January, 4:30 pm"], ["Who", "Sunita and Ramesh Sahu"]]} /></div></Card>
    </Page>
  );
}
function OutPass() {
  return (
    <Page narrow title="Out-pass" sub="Priya wants to come home for the weekend">
      <Card><KV items={[["Going to", "Home, Bhilai"], ["Leaves", "Saturday 26 December, 10 am"], ["Comes back", "Sunday 27 December, 6 pm"], ["Reason", "Weekend home"]]} /><Field label="Who will pick her up" className="mt-4"><Pick options={["Me", "Father", "She takes the bus"]} /></Field><div className="mt-4"><Decide /></div></Card>
      <Card title="What happens next"><Timeline items={[{ time: "20 Dec", title: "Priya asked", tone: "green" }, { time: "Now", title: "You decide", tone: "amber" }, { time: "Then", title: "Warden approves" }, { time: "26 Dec", title: "You get a message when she leaves the gate" }]} /></Card>
    </Page>
  );
}
function Product() {
  const [size, setSize] = useState("M");
  const [n, setN] = useState(1);
  const { toast } = useToast();
  return (
    <Page title="KV winter blazer" sub="By Ganesh Uniforms · checked for KV Durg">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex aspect-square max-h-[420px] w-full items-center justify-center rounded-2xl bg-sky-100 text-8xl" aria-hidden>🧥</div>
        <Stack>
          <p><span className="font-display text-2xl font-bold">{inr(1450)}</span><span className="ml-2 text-xs text-ink-600">with GST</span></p>
          <p className="flex items-center gap-1 text-sm"><Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden /><b>4.6</b> · 214 reviews</p>
          <Field label="Size · Priya's size is M"><Segmented label="Size" options={["S", "M", "L", "XL", "XXL"]} value={size} onChange={setSize} /></Field>
          <div className="flex items-center gap-3"><Button aria-label="Less" icon={Minus} disabled={n === 1} onClick={() => setN(n - 1)} /><b className="w-6 text-center" aria-live="polite">{n}</b><Button aria-label="More" icon={Plus} onClick={() => setN(n + 1)} /></div>
          <div className="flex flex-wrap gap-2"><Button icon={ShoppingCart} onClick={() => toast(`${n} × size ${size} added to cart`)}>Add to cart</Button><Button variant="primary" href={`${P}/shop/cart`}>Buy now · {inr(1450 * n)}</Button></div>
          <Card title="Size guide"><Table head={["Size", "Chest", "Age"]} rows={[["S", "32 in", "10–12"], ["M", "34 in", "13–14"], ["L", "36 in", "15–16"], ["XL", "38 in", "17+"]]} /></Card>
          <Notice tone="green" icon={Truck}>Reaches you by Thursday 24 December. Change the size free within 7 days.</Notice>
        </Stack>
      </div>
      <Card title="What parents say"><List items={[["Anita D. ★★★★★", "Warm and the logo is correct. Size M fits my 13-year-old."], ["Rakesh S. ★★★★", "Good cloth. Came one day late."]]} /></Card>
    </Page>
  );
}
function Cart() {
  const [items, setItems] = useState([["KV winter blazer · M", 1450, 1, "🧥"], ["Geometry box", 180, 2, "📐"]] as [string, number, number, string][]);
  const [done, setDone] = useState(false);
  const sub = items.reduce((a, x) => a + x[1] * x[2], 0), ship = sub >= 999 || !sub ? 0 : 60;
  if (done) return <Page narrow title="Order placed 🎉" sub="PS-48160 · you will get updates on WhatsApp"><Card><KV items={[["Paid", inr(sub + ship)], ["Reaches you", "Thursday 24 December"], ["Deliver to", "Home, Power House, Bhilai"], ["Paid with", "UPI"]]} /><div className="mt-4 flex gap-2"><Button variant="primary" href={`${P}/shop/order`}>Track order</Button><Button href={`${P}/shop`}>Shop more</Button></div></Card></Page>;
  return (
    <Page narrow title="Cart" sub={`${items.length} ${items.length === 1 ? "item" : "items"}`}>
      <Card>{items.length ? <ul className="divide-y divide-ink-100">{items.map(([t, v, n, e], i) => <li key={t} className="flex flex-wrap items-center gap-3 py-3"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink-50 text-2xl" aria-hidden>{e}</span><div className="min-w-[200px] flex-1"><p className="text-sm font-semibold">{t}</p><p className="text-xs text-ink-600">{inr(v)} each</p></div><div className="flex items-center gap-1.5"><Button size="sm" icon={Minus} aria-label={`One less ${t}`} disabled={n === 1} onClick={() => setItems(items.map((x, k) => k === i ? [x[0], x[1], x[2] - 1, x[3]] : x))} /><b className="w-5 text-center text-sm">{n}</b><Button size="sm" icon={Plus} aria-label={`One more ${t}`} onClick={() => setItems(items.map((x, k) => k === i ? [x[0], x[1], x[2] + 1, x[3]] : x))} /></div><b className="w-16 text-right text-sm">{inr(v * n)}</b><Button size="sm" variant="ghost" icon={Trash2} aria-label={`Remove ${t}`} onClick={() => setItems(items.filter((_, k) => k !== i))} /></li>)}</ul> : <p className="py-6 text-center text-sm text-ink-600">Your cart is empty.</p>}</Card>
      {items.length > 0 && <>
        <Card title="Deliver to"><div className="grid gap-2 sm:grid-cols-2">{[["Home", "Near Power House, Bhilai 490001"], ["School", "KV Durg office. Priya picks it up."]].map(([t, s], i) => <label key={t} className="cursor-pointer rounded-xl border-2 border-ink-200 p-3 text-sm has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50"><input type="radio" name="to" defaultChecked={!i} className="mr-2 accent-brand-600" /><b>{t}</b><p className="mt-1 text-xs text-ink-600">{s}</p></label>)}</div></Card>
        <Card title="To pay"><div className="space-y-2 text-sm"><p className="flex justify-between"><span>Items</span><span>{inr(sub)}</span></p><p className="flex justify-between"><span>Delivery</span><span>{ship ? inr(ship) : "Free"}</span></p><p className="flex justify-between border-t border-ink-100 pt-2 text-base font-bold"><span>Total</span><span>{inr(sub + ship)}</span></p></div><Button full size="lg" className="mt-4" variant="primary" icon={CreditCard} onClick={() => setDone(true)}>Pay {inr(sub + ship)}</Button></Card>
      </>}
    </Page>
  );
}
function Order() {
  return (
    <Page narrow title="Track order" sub="PS-48131 · Class 9 practice papers">
      <Card><Timeline items={[{ time: "19 Dec, 8:10 pm", title: "Order placed", tone: "green" }, { time: "20 Dec, 11:00 am", title: "Packed by Navneet Books CG", tone: "green" }, { time: "21 Dec, 9:20 am", title: "On the way · reached Durg", tone: "amber" }, { time: "23 Dec", title: "At your home" }]} /></Card>
      <Card title="Order"><KV items={[["Item", "Class 9 practice papers × 1"], ["Paid", "₹320 by UPI"], ["Deliver to", "Home, Bhilai"], ["Courier number", "SR-8841-2207"]]} /><div className="mt-4 flex flex-wrap gap-2"><Button href={`${P}/shop/return`}>Return or exchange</Button><ConfirmButton label="Cancel order" variant="danger" danger title="Cancel this order?" text="₹320 comes back to your UPI in 3 to 5 days." confirm="Cancel order" done="Order cancelled" /></div></Card>
    </Page>
  );
}
function Return() {
  return (
    <Page narrow title="Return or exchange" sub="Free within 7 days">
      <Card><Form submit="Book pick-up" done="Pick-up booked for tomorrow, 10 am to 1 pm" fields={[{ label: "Item", type: "select", options: ["School shoes, size 5", "KV summer shirt"], full: true }, { label: "I want", type: "select", options: ["Another size", "Money back"] }, { label: "New size", type: "select", options: ["6", "4", "7"] }, { label: "What is wrong?", type: "select", options: ["Too small", "Too big", "Damaged", "Not what I ordered"], full: true }, { label: "Photo", type: "file" }]} /></Card>
      <Card title="Now running"><Timeline items={[{ time: "20 Dec", title: "You asked for size 6", tone: "green" }, { time: "Tomorrow", title: "Courier takes the old pair", tone: "amber" }, { time: "24 Dec", title: "New pair comes" }]} /></Card>
    </Page>
  );
}
function Post() {
  return (
    <Page narrow title="Newton's laws with toy cars" sub="By Priya · 14 December">
      <div className="flex aspect-video items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-400 text-white shadow-lift"><Button variant="glass" size="lg" icon={Play}>Play · 1:48</Button></div>
      <Card><div className="flex flex-wrap items-center gap-3"><Do icon={Heart} label="Send love" done="Priya will see your heart ❤️" /><Button icon={Download}>Save to phone</Button><p className="text-sm text-ink-600">48 likes · 214 views</p></div></Card>
      <Card title="What her teacher said"><p className="text-sm">“Priya explained a hard idea with simple toys. Very creative.” Mr. Sharma</p></Card>
      <Card title="Who can see it"><Toggle defaultOn label="Her school" sub="Classes 8 and 9" /><Toggle label="Other schools" /></Card>
    </Page>
  );
}
function Apps() {
  const apps = [["AI Gurukul", 74, "Study"], ["YouTube", 28, "Video"], ["WhatsApp", 16, "Talk"], ["Ludo King", 12, "Game"]] as const;
  const [lim, setLim] = useState<Record<string, number>>({ "AI Gurukul": 0, YouTube: 45, WhatsApp: 30, "Ludo King": 20 });
  return (
    <Page narrow title="Apps and time" sub="Set a daily limit for each app on Priya's phone">
      <Card>{apps.map(([a, m, k]) => <div key={a} className="border-b border-ink-100 py-3 last:border-0"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50"><Smartphone className="h-4 w-4 text-brand-600" aria-hidden /></span><div className="flex-1"><p className="text-sm font-semibold">{a}</p><p className="text-xs text-ink-600">{k} · {m} min today</p></div><Badge tone={lim[a] && m > lim[a] ? "red" : "gray"}>{lim[a] ? `${lim[a]} min a day` : "No limit"}</Badge></div>{k !== "Study" && <input type="range" aria-label={`Daily limit for ${a}`} min={0} max={120} step={5} value={lim[a]} onChange={(e) => setLim({ ...lim, [a]: Number(e.target.value) })} className="mt-2 w-full accent-brand-600" />}</div>)}<div className="mt-3"><Do full variant="primary" label="Save limits" done="Limits saved on Priya's phone" /></div></Card>
      <Card title="Study minutes each day"><BarsChart height={180} x="d" data={["Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon"].map((d, i) => ({ d, v: [74, 80, 58, 70, 95, 40, 74][i] }))} series={[{ key: "v", label: "Minutes" }]} /></Card>
      <Joy title="A gentle idea">Tell Priya why you set a limit before you do it. Children keep limits better when they help choose them.</Joy>
    </Page>
  );
}
function ConsentHistory() {
  return (
    <Page narrow title="Consent history" sub="Every yes and no, with date and name" actions={<Button icon={Download}>Download</Button>}>
      <Card><Table badge={[2]} head={["What", "When", "Choice", "By"]} rows={[["Joy AI tutor", "2 Sep 2026", "Approved", "Sunita Sahu"], ["Show posts to other schools", "2 Sep 2026", "Rejected", "Sunita Sahu"], ["Face attendance", "4 Apr 2026", "Approved", "Sunita Sahu"], ["Attention tracking", "4 Apr 2026", "Approved", "Ramesh Sahu"], ["Bus location", "4 Apr 2026", "Approved", "Sunita Sahu"]]} /></Card>
    </Page>
  );
}
function Data() {
  return (
    <Page narrow title="Your data" sub="What the school keeps about Priya, and your rights">
      <Card><Table pageSize={8} head={["What", "Why", "Kept for"]} rows={[["Name, birth date, address", "School records", "Until she leaves"], ["Marks", "Report cards", "10 years"], ["Face template", "Attendance", "Until you say no"], ["Attention scores", "Progress", "1 year"], ["Bus trips", "Safety", "90 days"]]} /></Card>
      <Grid cols={2}><Card title="Get a copy"><p className="mb-3 text-sm text-ink-700">We send a file to your email within 2 days.</p><Do icon={Download} label="Ask for a copy" done="Request sent · DR-3304" /></Card><Card title="Delete data"><p className="mb-3 text-sm text-ink-700">Some records, like marks, must be kept by law.</p><ConfirmButton label="Ask to delete" variant="danger" danger title="Ask the school to delete data?" text="The school replies within 15 days. Face templates are deleted within 1 hour." confirm="Send request" done="Request sent · DR-3305" /></Card></Grid>
      <Card title="Something is wrong?"><Form submit="Ask to correct" done="Sent to the school" fields={[{ label: "What is wrong", type: "select", options: ["Name", "Birth date", "Address", "Phone"] }, { label: "Correct value", required: true }]} /></Card>
    </Page>
  );
}
export const pages: Record<string, ComponentType> = {
  "progress/report": Report, "progress/homework": Homework, "progress/talk": Talk, "fees/receipt": Receipt, "fees/history": PayHistory, "fees/schedule": FeePlan,
  "notices/chat": Chat, "notices/ptm": BookPtm, "notices/leave": Leave, "notices/calendar": Cal, "bus/history": BusHistory, "bus/alerts": BusAlerts,
  "hostel/visit": Visit, "hostel/out-pass": OutPass, "shop/product": Product, "shop/cart": Cart, "shop/order": Order, "shop/return": Return,
  "posts/post": Post, "focus/apps": Apps, "consent/history": ConsentHistory, "consent/data": Data,
};
