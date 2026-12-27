"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { AlertCircle, Bell, Bus, Calendar, Check, ChevronRight, CreditCard, Download, Eye, Heart, Lock, Minus, Moon, Package, Phone, Play, Plus, RotateCcw, ShoppingBag, ShoppingCart, Smartphone, Star, Stethoscope, Truck, Utensils } from "lucide-react";
import { Badge, Button, Card, Chips, Field, Hero, Input, Joy, KV, Modal, Notice, Progress, Rows, Segmented, Select, Stat, Stats, Tabs, Textarea, Timeline, Toggle, cn, inr, useToast } from "@ai-gurukul/ui-components/ui";
import { BarsChart, LinesChart } from "@ai-gurukul/ui-components/charts";

import { BusMap, statusTone } from "@ai-gurukul/ui-components/shared/widgets";

function Page({ title, subtitle, children, action, hero }: { title: string; subtitle?: string; children: ReactNode; action?: ReactNode; hero?: { emoji: string; text: string } }) {
  return (
    <div className="mx-auto max-w-3xl space-y-3 md:space-y-4">
      {hero ? (
        <Hero eyebrow={subtitle} title={title} subtitle={hero.text} emoji={hero.emoji} actions={action} />
      ) : (
        <div className="flex items-end justify-between gap-3"><div><span aria-hidden className="mb-2 block h-1 w-10 rounded-full bg-brand-gradient" /><h1 className="font-display text-xl font-bold md:text-2xl">{title}</h1>{subtitle && <p className="mt-0.5 text-sm text-ink-600">{subtitle}</p>}</div>{action}</div>
      )}
      {children}
    </div>
  );
}

function ChildSwitch() {
  const [c, setC] = useState("Priya");
  return <Segmented label="Child" options={["Priya", "Aarav"]} value={c} onChange={setC} />;
}

function Sponsored({ brand, text, color }: { brand: string; text: string; color: string }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-ink-200 bg-white p-3">
      <div className={cn("h-16 w-20 shrink-0 rounded-lg", color)} aria-hidden />
      <div className="min-w-0 flex-1"><p className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">Sponsored</p><p className="font-semibold text-ink-900">{brand}</p><p className="truncate text-sm text-ink-600">{text}</p></div>
      <Button size="sm" href="/parent/shop">Shop</Button>
    </div>
  );
}

/* ------------------------------------------------------------------ Home */
function Home() {
  return (
    <Page title="Namaste, Sunita 🙏" subtitle="Monday 21 December" hero={{ emoji: "💞", text: "Priya is in school today and on a 12-day study streak." }} action={<ChildSwitch />}>
      <Notice tone="amber" icon={AlertCircle}><b>Term 2 fee ₹18,000 is due on 15 January.</b> <Link href="/parent/fees" className="ml-1 font-semibold underline">Pay now</Link></Notice>
      <Card>
        <div className="flex items-center gap-4"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-orange-400 font-display text-lg font-bold text-orange-950 shadow-md">PS</span><div><p className="font-semibold">Priya Sahu</p><p className="text-sm text-ink-600">Class 9-B · KV Durg · Roll 23</p></div><Badge tone="green" className="ml-auto">In school</Badge></div>
        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          {[["Present today", "Yes · 7:58"], ["Attendance", "94%"], ["Last test", "16/20"]].map(([k, v]) => <div key={k} className="rounded-xl bg-brand-50 p-2.5"><p className="text-xs text-ink-600">{k}</p><p className="font-display text-sm font-bold text-brand-800 sm:text-base">{v}</p></div>)}
        </div>
      </Card>
      <Card title="Bus" action={<Badge tone="green">On time</Badge>}><div className="flex items-center gap-3"><Bus className="h-5 w-5 text-ink-600" /><p className="text-sm">Afternoon drop: <b>3:05 pm</b> at Power House stop</p><ChevronRight className="ml-auto h-4 w-4 text-ink-500" /></div></Card>
      <Joy title="This week for Priya">Priya studied <b>5 h 20 m</b> on the app and kept a 12-day streak. She is strong in English and needs practice in <b>Newton&apos;s third law</b>. Her teacher says she asks good questions in class.</Joy>
      <Card title="Today">
        <Timeline items={[{ time: "7:41", title: "Boarded bus CG-07-1234", tone: "green" }, { time: "7:58", title: "Reached school, marked present", tone: "green" }, { time: "11:40", title: "Science quiz: 4 of 5 correct" }, { time: "Tonight", title: "Homework: Ch 8 numericals" }]} />
      </Card>
      <Sponsored brand="Ganesh Uniforms" text="Winter blazers for Classes 1–12" color="bg-sky-100" />
    </Page>
  );
}

