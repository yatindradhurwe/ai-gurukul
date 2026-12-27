"use client";

import Link from "next/link";
import { useState } from "react";
import { Award, BadgeCheck, Calendar, Check, CheckCircle2, ChevronDown, Download, Globe, Lock, Play, PlayCircle, QrCode, Share2, ShieldCheck, Sparkles, Star, Tag, Ticket } from "lucide-react";
import { Badge, Button, ButtonLink, Card, Chips, Field, Grid, Input, KV, Modal, Notice, PageHeader, Progress, Rows, SearchBox, Select, Stack, cn, inr, useToast } from "@ai-gurukul/ui-components/ui";
import { COURSES, CourseCard, JoyChat, statusTone } from "@ai-gurukul/ui-components/shared/widgets";

function Explore() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const list = COURSES.filter((c) => c.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <Stack>
      <section className="relative overflow-hidden rounded-3xl bg-brand-gradient p-5 text-white shadow-lift md:p-7">
        <span aria-hidden className="dots pointer-events-none absolute inset-0" />
        <span aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10" />
        <span aria-hidden className="animate-float absolute right-10 top-1/2 hidden -translate-y-1/2 text-6xl lg:block">📚</span>
        <p className="relative text-sm font-semibold text-white/80">AI Gurukul marketplace</p>
        <h1 className="relative mt-2 max-w-xl font-display text-2xl font-bold md:text-4xl">Learn from India&apos;s best teachers, in your language</h1>
        <div className="relative mt-4 max-w-lg rounded-xl bg-white p-1 shadow-lg"><SearchBox value={q} onChange={setQ} placeholder="Search JEE, NEET, coding, spoken English…" /></div>
      </section>
      <Chips options={["All", "School exams", "JEE / NEET", "Coding", "Languages", "Govt jobs", "Hobbies"]} value={cat} onChange={setCat} />
      <div className="flex items-center gap-2 text-sm font-semibold text-brand-700"><Sparkles className="h-4 w-4" />Picked for you, based on Class 12 Science</div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{list.map((c, i) => <CourseCard key={c.title} c={c} i={i} href="/learner/course" />)}</div>
      <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap gap-2"><Select aria-label="Language" options={["Any language", "Hindi", "English", "Hindi + English"]} className="h-9 w-40" /><Select aria-label="Price" options={["Any price", "Free", "Under ₹500", "Under ₹2,000"]} className="h-9 w-36" /><Select aria-label="Rating" options={["Any rating", "4.5 and up", "4 and up"]} className="h-9 w-36" /></div><p className="text-sm text-ink-600">{list.length} courses</p></div>
    </Stack>
  );
}

