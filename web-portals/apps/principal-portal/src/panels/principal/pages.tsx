"use client";

import { useState, type ComponentType } from "react";
import { AlertTriangle, Check, Download, FileText, Phone, Send } from "lucide-react";
import { Badge, Button, Card, Chips, FormFields, Grid, Joy, KV, Notice, Person, Progress, Select, Stack, Stat, Stats, Textarea, Timeline, inr } from "@ai-gurukul/ui-components/ui";
import { BarsChart, LinesChart, TrendChart } from "@ai-gurukul/ui-components/charts";
import { Decide, Do, List, Page, Paper, PaperTable, PrintButton, Split, Table } from "@ai-gurukul/ui-components/kit";
import { CLASSES, MONTHS, SUBJECTS, people } from "@ai-gurukul/utilities/sample/mock";
import { SCHOOL } from "@ai-gurukul/ui-components/shared/papers";

const P = "/principal";

function Request() {
  return (
    <Page title="Purchase: 30 beakers" sub="PO-214 · asked by the Science lab on 19 December" actions={<Decide />}>
      <Split side={<><Card title="Steps"><Timeline items={[{ time: "19 Dec", title: "Asked by lab assistant", tone: "green" }, { time: "20 Dec", title: "Checked by accounts", sub: "Budget is available", tone: "green" }, { time: "Now", title: "You decide", tone: "amber" }]} /></Card><Card title="Ask a question"><Textarea aria-label="Question" placeholder="They get it in the app" /><div className="mt-2"><Do size="sm" icon={Send} label="Send" done="Question sent" /></div></Card></>}>
        <Card><KV cols={3} items={[["Item", "Beakers 250 ml × 30"], ["Cost", inr(5400)], ["Supplier", "Raipur Scientific Co."], ["Needed by", "28 December"], ["In stock now", "18, at least 40 needed"], ["Budget left", "₹7.1 lakh"]]} /></Card>
        <Card title="Prices from 3 shops"><Table right={[1]} head={["Shop", "Price", "Delivery"]} rows={[["Raipur Scientific Co.", inr(5400), "3 days"], ["Durg Lab House", inr(5850), "2 days"], ["Online", inr(5250), "9 days"]]} /></Card>
        <Joy title="Joy's view">The lab is 22 beakers short and practicals start on 4 January. The price is fair and it can arrive in time.</Joy>
      </Split>
    </Page>
  );
}
function History() {
  return (
    <Page title="Past decisions" sub="Everything you approved or declined" actions={<Button icon={Download}>Excel</Button>}>
      <Stats cols={3}><Stat label="This month" value="64" /><Stat label="Approved" value="58" /><Stat label="Average reply" value="3 h" tone="up" /></Stats>
      <Card><Table search="Search" badge={[4]} head={["Date", "What", "Asked by", "Your words", "Decision"]} rows={[["20 Dec", "Leave, 21–22 Dec", "S. Patel", "Get well soon", "Approved"], ["19 Dec", "Class 8 picnic", "K. Sahu", "Please share the bus plan first", "Rejected"], ["18 Dec", "Diesel, ₹64,200", "Transport", "—", "Approved"], ["17 Dec", "Fee concession, 25%", "Accounts", "Good marks", "Approved"], ["15 Dec", "Notes: Ch 7 worksheet", "R. Sharma", "—", "Approved"]]} /></Card>
    </Page>
  );
}
function ClassReport() {
  return (
    <Page title="Class report" sub="Class 9-B · 41 students · class teacher K. Sahu" actions={<><Select aria-label="Class" options={CLASSES} defaultValue="9-B" className="h-9 w-24" /><PrintButton /></>}>
      <Stats><Stat label="Average" value="66%" tone="up" note="up 3%" /><Stat label="Attendance" value="93%" /><Stat label="Syllabus" value="58%" tone="warn" note="plan 62%" /><Stat label="Fees paid" value="88%" /></Stats>
      <Grid cols={2}><Card title="Marks by subject, %"><BarsChart x="s" data={SUBJECTS.slice(0, 6).map((s, i) => ({ s: s.slice(0, 7), v: [58, 66, 74, 70, 63, 61][i] }))} series={[{ key: "v", label: "Average %" }]} /></Card><Card title="Average over the year"><LinesChart x="t" domain={[50, 80]} data={["UT1", "UT2", "Half-yearly", "UT3"].map((t, i) => ({ t, a: [61, 62, 66, 66][i], b: [66, 68, 70, 71][i] }))} series={[{ key: "a", label: "9-B" }, { key: "b", label: "9-A" }]} /></Card></Grid>
      <Joy title="What stands out">Maths is the weak spot, and it started with Triangles. 9-A did the same chapter with a hands-on activity and scored 11% more.</Joy>
    </Page>
  );
}
function Watchlist() {
  const [f, setF] = useState("All");
  const rows = people(9, 58).map((n, i) => ({ n, c: CLASSES[i + 2], k: ["Marks", "Attendance", "Both"][i % 3], s: ["Marks fell from 68% to 49%", "Present only 71%", "Marks 41%, present 74%"][i % 3], w: ["Class teacher met parent", "Nobody yet", "Extra class on Saturdays"][i % 3] }));
  return (
    <Page title="Students who need help" sub="Found from marks and attendance. Please treat with care.">
      <Chips options={["All", "Marks", "Attendance", "Both"]} value={f} onChange={setF} />
      <Card><Table head={["Student", "Why", "What we did", ""]} rows={rows.filter((r) => f === "All" || r.k === f).map((r) => [<Person key="p" name={r.n} sub={`Class ${r.c}`} size={28} />, r.s, r.w === "Nobody yet" ? <Badge key="b" tone="red">Nobody yet</Badge> : r.w, <Do key={r.n} size="sm" icon={Phone} label="Ask teacher to call" done={`Class teacher of ${r.c} was asked`} />])} /></Card>
    </Page>
  );
}
function Dues() {
  return (
    <Page title="Pending dues" sub="Who has not paid, and for how long" actions={<Do variant="primary" icon={Send} label="Ask accounts to call" done="Accounts team was told" />}>
      <Stats><Stat label="Total due" value="₹18.4 L" /><Stat label="Families" value="148" /><Stat label="Over 30 days" value="₹6.2 L" tone="warn" /><Stat label="Asked for more time" value="12" /></Stats>
      <Card title="By class, ₹ lakh"><BarsChart x="c" height={200} data={["10-A", "9-B", "12-Com", "7-A", "11-Sci"].map((c, i) => ({ c, v: [2.4, 2.1, 1.8, 1.2, 0.9][i] }))} series={[{ key: "v", label: "₹ lakh" }]} /></Card>
      <Card title="Families who asked for help"><List items={people(3, 47).map((n, i) => [n, ["Father lost his job", "Wants to pay in 3 parts", "Two children here"][i], <Decide key={n} />])} /></Card>
    </Page>
  );
}
function Budget() {
  const b = [["Salaries", 180, 131], ["Transport", 42, 33], ["Repairs", 18, 17.4], ["Electricity and water", 12, 8.1], ["Labs and books", 15, 7.9], ["Events", 6, 3.2]] as const;
  return (
    <Page title="Budget" sub="2026-27 · ₹ lakh · 9 of 12 months done">
      <Split side={<Notice tone="amber" icon={AlertTriangle}>Repairs is almost used up. Accounts asked to move ₹3 lakh from Labs and books.<div className="mt-3"><Decide /></div></Notice>}>
        <Card><Stack>{b.map(([h, p, s]) => <div key={h}><div className="mb-1 flex justify-between text-sm"><span className="font-medium">{h}</span><span className="text-ink-600">{s} of {p}</span></div><Progress value={(s / p) * 100} tone={s / p > 0.9 ? "red" : "brand"} label={h} /></div>)}</Stack></Card>
        <Card title="Spent each month"><TrendChart x="m" height={200} data={MONTHS.map((m, i) => ({ m, v: [24, 21, 22, 25, 23, 31][i] }))} series={[{ key: "v", label: "₹ lakh" }]} /></Card>
      </Split>
    </Page>
  );
}
function Weekly() {
  const periods = [1, 2, 3, 4, 5, 6, 7, 8];
  return (
    <Page title="Weekly report" sub="Attention in class, 14 to 19 December. Class totals only." actions={<PrintButton />}>
      <Card title="Attention by day and period, %"><div className="overflow-x-auto"><table className="w-full min-w-[560px] border-separate border-spacing-1 text-center text-xs"><thead><tr><th scope="col"><span className="sr-only">Day</span></th>{periods.map((p) => <th key={p} scope="col" className="font-semibold text-ink-600">P{p}</th>)}</tr></thead><tbody>{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => <tr key={d}><th scope="row" className="text-left font-semibold">{d}</th>{periods.map((p) => { const v = 92 - (p === 6 ? 20 : p > 6 ? 11 : 0) - ((i * 5 + p * 3) % 9); return <td key={p} className={v >= 85 ? "rounded-lg bg-emerald-200 py-2.5 font-semibold text-emerald-950" : v >= 75 ? "rounded-lg bg-emerald-50 py-2.5 font-semibold text-emerald-900" : "rounded-lg bg-amber-100 py-2.5 font-semibold text-amber-950"}>{v}</td>; })}</tr>)}</tbody></table></div></Card>
      <Joy title="What to try">Attention is lowest just after lunch. Move Games or Art to period 6 on two days and compare next week.</Joy>
      <Grid cols={2}><Card title="Most improved"><List items={[["Class 7-A", "79% → 86%", "Active"], ["Class 6-B", "74% → 79%", "Active"]]} /></Card><Card title="Needs a look"><List items={[["Class 11-Com", "Down 6% this week", "Review"], ["Camera in 8-B", "Blurry since Thursday", "Review"]]} /></Card></Grid>
    </Page>
  );
}
function Observe() {
  const q = ["Lesson starts with a clear goal", "All children take part", "Teacher checks if they understood", "Board and books are used well", "Children who need help get help"];
  const [s, setS] = useState<Record<number, number>>({});
  const n = Object.keys(s).length;
  return (
    <Page title="Classroom visit" sub="Sit in a class for 15 minutes and share kind, useful notes">
      <Split side={<><Card title="Score so far"><p className="font-display text-2xl font-bold">{n ? (Object.values(s).reduce((a, b) => a + b, 0) / n).toFixed(1) : "—"}<span className="text-sm font-medium text-ink-600"> of 5</span></p><p className="text-xs text-ink-600">{n} of {q.length} marked</p></Card><Card title="Past visits"><List items={[["A. Verma · 10-B", "11 Dec", "4.4"], ["K. Sahu · 7-A", "4 Dec", "3.8"]]} tone="blue" /></Card></>}>
        <Card><FormFields fields={[{ label: "Teacher", type: "select", options: ["R. Sharma", "A. Verma", "S. Patel", "K. Sahu"] }, { label: "Class", type: "select", options: CLASSES }]} /></Card>
        <Card title="What you saw"><ul className="divide-y divide-ink-100">{q.map((t, i) => <li key={t} className="flex flex-wrap items-center justify-between gap-2 py-3"><span className="text-sm font-medium">{t}</span><span className="flex gap-1" role="radiogroup" aria-label={t}>{[1, 2, 3, 4, 5].map((v) => <button key={v} type="button" role="radio" aria-checked={s[i] === v} onClick={() => setS({ ...s, [i]: v })} className={s[i] === v ? "h-9 w-9 rounded-lg bg-brand-gradient text-sm font-bold text-white" : "h-9 w-9 rounded-lg text-sm font-semibold ring-1 ring-ink-200 hover:bg-brand-50"}>{v}</button>)}</span></li>)}</ul></Card>
        <Card title="Notes for the teacher"><FormFields fields={[{ label: "What went well", type: "textarea" }, { label: "One thing to try", type: "textarea" }]} /><div className="mt-3 flex justify-end"><Do variant="primary" label="Share with teacher" done="Shared with the teacher" /></div></Card>
      </Split>
    </Page>
  );
}
function Monthly() {
  return (
    <Page title="Monthly report" sub="For the school committee" actions={<><Do icon={Send} label="Send to committee" done="Report sent to 9 members" /><PrintButton /></>}>
      <Paper {...SCHOOL} title="Monthly report" no="December 2026" sign="Principal">
        <p>December was a good month. Attendance stayed at 94%, and fee collection was the best this year. Two classes are behind in Science and have extra periods from January.</p>
        <PaperTable head={["", "November", "December"]} rows={[["Student attendance", "93%", "94%"], ["Staff attendance", "95%", "96%"], ["Average marks", "67%", "68%"], ["Syllabus done", "54%", "61%"], ["Fees collected", "₹22 L", "₹52 L"], ["Buses on time", "91%", "93%"]]} />
        <div><p className="font-bold">Plan for January</p><ul className="ml-5 mt-1 list-disc space-y-1"><li>Pre-board exams from 19 to 31 January</li><li>Extra Science periods for 9-B and 10-A</li><li>Repair the roof of Block B</li></ul></div>
      </Paper>
    </Page>
  );
}
function Inspection() {
  return (
    <Page title="Inspection file" sub="Keep these papers ready for board and district visits" actions={<Button icon={Download}>Download all</Button>}>
      <Card><div className="flex items-center gap-3"><Progress value={83} label="Ready" /><b className="shrink-0 text-sm">10 of 12 ready</b></div></Card>
      <Grid cols={2}>{[["School", [["Board affiliation", "Valid to 2029", "Done"], ["Building safety", "Valid to March 2027", "Done"], ["Fire safety", "Ends in 20 days", "Due"]]], ["Staff", [["Teacher certificates", "46 of 46", "Done"], ["Police checks", "All staff", "Done"], ["Child safety training", "3 staff left", "Pending"]]], ["Students", [["Admission register", "Up to date", "Done"], ["RTE list", "92 students", "Done"], ["Consent forms", "96%", "Done"]]], ["Health", [["Drinking water test", "November", "Done"], ["Kitchen licence", "Valid to 2028", "Done"], ["First aid boxes", "8 of 8", "Done"]]]].map(([t, l]) => <Card key={t as string} title={t as string}><List icon={FileText} items={l as [string, string, string][]} /></Card>)}</Grid>
      <Button icon={Check} href={`${P}/reports/monthly`}>Open monthly report</Button>
    </Page>
  );
}
export const pages: Record<string, ComponentType> = {
  "approvals/request": Request, "approvals/history": History, "performance/class": ClassReport, "performance/watchlist": Watchlist, "finance/dues": Dues, "finance/budget": Budget,
  "classroom/weekly": Weekly, "classroom/observe": Observe, "reports/monthly": Monthly, "reports/inspection": Inspection,
};
