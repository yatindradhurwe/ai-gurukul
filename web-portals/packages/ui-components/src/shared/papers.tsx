"use client";

// Papers and dates used by more than one panel.
import { QrCode } from "lucide-react";
import { KV, inr, type Tone } from "@ai-gurukul/ui-components/ui";
import { Paper, PaperTable } from "@ai-gurukul/ui-components/kit";

export const SCHOOL = { org: "KV Durg", line: "Station Road, Durg, Chhattisgarh 491001 · 0788-222 0000" };
export const HOLIDAYS: Record<number, [string, Tone][]> = { 1: [["New Year", "amber"]], 14: [["Makar Sankranti", "amber"]], 19: [["Pre-board starts", "red"]], 23: [["PTM", "blue"]], 26: [["Republic Day", "amber"]], 31: [["Pre-board ends", "red"]] };

export function ReportCard() {
  const rows = [["Mathematics", 17, 58, 75], ["Science", 18, 64, 82], ["English", 19, 71, 90], ["Hindi", 18, 68, 86], ["Social Science", 16, 60, 76]] as const;
  const g = (t: number) => (t > 90 ? "A1" : t > 80 ? "A2" : t > 70 ? "B1" : "B2");
  return (
    <Paper {...SCHOOL} title="Report card" no="Half-yearly 2026-27" sign="Principal">
      <KV cols={3} items={[["Student", "Priya Sahu"], ["Class", "9-B"], ["Roll no.", "23"], ["Admission no.", "KVD/2021/4471"], ["Born", "14 Aug 2012"], ["Attendance", "94%"]]} />
      <PaperTable head={["Subject", "Class work /20", "Exam /80", "Total /100", "Grade"]} rows={rows.map(([s, a, b, t]) => [s, a, b, t, g(t)])} total={["Total", 88, 321, "409 / 500", "A2"]} />
      <KV cols={3} items={[["Overall", "81.8%"], ["Discipline", "A"], ["Sports", "B"]]} />
      <p className="rounded-xl bg-brand-50 p-3"><b>Class teacher:</b> Priya asks good questions and helps others. More practice in Triangles will lift her Maths marks.</p>
    </Paper>
  );
}
export function FeeReceipt({ term1 }: { term1?: boolean }) {
  const items: [string, number][] = term1 ? [["Term 1 tuition", 18000]] : [["Term 2 tuition", 18000], ["Transport, January", 1200]];
  return (
    <Paper {...SCHOOL} title="Fee receipt" no={term1 ? "REC-2026-09117" : "REC-2026-18842"} sign="Accounts office">
      <KV cols={3} items={[["Student", "Priya Sahu"], ["Class", "9-B"], ["Date", term1 ? "12 July 2026" : "21 December 2026"], ["Paid by", "Sunita Sahu"], ["Way of paying", "UPI"], ["Payment ID", "UPI-6354-2210-88"]]} />
      <PaperTable head={["For", "Amount"]} rows={items.map(([t, v]) => [t, inr(v)])} total={["Total paid", inr(items.reduce((a, x) => a + x[1], 0))]} />
      <p>Rupees {term1 ? "eighteen thousand" : "nineteen thousand two hundred"} only.</p>
      <p className="flex items-center gap-2 text-xs text-ink-600"><QrCode className="h-10 w-10" aria-hidden />Scan to check this receipt. School fees have no GST.</p>
    </Paper>
  );
}
