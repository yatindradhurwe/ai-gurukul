"use client";

import { useRouter } from "next/navigation";
import { PR_HOSTELS, PR_ROUTES, PR_TEACHERS, recordHref } from "@ai-gurukul/utilities/sample/records";
import { Check, Download, Eye, FileText, IndianRupee, Lock, UserCheck, X } from "lucide-react";
import { Badge, Button, Card, DataTable, Grid, Hero, Joy, heroBtn, heroBtnGhost, useToast, Notice, PageHeader, Person, Progress, Rows, Select, Stack, Stat, Stats, Tabs } from "@ai-gurukul/ui-components/ui";
import { BarsChart, DonutChart, LinesChart, TrendChart } from "@ai-gurukul/ui-components/charts";
import { CLASSES, MONTHS } from "@ai-gurukul/utilities/sample/mock";

function Dashboard() {
  const { toast } = useToast();
  const router = useRouter();
  return (
    <Stack>
      <Hero
        eyebrow="KV Durg · live view of the school"
        title="Good afternoon, Dr. Mishra"
        subtitle="The school is on track today. 7 approvals are waiting for you."
        emoji="🎓"
        actions={<><button type="button" onClick={() => router.push("/principal/approvals")} className={heroBtn}><Check className="h-4 w-4" />Review approvals</button><button type="button" onClick={() => toast("Today's report · sample action")} className={heroBtnGhost}><Download className="h-4 w-4" />Today&apos;s report</button></>}
      />
      <Joy>
        The school is on track. <b>Attendance 94.2%</b> (school average 93%). <b>Science and Maths for Class 10</b> are behind by 1–2 chapters with 9 weeks to pre-boards. <b>7 approvals</b> are waiting, 2 of them fee waivers. Teacher Rohit Sharma&apos;s classes had the best attention scores this week.
      </Joy>
      <Stats cols={5}>
        <Stat label="Students present" value="94.2%" tone="up" note="2,016 of 2,140" />
        <Stat label="Teachers present" value="62 / 66" />
        <Stat label="Periods running now" value="14" note="2 with cover teachers" />
        <Stat label="Fees this term" value="86%" tone="up" note="₹1.84 Cr" />
        <Stat label="Waiting for you" value="7" tone="warn" />
      </Stats>
      <Grid cols={3}>
        <Card title="Syllabus progress by class" className="xl:col-span-2">
          <BarsChart x="c" data={CLASSES.map((c, i) => ({ c, plan: 70, done: 55 + ((i * 7) % 25) }))} series={[{ key: "done", label: "Done %" }, { key: "plan", label: "Planned by today %" }]} />
        </Card>
        <Card title="Right now">
          <Rows items={[
            { title: "10-B · Science", sub: "R. Sharma · Teach mode · 92% attentive", right: <Badge tone="green">Live</Badge> },
            { title: "9-A · Maths", sub: "Cover: A. Verma for S. Patel", right: <Badge tone="amber">Cover</Badge> },
            { title: "12-Sci · Physics", sub: "Live class from KV Bilaspur", right: <Badge tone="blue">Shared</Badge> },
            { title: "7-A · English", sub: "M. Tiwari · Quiz running", right: <Badge tone="green">Live</Badge> },
          ]} />
        </Card>
      </Grid>
    </Stack>
  );
}

function Approvals() {
  const items = [
    ["Fee waiver ₹2,000", "Rohan Yadav, 9-B · father lost job", "Fees"],
    ["Fee waiver ₹4,500", "Kavya Netam, 7-A · second child", "Fees"],
    ["Leave 2–6 Jan", "P. Gupta, Maths teacher", "Leave"],
    ["Purchase order ₹38,500", "Roof repair, Block B", "Purchase"],
    ["Question paper", "Pre-board Science 10 · made with Joy", "Exam"],
    ["Transfer certificate", "Ananya Sinha, 8-B", "TC"],
    ["Event: Career seminar", "Ticket ₹99 · 9 Jan", "Event"],
  ];
  return (
    <Stack>
      <PageHeader title="Approvals" subtitle="Everything waiting for your decision" />
      <Card>
        <ul className="-my-2 divide-y divide-ink-100">
          {items.map(([t, s, k]) => (
            <li key={t} className="flex flex-wrap items-center gap-3 py-3">
              <Badge tone="blue">{k}</Badge>
              <div className="min-w-0 flex-1"><p className="font-medium text-ink-900">{t}</p><p className="text-sm text-ink-600">{s}</p></div>
              <div className="flex gap-2"><Button size="sm" icon={X}>Decline</Button><Button size="sm" variant="primary" icon={Check}>Approve</Button></div>
            </li>
          ))}
        </ul>
      </Card>
    </Stack>
  );
}