/* ------------------------------------------------------------------ Progress */
function ProgressScreen() {
  return (
    <Page title="Progress" subtitle="Priya · Class 9-B" action={<ChildSwitch />}>
      <Stats cols={4}><Stat label="Overall" value="A2" /><Stat label="Class rank" value="#5" tone="up" note="up 3" /><Stat label="Attendance" value="94%" /><Stat label="Study time" value="5 h 20 m" note="this week" /></Stats>
      <Card title="Marks over time"><LinesChart x="t" domain={[40, 100]} data={["UT1", "UT2", "Half-yearly", "UT3"].map((t, i) => ({ t, Science: [68, 72, 80, 80][i], Maths: [55, 60, 72, 65][i], English: [78, 80, 88, 85][i] }))} series={["Science", "Maths", "English"].map((k) => ({ key: k, label: k }))} /></Card>
      <Card title="Topics to practise"><div className="space-y-3">{[["Newton's third law", 42], ["Triangles: congruence", 51], ["Sanskrit grammar", 55]].map(([t, v]) => <div key={t as string}><div className="mb-1 flex justify-between text-sm"><span>{t}</span><span>{v}%</span></div><Progress value={v as number} tone="amber" label={t as string} /></div>)}</div></Card>
      <Card title="Attention in class" subtitle="From the classroom camera · only you see this" action={<Eye className="h-4 w-4 text-ink-500" />}>
        <BarsChart x="d" height={180} data={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => ({ d, v: [88, 84, 91, 79, 86, 82][i] }))} series={[{ key: "v", label: "Attention %" }]} />
        <p className="mt-2 text-sm text-ink-700">Priya was most attentive in Science and English. Attention dips after lunch, which is normal for her class.</p>
      </Card>
      <Button full icon={Download} href="/parent/progress/report">Download progress report</Button>
    </Page>
  );
}

/* ------------------------------------------------------------------ Fees */
function Fees() {
  const [pay, setPay] = useState(false);
  const [method, setMethod] = useState("UPI");
  const { toast } = useToast();
  return (
    <Page title="Fees" subtitle="Priya and Aarav">
      <Card>
        <p className="text-sm text-ink-600">Total due</p><p className="font-display text-3xl font-semibold">₹20,400</p><p className="text-sm text-ink-600">by 15 January 2027</p>
        <div className="mt-4 space-y-2 text-sm">{[["Priya · Term 2 tuition", 18000], ["Priya · Transport, January", 1200], ["Aarav · Transport, January", 1200]].map(([t, v]) => <div key={t as string} className="flex justify-between"><span>{t}</span><span className="font-medium">{inr(v as number)}</span></div>)}</div>
        <Button variant="primary" full size="lg" className="mt-5" icon={CreditCard} onClick={() => setPay(true)}>Pay ₹20,400</Button>
      </Card>
      <Card title="Receipts"><Rows items={[["Term 1 tuition · Priya", "Paid 12 Jul · UPI", 18000], ["Term 1 tuition · Aarav", "Paid 12 Jul · UPI", 16000], ["Hostel and mess, Dec · Priya", "Paid 2 Dec · Card", 6500]].map(([t, s, v]) => ({ title: t as string, sub: s as string, href: "/parent/fees/receipt", right: <span className="flex items-center gap-2"><span className="font-medium">{inr(v as number)}</span><Download className="h-4 w-4 text-ink-500" /></span> }))} /></Card>
      <Modal open={pay} onClose={() => setPay(false)} title="Pay ₹20,400" footer={<Button variant="primary" full onClick={() => { setPay(false); toast("Payment successful. Receipt sent on WhatsApp."); }}>Pay securely</Button>}>
        <div className="space-y-2">{["UPI", "Card", "Net banking"].map((m) => <label key={m} className={cn("flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3", method === m ? "border-brand-500 bg-brand-50" : "border-ink-200")}><input type="radio" checked={method === m} onChange={() => setMethod(m)} className="accent-brand-600" /><span className="font-medium">{m}</span>{m === "UPI" && <span className="ml-auto text-xs text-ink-500">GPay, PhonePe, Paytm</span>}</label>)}</div>
        <p className="mt-3 text-xs text-ink-600">Paid to KV Durg. You&apos;ll get a receipt with the school&apos;s details.</p>
      </Modal>
    </Page>
  );
}

