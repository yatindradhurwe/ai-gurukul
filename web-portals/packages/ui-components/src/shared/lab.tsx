"use client";

import { useEffect, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { Button, Card, Notice, Segmented, Stack } from "@ai-gurukul/ui-components/ui";
import { PaperTable, Split } from "@ai-gurukul/ui-components/kit";

/** Two carts on a track. Uses the real equations for elastic and sticking collisions. */
export function CollisionLab() {
  const [m1, setM1] = useState(2), [m2, setM2] = useState(1), [u1, setU1] = useState(4), [u2, setU2] = useState(0);
  const [kind, setKind] = useState("Bounce apart");
  const [t, setT] = useState(0);
  const [run, setRun] = useState(false);
  const w1 = 40 + m1 * 8, w2 = 40 + m2 * 8, x1 = 60, x2 = 360;
  const stick = kind === "Stick together";
  const v1 = stick ? (m1 * u1 + m2 * u2) / (m1 + m2) : ((m1 - m2) * u1 + 2 * m2 * u2) / (m1 + m2);
  const v2 = stick ? v1 : ((m2 - m1) * u2 + 2 * m1 * u1) / (m1 + m2);
  const gap = x2 - x1 - w1, meet = u1 > u2 ? gap / ((u1 - u2) * 40) : Infinity;
  const pos = (x: number, u: number, v: number) => x + 40 * (t <= meet ? u * t : u * meet + v * (t - meet));
  useEffect(() => {
    if (!run) return;
    let id = 0, last = performance.now();
    const step = (now: number) => { const d = (now - last) / 1000; last = now; setT((x) => x + d); id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step);
    const stop = setTimeout(() => setRun(false), 5000);
    return () => { cancelAnimationFrame(id); clearTimeout(stop); };
  }, [run]);
  const reset = () => { setRun(false); setT(0); };
  const slider = (label: string, v: number, set: (n: number) => void, max: number, min: number, unit: string) => (
    <label className="block text-xs font-semibold text-ink-700"><span className="flex justify-between"><span>{label}</span><span>{v} {unit}</span></span><input type="range" min={min} max={max} value={v} onChange={(e) => { set(Number(e.target.value)); reset(); }} className="mt-1 w-full accent-brand-600" /></label>
  );
  const f = (n: number) => String(Math.round(n * 100) / 100);
  const hit = t >= meet;
  return (
    <Split side={<Card title="Change the carts"><Stack>{slider("Blue cart: mass", m1, setM1, 5, 1, "kg")}{slider("Blue cart: speed", u1, setU1, 6, 1, "m/s")}{slider("Orange cart: mass", m2, setM2, 5, 1, "kg")}{slider("Orange cart: speed", u2, setU2, 3, -3, "m/s")}<Segmented label="After they meet" options={["Bounce apart", "Stick together"]} value={kind} onChange={(k) => { setKind(k); reset(); }} /></Stack></Card>}>
      <Card>
        <svg viewBox="0 0 720 220" className="w-full rounded-xl bg-gradient-to-b from-sky-100 to-white" role="img" aria-label="Two carts on a track">
          <rect x="0" y="170" width="720" height="10" fill="#94a3b8" />
          {Array.from({ length: 19 }, (_, i) => <path key={i} d={`M${i * 40} 180 v8`} stroke="#94a3b8" strokeWidth="2" />)}
          {[[pos(x1, u1, v1), w1, "#2563EB", m1, hit ? v1 : u1], [pos(x2, u2, v2), w2, "#EA580C", m2, hit ? v2 : u2]].map(([x, w, c, m, v], i) => (
            <g key={i} transform={`translate(${x} 0)`}>
              <rect y={150 - Number(w) * 0.7} width={w} height={Number(w) * 0.7} rx="8" fill={c as string} />
              <circle cx="14" cy="158" r="11" fill="#1e293b" /><circle cx={Number(w) - 14} cy="158" r="11" fill="#1e293b" />
              <text x={Number(w) / 2} y={156 - Number(w) * 0.35} textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700">{m} kg</text>
              <text x={Number(w) / 2} y={140 - Number(w) * 0.7} textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="600">{f(Number(v))} m/s</text>
            </g>
          ))}
        </svg>
        <div className="mt-3 flex gap-2"><Button variant="primary" icon={Play} disabled={run || t > 0} onClick={() => setRun(true)}>Start</Button><Button icon={RotateCcw} onClick={reset}>Reset</Button></div>
      </Card>
      {meet === Infinity && <Notice tone="amber">The carts never meet: the orange one moves as fast or faster.</Notice>}
      <Card title="Momentum = mass × speed"><PaperTable head={["", "Before", "After"]} rows={[["Blue cart", `${f(m1 * u1)} kg m/s`, hit ? `${f(m1 * v1)} kg m/s` : "?"], ["Orange cart", `${f(m2 * u2)} kg m/s`, hit ? `${f(m2 * v2)} kg m/s` : "?"]]} total={["Together", `${f(m1 * u1 + m2 * u2)} kg m/s`, hit ? `${f(m1 * v1 + m2 * v2)} kg m/s` : "?"]} /><p className="mt-3 text-sm text-ink-700">{hit ? "The total is the same before and after. Momentum is conserved!" : "Press Start and see if the total changes."}</p></Card>
    </Split>
  );
}
