"use client";

import { useState, type ComponentType } from "react";
import { AlertTriangle, Download, Phone, Plus, Send } from "lucide-react";
import { Badge, Button, Card, Field, FormFields, FormModal, Grid, Joy, KV, Notice, Progress, Select, Stat, Stats, Timeline, Toggle, cn } from "@ai-gurukul/ui-components/ui";
import { BarsChart, LinesChart } from "@ai-gurukul/ui-components/charts";
import { Do, Form, List, Meters, Page, Pick, PrintButton, Split, Table } from "@ai-gurukul/ui-components/kit";
import { MONTHS } from "@ai-gurukul/utilities/sample/mock";
import { GV_BLOCKS } from "@ai-gurukul/utilities/sample/records";

const G = "/government";
function SchoolSyllabus() {
  return (
    <Page title="Govt. HSS Tilda" sub="Class 10 Science · 3 chapters behind the state plan" actions={<Button icon={Send} variant="primary" href={`${G}/syllabus/circular`}>Write to school</Button>}>
      <Split side={<><Card title="Why it is late"><List icon={AlertTriangle} items={[["Science teacher post is empty", "Since 4 November"], ["6 days lost to rain", "August"]]} /></Card><Joy title="What can help">KV Bilaspur teaches the same chapter live on Tuesdays. Tilda can join with one screen.</Joy></>}>
        <Card title="Plan and real, chapters done"><LinesChart x="m" data={MONTHS.map((m, i) => ({ m, p: 2 * i + 2, a: [2, 4, 5, 7, 8, 9][i] }))} series={[{ key: "p", label: "Plan" }, { key: "a", label: "Done" }]} /></Card>
        <Card title="By class"><Table head={["Class and subject", "Plan", "Done", "Progress"]} rows={[["10 Science", "12", "9", 75], ["10 Maths", "11", "10", 91], ["9 Science", "9", "8", 89], ["9 Social Science", "10", "10", 100]].map(([a, b, c, v]) => [a, b, c, <Progress key="p" value={v as number} tone={(v as number) < 80 ? "red" : "green"} label={`${a} progress`} className="w-32" />])} /></Card>
      </Split>
    </Page>
  );
}
function Circular() {
  return (
    <Page title="Send a circular" sub="Goes to principals in the app, with proof of reading">
      <Split side={<Card title="Sent before"><List items={[["Extra Science periods in January", "18 Dec · 38 schools", "92% read"], ["Winter vacation dates", "15 Dec · 214 schools", "100% read"], ["Pre-board rules", "8 Dec · 160 schools", "97% read"]]} tone="blue" /></Card>}>
        <Card><Form submit="Send circular" done="Circular sent" fields={[{ label: "Subject", required: true, full: true }, { label: "To", type: "select", options: ["Schools behind by 2 or more chapters (4)", "Tilda block (44)", "All schools (214)"], full: true }, { label: "Message", type: "textarea", required: true }, { label: "File", type: "file" }, { label: "Reply needed by", type: "date" }, { label: "Language", type: "select", options: ["Hindi", "Hindi and English"] }]}><Toggle defaultOn label="Ask principals to confirm they read it" /></Form></Card>
      </Split>
    </Page>
  );
}
function Compare() {
  const [a, setA] = useState(GV_BLOCKS[2].b), [b, setB] = useState(GV_BLOCKS[3].b);
  const A = GV_BLOCKS.find((x) => x.b === a)!, B = GV_BLOCKS.find((x) => x.b === b)!;
  const rows = [["Attendance %", "att"], ["Syllabus %", "syl"], ["Average score %", "avg"]] as const;
  return (
    <Page title="Compare blocks" sub="Put two blocks side by side" actions={<PrintButton label="Print" />}>
      <Card><div className="grid gap-3 sm:grid-cols-2"><Field label="First block"><Select options={GV_BLOCKS.map((x) => x.b)} value={a} onChange={(e) => setA(e.target.value)} /></Field><Field label="Second block"><Select options={GV_BLOCKS.map((x) => x.b)} value={b} onChange={(e) => setB(e.target.value)} /></Field></div></Card>
      <Grid cols={2}><Card title={a === b ? a : `${a} and ${b}`}><BarsChart x="k" data={rows.map(([k, f]) => ({ k, a: A[f], b: B[f] }))} series={[{ key: "a", label: a }, { key: "b", label: `${b} ` }]} /></Card><Card title="Numbers"><Table right={[1, 2, 3]} head={["", a, `${b} `, "Gap"]} rows={[["Schools", A.schools, B.schools, A.schools - B.schools], ["Students", A.students.toLocaleString("en-IN"), B.students.toLocaleString("en-IN"), (A.students - B.students).toLocaleString("en-IN")], ...rows.map(([k, f]) => [k, A[f], B[f], A[f] - B[f]])]} /></Card></Grid>
    </Page>
  );
}
function Levels() {
  return (
    <Page title="Learning levels" sub="Can children read and do maths at their class level? No names are shown.">
      <Stats><Stat label="Reads at class level" value="68%" tone="up" note="up 5%" /><Stat label="Maths at class level" value="54%" tone="up" note="up 4%" /><Stat label="Girls" value="66%" /><Stat label="Boys" value="61%" /></Stats>
      <Card title="Children at class level, %"><BarsChart x="c" data={["Class 6", "Class 7", "Class 8", "Class 9", "Class 10"].map((c, i) => ({ c, r: [61, 64, 68, 71, 74][i], m: [58, 55, 53, 51, 54][i] }))} series={[{ key: "r", label: "Reading" }, { key: "m", label: "Maths" }]} /></Card>
      <Grid cols={2}><Card title="Hardest topics"><Meters items={[["Fractions, Class 6", 41], ["Algebra, Class 8", 44], ["Essay in Hindi, Class 7", 52]]} /></Card><Joy title="What the numbers say">Reading gets better each year but maths falls until Class 9. Blocks that use the maths lab in Class 6 do not show this fall.</Joy></Grid>
    </Page>
  );
}
function Heatmap() {
  const [s, setS] = useState(0);
  const bl = GV_BLOCKS[s];
  return (
    <Page title="Attendance map" sub="Each square is one block for one week. Darker is better.">
      <Split side={<Card title={bl.b}><KV cols={1} items={[["Today", `${bl.att}%`], ["Schools", bl.schools], ["Students", bl.students.toLocaleString("en-IN")]]} /><Button full className="mt-4" href={`${G}/performance/${bl.id}`}>Open block</Button></Card>}>
        <Card><div className="overflow-x-auto"><table className="w-full min-w-[560px] border-separate border-spacing-1 text-center text-xs"><thead><tr><th scope="col" className="text-left">Block</th>{Array.from({ length: 8 }, (_, w) => <th key={w} scope="col">W{w + 1}</th>)}</tr></thead><tbody>{GV_BLOCKS.map((b, i) => <tr key={b.id}><th scope="row" className="text-left"><button type="button" aria-pressed={s === i} onClick={() => setS(i)} className={cn("rounded-lg px-2 py-1.5 font-semibold", s === i ? "bg-brand-50 text-brand-700" : "hover:bg-ink-50")}>{b.b}</button></th>{Array.from({ length: 8 }, (_, w) => { const v = b.att - 3 + ((i * 3 + w * 5) % 7); return <td key={w} className={cn("rounded-lg py-2.5 font-semibold", v >= 94 ? "bg-emerald-700 text-white" : v >= 90 ? "bg-emerald-200 text-emerald-950" : v >= 86 ? "bg-amber-100 text-amber-950" : "bg-rose-200 text-rose-950")}>{v}</td>; })}</tr>)}</tbody></table></div></Card>
      </Split>
    </Page>
  );
}
function DropOut() {
  return (
    <Page title="Drop-out risk" sub="Counts only. The school sees names and calls the family.">
      <Stats><Stat label="Children at risk" value="312" tone="warn" /><Stat label="Came back this month" value="86" tone="up" /><Stat label="Girls" value="58%" /><Stat label="Most in" value="Class 9" /></Stats>
      <Card><Table right={[1, 2]} head={["School", "At risk", "Families called", "Main reason", ""]} rows={[["Govt. HSS Tilda", 31, 12, "Farm work"], ["Govt. HS Kharora", 24, 20, "Far from home"], ["Govt. MS Mandir Hasaud", 18, 4, "Moved for work"], ["Govt. HSS Arang", 15, 15, "Low marks"]].map((r) => [...r, <Do key="r" size="sm" icon={Phone} label="Remind school" done={`${r[0]} reminded`} />])} /></Card>
      <Notice>A child is counted when they miss 7 days in a row, or their marks and attendance both fall quickly.</Notice>
    </Page>
  );
}
function SchoolProfile() {
  return (
    <Page title="Govt. HSS Abhanpur" sub="UDISE 22110300117 (sample) · Abhanpur block" actions={<><PrintButton /><Button variant="primary" icon={Send} href={`${G}/syllabus/circular`}>Write to school</Button></>}>
      <Stats><Stat label="Rank in district" value="#4" tone="up" note="up 6 places" /><Stat label="Attendance" value="92%" /><Stat label="Syllabus" value="66%" /><Stat label="Average score" value="69%" /></Stats>
      <Split side={<Card title="School"><KV cols={1} items={[["Principal", "Shown to officers only"], ["Students", "1,420"], ["Teachers", "38 of 42 posts filled"], ["Smart classrooms", "6"], ["Last visit", "14 November"]]} /></Card>}>
        <Card title="Average score"><LinesChart x="t" domain={[50, 80]} data={["2023", "2024", "2025", "2026"].map((t, i) => ({ t, s: [58, 61, 65, 69][i], d: [60, 61, 64, 66][i] }))} series={[{ key: "s", label: "This school" }, { key: "d", label: "District" }]} /></Card>
        <Card title="Building and services"><List items={[["Drinking water", undefined, "Done"], ["Toilets for girls", undefined, "Done"], ["Science lab", "Needs new taps", "Review"], ["Internet", "Works 88% of the time", "Review"]]} /></Card>
      </Split>
    </Page>
  );
}
function Actions() {
  return (
    <Page title="Action tracker" sub="What the district promised, and what is done" actions={<FormModal label="Add action" icon={Plus} title="Add an action" submit="Add" done="Action added" fields={[{ label: "What", required: true, full: true }, { label: "Who", type: "select", options: ["Block officer, Tilda", "Block officer, Arang", "District office"] }, { label: "By", type: "date" }]} />}>
      <Grid cols={3}>{[["To do", "blue", [["Fill Science teacher post, Tilda", "District office · 15 Jan"], ["Visit Govt. HS Kharora", "Block officer · 6 Jan"]]], ["Doing", "amber", [["Live Science class for 4 schools", "Block officers · started 15 Dec"], ["Repair lab taps, Abhanpur", "District office · 31 Dec"]]], ["Done", "green", [["Bus for Bangoli girls", "Attendance went up by 9%"], ["Maths kits to 38 schools", "2 Dec"]]]].map(([t, tone, l]) => <Card key={t as string} title={t as string} action={<Badge tone={tone as "blue"}>{(l as string[][]).length}</Badge>}><div className="space-y-2">{(l as string[][]).map(([a, b]) => <div key={a} className="rounded-xl bg-ink-50 p-3"><p className="text-sm font-semibold">{a}</p><p className="text-xs text-ink-600">{b}</p></div>)}</div></Card>)}</Grid>
      <Card title="Did it help? Tilda block"><Timeline items={[{ time: "October", title: "Attendance 82%" }, { time: "November", title: "Calls to families start" }, { time: "December", title: "Attendance 86%", tone: "green" }]} /></Card>
    </Page>
  );
}
function Builder() {
  const [n, setN] = useState(0);
  return (
    <Page title="Report builder" sub="Make a report for a meeting">
      <Split side={<Card title="Set up"><FormFields fields={[{ label: "About", type: "select", options: ["Attendance", "Syllabus", "Scores", "App use"], full: true }, { label: "From", type: "date" }, { label: "To", type: "date" }]} /><Field label="Blocks" className="mt-3"><Pick options={["All", ...GV_BLOCKS.map((b) => b.b)]} /></Field><Button full className="mt-4" variant="primary" onClick={() => setN(1)}>Make report</Button></Card>}>
        <Card title="Attendance by block" action={n ? <Button size="sm" icon={Download}>PDF</Button> : undefined}>{n ? <BarsChart x="b" data={GV_BLOCKS.map((b) => ({ b: b.b, v: b.att }))} series={[{ key: "v", label: "Attendance %" }]} /> : <p className="py-12 text-center text-sm text-ink-600">Choose on the side, then press Make report.</p>}</Card>
      </Split>
    </Page>
  );
}
export const pages: Record<string, ComponentType> = { "syllabus/school": SchoolSyllabus, "syllabus/circular": Circular, "performance/compare": Compare, "performance/students": Levels, "attendance/heatmap": Heatmap, "attendance/drop-out": DropOut, "rankings/school": SchoolProfile, "rankings/actions": Actions, "reports/builder": Builder };