/* ------------------------------------------------------------------ Notices */
function Notices() {
  return (
    <Page title="Notices and PTM" subtitle="From school, class teacher and hostel">
      <Card className="border-brand-200 bg-brand-50/40"><div className="flex items-center gap-3"><Calendar className="h-5 w-5 text-brand-700" /><div className="min-w-0 flex-1"><p className="font-semibold">Parent-teacher meeting</p><p className="text-sm text-ink-600">Saturday 26 Dec · pick a time with Mr. Sharma</p></div><Select aria-label="PTM slot" options={["10:00", "10:15", "10:30", "11:00"]} className="h-9 w-24" /><Button size="sm" variant="primary" href="/parent/notices/ptm">Book</Button></div></Card>
      <Card><Rows items={[["Winter vacation from 25 December", "School · Today", Bell], ["Hostel visiting hours changed to 4–6 pm", "Hostel · Yesterday", Bell], ["Annual day on 27 December", "School · 18 Dec", Calendar], ["Science project due 8 January", "Class teacher · 16 Dec", Bell]].map(([t, s, I]) => ({ icon: I as typeof Bell, title: t as string, sub: s as string }))} /></Card>
    </Page>
  );
}

/* ------------------------------------------------------------------ Bus */
function BusScreen() {
  const [req, setReq] = useState(false);
  const { toast } = useToast();
  return (
    <Page title="School bus" subtitle="Priya · Route 1 · CG-07-1234">
      <BusMap progress={0.42} height={280} />
      <Card><div className="flex items-center gap-4"><div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100"><Bus className="h-6 w-6 text-amber-800" /></div><div className="min-w-0 flex-1"><p className="font-semibold">Arriving at Power House in 6 min</p><p className="text-sm text-ink-600">You&apos;ll get an alert 5 minutes before</p></div><a href="tel:+919800000000" aria-label="Call driver" className="rounded-full border border-ink-300 p-2.5 text-ink-700"><Phone className="h-5 w-5" /></a></div></Card>
      <Card title="Bus pass">
        <div className="flex gap-4"><div className="grid h-24 w-24 shrink-0 grid-cols-6 gap-0.5 rounded-lg border border-ink-200 p-2" aria-label="QR code">{Array.from({ length: 36 }, (_, i) => <span key={i} className={(i * 7) % 3 === 0 ? "bg-ink-900" : "bg-white"} />)}</div><KV items={[["Student", "Priya Sahu, 9-B"], ["Stop", "Power House"], ["Pick-up", "7:38 am"], ["Drop", "3:05 pm"], ["Driver", "Ramesh Yadav"], ["Attendant", "Kamla Bai"]]} /></div>
      </Card>
      <Card title="Today"><Timeline items={[{ time: "7:41", title: "Boarded at Power House", tone: "green" }, { time: "7:56", title: "Reached school", tone: "green" }, { time: "2:40", title: "Bus leaves school" }]} /></Card>
      <Button full icon={RotateCcw} onClick={() => setReq(true)}>Change stop or stop using the bus</Button>
      <Modal open={req} onClose={() => setReq(false)} title="Transport request" subtitle="The school replies within 2 working days" footer={<><Button onClick={() => setReq(false)}>Cancel</Button><Button variant="primary" onClick={() => { setReq(false); toast("Request sent to school"); }}>Send to school</Button></>}>
        <div className="space-y-4"><Field label="Request"><Select options={["Change stop", "Stop using bus from next month", "Add a sibling"]} /></Field><Field label="New stop"><Select options={["Market", "Temple chowk", "Sector 6"]} /></Field><Field label="From"><Input type="date" /></Field><Field label="Note"><Textarea /></Field></div>
      </Modal>
    </Page>
  );
}

