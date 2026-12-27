"use client";

import { useState, type ComponentType } from "react";
import { AlertTriangle, Check, Phone } from "lucide-react";
import { Button, Card, Notice, Progress, Stat, Stats, Timeline, cn } from "@ai-gurukul/ui-components/ui";
import { LinesChart } from "@ai-gurukul/ui-components/charts";
import { Do, List, Page, Table } from "@ai-gurukul/ui-components/kit";

function Change() {
  return (
    <Page narrow title="Today's change" sub="From the transport office, 6:20 am">
      <Notice tone="amber" icon={AlertTriangle}><b>Do not use Nehru Nagar road.</b> It is closed for repair. Go by the Junwani bypass.</Notice>
      <Card title="What is different"><Timeline items={[{ time: "7:36", title: "Nehru Nagar stop moves to the petrol pump", sub: "8 children · parents were told", tone: "amber" }, { time: "7:44", title: "Junwani", sub: "4 minutes later than normal" }]} /></Card>
      <Card title="Children on another bus today"><List items={[["Yash Netam", "Comes with you from Supela", "New"], ["Diya Verma", "Goes with her father", "Absent"]]} /></Card>
      <div className="grid grid-cols-2 gap-3"><Button size="lg" icon={Phone} href="tel:+919800000000">Call office</Button><Do size="lg" variant="primary" label="I understand" done="The office knows you saw this" /></div>
    </Page>
  );
}
function Trip() {
  return (
    <Page narrow title="Trip details" sub="Morning · Monday 21 December">
      <Stats cols={3}><Stat label="Children" value="38" /><Stat label="Distance" value="15.5 km" /><Stat label="Top speed" value="44 km/h" tone="up" note="limit 50" /></Stats>
      <Card title="Stops"><Timeline items={[["7:12", "Civic Centre", "9 got on"], ["7:22", "Supela", "11 got on"], ["7:41", "Power House", "10 got on · 2 min late"], ["7:47", "Nehru Nagar", "5 got on"], ["7:51", "Junwani", "3 got on"], ["7:56", "School", "38 got off"]].map(([time, title, sub], i) => ({ time, title, sub, tone: i === 2 ? "amber" as const : "green" as const }))} /></Card>
      <Card title="Not on the bus"><List items={[["Riya Jain", "Parent said she is on leave", "Leave"], ["Dev Rao", "Office is calling his parent", "Absent"]]} /></Card>
    </Page>
  );
}
function Checklist() {
  const l = ["Brakes work", "All 6 tyres are fine", "Lights and horn work", "Fire bottle is in place", "First aid box is full", "Emergency door opens", "Seat belts are fine", "Bus is clean"];
  const [c, setC] = useState<Record<number, boolean>>({});
  const ok = Object.values(c).filter(Boolean).length;
  return (
    <Page narrow title="Daily check" sub="Do this before the first trip. It takes 3 minutes.">
      <Progress value={(ok / l.length) * 100} tone="green" label="Checked" />
      <div className="space-y-2">{l.map((t, i) => <button key={t} type="button" aria-pressed={!!c[i]} onClick={() => setC({ ...c, [i]: !c[i] })} className={cn("flex w-full items-center justify-between rounded-xl border-2 px-4 py-3.5 text-left text-base font-semibold", c[i] ? "border-emerald-300 bg-emerald-50 text-emerald-900" : "border-ink-200 bg-white")}>{t}{c[i] ? <Check className="h-6 w-6 text-emerald-600" aria-hidden /> : <span className="text-sm font-normal text-ink-600">Tap if OK</span>}</button>)}</div>
      {ok === l.length ? <Do full size="lg" variant="success" label="Send check" done="Check sent. Safe journey!" /> : <Button full size="lg" variant="danger" icon={AlertTriangle} href="/driver/fuel">Something is not OK</Button>}
    </Page>
  );
}
function Log() {
  return (
    <Page narrow title="Fuel history" sub="CG-07-1234">
      <Stats cols={3}><Stat label="This month" value="412 L" /><Stat label="Cost" value="₹38,700" /><Stat label="Km for 1 litre" value="4.6" tone="up" /></Stats>
      <Card title="Km for 1 litre"><LinesChart height={180} x="w" domain={[3, 6]} data={["W1", "W2", "W3", "W4"].map((w, i) => ({ w, v: [4.2, 4.4, 4.5, 4.6][i] }))} series={[{ key: "v", label: "Km for 1 litre" }]} /></Card>
      <Card><Table right={[1, 2, 3]} head={["Date", "Litres", "₹", "Meter"]} rows={[["20 Dec", 40, "3,760", "48,210"], ["17 Dec", 42, "3,948", "48,026"], ["14 Dec", 38, "3,572", "47,833"]]} /></Card>
    </Page>
  );
}
export const pages: Record<string, ComponentType> = { "route/change": Change, "history/trip": Trip, "fuel/checklist": Checklist, "fuel/log": Log };
