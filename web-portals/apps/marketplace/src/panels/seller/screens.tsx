"use client";

import { SE_ORDERS, SE_PRODUCTS, recordHref } from "@ai-gurukul/utilities/sample/records";
import { useState } from "react";
import { Download, ExternalLink, FileText, Plus, RotateCcw, Upload } from "lucide-react";
import { Badge, Button, Card, DataTable, Field, Grid, Hero, Input, KV, Notice, PageHeader, Progress, Rows, Segmented, Select, Stack, Stat, Stats, Tabs, inr, FormModal, type FormField } from "@ai-gurukul/ui-components/ui";
import { BarsChart, TrendChart } from "@ai-gurukul/ui-components/charts";
import { MONTHS } from "@ai-gurukul/utilities/sample/mock";
import { statusTone } from "@ai-gurukul/ui-components/shared/widgets";

const PRODUCTS = SE_PRODUCTS;

const ADD_PRODUCT: FormField[] = [
  { label: "Product name", required: true, full: true },
  { label: "Category", type: "select", options: ["Uniform", "Shoes", "Books", "Stationery", "Bags"] },
  { label: "For school", type: "select", options: ["All schools", "KV Durg", "DPS Raipur"] },
  { label: "Price (₹)", type: "number", required: true },
  { label: "GST rate", type: "select", options: ["5%", "12%", "18%"] },
  { label: "Sizes and stock", type: "textarea", defaultValue: "S, 40\nM, 60\nL, 40", hint: "One line per size: size, stock" },
  { label: "Photos", type: "file", placeholder: "Upload up to 5 photos" },
];
const addProduct = (variant: "primary" | "light" = "primary") => (
  <FormModal label="Add product" icon={Plus} variant={variant} title="Add a product" subtitle="Kwark checks it before it goes live" fields={ADD_PRODUCT} submit="Send for approval" done="Product sent for approval" />
);

function Dashboard() {
  return (
    <Stack>
      <Hero eyebrow="Seller dashboard · December 2026" title="Ganesh Uniforms" subtitle="Orders, stock and payouts from the Parent Shop." emoji="🛍️" actions={addProduct("light")} />
      <Stats cols={4}><Stat label="Sales" value="₹4.8 L" note="612 orders" tone="up" /><Stat label="To ship today" value="23" tone="warn" /><Stat label="Returns" value="0.8%" /><Stat label="Next payout" value="₹3.9 L" note="5 Jan" /></Stats>
      <Grid cols={2}>
        <Card title="Sales"><TrendChart x="m" data={MONTHS.map((m, i) => ({ m, v: [1.2, 1.4, 1.1, 2.6, 3.1, 4.8][i] }))} series={[{ key: "v", label: "₹ lakh" }]} /></Card>
        <Card title="Orders by school"><BarsChart horizontal x="s" height={240} data={[{ s: "KV Durg", v: 248 }, { s: "DPS Raipur", v: 161 }, { s: "Holy Cross", v: 102 }, { s: "Sunrise", v: 64 }, { s: "Others", v: 37 }]} series={[{ key: "v", label: "Orders" }]} /></Card>
      </Grid>
    </Stack>
  );
}

function Products() {
  return (
    <Stack>
      <PageHeader title="Products" subtitle="Your catalogue, sizes and stock" actions={<><Button icon={Upload} href="/seller/products/bulk">Bulk upload</Button>{addProduct()}</>} />
      <Card><DataTable rows={PRODUCTS} rowHref={(r) => recordHref("seller", "products", r.id)} searchKeys={["p", "school"]} filter={{ key: "status", options: ["Live", "Review", "Out"] }} columns={[
        { key: "p", label: "Product", render: (r) => <div className="flex items-center gap-3"><span className="h-10 w-10 rounded-lg bg-sky-100" aria-hidden /><span className="font-medium text-ink-900">{r.p}</span></div> },
        { key: "school", label: "For school" }, { key: "sizes", label: "Sizes" }, { key: "price", label: "Price", align: "right", render: (r) => inr(r.price) },
        { key: "stock", label: "Stock", align: "right", render: (r) => <span className={r.stock === 0 ? "font-semibold text-red-700" : ""}>{r.stock}</span> },
        { key: "status", label: "Status", render: (r) => <Badge tone={r.status === "Out" ? "red" : statusTone(r.status)}>{r.status === "Out" ? "Out of stock" : r.status}</Badge> },
      ]} /></Card>
    </Stack>
  );
}