/* ------------------------------------------------------------------ Hostel */
function Hostel() {
  return (
    <Page title="Hostel" subtitle="Priya · Sarojini girls hostel · Room 204">
      <Stats cols={3}><Stat label="Last night roll call" value="Present" note="9:00 pm" tone="up" /><Stat label="Health" value="Well" /><Stat label="Mess fee" value="Paid" /></Stats>
      <Card title="Out-pass request" action={<Badge tone="amber">Needs you</Badge>}><p className="text-sm">Priya asked to come home <b>Sat 26 Dec – Sun 27 Dec</b> for the weekend.</p><div className="mt-3 flex gap-2"><Button>Decline</Button><Button variant="primary" icon={Check}>Approve</Button></div></Card>
      <Card title="This week's menu"><Rows items={[["Mon", "Rajma rice · Kheer"], ["Tue", "Chole · Puri"], ["Wed", "Paneer · Jeera rice"], ["Thu", "Dal makhani · Roti"]].map(([d, m]) => ({ icon: Utensils, title: d, sub: m }))} /></Card>
      <Card title="Sick bay"><Rows items={[{ icon: Stethoscope, title: "12 Dec · Mild fever", sub: "Paracetamol given by nurse. Back to class next day." }]} /></Card>
    </Page>
  );
}

/* ------------------------------------------------------------------ Shop */
const PRODUCTS = [
  ["KV winter blazer", "Ganesh Uniforms", 1450, "bg-sky-100"], ["School shoes, black", "StepRight Shoes", 899, "bg-amber-100"], ["Class 9 practice papers", "Navneet Books", 320, "bg-emerald-100"],
  ["Steel lunch box", "KidsKart", 449, "bg-rose-100"], ["School bag, 30 L", "KidsKart", 1199, "bg-violet-100"], ["Geometry box", "EduMart", 180, "bg-lime-100"],
] as const;
function Shop() {
  const [cat, setCat] = useState("For Priya");
  const [cart, setCart] = useState(0);
  const [sel, setSel] = useState<(typeof PRODUCTS)[number] | null>(null);
  const { toast } = useToast();
  return (
    <Page title="Parent Shop" subtitle="Uniforms, shoes and books for your school" action={<Button icon={ShoppingCart} href="/parent/shop/cart">Cart ({cart})</Button>}>
      <Chips options={["For Priya", "For Aarav", "Uniforms", "Shoes", "Books", "Stationery"]} value={cat} onChange={setCat} />
      <Notice tone="blue" icon={ShoppingBag}>Showing the KV Durg uniform in Priya&apos;s size (M).</Notice>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {PRODUCTS.map((p) => (
          <button key={p[0]} onClick={() => setSel(p)} className="overflow-hidden rounded-xl border border-ink-200 bg-white text-left shadow-card">
            <div className={cn("aspect-square", p[3])} aria-hidden />
            <div className="p-3"><p className="text-sm font-semibold leading-tight">{p[0]}</p><p className="text-xs text-ink-500">{p[1]}</p><p className="mt-1 font-semibold">{inr(p[2])}</p></div>
          </button>
        ))}
      </div>
      <Tabs tabs={[{ id: "o", label: "My orders", content: (
        <Card><Rows items={[["KV summer shirt × 2", "Delivered 12 Dec", "Delivered", Package], ["School shoes, size 5", "Exchange for size 6 · pick-up tomorrow", "In progress", RotateCcw], ["Practice papers", "On the way · arrives Wed", "Shipped", Truck]].map(([t, s, b, I]) => ({ icon: I as typeof Package, title: t as string, sub: s as string, href: b === "In progress" ? "/parent/shop/return" : "/parent/shop/order", right: <Badge tone={statusTone(b as string)}>{b as string}</Badge> }))} /></Card>
      ) }]} />
      <Modal open={!!sel} onClose={() => setSel(null)} title={sel?.[0] ?? ""} footer={<Button variant="primary" full onClick={() => { setCart(cart + 1); setSel(null); toast("Added to cart"); }}>Add to cart · {sel && inr(sel[2])}</Button>}>
        {sel && <div className="space-y-4"><div className={cn("aspect-square rounded-xl", sel[3])} aria-hidden /><p className="text-sm text-ink-600">Sold by {sel[1]} · <Star className="inline h-3.5 w-3.5 fill-amber-400 text-amber-400" /> 4.6</p><Field label="Size"><Chips options={["S", "M", "L", "XL"]} value="M" onChange={() => {}} /></Field><div className="flex items-center gap-3"><span className="text-sm">Quantity</span><Button size="sm" icon={Minus} aria-label="Less" /><span className="font-semibold">1</span><Button size="sm" icon={Plus} aria-label="More" /></div><p className="text-xs text-ink-600">Free size exchange within 7 days. Delivered to your home or to school.</p></div>}
      </Modal>
    </Page>
  );
}

