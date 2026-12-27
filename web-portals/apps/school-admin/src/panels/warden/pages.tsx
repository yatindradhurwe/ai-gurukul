"use client";

import type { ComponentType } from "react";
import { AlertTriangle, LogIn, LogOut, Phone, Plus, QrCode, Send, Sparkles, Star, Wrench } from "lucide-react";
import { Badge, Button, Card, FormModal, Grid, Input, Joy, KV, Notice, Person, Select, Stat, Stats, Textarea, Timeline, inr } from "@ai-gurukul/ui-components/ui";
import { BarsChart } from "@ai-gurukul/ui-components/charts";
import { Decide, Do, List, Meters, Page, PrintButton, Seg, Split, Table } from "@ai-gurukul/ui-components/kit";
import { people } from "@ai-gurukul/utilities/sample/mock";

const G = people(48, 300);
function Room() {
  return (
    <Page title="Room 204" sub="Floor 2 · 4 beds · full" actions={<Button variant="primary" icon={Wrench} href="/warden/welfare/complaint">Report a repair</Button>}>
      <Split side={<><Card title="Things in the room"><List items={[["Beds", "4", "Done"], ["Mattresses", "4", "Done"], ["Fan", "1 makes noise", "Review"], ["Cupboards", "4", "Done"]]} /></Card><Card title="Room check"><p className="text-sm text-ink-700">Last checked on Sunday. Clean and tidy.</p><div className="mt-3"><Do full label="Checked today" done="Room check saved" /></div></Card></>}>
        <Grid cols={2}>{G.slice(12, 16).map((n, i) => <Card key={n + i}><Person name={n} sub={`Bed ${"ABCD"[i]} · Class ${["9-B", "9-A", "10-B", "9-B"][i]}`} /><div className="mt-3"><KV items={[["Home", ["Bhilai", "Kanker", "Korba", "Bastar"][i]], ["Mess", i === 2 ? "Jain" : "Veg"], ["Health", i === 1 ? "Asthma" : "No problem"], ["Fee", "Paid"]]} /></div></Card>)}</Grid>
      </Split>
    </Page>
  );
}
function Change() {
  return (
    <Page title="Room change requests" sub="12 beds are free now">
      <Card><Table head={["Student", "From", "Wants", "Why", ""]} rows={people(4, 312).map((n, i) => [n, ["204-B", "207-A", "201-D", "210-C"][i], ["Room with sister, 208", "Lower floor", "Quiet room", "Any other room"][i], ["Sister joined this year", "Leg injury", "Class 12 exams", "Fan does not work"][i], <Decide key="d" />])} /></Card>
      <Joy title="Joy's idea">Give the lower floor to {people(4, 312)[1]} first. Room 103 has a free bed near the stairs and the bathroom.</Joy>
    </Page>
  );
}
function Pass() {
  return (
    <Page narrow title="Gate pass" actions={<PrintButton label="Print" />}>
      <div className="overflow-hidden rounded-3xl bg-white shadow-lift ring-1 ring-ink-200/60"><div className="flex items-center justify-between bg-brand-gradient p-5 text-white"><div><p className="text-xs text-white/80">Sarojini girls hostel · KV Durg</p><p className="font-display text-xl font-bold">Out-pass OP-611</p></div><Badge tone="green">Approved</Badge></div><div className="flex flex-wrap items-center gap-6 p-5"><QrCode className="h-28 w-28" aria-label="Gate pass QR code" /><KV items={[["Student", people(5, 320)[0]], ["Going to", "Home, Bhilai"], ["Can leave", "Sat 26 Dec, 10 am"], ["Must return", "Sun 27 Dec, 6 pm"], ["Goes with", "Mother"], ["Mother's phone", "+91 98765 43210"]]} /></div></div>
      <Card title="Approved by" className="print:hidden"><Timeline items={[{ time: "20 Dec, 6:10 pm", title: "Mother said yes in the app", tone: "green" }, { time: "20 Dec, 7:00 pm", title: "Warden Meena Thakur", tone: "green" }]} /></Card>
    </Page>
  );
}
function Gate() {
  return (
    <Page title="Gate log" sub="Who is out right now" actions={<Seg label="Day" options={["Today", "Week"]} />}>
      <Stats><Stat label="Out now" value="3" /><Stat label="Came back" value="11" /><Stat label="Late" value="1" tone="warn" /><Stat label="Without a pass" value="0" tone="up" /></Stats>
      <Notice tone="red" icon={AlertTriangle}><b>Isha Rao</b> should have been back at 6 pm. <a className="font-semibold underline" href="tel:+919800000000">Call her parent</a></Notice>
      <Card><Table search="Search student" badge={[4]} head={["Student", "Out", "Back by", "Came back", "Status", ""]} rows={people(6, 322).map((n, i) => [n, `${3 + (i % 2)}:${10 + i * 6} pm`, "6:00 pm", i < 4 ? `5:${30 + i * 6} pm` : "—", i < 4 ? "Returned" : i === 4 ? "Late" : "Out", i < 4 ? "" : <Do key="b" size="sm" icon={LogIn} label="Back now" done={`${n} is back`} />])} /></Card>
    </Page>
  );
}
function Guardians() {
  return (
    <Page title="Allowed guardians" sub="Only these people can meet or take a student" actions={<FormModal label="Add guardian" icon={Plus} title="Add a guardian" submit="Ask parent to confirm" done="Sent to the parent to confirm" fields={[{ label: "Student", type: "select", options: G.slice(0, 12), full: true }, { label: "Guardian name", required: true }, { label: "Relation", type: "select", options: ["Uncle", "Aunt", "Grandparent", "Brother or sister"] }, { label: "Phone", type: "tel", required: true }, { label: "Photo ID", type: "file" }]} />}>
      <Card><Table search="Search student or guardian" badge={[4]} head={["Student", "Guardian", "Relation", "Phone", "Status"]} rows={G.slice(0, 9).map((n, i) => [n, people(9, 330)[i], ["Mother", "Father", "Uncle"][i % 3], `+91 98••• ••${210 + i}`, i === 5 ? "Pending" : "Approved"])} /></Card>
    </Page>
  );
}
function Planner() {
  const d = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return (
    <Page title="Menu planner" sub="28 December to 3 January" actions={<><Button icon={Sparkles}>Joy, plan the week</Button><Do variant="primary" icon={Send} label="Share menu" done="Menu sent to students and parents" /></>}>
      <Split side={<><Card title="Food value, a day"><Meters items={[["Energy", 92], ["Protein", 71], ["Iron", 58], ["Vitamin C", 83]]} /><p className="mt-3 text-xs text-ink-600">Add chana or spinach twice a week for more iron.</p></Card><Card title="Cost"><KV cols={1} items={[["For one student a day", inr(106)], ["Budget", inr(110)]]} /></Card></>}>
        <Card><Table head={["Day", "Breakfast", "Lunch", "Snack", "Dinner"]} rows={d.map((x, i) => [x, ...[["Poha", "Upma", "Idli", "Paratha", "Dosa", "Aloo puri", "Chole bhature"], ["Dal rice", "Rajma rice", "Kadhi rice", "Dal rice", "Chole rice", "Veg pulao", "Special thali"], ["Fruit", "Sprouts", "Biscuit", "Fruit", "Chana", "Fruit", "Cake"], ["Paneer roti", "Mix veg roti", "Aloo gobi roti", "Egg curry or paneer", "Dal makhani", "Khichdi", "Biryani"]].map((m, j) => <Input key={j} aria-label={`${x} ${["breakfast", "lunch", "snack", "dinner"][j]}`} defaultValue={m[i]} className="h-8 min-w-[110px]" />)])} /></Card>
      </Split>
    </Page>
  );
}
function Feedback() {
  return (
    <Page title="Food feedback" sub="Students rate each meal in the app">
      <Stats cols={3}><Stat label="This week" value="3.9 ★" tone="up" /><Stat label="Loved most" value="Rajma rice" icon={Star} /><Stat label="Food thrown away" value="14 kg" note="3 kg less" tone="up" /></Stats>
      <Card title="Rating by dinner"><BarsChart x="d" height={200} data={["Paneer", "Mix veg", "Aloo gobi", "Egg curry", "Dal makhani", "Khichdi"].map((d, i) => ({ d, v: [4.6, 3.1, 3.6, 4.2, 4.4, 2.9][i] }))} series={[{ key: "v", label: "Stars out of 5" }]} /></Card>
      <Card title="What they said"><List items={[["“Less oil in the sabzi please.”", "14 students said this", "Open"], ["“Khichdi was cold.”", "Saturday dinner", "In progress"], ["“Kheer was the best!”", "Monday dinner", "Done"]]} /></Card>
    </Page>
  );
}
function HealthRecord() {
  return (
    <Page title="Isha Rao" sub="Room 203-B · Class 9-A · in the sick bay since 5 pm" actions={<><Button icon={Phone} href="tel:+919800000000">Call parent</Button><Do variant="primary" icon={LogOut} label="Send back to room" done="Sent back to room · parent told" /></>}>
      <Split side={<><Card title="Health"><KV cols={1} items={[["Blood group", "B+"], ["Allergy", "Penicillin"], ["Long illness", "None"], ["Family doctor", "Dr. Rao, Durg"]]} /></Card><Notice tone="red" icon={AlertTriangle}>Do not give penicillin.</Notice></>}>
        <Card title="Today"><Timeline items={[{ time: "5:00 pm", title: "Fever 100.2°F", sub: "Headache", tone: "amber" }, { time: "5:15 pm", title: "Paracetamol 500 mg", sub: "Given by nurse Sushila" }, { time: "5:20 pm", title: "Parent told by phone", tone: "green" }, { time: "7:30 pm", title: "Fever 99.1°F", sub: "Feeling better", tone: "green" }]} /></Card>
        <Card title="Add a reading"><div className="flex flex-wrap gap-2"><Input aria-label="Temperature in °F" placeholder="Temperature °F" className="w-40" /><Input aria-label="Medicine" placeholder="Medicine, if given" className="min-w-[160px] flex-1" /><Do label="Save" variant="primary" done="Reading saved" /></div></Card>
        <Card title="Before"><List items={[["12 August", "Cold and cough · 1 day"], ["3 March", "Hurt knee · first aid"]]} /></Card>
      </Split>
    </Page>
  );
}
function Complaint() {
  return (
    <Page title="Room 207: fan not working" sub="C-318 · told by Kavya Netam, 2 days ago" actions={<Do variant="primary" label="Mark as fixed" done="Marked fixed · Kavya will confirm" />}>
      <Split side={<Card title="Who fixes it"><Select aria-label="Worker" options={["Ramu, electrician", "Shyam, plumber", "Outside company"]} /><div className="mt-3"><Do full icon={Phone} label="Send worker" done="Ramu was told" /></div></Card>}>
        <Card title="What happened"><p className="text-sm">The fan stops after 10 minutes and smells hot. We switched it off.</p><Notice tone="amber" icon={AlertTriangle}>A hot smell can be a wire problem. Please fix today.</Notice></Card>
        <Card title="Steps"><Timeline items={[{ time: "19 Dec, 8 pm", title: "Kavya told us", tone: "green" }, { time: "20 Dec, 9 am", title: "You saw it", tone: "green" }, { time: "Today", title: "Electrician comes at 4 pm", tone: "amber" }]} /></Card>
        <Card title="Reply to Kavya"><Textarea aria-label="Reply" defaultValue="Thank you for telling us. Ramu comes at 4 pm today. Please keep the fan off." /><div className="mt-2"><Do size="sm" icon={Send} label="Send" done="Reply sent" /></div></Card>
      </Split>
    </Page>
  );
}
function Repairs() {
  return (
    <Page title="Repairs" sub="Things to fix in the hostel" actions={<FormModal label="Add repair" icon={Plus} title="Add a repair" submit="Add" done="Repair added" fields={[{ label: "Item", type: "select", options: ["Fan", "Bed", "Mattress", "Water cooler", "Geyser"] }, { label: "Place", required: true }, { label: "What is wrong", type: "textarea" }]} />}>
      <Stats cols={3}><Stat label="Open" value="5" tone="warn" /><Stat label="Fixed this month" value="17" tone="up" /><Stat label="Spent" value="₹9,400" /></Stats>
      <Card><Table badge={[4]} right={[3]} head={["Item", "Place", "Worker", "Cost", "Status"]} rows={[["Ceiling fan", "Room 207", "Ramu", "₹450", "In progress"], ["Bed leg", "Room 112", "Carpenter", "₹300", "Open"], ["Geyser", "Floor 1 bathroom", "Shyam", "₹1,200", "Open"], ["Water cooler", "Floor 2", "Company", "₹2,100", "Resolved"]]} /></Card>
    </Page>
  );
}
function Sent() {
  return (
    <Page title="Sent notices" sub="Who has read what" actions={<Button variant="primary" icon={Send} href="/warden/notices">New notice</Button>}>
      <Card><Table right={[3]} head={["Notice", "To", "Sent", "Read"]} rows={[["Visiting hours changed", "Students and parents", "20 Dec", "91%"], ["Hot water 5 to 7 am only", "Students", "14 Dec", "98%"], ["Winter vacation: when to leave", "Parents", "12 Dec", "87%"]]} /></Card>
    </Page>
  );
}
function Duty() {
  const st = ["Meena Thakur", "Kamla Bai", "Sushila Dewangan", "Raju Yadav"];
  return (
    <Page title="Staff duty" sub="This week" actions={<Do variant="primary" label="Save and share" done="Duty list sent to staff" />}>
      <Card><Table head={["Name", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]} rows={st.map((n, i) => [n, ...Array.from({ length: 7 }, (_, d) => <Select key={d} aria-label={`${n}, day ${d + 1}`} options={["Day", "Night", "Off"]} defaultValue={(d + i * 2) % 7 === 6 ? "Off" : i === 1 ? "Night" : "Day"} className="h-8 w-24" />)])} /></Card>
      <Notice tone="amber" icon={AlertTriangle}>Only one person works at night. Rules ask for a second person when Kamla is off.</Notice>
    </Page>
  );
}
export const pages: Record<string, ComponentType> = { "rooms/room": Room, "rooms/change": Change, "outpass/pass": Pass, "outpass/gate": Gate, "visitors/guardians": Guardians, "mess/planner": Planner, "mess/feedback": Feedback, "welfare/record": HealthRecord, "welfare/complaint": Complaint, "assets/repairs": Repairs, "notices/history": Sent, "notices/duty": Duty };
