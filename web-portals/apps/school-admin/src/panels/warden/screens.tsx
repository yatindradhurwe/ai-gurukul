"use client";

import { WA_ASSETS, WA_OUTPASSES, WA_VISITORS, recordHref } from "@ai-gurukul/utilities/sample/records";
import { useState } from "react";
import { Check, Megaphone, Moon, Plus, Send, Stethoscope, UserPlus, Wrench, X } from "lucide-react";
import { Badge, Button, Card, DataTable, Field, Grid, Hero, Input, PageHeader, Person, Rows, Stack, Stat, Stats, Tabs, Textarea, Toggle, cn, useToast, FormModal } from "@ai-gurukul/ui-components/ui";
import { BarsChart } from "@ai-gurukul/ui-components/charts";
import { people } from "@ai-gurukul/utilities/sample/mock";
import { statusTone } from "@ai-gurukul/ui-components/shared/widgets";

const GIRLS = people(48, 300);

function Today() {
  const [here, setHere] = useState<Record<number, boolean>>(() => Object.fromEntries(GIRLS.map((_, i) => [i, i % 9 !== 4])));
  const n = Object.values(here).filter(Boolean).length;
  const { toast } = useToast();
  return (
    <Stack>
      <Hero eyebrow="Sarojini girls hostel · Monday 21 Dec" title="Night roll call 🌙" subtitle="9:00 pm. Mark every girl present, away or missing." emoji="🛏️" actions={<Button variant="light" icon={Check} onClick={() => toast("Roll call saved. Parents of missing students alerted.")}>Save roll call</Button>} />
      <Stats cols={4}><Stat label="Present" value={`${n} / 48`} icon={Moon} /><Stat label="On out-pass" value="3" /><Stat label="Not back yet" value={String(48 - n - 3 > 0 ? 48 - n - 3 : 0)} tone="warn" /><Stat label="In sick bay" value="1" /></Stats>
      <Card title="Tap to mark missing">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {GIRLS.map((g, i) => (
            <button key={g + i} onClick={() => setHere({ ...here, [i]: !here[i] })} aria-pressed={here[i]} className={cn("flex items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm", here[i] ? "border-emerald-200 bg-emerald-50" : "border-red-200 bg-red-50")}>
              <span className="w-10 text-xs text-ink-500">{201 + Math.floor(i / 4)}{"ABCD"[i % 4]}</span><span className="min-w-0 flex-1 truncate font-medium">{g}</span>{here[i] ? <Check className="h-4 w-4 text-emerald-700" /> : <X className="h-4 w-4 text-red-700" />}
            </button>
          ))}
        </div>
      </Card>
      <Card title="In and out today"><Rows items={[["Riya Sinha", "Out 4:10 pm · library", "Returned"], ["Kavya Netam", "Out 5:00 pm · market with warden", "Returned"], ["Isha Rao", "Out-pass till Sunday", "Out"]].map(([n, s, b]) => ({ title: n, sub: s, right: <Badge tone={statusTone(b)}>{b}</Badge> }))} /></Card>
    </Stack>
  );
}

function Rooms() {
  return (
    <Stack>
      <PageHeader title="Rooms and beds" subtitle="160 beds · 148 used · 12 free" actions={<FormModal label="Allot bed" icon={UserPlus} variant="primary" title="Allot a bed" submit="Allot bed" done="Bed allotted" fields={[{ label: "Student", type: "select", options: GIRLS.slice(0, 12), full: true }, { label: "Room", type: "select", options: ["101", "102", "103", "201", "202"] }, { label: "Bed", type: "select", options: ["A", "B", "C", "D"] }, { label: "From", type: "date", required: true }, { label: "Mess plan", type: "select", options: ["Veg", "Non-veg", "Jain"] }]} />} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 12 }, (_, r) => (
          <Card key={r} title={`Room ${201 + r}`} subtitle={r % 5 === 3 ? "2 beds free" : "Full"}>
            <div className="grid grid-cols-2 gap-2">{"ABCD".split("").map((b, j) => { const free = r % 5 === 3 && j > 1; return <div key={b} className={cn("rounded-lg px-2 py-2 text-xs", free ? "border border-dashed border-ink-300 text-ink-500" : "bg-brand-50 text-brand-800")}><b>{b}</b> {free ? "Free" : GIRLS[(r * 4 + j) % 48].split(" ")[0]}</div>; })}</div>
          </Card>
        ))}
      </div>
    </Stack>
  );
}

function Outpass() {
  return (
    <Stack>
      <PageHeader title="Out-passes" subtitle="Parent approves first, then you" />
      <Card><DataTable rows={WA_OUTPASSES} rowHref={(r) => recordHref("warden", "outpass", r.id)} columns={[
        { key: "n", label: "Student", render: (r) => <Person name={r.n} size={28} /> }, { key: "to", label: "Going to" }, { key: "when", label: "When" },
        { key: "parent", label: "Parent", render: (r) => <Badge tone={statusTone(r.parent)}>{r.parent}</Badge> },
        { key: "x", label: "", render: (r) => <div className="flex gap-2"><Button size="sm" icon={X} aria-label="Decline" /><Button size="sm" variant="primary" disabled={r.parent !== "Approved"}>Approve</Button></div> },
      ]} /></Card>
    </Stack>
  );
}