/* ------------------------------------------------------------------ Posts */
function Posts() {
  return (
    <Page title="Priya's posts" subtitle="Videos and lessons Priya made, approved by her teacher">
      <div className="grid grid-cols-2 gap-3">{["Newton's laws with toy cars", "Photosynthesis song"].map((t, i) => <Card key={t}><div className={cn("flex aspect-[4/5] items-center justify-center rounded-lg text-white", i ? "bg-gradient-to-br from-emerald-600 to-teal-400" : "bg-gradient-to-br from-violet-600 to-fuchsia-400")}><Play className="h-8 w-8" /></div><Link href="/parent/posts/post" className="mt-2 block text-sm font-semibold hover:text-brand-700">{t}</Link><p className="flex items-center gap-1 text-xs text-ink-600"><Heart className="h-3 w-3" />{[48, 22][i]} likes · {[214, 96][i]} views</p></Card>)}</div>
    </Page>
  );
}

/* ------------------------------------------------------------------ Study time */
function StudyTime() {
  return (
    <Page title="Study time" subtitle="Set healthy limits for Priya's phone">
      <Stats cols={3}><Stat label="Today" value="1 h 15 m" icon={Smartphone} /><Stat label="Study apps" value="92%" tone="up" /><Stat label="Daily limit" value="2 h" icon={Moon} /></Stats>
      <Card><div className="divide-y divide-ink-100">
        <Toggle defaultOn label="Daily limit: 2 hours" sub="Study content does not count after 1 hour of homework" />
        <Toggle defaultOn label="Bedtime: 10 pm to 6 am" sub="Only calls and alarms work" />
        <Toggle label="Pause games during homework time" sub="5 pm – 7 pm" />
        <Toggle defaultOn label="Weekly report on WhatsApp" />
      </div></Card>
      <Card title="This week"><BarsChart x="d" height={180} data={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => ({ d, s: [62, 74, 80, 58, 70, 95, 40][i], o: [20, 15, 10, 30, 25, 40, 60][i] }))} series={[{ key: "s", label: "Study, min" }, { key: "o", label: "Other, min" }]} stacked /></Card>
    </Page>
  );
}

/* ------------------------------------------------------------------ Consent */
function Consent() {
  return (
    <Page title="Consent centre" subtitle="You decide what the school may do with Priya's data. Change it any time.">
      <Notice icon={Lock}>Under India&apos;s DPDP Act, the school needs your permission for these. Turning one off takes effect within 1 hour.</Notice>
      <Card><div className="divide-y divide-ink-100">
        <Toggle defaultOn label="Face attendance in class" sub="A face template is stored on the classroom box, never photos or video" />
        <Toggle defaultOn label="Attention tracking during lessons" sub="Scores only. Only you and the school see Priya's score." />
        <Toggle defaultOn label="Joy AI tutor" sub="Questions are answered from the textbook; no personal details are sent" />
        <Toggle label="Show Priya's posts to other schools" />
        <Toggle defaultOn label="Bus location tracking" />
      </div></Card>
      <Card title="Your data"><div className="flex flex-wrap gap-2"><Button icon={Download} href="/parent/consent/data">Download a copy</Button><Button variant="danger" href="/parent/consent/data">Ask to delete</Button></div></Card>
      <Rows items={[{ title: "Consent history", sub: "Last changed 2 Sep 2026 by Sunita Sahu", href: "/parent/consent/history", right: <ChevronRight className="h-4 w-4" /> }]} />
    </Page>
  );
}

export const screens = { "": Home, progress: ProgressScreen, fees: Fees, notices: Notices, bus: BusScreen, hostel: Hostel, shop: Shop, posts: Posts, focus: StudyTime, consent: Consent };