function Course() {
  const [open, setOpen] = useState(0);
  const c = COURSES[0];
  const mods = [["Kinematics", 8, true], ["Laws of motion", 10, false], ["Work, energy and power", 9, false], ["Rotational motion", 12, false], ["Gravitation", 7, false]] as const;
  return (
    <Stack>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <div><Badge tone="amber">Bestseller</Badge><h1 className="mt-2 font-display text-3xl font-semibold">{c.title}</h1><p className="mt-2 text-ink-700">Finish the whole JEE Main physics syllabus in 64 hours with 1,200 solved problems and weekly tests.</p>
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-700"><span className="flex items-center gap-1"><Star className="h-4 w-4 fill-amber-400 text-amber-400" /><b>{c.rating}</b> (2,140 reviews)</span><span>{c.learners} learners</span><span className="flex items-center gap-1"><Globe className="h-4 w-4" />{c.lang}</span><Link href="/learner/course/provider">By <b className="underline">{c.by}</b></Link></p></div>
          <Card title="What you'll learn"><ul className="grid gap-2 text-sm sm:grid-cols-2">{["Every JEE Main physics chapter", "Short tricks for numericals", "Previous 10 years' questions solved", "Weekly mock tests with ranks", "Doubt help from the AI tutor", "Notes in Hindi and English"].map((t) => <li key={t} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-emerald-600" />{t}</li>)}</ul></Card>
          <Card title="Course content" subtitle="5 sections · 46 lessons · 64 hours">
            <div className="divide-y divide-ink-100 rounded-lg border border-ink-200">
              {mods.map(([m, n, free], i) => (
                <div key={m}>
                  <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex w-full items-center gap-3 px-4 py-3 text-left"><ChevronDown className={cn("h-4 w-4 transition", open === i && "rotate-180")} /><span className="flex-1 font-medium">{m}</span><span className="text-sm text-ink-600">{n} lessons</span></button>
                  {open === i && <ul className="space-y-2 px-11 pb-3 text-sm">{Array.from({ length: 4 }, (_, j) => <li key={j} className="flex items-center gap-2"><PlayCircle className="h-4 w-4 text-ink-500" />Lesson {j + 1}<span className="ml-auto">{free && j === 0 ? <Link href="/learner/learning/player" className="font-semibold text-brand-700">Free preview</Link> : <Lock className="h-3.5 w-3.5 text-ink-400" />}</span></li>)}</ul>}
                </div>
              ))}
            </div>
          </Card>
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Card pad={false} className="overflow-hidden">
            <div className="relative flex aspect-video items-center justify-center bg-gradient-to-br from-brand-700 to-brand-500 text-white"><button aria-label="Play free preview" className="flex h-14 w-14 items-center justify-center rounded-full bg-white/25"><Play className="h-6 w-6" /></button><span className="absolute bottom-2 left-3 text-xs">Free preview · 4:12</span></div>
            <div className="space-y-3 p-5">
              <p><span className="font-display text-3xl font-semibold">{inr(c.price)}</span><span className="ml-2 text-ink-500 line-through">{inr(c.mrp!)}</span><Badge tone="green" className="ml-2">40% off</Badge></p>
              <p className="text-xs text-ink-600">Price includes 18% GST. GST invoice sent by email.</p>
              <ButtonLink href="/learner/checkout" variant="primary" full size="lg">Buy now</ButtonLink>
              <Button full>Add to wishlist</Button>
              <ul className="space-y-1.5 pt-2 text-sm text-ink-700"><li className="flex gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" />7-day refund if you don&apos;t like it</li><li className="flex gap-2"><Award className="h-4 w-4 text-emerald-600" />Certificate with QR code</li><li className="flex gap-2"><Sparkles className="h-4 w-4 text-emerald-600" />AI tutor for this course</li></ul>
            </div>
          </Card>
        </div>
      </div>
    </Stack>
  );
}

function Checkout() {
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState(false);
  const [done, setDone] = useState(false);
  const price = 2999, disc = applied ? 600 : 0, total = price - disc;
  const base = Math.round(total / 1.18), gst = total - base;
  return (
    <Stack>
      <PageHeader title="Checkout" subtitle="Secure payment" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px]">
        <Stack>
          <Card title="Billing details"><div className="grid gap-4 sm:grid-cols-2"><Field label="Full name"><Input defaultValue="Kunal Patel" /></Field><Field label="Email for invoice"><Input defaultValue="kunal@example.com" /></Field><Field label="State (for GST)"><Select options={["Chhattisgarh", "Madhya Pradesh", "Maharashtra", "Other"]} /></Field><Field label="GSTIN (optional)" hint="For business purchases"><Input placeholder="22AAAAA0000A1Z5" /></Field></div></Card>
          <Card title="Pay with"><div className="grid gap-2 sm:grid-cols-3">{["UPI", "Card", "Net banking"].map((m, i) => <label key={m} className="flex cursor-pointer items-center gap-2 rounded-xl border border-ink-200 px-4 py-3 has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50"><input type="radio" name="pm" defaultChecked={i === 0} className="accent-brand-600" />{m}</label>)}</div></Card>
        </Stack>
        <Card title="Order summary">
          <div className="flex gap-3"><div className="h-14 w-20 shrink-0 rounded-lg bg-gradient-to-br from-brand-700 to-brand-500" /><div><p className="font-semibold leading-tight">JEE Physics crash course</p><p className="text-xs text-ink-600">Pathshala Academy</p></div></div>
          <div className="mt-4 flex gap-2"><Input aria-label="Coupon code" value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="Coupon code" /><Button onClick={() => setApplied(coupon.length > 0)} icon={Tag}>Apply</Button></div>
          {applied && <p className="mt-2 text-sm text-emerald-700">Coupon {coupon || "NEWYEAR27"} applied</p>}
          <div className="mt-4 space-y-2 border-t border-ink-200 pt-4 text-sm">
            <div className="flex justify-between"><span>Price</span><span>{inr(price)}</span></div>
            {applied && <div className="flex justify-between text-emerald-700"><span>Discount</span><span>− {inr(disc)}</span></div>}
            <div className="flex justify-between text-ink-600"><span>Taxable value</span><span>{inr(base)}</span></div>
            <div className="flex justify-between text-ink-600"><span>CGST 9% + SGST 9%</span><span>{inr(gst)}</span></div>
            <div className="flex justify-between border-t border-ink-200 pt-2 text-base font-semibold"><span>Total</span><span>{inr(total)}</span></div>
          </div>
          <Button variant="primary" full size="lg" className="mt-4" icon={Lock} onClick={() => setDone(true)}>Pay {inr(total)}</Button>
        </Card>
      </div>
      <Modal open={done} onClose={() => setDone(false)} title="You're enrolled!" footer={<><ButtonLink href="/learner/orders/invoice">See invoice</ButtonLink><ButtonLink href="/learner/learning/player" variant="primary">Start learning</ButtonLink></>}>
        <div className="text-center"><CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" /><p className="mt-3">Payment received. Your GST invoice <b>INV-MKT-2026-48121</b> has been emailed.</p></div>
      </Modal>
    </Stack>
  );
}

function Learning() {
  return (
    <Stack>
      <PageHeader title="My learning" subtitle="Pick up where you left off" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px]">
        <Card pad={false} className="overflow-hidden">
          <div className="relative flex aspect-video items-center justify-center bg-gradient-to-br from-ink-900 to-brand-800 text-white"><Link href="/learner/learning/player" aria-label="Play lesson 3" className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20"><Play className="h-7 w-7" /></Link><span className="absolute left-3 top-3 rounded bg-black/40 px-2 py-0.5 text-xs">Laws of motion · Lesson 3 · 18:40</span></div>
          <div className="p-5"><p className="font-semibold">JEE Physics crash course</p><div className="mt-2 flex items-center gap-3"><Progress value={34} label="Course progress" /><span className="text-sm text-ink-600">34%</span></div></div>
        </Card>
        <JoyChat avatar height={420} placeholder="Ask about this lesson…" suggestions={["Explain this step again", "Give a similar problem"]} initial={[{ from: "joy", text: "I'm your tutor for this course. Ask me about any lesson." }]} />
      </div>
      <h2 className="text-base font-semibold">All my courses</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{COURSES.slice(0, 3).map((c, i) => <CourseCard key={c.title} c={c} i={i} href="/learner/learning/player" progress={[34, 80, 100][i]} />)}</div>
    </Stack>
  );
}