function Visitors() {
  return (
    <Stack>
      <PageHeader title="Visitors" subtitle="Visiting hours 4–6 pm · only listed guardians" actions={<FormModal label="Log visitor" icon={Plus} title="Log a visitor" subtitle="Only listed guardians, 4–6 pm" submit="Save" done="Visitor logged" fields={[{ label: "Visitor name", required: true, full: true }, { label: "Visiting", type: "select", options: GIRLS.slice(0, 10) }, { label: "Relation", type: "select", options: ["Mother", "Father", "Guardian", "Other"] }, { label: "ID shown", type: "select", options: ["Aadhaar", "Driving licence", "Voter ID"] }, { label: "Time in", type: "time", defaultValue: "16:00" }]} />} />
      <Card><DataTable rows={WA_VISITORS} rowHref={(r) => recordHref("warden", "visitors", r.id)} columns={[{ key: "n", label: "Visitor", render: (r) => <Person name={r.n} sub={r.r} size={28} /> }, { key: "i", label: "In" }, { key: "o", label: "Out" }]} /></Card>
    </Stack>
  );
}

function Mess() {
  return (
    <Stack>
      <PageHeader title="Mess" subtitle="Weekly menu, meal attendance and billing" actions={<Button icon={Send}>Share menu with parents</Button>} />
      <Tabs tabs={[
        { id: "menu", label: "Menu", content: <Card><DataTable rows={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => ({ d, b: ["Poha", "Upma", "Idli", "Paratha", "Dosa", "Aloo puri", "Chole bhature"][i], l: ["Dal rice", "Rajma rice", "Kadhi rice", "Dal rice", "Chole rice", "Veg pulao", "Special thali"][i], dn: ["Paneer roti", "Mix veg roti", "Aloo gobi roti", "Egg curry / paneer", "Dal makhani", "Khichdi", "Biryani"][i] }))} columns={[{ key: "d", label: "Day" }, { key: "b", label: "Breakfast" }, { key: "l", label: "Lunch" }, { key: "dn", label: "Dinner" }]} pageSize={7} /></Card> },
        { id: "att", label: "Meal attendance", content: <Card title="Meals served this week"><BarsChart x="d" height={220} data={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => ({ d, b: [142, 145, 140, 146, 144, 120][i], l: [148, 147, 146, 148, 145, 126][i], dn: [146, 147, 145, 147, 140, 118][i] }))} series={[{ key: "b", label: "Breakfast" }, { key: "l", label: "Lunch" }, { key: "dn", label: "Dinner" }]} /></Card> },
      ]} />
    </Stack>
  );
}

function Welfare() {
  return (
    <Stack>
      <PageHeader title="Sick bay and complaints" subtitle="Medical log and room or food complaints" />
      <Grid cols={2}>
        <Card title="Sick bay" action={<FormModal label="Add entry" icon={Plus} variant="secondary" size="sm" title="Sick bay entry" submit="Save entry" done="Sick bay entry saved · parent told" fields={[{ label: "Student", type: "select", options: GIRLS.slice(0, 12), full: true }, { label: "Problem", required: true, placeholder: "e.g. fever 100°F" }, { label: "Time", type: "time" }, { label: "Medicine given" }, { label: "Tell parent", type: "select", options: ["Yes, by SMS", "Yes, call", "No"] }, { label: "Notes", type: "textarea" }]} />}><Rows items={[["Isha Rao · fever 100.2°F", "Paracetamol · parent informed · resting", Stethoscope], ["Diya Verma · stomach ache", "ORS · back to room 8 pm", Stethoscope]].map(([t, s, I]) => ({ icon: I as typeof Stethoscope, title: t as string, sub: s as string }))} /></Card>
        <Card title="Complaints"><Rows items={[["Room 207 · fan not working", "Raised by Kavya · 2 days", "Open"], ["Water cooler, 2nd floor", "Fixed today", "Resolved"], ["Too much oil in dinner", "Shared with mess", "In progress"]].map(([t, s, b]) => ({ icon: Wrench, title: t, sub: s, right: <Badge tone={statusTone(b)}>{b}</Badge> }))} /></Card>
      </Grid>
    </Stack>
  );
}

function Assets() {
  return (
    <Stack>
      <PageHeader title="Inventory" subtitle="Beds, mattresses, fans, linen and more" actions={<FormModal label="Add item" icon={Plus} variant="primary" title="Add an item" submit="Add item" done="Item added" fields={[{ label: "Item", required: true, full: true }, { label: "Category", type: "select", options: ["Beds", "Mattresses", "Fans", "Linen", "Other"] }, { label: "Quantity", type: "number", required: true }, { label: "Room or store", placeholder: "e.g. Store 2" }]} />} />
      <Card><DataTable rows={WA_ASSETS} rowHref={(r) => recordHref("warden", "assets", r.id)} columns={[{ key: "i", label: "Item" }, { key: "q", label: "Total", align: "right" }, { key: "r", label: "Needs repair", align: "right", render: (r) => <span className={r.r ? "font-semibold text-amber-700" : ""}>{r.r}</span> }]} /></Card>
    </Stack>
  );
}

function Notices() {
  return (
    <Stack>
      <PageHeader title="Notices" subtitle="Send notices to boarders and their parents; hostel staff" />
      <Grid cols={2}>
        <Card title="New notice"><Stack><Field label="Title"><Input defaultValue="Visiting hours changed" /></Field><Field label="Message"><Textarea defaultValue="From 1 January, visiting hours will be 4–6 pm on Sundays only." /></Field><Toggle defaultOn label="Also send to parents" /><Button variant="primary" icon={Megaphone}>Send</Button></Stack></Card>
        <Card title="Hostel staff"><Rows items={[["Meena Thakur", "Warden"], ["Kamla Bai", "Night attendant"], ["Sushila Dewangan", "Nurse"], ["Raju Yadav", "Mess in-charge"]].map(([n, r]) => ({ title: <Person name={n} sub={r} size={30} /> }))} /></Card>
      </Grid>
    </Stack>
  );
}

export const screens = { "": Today, rooms: Rooms, outpass: Outpass, visitors: Visitors, mess: Mess, welfare: Welfare, assets: Assets, notices: Notices };
