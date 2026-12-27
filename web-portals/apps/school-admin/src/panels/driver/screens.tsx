"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertOctagon, Check, Fuel, MapPin, Phone, Play, Square, Wrench } from "lucide-react";
import { Badge, Button, Card, Field, Input, Modal, Notice, Rows, Select, Stat, Stats, Textarea, cn, useToast } from "@ai-gurukul/ui-components/ui";
import { people } from "@ai-gurukul/utilities/sample/mock";
import { BusMap } from "@ai-gurukul/ui-components/shared/widgets";

const STOPS = ["Civic Centre", "Supela", "Power House", "Nehru Nagar", "Junwani"];
const KIDS = people(14, 210);

function Trip() {
  const [started, setStarted] = useState(false);
  const [sos, setSos] = useState(false);
  const [board, setBoard] = useState<Record<number, boolean>>({ 0: true, 1: true, 2: true, 4: true });
  const { toast } = useToast();
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div className="flex items-center justify-between"><div><h1 className="font-display text-2xl font-semibold">Morning pick-up</h1><p className="text-sm text-ink-600">Route 1 · CG-07-1234 · 42 students</p></div><Badge tone={started ? "green" : "gray"}>{started ? "Trip running" : "Not started"}</Badge></div>
      {started && <BusMap progress={0.35} height={200} />}
      <Button size="lg" full variant={started ? "danger" : "success"} icon={started ? Square : Play} onClick={() => { setStarted(!started); toast(started ? "Trip ended. Parents told." : "Trip started. Parents can track the bus."); }}>{started ? "End trip" : "Start trip"}</Button>
      <Card title="Stop 3 · Power House" subtitle="Tap each child as they get on">
        <div className="grid grid-cols-1 gap-2">
          {KIDS.slice(0, 6).map((k, i) => (
            <button key={k} onClick={() => setBoard({ ...board, [i]: !board[i] })} aria-pressed={!!board[i]} className={cn("flex items-center justify-between rounded-xl border px-4 py-3.5 text-left text-base font-medium", board[i] ? "border-emerald-300 bg-emerald-50" : "border-ink-200 bg-white")}>
              <span>{k}<span className="block text-xs font-normal text-ink-600">Class {["9-B", "6-A", "8-A", "10-B", "7-A", "9-A"][i]}</span></span>
              {board[i] ? <span className="flex items-center gap-1 text-sm text-emerald-700"><Check className="h-5 w-5" />On bus</span> : <span className="text-sm text-ink-500">Tap when boarded</span>}
            </button>
          ))}
        </div>
      </Card>
      <Card title="Next stops"><Rows items={STOPS.slice(3).map((s, i) => ({ title: s, sub: `${4 + i * 3} students · ${6 + i * 5} min`, right: <Badge>Stop {i + 4}</Badge> }))} /></Card>
      <button onClick={() => setSos(true)} className="fixed bottom-24 right-5 z-30 flex h-16 w-16 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white shadow-pop lg:bottom-8" aria-label="SOS emergency">SOS</button>
      <Modal open={sos} onClose={() => setSos(false)} title="Send SOS?" footer={<><Button onClick={() => setSos(false)}>Cancel</Button><Button variant="danger" icon={AlertOctagon} onClick={() => { setSos(false); toast("SOS sent to school, transport manager and 112"); }}>Send SOS now</Button></>}>
        <p className="text-sm">The school, transport manager and parents of children on board will get your location right away.</p>
      </Modal>
    </div>
  );
}

function FuelLog() {
  const { toast } = useToast();
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="font-display text-2xl font-semibold">Fuel and issues</h1>
      <Card title="Add fuel"><div className="space-y-3"><div className="grid grid-cols-2 gap-3"><Field label="Litres"><Input inputMode="decimal" placeholder="40" /></Field><Field label="Amount ₹"><Input inputMode="numeric" placeholder="3,800" /></Field></div><Field label="Odometer"><Input inputMode="numeric" placeholder="48,210" /></Field><Field label="Bill photo"><div className="flex h-20 items-center justify-center rounded-lg border-2 border-dashed border-ink-300 text-sm text-ink-500">Take photo</div></Field><Button variant="primary" full icon={Fuel} onClick={() => toast("Fuel entry saved")}>Save</Button></div></Card>
      <Card title="Report a problem"><div className="space-y-3"><Field label="Problem"><Select options={["Brakes", "Tyre", "Engine", "AC / fan", "Door", "Other"]} /></Field><Field label="Details"><Textarea /></Field><Button full icon={Wrench} onClick={() => toast("Sent to transport manager")}>Send</Button></div></Card>
    </div>
  );
}

function RouteStops() {
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="font-display text-2xl font-semibold">Route and stops</h1>
      <BusMap progress={0} height={220} stops={["School", ...STOPS]} />
      <Notice tone="amber"><b>One road is closed today.</b> <Link href="/driver/route/change" className="font-semibold underline">See the change</Link></Notice>
      <Card title="Morning stops"><Rows items={STOPS.map((s, i) => ({ icon: MapPin, title: `${i + 1}. ${s}`, sub: `${[9, 11, 10, 8, 4][i]} children · ${["7:12", "7:22", "7:38", "7:46", "7:51"][i]} am`, right: <a href="tel:+919800000000" aria-label={`Call the contact for ${s}`} className="rounded-full border border-ink-300 p-2.5"><Phone className="h-4 w-4" /></a> }))} /></Card>
      <Card title="Children who need care"><Rows items={[{ title: KIDS[6], sub: "Asthma · inhaler is in her bag" }, { title: KIDS[9], sub: "Give only to his mother or grandfather" }]} /></Card>
    </div>
  );
}

function PastTrips() {
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="font-display text-2xl font-semibold">Past trips</h1>
      <Stats cols={3}><Stat label="This month" value="34 trips" /><Stat label="On time" value="94%" tone="up" /><Stat label="Safe driving" value="96 / 100" tone="up" /></Stats>
      <Card><Rows items={[["Mon 21 Dec · morning", "38 children · 44 min", "On time"], ["Sat 19 Dec · afternoon", "36 children · 47 min", "On time"], ["Sat 19 Dec · morning", "37 children · 58 min", "Delayed"], ["Fri 18 Dec · afternoon", "39 children · 46 min", "On time"]].map(([t, s, b]) => ({ title: t, sub: s, href: "/driver/history/trip", right: <Badge tone={b === "Delayed" ? "red" : "green"}>{b}</Badge> }))} /></Card>
    </div>
  );
}

export const screens = { "": Trip, route: RouteStops, history: PastTrips, fuel: FuelLog };