function Orders() {
  return (
    <Stack>
      <PageHeader title="Orders" subtitle="Pack, ship and handle returns and size exchanges" actions={<Button icon={Download} href="/seller/orders/slip">Packing slips</Button>} />
      <Tabs tabs={[
        { id: "o", label: "Orders", count: 23, content: (
          <Card><DataTable rows={SE_ORDERS} rowHref={(r) => recordHref("seller", "orders", r.id)} searchKeys={["id", "n"]} filter={{ key: "status", options: ["New", "Shipped", "Delivered"] }} columns={[
            { key: "id", label: "Order", render: (r) => <span className="font-mono text-xs font-semibold">{r.id}</span> }, { key: "n", label: "Parent" }, { key: "item", label: "Item" }, { key: "size", label: "Size" },
            { key: "amt", label: "Amount", align: "right", render: (r) => inr(r.amt) }, { key: "deliver", label: "Deliver to" }, { key: "status", label: "Status", render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
          ]} /></Card>
        ) },
        { id: "r", label: "Returns and exchanges", count: 4, content: (
          <Card><Rows items={[["PS-48102 · School shoes size 5 → 6", "Exchange · pick-up tomorrow", "In progress"], ["PS-48097 · Blazer M → L", "Exchange · new size shipped", "Shipped"], ["PS-48090 · Tie set", "Refund · wrong school logo", "Pending"]].map(([t, s, b]) => ({ icon: RotateCcw, title: t, sub: s, right: <Badge tone={statusTone(b)}>{b}</Badge> }))} /></Card>
        ) },
      ]} />
    </Stack>
  );
}

function Ads() {
  const [click, setClick] = useState("In-app shop");
  return (
    <Stack>
      <PageHeader title="Ads" subtitle="Show sponsored cards to parents. Kwark approves every ad." actions={<FormModal label="New ad" icon={Plus} variant="primary" title="New ad" subtitle="Kwark approves every ad" submit="Send for approval" done="Ad sent for approval" fields={[{ label: "Ad title", required: true, full: true }, { label: "Product", type: "select", options: ["KV summer shirt", "School shoes", "Practice papers"] }, { label: "Show to parents in", type: "select", options: ["All schools", "KV Durg", "DPS Raipur"] }, { label: "Daily budget (₹)", type: "number", required: true }, { label: "Starts", type: "date" }, { label: "Ends", type: "date" }, { label: "Ad image", type: "file", placeholder: "Square image, JPG or PNG" }]} />} />
      <Grid cols={2}>
        <Card title="New ad">
          <Stack>
            <Field label="Headline"><Input defaultValue="Winter blazers for Classes 1–12" /></Field>
            <Field label="Image"><div className="flex h-28 items-center justify-center rounded-lg bg-sky-100 text-sm text-ink-600">blazer-banner.jpg</div></Field>
            <Field label="When a parent taps"><Segmented label="Click type" options={["In-app shop", "Website link"]} value={click} onChange={setClick} /></Field>
            {click === "Website link" && <Field label="Website"><Input placeholder="https://" /></Field>}
            <div className="grid grid-cols-2 gap-3"><Field label="Districts"><Select options={["Raipur, Durg", "All districts"]} /></Field><Field label="Daily budget"><Input defaultValue="1500" /></Field></div>
            <Notice tone="blue">Ads appear only in the parent app, only for student products, and follow ASCI rules for children.</Notice>
          </Stack>
        </Card>
        <Card title="Your ads"><Rows items={[["Winter blazers", "48,200 views · 1.1% clicks · ₹8,400 spent", "Live"], ["Summer shirts sale", "Ended 30 Sep", "Closed"], ["Track suits", "Waiting for Kwark approval", "Review"]].map(([t, s, b]) => ({ icon: ExternalLink, title: t, sub: s, right: <Badge tone={statusTone(b)}>{b}</Badge> }))} /></Card>
      </Grid>
    </Stack>
  );
}

function Payouts() {
  return (
    <Stack>
      <PageHeader title="Payouts" subtitle="Sales, Kwark commission and bank transfers" actions={<Button icon={Download} href="/seller/payouts/statement">Statement</Button>} />
      <Stats cols={4}><Stat label="Sales, Nov" value="₹3.1 L" /><Stat label="Commission (10%)" value="₹31,000" /><Stat label="Ad spend" value="₹8,400" /><Stat label="Paid to bank" value="₹2.66 L" tone="up" /></Stats>
      <Card><Rows items={[["5 Dec 2026", "₹2,66,400 · SBI ****2290", "Paid"], ["5 Nov 2026", "₹98,200 · SBI ****2290", "Paid"], ["5 Jan 2027", "₹3,90,000 estimated", "Scheduled"]].map(([t, s, b]) => ({ title: t, sub: s, right: <Badge tone={statusTone(b)}>{b}</Badge> }))} /></Card>
    </Stack>
  );
}

function Account() {
  return (
    <Stack>
      <PageHeader title="KYC and account" subtitle="Verified sellers can sell to parents in all partner schools" />
      <Card><div className="mb-4 flex items-center gap-3"><Progress value={100} tone="green" label="KYC" /><span className="text-sm font-semibold text-emerald-700">Verified</span></div><KV cols={3} items={[["Business", "Ganesh Uniforms"], ["GSTIN", "22ABCPG••••1Z9"], ["PAN", "ABCPG••••K"], ["Bank", "SBI ****2290"], ["Pick-up address", "Station Road, Raipur"], ["Delivery partner", "Shiprocket"]]} /></Card>
      <Card title="Documents"><Rows items={["GST certificate", "PAN card", "Cancelled cheque", "Seller agreement"].map((d) => ({ icon: FileText, title: d, right: <Badge tone="green">Verified</Badge> }))} /></Card>
    </Stack>
  );
}

export const screens = { "": Dashboard, products: Products, orders: Orders, ads: Ads, payouts: Payouts, account: Account };