function Performance() {
  return (
    <Stack>
      <PageHeader title="Performance" subtitle="Compare classes, subjects and teachers" actions={<Select aria-label="Exam" options={["Half-yearly 2026", "Unit test 2", "Unit test 1"]} className="w-44" />} />
      <Grid cols={2}>
        <Card title="Average marks by class"><BarsChart x="c" data={CLASSES.map((c, i) => ({ c, v: 60 + ((i * 9) % 25) }))} series={[{ key: "v", label: "Average %" }]} /></Card>
        <Card title="Trend by subject"><LinesChart x="m" data={["UT1", "UT2", "Half-yearly"].map((m, i) => ({ m, Maths: 61 + i * 3, Science: 66 + i * 2, English: 72 + i }))} series={["Maths", "Science", "English"].map((k) => ({ key: k, label: k }))} domain={[50, 90]} /></Card>
      </Grid>
      <Card title="Teachers">
        <DataTable rows={PR_TEACHERS} rowHref={(r) => recordHref("principal", "performance", r.id)} columns={[
          { key: "n", label: "Teacher", render: (r) => <Person name={r.n} sub={r.sub} size={30} /> }, { key: "classes", label: "Classes", align: "right" },
          { key: "avg", label: "Class average", align: "right", render: (r) => `${r.avg}%` }, { key: "att", label: "Attention", align: "right", render: (r) => `${r.att}%` },
          { key: "syl", label: "Syllabus", render: (r) => <div className="w-32"><Progress value={r.syl} label="Syllabus" /></div> },
        ]} />
      </Card>
    </Stack>
  );
}

function Finance() {
  return (
    <Stack>
      <PageHeader title="Fee summary" subtitle="Collection, dues and waivers this term" actions={<Button icon={Download}>Download</Button>} />
      <Stats><Stat label="Collected" value="₹1.84 Cr" note="86%" tone="up" icon={IndianRupee} /><Stat label="Overdue" value="₹12.6 L" tone="warn" /><Stat label="Waivers given" value="₹1.2 L" note="31 students" /><Stat label="Expenses this month" value="₹38.4 L" /></Stats>
      <Grid cols={2}>
        <Card title="Collection vs last year"><TrendChart x="m" data={MONTHS.map((m, i) => ({ m, now: 40 + i * 28, last: 36 + i * 26 }))} series={[{ key: "now", label: "This year, ₹ L" }, { key: "last", label: "Last year, ₹ L" }]} /></Card>
        <Card title="Where the money goes"><DonutChart data={[{ name: "Salaries", value: 70 }, { name: "Transport", value: 12 }, { name: "Utilities", value: 8 }, { name: "Maintenance", value: 6 }, { name: "Other", value: 4 }]} center={{ value: "₹2.6 Cr", label: "this year" }} height={170} /></Card>
      </Grid>
    </Stack>
  );
}

function Classroom() {
  return (
    <Stack>
      <PageHeader title="Smart classroom" subtitle="Attention trends from classroom cameras. Scores only, no video is stored." actions={<Button icon={Download} href="/principal/classroom/weekly">Weekly reports</Button>} />
      <Notice icon={Lock}>Only students whose parents gave consent are included. Teachers see class totals; individual scores go only to the student&apos;s parents.</Notice>
      <Stats><Stat label="Average attention" value="84%" tone="up" note="+3% from last week" icon={Eye} /><Stat label="Rooms with cameras" value="9 of 14" /><Stat label="Lowest period" value="After lunch" note="P6 · 71%" tone="warn" /><Stat label="Face attendance" value="99.1%" note="Match accuracy" icon={UserCheck} /></Stats>
      <Grid cols={2}>
        <Card title="Attention by period"><BarsChart x="p" data={["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8"].map((p, i) => ({ p, v: [88, 90, 86, 84, 82, 71, 78, 80][i] }))} series={[{ key: "v", label: "Attention %" }]} /></Card>
        <Card title="Attention by class, this week"><BarsChart horizontal x="c" height={260} data={["10-B", "9-A", "8-A", "12-Sci", "7-A", "6-B"].map((c, i) => ({ c, v: [92, 88, 86, 83, 79, 74][i] }))} series={[{ key: "v", label: "Attention %" }]} /></Card>
      </Grid>
    </Stack>
  );
}

function Reports() {
  return (
    <Stack>
      <PageHeader title="Reports" subtitle="Monthly school report and department reports" actions={<Button variant="primary" icon={Download} href="/principal/reports/monthly">December report (PDF)</Button>} />
      <Tabs tabs={[
        { id: "m", label: "Monthly report", content: <Card><Rows items={["Academic summary", "Attendance and discipline", "Fee and finance", "Staff", "Transport", "Hostel", "Smart classroom"].map((t, i) => ({ icon: FileText, title: t, sub: ["Average 71%, 3 classes below 60%", "94.2% students, 96% staff", "86% collected", "4 vacancies", "6 buses, 2 safety alerts", "312 boarders, 2 sick", "84% attention"][i] }))} /></Card> },
        { id: "t", label: "Transport", content: <Card><DataTable rows={PR_ROUTES} rowHref={(r) => recordHref("principal", "reports", r.id)} columns={[{ key: "r", label: "Route" }, { key: "students", label: "Students", align: "right" }, { key: "ontime", label: "On time %", align: "right" }, { key: "alerts", label: "Safety alerts", align: "right" }]} /></Card> },
        { id: "h", label: "Hostel", content: <Card><DataTable rows={PR_HOSTELS} rowHref={(r) => recordHref("principal", "reports", r.id)} columns={[{ key: "h", label: "Hostel" }, { key: "beds", label: "Beds used" }, { key: "out", label: "On out-pass", align: "right" }, { key: "sick", label: "In sick bay", align: "right" }, { key: "mess", label: "Mess fee" }]} /></Card> },
      ]} />
    </Stack>
  );
}

export const screens = { "": Dashboard, approvals: Approvals, performance: Performance, finance: Finance, classroom: Classroom, reports: Reports };
