"use client";

import type { ComponentType } from "react";
import { Camera, Wifi } from "lucide-react";
import { Card, FormFields, Grid, Notice, Stat, Stats } from "@ai-gurukul/ui-components/ui";
import { Do, List, Page, Wizard } from "@ai-gurukul/ui-components/kit";
import { CLASSES } from "@ai-gurukul/utilities/sample/mock";

const Setup = () => (
  <Page title="Set up this room" sub="Done once, by the person who installs the box">
    <Wizard finish="Start using" done={{ title: "This room is ready", text: "The board shows the first lesson at 8 am tomorrow.", href: "/classroom", label: "Open board" }} steps={[
      { title: "Room", content: <FormFields fields={[{ label: "School code", defaultValue: "kv-durg" }, { label: "Room", type: "select", options: CLASSES }]} /> },
      { title: "Network", content: <FormFields fields={[{ label: "Wi-Fi name", type: "select", options: ["KVD-Class", "KVD-Office"] }, { label: "Wi-Fi password", type: "password" }]} /> },
      { title: "Screen", content: <div className="grid gap-3 sm:grid-cols-3">{["Smart board", "Projector", "Hologram"].map((t, i) => <label key={t} className="cursor-pointer rounded-xl border-2 border-ink-200 p-4 text-sm font-semibold has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50"><input type="radio" name="screen" defaultChecked={!i} className="mr-2 accent-brand-600" />{t}</label>)}</div> },
      { title: "Check", content: <List icon={Wifi} items={[["Internet", "42 Mbps", "Done"], ["Camera", "Clear picture", "Done"], ["Sound", "Played a test sound", "Done"]]} /> },
    ]} />
  </Page>
);
const Test = () => (
  <Page title="Camera test" sub="No picture is saved or sent">
    <Grid cols={2}>
      <div className="relative flex aspect-video items-center justify-center rounded-2xl bg-ink-900 text-white"><Camera className="h-12 w-12 text-white/50" aria-hidden />{[[18, 40], [38, 34], [58, 42], [76, 36], [28, 64], [66, 66]].map(([x, y], i) => <span key={i} className="absolute h-10 w-9 -translate-x-1/2 -translate-y-1/2 rounded-lg border-2 border-emerald-400" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden />)}<span className="absolute left-3 top-3 rounded-lg bg-black/50 px-2 py-1 text-xs">Sample view · 6 faces found</span></div>
      <Card title="Result"><List items={[["Light", "Good", "Done"], ["Angle", "Last row is a little cut", "Review"], ["Sharp picture", "Good", "Done"], ["Covers all seats", "38 of 40", "Review"]]} /><div className="mt-3"><Do full variant="primary" label="Test again" done="Test finished" /></div></Card>
    </Grid>
    <Stats cols={3}><Stat label="Faces found" value="38 / 40" /><Stat label="Picture speed" value="24 a second" /><Stat label="Box heat" value="52 °C" tone="up" note="normal" /></Stats>
    <Notice>Turn the camera 5° down to see the last row better.</Notice>
  </Page>
);
export const pages: Record<string, ComponentType> = { "device/setup": Setup, "device/test": Test };
