"use client";

import { GV_BEHIND, GV_BLOCKS, recordHref } from "@ai-gurukul/utilities/sample/records";
import { useState } from "react";
import { AlertTriangle, Download, FileText, Lock, School, TrendingDown, TrendingUp, Users } from "lucide-react";
import { Badge, Button, Card, DataTable, Grid, Hero, Notice, PageHeader, Progress, Rows, Segmented, Select, Stack, Stat, Stats, Tabs } from "@ai-gurukul/ui-components/ui";
import { BarsChart, LinesChart, TrendChart } from "@ai-gurukul/ui-components/charts";
import { MONTHS } from "@ai-gurukul/utilities/sample/mock";

const BLOCKS = GV_BLOCKS;

function Scope() {
  const [lvl, setLvl] = useState("District");
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Segmented label="Level" options={["State", "District", "Block"]} value={lvl} onChange={setLvl} />
      <Select aria-label="Area" options={["Raipur district", "Durg district", "Bilaspur district"]} className="h-9 w-44" />
      <Select aria-label="Board" options={["All boards", "CGBSE", "CBSE"]} className="h-9 w-32" />
    </div>
  );
}

function Overview() {
  return (
    <Stack>
      <Hero eyebrow="District Education Office" title="Raipur district" subtitle="214 schools on AI Gurukul. Totals only, never individual children." emoji="🏛️" actions={<Scope />} />
      <Notice icon={Lock}>You see totals and averages only. No child&apos;s name, photo or individual marks are ever shown here.</Notice>
      <Stats cols={5}>
        <Stat label="Schools" value="214" icon={School} /><Stat label="Students" value="94,100" icon={Users} /><Stat label="Attendance today" value="91.2%" tone="up" note="+1.4% vs last month" />
        <Stat label="Syllabus on track" value="168 / 214" note="46 schools behind" tone="warn" /><Stat label="Average score" value="66%" note="Half-yearly" />
      </Stats>
      <Grid cols={3}>
        <Card title="Syllabus covered vs plan" subtitle="District average" className="xl:col-span-2"><LinesChart x="m" domain={[0, 100]} data={MONTHS.map((m, i) => ({ m, plan: 15 + i * 12, actual: 14 + i * 10.5 }))} series={[{ key: "plan", label: "Plan %" }, { key: "actual", label: "Covered %" }]} /></Card>
        <Card title="Alerts" action={<Badge tone="red">5</Badge>}>
          <Rows items={[
            { icon: AlertTriangle, title: "Tilda block: syllabus 18% behind", sub: "12 schools · Class 10 Science, Maths" },
            { icon: TrendingDown, title: "Attendance under 80% in 6 schools", sub: "Mostly Saturdays" },
            { icon: AlertTriangle, title: "3 schools have not used the app in 2 weeks", sub: "Arang block" },
          ]} />
        </Card>
      </Grid>
      <Card title="Blocks"><DataTable rows={BLOCKS} rowHref={(r) => recordHref("government", "performance", r.id)} columns={[
        { key: "b", label: "Block", render: (r) => <span className="font-medium text-ink-900">{r.b}</span> }, { key: "schools", label: "Schools", align: "right" }, { key: "students", label: "Students", align: "right", render: (r) => r.students.toLocaleString("en-IN") },
        { key: "att", label: "Attendance", align: "right", render: (r) => `${r.att}%` }, { key: "syl", label: "Syllabus", render: (r) => <div className="flex w-36 items-center gap-2"><Progress value={r.syl} tone={r.syl < 60 ? "amber" : "brand"} label="Syllabus" /><span className="text-xs">{r.syl}%</span></div> },
        { key: "avg", label: "Avg score", align: "right", render: (r) => `${r.avg}%` }, { key: "trend", label: "Trend", render: (r) => r.trend === "up" ? <TrendingUp className="h-4 w-4 text-emerald-600" aria-label="Improving" /> : <TrendingDown className="h-4 w-4 text-red-600" aria-label="Falling" /> },
      ]} /></Card>
    </Stack>
  );
}

