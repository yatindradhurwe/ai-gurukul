"use client";

import { useState, type ComponentType } from "react";
import { Download, Truck } from "lucide-react";
import { Badge, Button, Card, Field, FormFields, Input, KV, Notice, Person, Select, Stat, Stats, Textarea, Timeline, Toggle, inr } from "@ai-gurukul/ui-components/ui";
import { LinesChart } from "@ai-gurukul/ui-components/charts";
import { Decide, Do, List, Meters, Page, Paper, PaperTable, PrintButton, Split, Table, Wizard } from "@ai-gurukul/ui-components/kit";
import { people } from "@ai-gurukul/utilities/sample/mock";
import { SE_PRODUCTS } from "@ai-gurukul/utilities/sample/records";

const S = "/seller";
function Stock() {
  const sizes = ["S", "M", "L", "XL", "XXL"];
  const [v, setV] = useState<Record<string, number>>(() => Object.fromEntries(SE_PRODUCTS.flatMap((p, i) => sizes.map((s, j) => [`${p.id}-${s}`, p.stock === 0 ? 0 : (i * 13 + j * 17) % 60]))));
  const low = Object.values(v).filter((x) => x < 10).length;
  return (
    <Page title="Stock and sizes" sub="Change a number and save. Parents see it right away." actions={<Do variant="primary" label="Save stock" done="Stock saved" />}>
      {low > 0 && <Notice tone="amber">{low} sizes have fewer than 10 pieces left.</Notice>}
      <Card><Table head={["Product", ...sizes, "Total"]} rows={SE_PRODUCTS.map((p) => [p.p, ...sizes.map((s) => { const k = `${p.id}-${s}`; return <Input key={s} type="number" min={0} aria-label={`${p.p}, size ${s}`} value={v[k]} onChange={(e) => setV({ ...v, [k]: Number(e.target.value) })} className={v[k] < 10 ? "h-8 w-20 border-amber-400 bg-amber-50" : "h-8 w-20"} />; }), <b key="t">{sizes.reduce((a, s) => a + v[`${p.id}-${s}`], 0)}</b>])} /></Card>
    </Page>
  );
}
function Bulk() {
  return (
    <Page title="Bulk upload" sub="Add up to 500 products at once" actions={<Button icon={Download}>Excel template</Button>}>
      <Wizard finish="Send 42 for approval" done={{ title: "42 products sent", text: "Kwark checks them within 2 days.", href: `${S}/products`, label: "My products" }} steps={[
        { title: "Upload", content: <FormFields fields={[{ label: "Excel file", type: "file" }, { label: "Photos", type: "file", placeholder: "ZIP. Name each photo with the product code." }]} /> },
        { title: "Check", content: <Table badge={[4]} right={[2]} head={["Code", "Product", "Price", "Photo", "Status"]} rows={[["GU-101", "KV blazer, navy", "₹1,450", "2", "Done"], ["GU-102", "KV sweater", "₹890", "1", "Done"], ["GU-103", "House T-shirt", "₹0", "1", "Missed"], ["GU-104", "Socks, pack of 3", "₹180", "None", "Missed"]]} /> },
        { title: "Send", content: <Notice tone="green">42 products are ready. 2 have a missing price or photo and stay as drafts.</Notice> },
      ]} />
    </Page>
  );
}
function Slip() {
  return (
    <Page title="Packing slip" sub="Print and put inside the box" actions={<><Do icon={Truck} label="Mark as packed" done="Packed · courier comes at 4 pm" /><PrintButton label="Print" /></>}>
      <Paper org="Ganesh Uniforms" line="Station Road, Raipur · GSTIN 22ABCPG••••1Z9" title="Packing slip" no="PS-48120">
        <KV items={[["Send to", <span key="a">{people(8, 140)[0]}<br />Near Power House, Bhilai 490001</span>], ["Courier", "Shiprocket · SR-8841-2391"]]} />
        <PaperTable head={["Item", "Size", "Qty", "Price"]} rows={[["KV winter blazer", "M", 1, inr(1450)]]} total={["Total", "", 1, inr(1450)]} />
        <p>Wrong size? Change it free within 7 days from the Parent Shop in the app.</p>
      </Paper>
    </Page>
  );
}
function Returns() {
  return (
    <Page title="Handle a return" sub="PS-48090 · DPS tie and belt set · ₹260">
      <Split side={<Card title="Steps"><Timeline items={[{ time: "19 Dec", title: "Parent asked for money back", tone: "green" }, { time: "Now", title: "You decide", sub: "Before 22 December, 6 pm", tone: "amber" }, { time: "Then", title: "Courier collects it" }, { time: "After check", title: "Money goes back" }]} /></Card>}>
        <Card title="What the parent said"><Person name={people(3, 144)[1]} sub="Buys from you often · 6 orders" /><p className="mt-3 rounded-xl bg-ink-50 p-3 text-sm">“The tie has the logo of another school.”</p><div className="mt-3 flex gap-2">{["Photo of tie", "Photo of label"].map((t) => <div key={t} className="flex h-24 w-28 items-end rounded-xl bg-sky-100 p-2 text-xs font-medium">{t}</div>)}</div></Card>
        <Card title="Your answer"><FormFields fields={[{ label: "What to do", type: "select", options: ["Give money back", "Send the right one", "Say no"] }, { label: "Who pays the courier", type: "select", options: ["I pay (my mistake)", "Parent"] }, { label: "Words for the parent", type: "textarea", defaultValue: "Sorry for the mistake! We will send the right tie, or return your money." }]} /><div className="mt-3"><Decide yes="Accept return" no="Say no" /></div></Card>
      </Split>
    </Page>
  );
}
function AdPerf() {
  return (
    <Page title="Ad performance" sub="Winter blazers · 1 to 21 December">
      <Stats><Stat label="Views" value="48,200" /><Stat label="Clicks" value="530" note="1.1%" /><Stat label="Orders" value="62" tone="up" /><Stat label="Spent" value="₹8,400" note="₹135 for each order" /></Stats>
      <Split side={<Card title="Budget"><Meters items={[["Used", 56]]} /><Field label="Each day (₹)" className="mt-4"><Input type="number" defaultValue={1500} /></Field><div className="mt-3 flex gap-2"><Do size="sm" variant="primary" label="Save" done="Budget saved" /><Do size="sm" label="Pause ad" done="Ad paused" /></div></Card>}>
        <Card title="Clicks each day"><LinesChart x="d" data={Array.from({ length: 10 }, (_, i) => ({ d: `${i + 12}`, v: 18 + ((i * 7) % 15) + i }))} series={[{ key: "v", label: "Clicks" }]} /></Card>
        <Card title="By school"><Table right={[1, 2]} head={["School", "Views", "Orders"]} rows={[["KV Durg", "21,400", 34], ["Holy Cross", "15,200", 17], ["DPS Raipur", "11,600", 11]]} /></Card>
      </Split>
    </Page>
  );
}
function Statement() {
  return (
    <Page title="Statement" sub="Paid on 5 December 2026" actions={<><Select aria-label="Month" options={["November 2026", "October 2026"]} className="h-9 w-40" /><PrintButton /></>}>
      <Paper org="Ganesh Uniforms" line="GSTIN 22ABCPG••••1Z9" title="Payout statement" no="November 2026">
        <PaperTable head={["", "₹"]} rows={[["Sales, 224 orders", "3,10,000"], ["Kwark commission 10%", "− 31,000"], ["Ads", "− 8,400"], ["Returns", "− 1,100"], ["TDS 1%", "− 3,100"]]} total={["Sent to SBI ****2290", "2,66,400"]} />
      </Paper>
    </Page>
  );
}
function Delivery() {
  return (
    <Page title="Delivery settings" sub="Where you send from, how fast and at what price" actions={<Do variant="primary" label="Save" done="Delivery settings saved" />}>
      <Split side={<Card title="Days off"><List items={[["Sunday", "Every week", "Closed"], ["26 January", "Republic Day", "Closed"]]} /></Card>}>
        <Card title="Pick-up address"><FormFields fields={[{ label: "Address", type: "textarea", defaultValue: "Station Road, Raipur 492001" }, { label: "Courier comes at", type: "time", defaultValue: "16:00" }, { label: "Days to pack", type: "select", options: ["1 day", "Same day", "2 days"] }]} /></Card>
        <Card title="Delivery price"><Table head={["Area", "Days", "Price", "Free above"]} rows={[["Raipur and Durg", "1–2", 40, 999], ["Rest of Chhattisgarh", "3–4", 60, 999], ["To school", "Every Friday", 0, 0]].map(([a, d, p, f]) => [a, d, <Input key="p" type="number" aria-label={`Price for ${a}`} defaultValue={p} className="h-8 w-20" />, <Input key="f" type="number" aria-label={`Free above for ${a}`} defaultValue={f} className="h-8 w-24" />])} /></Card>
        <Card><Toggle defaultOn label="Free size change within 7 days" /><Toggle label="Cash on delivery" /></Card>
      </Split>
    </Page>
  );
}
function Reviews() {
  return (
    <Page title="Ratings and reviews" sub="4.6 out of 5 from 612 parents">
      <Split side={<Card title="What parents rate"><Meters items={[["Cloth quality", 94], ["Right size", 88], ["Delivery time", 81]]} /></Card>}>
        {[["Warm and the logo is correct.", 5, "KV winter blazer"], ["Good cloth but came one day late.", 4, "KV winter blazer"], ["Colour faded after 3 washes.", 2, "KV summer shirt"]].map(([t, n, p], i) => <Card key={t as string}><div className="flex items-start justify-between gap-3"><Person name={people(3, 146)[i]} sub={p} size={32} /><Badge tone={(n as number) > 3 ? "green" : "red"}>{n} of 5</Badge></div><p className="mt-3 text-sm">{t}</p><Textarea aria-label={`Reply to review: ${t}`} className="mt-3 min-h-[60px]" placeholder="Reply politely. Everyone can read it." /><div className="mt-2"><Do size="sm" label="Reply" done="Reply posted" /></div></Card>)}
      </Split>
    </Page>
  );
}
export const pages: Record<string, ComponentType> = { "products/stock": Stock, "products/bulk": Bulk, "orders/slip": Slip, "orders/returns": Returns, "ads/performance": AdPerf, "payouts/statement": Statement, "account/delivery": Delivery, "account/reviews": Reviews };
