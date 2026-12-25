"use client";

import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

export const SERIES = ["#7C3AED", "#06B6D4", "#F59E0B", "#EC4899", "#10B981", "#F43F5E"];
const axis = { fontSize: 12, fill: "#73738C", fontWeight: 500 };
const tip = { contentStyle: { borderRadius: 16, border: "none", fontSize: 13, boxShadow: "0 18px 40px -12px rgba(20,20,43,.25)", padding: "10px 14px" } };

type Row = Record<string, string | number>;

export function TrendChart({ data, x, series, height = 240, format }: { data: Row[]; x: string; series: { key: string; label: string }[]; height?: number; format?: (v: number) => string }) {
  return (
    <div style={{ height }} className="-ml-3">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            {series.map((s, i) => (
              <linearGradient key={s.key} id={`g-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={SERIES[i]} stopOpacity={0.35} />
                <stop offset="100%" stopColor={SERIES[i]} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke="#EDEDF5" strokeDasharray="4 4" vertical={false} />
          <XAxis dataKey={x} tick={axis} tickLine={false} axisLine={false} />
          <YAxis tick={axis} tickLine={false} axisLine={false} width={48} tickFormatter={format} />
          <Tooltip {...tip} formatter={format ? (v) => format(Number(v)) : undefined} />
          {series.length > 1 && <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />}
          {series.map((s, i) => (
            <Area key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={SERIES[i]} strokeWidth={3} fill={`url(#g-${s.key})`} />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function LinesChart({ data, x, series, height = 240, domain }: { data: Row[]; x: string; series: { key: string; label: string }[]; height?: number; domain?: [number, number] }) {
  return (
    <div style={{ height }} className="-ml-3">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="#EDEDF5" strokeDasharray="4 4" vertical={false} />
          <XAxis dataKey={x} tick={axis} tickLine={false} axisLine={false} />
          <YAxis tick={axis} tickLine={false} axisLine={false} width={40} domain={domain} />
          <Tooltip {...tip} />
          {series.length > 1 && <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />}
          {series.map((s, i) => (
            <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={SERIES[i]} strokeWidth={3} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BarsChart({ data, x, series, height = 240, stacked, horizontal, format }: { data: Row[]; x: string; series: { key: string; label: string }[]; height?: number; stacked?: boolean; horizontal?: boolean; format?: (v: number) => string }) {
  return (
    <div style={{ height }} className="-ml-3">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout={horizontal ? "vertical" : "horizontal"} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap="28%">
          <CartesianGrid stroke="#EDEDF5" strokeDasharray="4 4" vertical={horizontal} horizontal={!horizontal} />
          {horizontal ? (
            <>
              <XAxis type="number" tick={axis} tickLine={false} axisLine={false} tickFormatter={format} />
              <YAxis type="category" dataKey={x} tick={axis} tickLine={false} axisLine={false} width={110} />
            </>
          ) : (
            <>
              <XAxis dataKey={x} tick={axis} tickLine={false} axisLine={false} />
              <YAxis tick={axis} tickLine={false} axisLine={false} width={44} tickFormatter={format} />
            </>
          )}
          <Tooltip {...tip} cursor={{ fill: "rgba(124,58,237,.06)", radius: 8 }} formatter={format ? (v) => format(Number(v)) : undefined} />
          {series.length > 1 && <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />}
          {series.map((s, i) => (
            <Bar key={s.key} dataKey={s.key} name={s.label} fill={SERIES[i]} stackId={stacked ? "a" : undefined} radius={stacked && i < series.length - 1 ? 0 : horizontal ? [0, 8, 8, 0] : [8, 8, 0, 0]}>
              {series.length === 1 && data.map((_, n) => <Cell key={n} fill={SERIES[n % SERIES.length]} />)}
            </Bar>
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DonutChart({ data, height = 200, center }: { data: { name: string; value: number }[]; height?: number; center?: { value: string; label: string } }) {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative" style={{ width: height, height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius="64%" outerRadius="100%" paddingAngle={3} cornerRadius={6} stroke="none">
              {data.map((_, i) => <Cell key={i} fill={SERIES[i % SERIES.length]} />)}
            </Pie>
            <Tooltip {...tip} />
          </PieChart>
        </ResponsiveContainer>
        {center && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-2xl font-bold text-ink-900">{center.value}</span>
            <span className="text-xs text-ink-600">{center.label}</span>
          </div>
        )}
      </div>
      <ul className="space-y-2 text-sm">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-md" style={{ background: SERIES[i % SERIES.length] }} />
            <span className="text-ink-700">{d.name}</span>
            <span className="ml-2 font-semibold tabular-nums text-ink-900">{d.value.toLocaleString("en-IN")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Spark({ data, color = SERIES[0], height = 36 }: { data: number[]; color?: string; height?: number }) {
  const d = data.map((v, i) => ({ i, v }));
  return (
    <div style={{ height, width: "100%" }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={d}><Line type="monotone" dataKey="v" stroke={color} strokeWidth={2.5} dot={false} /></LineChart>
      </ResponsiveContainer>
    </div>
  );
}