function Certificates() {
  return (
    <Stack>
      <PageHeader title="Certificates" subtitle="Anyone can check a certificate by scanning its QR code" />
      <Card>
        <div className="rounded-xl border-4 border-double border-brand-200 bg-gradient-to-br from-white to-brand-50 p-8 text-center">
          <Award className="mx-auto h-10 w-10 text-brand-600" /><p className="mt-2 text-sm uppercase tracking-[0.2em] text-ink-600">Certificate of completion</p><p className="mt-3 font-display text-3xl font-semibold">Kunal Patel</p><p className="mt-2 text-ink-700">has completed <b>Class 10 Maths in Hindi</b> by Ravi Kumar</p><p className="mt-1 text-sm text-ink-600">38 hours · 12 December 2026</p>
          <div className="mt-5 flex items-center justify-center gap-3 text-xs text-ink-600"><QrCode className="h-10 w-10" />Verify at aigurukul.in/verify · ID AGC-7K2P-91QX</div>
        </div>
        <div className="mt-4 flex justify-end gap-2"><Button icon={Share2}>Share</Button><Button variant="primary" icon={Download}>Download PDF</Button></div>
      </Card>
    </Stack>
  );
}

function Orders() {
  return (
    <Stack>
      <PageHeader title="Orders and refunds" subtitle="Invoices, reviews and refund requests" />
      <Card><Rows items={[["JEE Physics crash course", "20 Dec · ₹2,399 · INV-MKT-2026-48121", "Paid"], ["Class 10 Maths in Hindi", "2 Nov · ₹499", "Paid"], ["Drawing basics", "Refunded 14 Oct · ₹699", "Returned"]].map(([t, s, b]) => ({ title: t, sub: s, right: <div className="flex items-center gap-2"><Badge tone={statusTone(b)}>{b === "Returned" ? "Refunded" : b}</Badge><Button size="sm" icon={Download} aria-label={b === "Returned" ? "Refund status" : "Invoice"} href={b === "Returned" ? "/learner/orders/refund" : "/learner/orders/invoice"} /></div> }))} /></Card>
      <Grid cols={2}>
        <Card title="Rate a course"><p className="text-sm font-medium">Class 10 Maths in Hindi</p><div className="my-2 flex gap-1">{[1, 2, 3, 4, 5].map((i) => <Star key={i} className={cn("h-7 w-7", i <= 4 ? "fill-amber-400 text-amber-400" : "text-ink-300")} />)}</div><Input aria-label="Your review" placeholder="What did you like?" /><Button className="mt-3" variant="primary">Post review</Button></Card>
        <Card title="Ask for a refund"><Notice tone="blue">Refunds are allowed within 7 days if you watched less than 20% of the course.</Notice><Field label="Course" className="mt-3"><Select options={["JEE Physics crash course"]} /></Field><Field label="Reason" className="mt-3"><Select options={["Not what I expected", "Bought by mistake", "Technical problem"]} /></Field><Button className="mt-3">Request refund</Button></Card>
      </Grid>
    </Stack>
  );
}