function Syllabus() {
  return (
    <Stack>
      <PageHeader title="Syllabus tracker" subtitle="Are schools teaching the approved syllabus on time?" actions={<Scope />} />
      <Tabs tabs={[
        { id: "track", label: "On track", content: (
          <Grid cols={2}>
            <Card title="Class 10 · by subject"><BarsChart x="s" data={["Maths", "Science", "SSt", "English", "Hindi"].map((s, i) => ({ s, plan: 72, done: [58, 61, 70, 74, 76][i] }))} series={[{ key: "done", label: "Covered %" }, { key: "plan", label: "Planned %" }]} /></Card>
            <Card title="Schools behind by 2+ chapters"><DataTable pageSize={6} rows={GV_BEHIND} rowHref={(r) => recordHref("government", "syllabus", r.id)} columns={[{ key: "s", label: "School" }, { key: "sub", label: "Subject" }, { key: "n", label: "Chapters behind", align: "right" }]} /></Card>
          </Grid>
        ) },
        { id: "align", label: "Curriculum alignment", content: (
          <Card title="Is content matched to the state syllabus?">
            <Stack>{[["CGBSE Class 9 Science", 100], ["CGBSE Class 10 Maths", 100], ["CGBSE Class 8 Social Science", 76], ["CGBSE Class 6 Hindi", 40]].map(([t, v]) => <div key={t as string}><div className="mb-1 flex justify-between text-sm"><span>{t}</span><span>{v}% of topics mapped</span></div><Progress value={v as number} tone={(v as number) < 60 ? "amber" : "green"} label={t as string} /></div>)}</Stack>
          </Card>
        ) },
      ]} />
    </Stack>
  );
}

function Performance() {
  return (
    <Stack>
      <PageHeader title="School performance" subtitle="Average results and learning progress" actions={<Scope />} />
      <Grid cols={2}>
        <Card title="Average score by block"><BarsChart x="b" data={BLOCKS.map((b) => ({ b: b.b, v: b.avg }))} series={[{ key: "v", label: "Average %" }]} /></Card>
        <Card title="Learning gains this year"><TrendChart x="m" data={["UT1", "UT2", "Half-yearly", "UT3"].map((m, i) => ({ m, v: [58, 61, 66, 68][i] }))} series={[{ key: "v", label: "District average %" }]} /></Card>
      </Grid>
    </Stack>
  );
}

function Attendance() {
  return (
    <Stack>
      <PageHeader title="Attendance" subtitle="Students and teachers, updated every morning" actions={<Scope />} />
      <Stats cols={4}><Stat label="Students today" value="91.2%" tone="up" /><Stat label="Teachers today" value="95.8%" /><Stat label="Girls" value="91.9%" /><Stat label="Boys" value="90.5%" /></Stats>
      <Card title="Daily attendance, December"><LinesChart x="d" domain={[70, 100]} data={Array.from({ length: 18 }, (_, i) => ({ d: `${i + 1}`, s: 88 + ((i * 7) % 6), t: 94 + ((i * 3) % 4) }))} series={[{ key: "s", label: "Students %" }, { key: "t", label: "Teachers %" }]} /></Card>
    </Stack>
  );
}

function Rankings() {
  return (
    <Stack>
      <PageHeader title="Rankings and alerts" subtitle="Compare schools and blocks and see who needs support" actions={<Scope />} />
      <Grid cols={2}>
        <Card title="Most improved schools"><Rows items={[["Govt. HSS Mandir Hasaud", "+11% average score"], ["Atmanand School Raipur", "+9%"], ["Govt. Girls HSS Arang", "+8%"]].map(([t, s], i) => ({ title: `${i + 1}. ${t}`, right: <Badge tone="green">{s}</Badge> }))} /></Card>
        <Card title="Need support"><Rows items={[["Govt. HSS Tilda", "Syllabus 3 chapters behind"], ["Govt. HS Kharora", "Attendance 78%"], ["Govt. MS Bangoli", "App not used in 2 weeks"]].map(([t, s]) => ({ icon: AlertTriangle, title: t, sub: s, right: <Button size="sm" href="/government/syllabus/circular">Send note</Button> }))} /></Card>
      </Grid>
    </Stack>
  );
}

function Reports() {
  return (
    <Stack>
      <PageHeader title="Reports" subtitle="Download reports for meetings and the state office" />
      <Card><Rows items={["Monthly district summary", "Block-wise syllabus progress", "Attendance by school", "Board exam readiness", "App usage by school"].map((t) => ({ icon: FileText, title: t, sub: "December 2026", right: <div className="flex gap-2"><Button size="sm" icon={Download}>PDF</Button><Button size="sm" icon={Download}>Excel</Button></div> }))} /></Card>
    </Stack>
  );
}

export const screens = { "": Overview, syllabus: Syllabus, performance: Performance, attendance: Attendance, rankings: Rankings, reports: Reports };