function Events() {
  const { toast } = useToast();
  return (
    <Stack>
      <PageHeader title="Events" subtitle="Seminars and workshops by teachers and academies" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[["JEE 2027: last 100 days strategy", "Pathshala Academy", "Sun 10 Jan · 6 pm · Online", 99], ["Free coding workshop for Class 8–10", "SkillUp Coding", "Sat 16 Jan · 11 am · Online", 0], ["Public speaking bootcamp", "Spoken English Hub", "23–24 Jan · Raipur", 499]].map(([t, b, w, p]) => (
          <Card key={t as string}><Ticket className="h-5 w-5 text-brand-600" /><Link href="/learner/events/event" className="mt-2 block font-semibold hover:text-brand-700">{t}</Link><p className="text-sm text-ink-600">{b}</p><p className="mt-2 flex items-center gap-1 text-sm text-ink-700"><Calendar className="h-4 w-4" />{w}</p><div className="mt-4 flex items-center justify-between"><span className="font-semibold">{p ? inr(p as number) : "Free"}</span><Button size="sm" variant="primary" onClick={() => toast("Registered. Ticket sent by email.")}>Register</Button></div></Card>
        ))}
      </div>
    </Stack>
  );
}

function Account() {
  const [step, setStep] = useState(0);
  return (
    <Stack>
      <PageHeader title="Account" subtitle="Sign up with your phone number" />
      <Grid cols={2}>
        <Card title={step === 0 ? "Create your account" : "Enter the code"}>
          {step === 0 ? (
            <Stack><Field label="Mobile number"><div className="flex gap-2"><span className="flex h-10 items-center rounded-lg border border-ink-300 bg-ink-50 px-3 text-sm">+91</span><Input inputMode="numeric" placeholder="98765 43210" /></div></Field><Field label="Your name"><Input /></Field><Field label="I am"><Select options={["Student", "College student", "Working", "Parent"]} /></Field><Button variant="primary" onClick={() => setStep(1)}>Send code</Button></Stack>
          ) : (
            <Stack><p className="text-sm text-ink-600">We sent a 6-digit code to +91 98765 43210</p><div className="flex gap-2">{Array.from({ length: 6 }, (_, i) => <Input key={i} aria-label={`Digit ${i + 1}`} maxLength={1} inputMode="numeric" className="h-12 w-11 text-center text-lg" />)}</div><Button variant="primary" icon={BadgeCheck}>Verify</Button><button onClick={() => setStep(0)} className="text-sm font-semibold text-brand-700">Change number</button></Stack>
          )}
        </Card>
        <Card title="Profile"><KV items={[["Name", "Kunal Patel"], ["Phone", "+91 98765 43210"], ["Email", "kunal@example.com"], ["Language", "Hindi + English"], ["Interests", "JEE, Coding"], ["Member since", "Nov 2026"]]} /></Card>
      </Grid>
    </Stack>
  );
}

export const screens = { "": Explore, course: Course, checkout: Checkout, learning: Learning, certificates: Certificates, orders: Orders, events: Events, account: Account };
