"use client";

import clsx, { type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Search, Sparkles, UploadCloud, X } from "lucide-react";
import { rainbow } from "@ai-gurukul/design-system/themes";
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useState, type ReactNode } from "react";

export const cn = (...v: ClassValue[]) => twMerge(clsx(v));

/* ---------- Toast ---------- */
type ToastCtx = { toast: (msg: string) => void };
const ToastContext = createContext<ToastCtx>({ toast: () => {} });
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<{ id: number; msg: string }[]>([]);
  const toast = useCallback((msg: string) => {
    const id = Date.now() + Math.random();
    setItems((x) => [...x, { id, msg }]);
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 2600);
  }, []);
  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed bottom-20 left-1/2 z-[80] flex -translate-x-1/2 flex-col items-center gap-2 md:bottom-6">
        {items.map((i) => (
          <div key={i.id} className="animate-pop flex items-center gap-2 rounded-2xl bg-ink-900/95 px-4 py-3 text-sm font-medium text-white shadow-pop backdrop-blur"><Sparkles className="h-4 w-4 text-brand-300" aria-hidden />{i.msg}</div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
export const useToast = () => useContext(ToastContext);

/* ---------- Buttons ---------- */
type BtnProps = {
  children?: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger" | "success" | "light" | "glass";
  size?: "sm" | "md" | "lg";
  icon?: LucideIcon;
  onClick?: () => void;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  full?: boolean;
  form?: string;
  /** go to this page instead of running an action */
  href?: string;
  "aria-label"?: string;
};
export function btnClass(variant: NonNullable<BtnProps["variant"]> = "secondary", size: NonNullable<BtnProps["size"]> = "md", full?: boolean, className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition duration-200 active:scale-[.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed disabled:opacity-50",
    size === "sm" && "h-8 rounded-lg px-2.5 text-xs",
    size === "md" && "h-9 px-3.5 text-[13px]",
    size === "lg" && "h-11 rounded-xl px-5 text-sm",
    variant === "primary" && "bg-brand-gradient text-white shadow-glow hover:-translate-y-px hover:brightness-110",
    variant === "secondary" && "border border-ink-200 bg-white text-ink-800 shadow-card hover:border-brand-300 hover:text-brand-700",
    variant === "ghost" && "text-ink-700 hover:bg-brand-50 hover:text-brand-700",
    variant === "danger" && "border border-red-200 bg-white text-red-700 hover:bg-red-50",
    variant === "success" && "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-[0_10px_24px_-8px_rgba(16,185,129,.6)] hover:brightness-110",
    variant === "light" && "bg-white text-brand-700 shadow-lg hover:-translate-y-px",
    variant === "glass" && "bg-white/15 text-white ring-1 ring-white/30 backdrop-blur hover:bg-white/25",
    full && "w-full",
    className,
  );
}

export function Button({ children, variant = "secondary", size = "md", icon: Icon, onClick, className, type = "button", disabled, full, form, href, ...rest }: BtnProps) {
  const { toast } = useToast();
  if (href) return <ButtonLink href={href} variant={variant} size={size} icon={Icon} full={full} className={className} aria-label={rest["aria-label"]}>{children}</ButtonLink>;
  return (
    <button
      type={type}
      form={form}
      disabled={disabled}
      aria-label={rest["aria-label"]}
      onClick={onClick ?? (type === "submit" ? undefined : () => toast(`${typeof children === "string" ? children : "Done"} · sample action`))}
      className={btnClass(variant, size, full, className)}
    >
      {Icon && <Icon className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} aria-hidden />}
      {children}
    </button>
  );
}

export function ButtonLink({ href, children, variant = "secondary", size = "md", icon: Icon, full, className, ...rest }: Omit<BtnProps, "onClick" | "type" | "disabled"> & { href: string }) {
  return (
    <Link href={href} aria-label={rest["aria-label"]} className={btnClass(variant, size, full, className)}>
      {Icon && <Icon className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} aria-hidden />}
      {children}
    </Link>
  );
}

/* ---------- Layout bits ---------- */
export function PageHeader({ title, subtitle, actions, back }: { title: string; subtitle?: string; actions?: ReactNode; back?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        {back}
        <span aria-hidden className="mb-2 block h-1 w-10 rounded-full bg-brand-gradient" />
        <h1 className="font-display text-xl font-bold tracking-tight text-ink-900 md:text-2xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-[13px] text-ink-600 md:text-sm">{subtitle}</p>}
      </div>
      {actions && <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/** Big gradient welcome banner for a panel's home screen. */
export function Hero({ eyebrow, title, subtitle, emoji, actions, children }: { eyebrow?: ReactNode; title: ReactNode; subtitle?: ReactNode; emoji?: string; actions?: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-brand-gradient p-5 text-white shadow-lift md:px-6 md:py-5">
      <span aria-hidden className="dots pointer-events-none absolute inset-0" />
      <span aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10" />
      <span aria-hidden className="pointer-events-none absolute -bottom-24 right-1/3 h-56 w-56 rounded-full bg-black/10" />
      <div className="relative flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 max-w-2xl">
          {eyebrow && <p className="text-xs font-semibold text-white/80">{eyebrow}</p>}
          <h1 className="mt-1 font-display text-2xl font-bold leading-tight tracking-tight md:text-[28px]">{title}</h1>
          {subtitle && <p className="mt-1.5 text-[13px] text-white/85 md:text-sm">{subtitle}</p>}
          {actions && <div className="mt-4 flex flex-wrap gap-2">{actions}</div>}
        </div>
        {emoji && <span aria-hidden className="animate-float hidden h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-white/20 text-5xl ring-1 ring-white/30 backdrop-blur xl:flex">{emoji}</span>}
      </div>
      {children && <div className="relative mt-4">{children}</div>}
    </section>
  );
}

/** Button that sits on a gradient Hero. */
export const heroBtn = "inline-flex h-9 items-center gap-2 rounded-xl bg-white px-4 text-[13px] font-semibold text-brand-700 shadow-lg transition hover:-translate-y-px active:scale-[.97]";
export const heroBtnGhost = "inline-flex h-9 items-center gap-2 rounded-xl bg-white/15 px-4 text-[13px] font-semibold text-white ring-1 ring-white/30 backdrop-blur transition hover:bg-white/25 active:scale-[.97]";

export function Card({ title, action, children, className, pad = true, subtitle }: { title?: ReactNode; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={cn("min-w-0 rounded-2xl border border-white bg-white shadow-card ring-1 ring-ink-200/60", className)}>
      {(title || action) && (
        <div className={cn("flex items-start justify-between gap-3", pad ? "px-4 pt-4 md:px-5" : "px-4 py-3 md:px-5")}>
          <div className="min-w-0">
            {title && <h2 className="font-display text-[15px] font-bold text-ink-900">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-ink-600">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={cn(pad && "p-4 md:p-5", pad && (title || action) && "pt-3 md:pt-3")}>{children}</div>
    </section>
  );
}

export function Grid({ cols = 3, children, className }: { cols?: 2 | 3 | 4; children: ReactNode; className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-3 md:gap-4", cols === 2 && "lg:grid-cols-2", cols === 3 && "md:grid-cols-2 xl:grid-cols-3", cols === 4 && "sm:grid-cols-2 xl:grid-cols-4", className)}>
      {children}
    </div>
  );
}

export function Stack({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex flex-col gap-3 md:gap-4", className)}>{children}</div>;
}

/* ---------- Data display ---------- */
export type Tone = "gray" | "green" | "amber" | "red" | "blue" | "violet";
const toneCls: Record<Tone, string> = {
  gray: "bg-ink-100 text-ink-700 ring-ink-200",
  green: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  amber: "bg-amber-50 text-amber-800 ring-amber-200",
  red: "bg-rose-50 text-rose-800 ring-rose-200",
  blue: "bg-brand-50 text-brand-700 ring-brand-200",
  violet: "bg-violet-50 text-violet-800 ring-violet-200",
};
export function Badge({ children, tone = "gray", className }: { children: ReactNode; tone?: Tone; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset", toneCls[tone], className)}>{children}</span>;
}

export function Stat({ label, value, note, tone, icon: Icon }: { label: string; value: ReactNode; note?: ReactNode; tone?: "up" | "down" | "warn"; icon?: LucideIcon }) {
  const c = rainbow(label);
  return (
    <div className="group relative min-w-0 overflow-hidden rounded-2xl bg-white p-3.5 shadow-card ring-1 ring-ink-200/60 transition hover:-translate-y-0.5 hover:shadow-lift md:p-4">
      <span aria-hidden className={cn("pointer-events-none absolute -right-8 -top-8 h-20 w-20 rounded-full bg-gradient-to-br opacity-[.13] transition group-hover:scale-125", c.chip)} />
      <div className="relative flex items-start justify-between gap-2">
        <p className="min-w-0 text-xs font-semibold leading-snug text-ink-600">{label}</p>
        {Icon ? (
          <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm", c.chip)}><Icon className="h-4 w-4" aria-hidden /></span>
        ) : (
          <span aria-hidden className={cn("mt-1.5 h-1.5 w-6 shrink-0 rounded-full bg-gradient-to-r", c.chip)} />
        )}
      </div>
      <p className="relative mt-1 font-display text-xl font-bold tracking-tight text-ink-900 md:text-2xl">{value}</p>
      {note && <p className={cn("relative mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-semibold", tone === "up" && "bg-emerald-50 text-emerald-700", tone === "down" && "bg-rose-50 text-rose-700", tone === "warn" && "bg-amber-50 text-amber-800", !tone && "px-0 font-medium text-ink-600")}>{note}</p>}
    </div>
  );
}
export function Stats({ children, cols = 4 }: { children: ReactNode; cols?: 3 | 4 | 5 }) {
  return <div className={cn("grid grid-cols-2 gap-3", cols === 3 && "lg:grid-cols-3", cols === 4 && "lg:grid-cols-4", cols === 5 && "lg:grid-cols-5")}>{children}</div>;
}

export function Progress({ value, tone = "brand", className, label }: { value: number; tone?: "brand" | "green" | "amber" | "red"; className?: string; label?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className={cn("h-2.5 w-full overflow-hidden rounded-full bg-ink-100", className)} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className={cn("h-full rounded-full transition-[width] duration-700", tone === "brand" && "bg-brand-gradient", tone === "green" && "bg-gradient-to-r from-emerald-400 to-teal-500", tone === "amber" && "bg-gradient-to-r from-amber-400 to-orange-500", tone === "red" && "bg-gradient-to-r from-rose-500 to-red-500")} style={{ width: `${v}%` }} />
    </div>
  );
}

const avatarColors = ["from-amber-300 to-orange-400 text-orange-950", "from-sky-300 to-cyan-400 text-sky-950", "from-emerald-300 to-teal-400 text-emerald-950", "from-rose-300 to-pink-400 text-rose-950", "from-violet-300 to-fuchsia-400 text-violet-950", "from-lime-300 to-emerald-400 text-lime-950"];
export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const initials = name.split(" ").filter(Boolean).slice(0, 2).map((s) => s[0]).join("").toUpperCase();
  const c = avatarColors[name.length % avatarColors.length];
  return (
    <span aria-hidden className={cn("inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-bold ring-2 ring-white", c)} style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {initials}
    </span>
  );
}

export function Person({ name, sub, size = 36 }: { name: string; sub?: ReactNode; size?: number }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={name} size={size} />
      <div className="min-w-0">
        <p className="truncate font-semibold text-ink-900">{name}</p>
        {sub && <p className="truncate text-xs text-ink-600">{sub}</p>}
      </div>
    </div>
  );
}

export function KV({ items, cols = 2 }: { items: [string, ReactNode][]; cols?: 1 | 2 | 3 }) {
  return (
    <dl className={cn("grid gap-x-6 gap-y-3 text-sm", cols === 2 && "sm:grid-cols-2", cols === 3 && "sm:grid-cols-3")}>
      {items.map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="text-[13px] text-ink-500">{k}</dt>
          <dd className="mt-0.5 font-semibold text-ink-900">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Rows({ items }: { items: { title: ReactNode; sub?: ReactNode; right?: ReactNode; icon?: LucideIcon; onClick?: () => void; href?: string }[] }) {
  return (
    <ul className="-my-2 divide-y divide-ink-100">
      {items.map((i, n) => {
        const Icon = i.icon;
        const c = rainbow(n);
        const inner = (
          <>
            {Icon && (
              <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", c.soft)}>
                <Icon className="h-4 w-4" aria-hidden />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-ink-900">{i.title}</div>
              {i.sub && <div className="mt-0.5 text-xs text-ink-600">{i.sub}</div>}
            </div>
            {i.right && <div className="shrink-0 text-right text-sm">{i.right}</div>}
          </>
        );
        return (
          <li key={n}>
            {i.href ? (
              <Link href={i.href} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-brand-50/60">{inner}</Link>
            ) : i.onClick ? (
              <button type="button" onClick={i.onClick} className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-brand-50/60">{inner}</button>
            ) : (
              <div className="flex items-center gap-3 py-2.5">{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function Timeline({ items }: { items: { time: string; title: ReactNode; sub?: ReactNode; tone?: Tone }[] }) {
  return (
    <ol className="relative ml-2 border-l-2 border-dashed border-ink-200">
      {items.map((i, n) => (
        <li key={n} className="mb-3 ml-5 last:mb-0">
          <span className={cn("absolute -left-[7px] mt-1 h-3 w-3 rounded-full ring-4 ring-white", i.tone === "green" ? "bg-emerald-500" : i.tone === "red" ? "bg-rose-500" : i.tone === "amber" ? "bg-amber-500" : "bg-brand-gradient")} />
          <p className="text-xs font-medium text-ink-500">{i.time}</p>
          <div className="text-sm font-semibold text-ink-900">{i.title}</div>
          {i.sub && <div className="text-xs text-ink-600">{i.sub}</div>}
        </li>
      ))}
    </ol>
  );
}

export function Empty({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-8 text-center">
      <span className="animate-float flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-glow"><Icon className="h-6 w-6" aria-hidden /></span>
      <p className="mt-3 font-display text-base font-bold text-ink-900">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-ink-600">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Joy({ title = "Joy's summary", children, action }: { title?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-brand-gradient p-[1.5px] shadow-lift">
      <div className="relative h-full rounded-[calc(1rem-1.5px)] bg-brand-gradient-soft p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm font-bold">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-gradient text-white shadow-glow"><Sparkles className="h-3.5 w-3.5" aria-hidden /></span>
            <span className="text-brand-gradient">{title}</span>
          </div>
          {action}
        </div>
        <div className="mt-2 text-[13px] leading-relaxed text-ink-700 md:text-sm">{children}</div>
      </div>
    </section>
  );
}

export function Notice({ tone = "blue", children, icon: Icon }: { tone?: Tone; children: ReactNode; icon?: LucideIcon }) {
  return (
    <div className={cn("flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-[13px] ring-1 ring-inset md:text-sm", toneCls[tone])}>
      {Icon && <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />}
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/* ---------- Tabs and segments ---------- */
export function Tabs({ tabs, initial }: { tabs: { id: string; label: string; count?: number; content: ReactNode }[]; initial?: string }) {
  const [active, setActive] = useState(initial ?? tabs[0]?.id);
  const cur = tabs.find((t) => t.id === active) ?? tabs[0];
  return (
    <div className="min-w-0">
      <div role="tablist" className="no-scrollbar mb-4 flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl bg-white p-1 shadow-card ring-1 ring-ink-200/60">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={t.id === cur.id}
            onClick={() => setActive(t.id)}
            className={cn("flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-semibold transition", t.id === cur.id ? "bg-brand-gradient text-white shadow-glow" : "text-ink-600 hover:bg-brand-50 hover:text-brand-700")}
          >
            {t.label}
            {t.count !== undefined && <span className={cn("rounded-full px-1.5 text-xs", t.id === cur.id ? "bg-white/25" : "bg-ink-100")}>{t.count}</span>}
          </button>
        ))}
      </div>
      <div role="tabpanel">{cur.content}</div>
    </div>
  );
}

export function Segmented({ options, value, onChange, label }: { options: string[]; value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="no-scrollbar inline-flex max-w-full overflow-x-auto rounded-xl bg-ink-100 p-1">
      {options.map((o) => (
        <button key={o} role="radio" aria-checked={o === value} onClick={() => onChange(o)} className={cn("shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] font-semibold transition", o === value ? "bg-white text-brand-700 shadow-card" : "text-ink-600 hover:text-ink-900")}>
          {o}
        </button>
      ))}
    </div>
  );
}

export function Chips({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o} onClick={() => onChange(o)} aria-pressed={o === value} className={cn("h-7 rounded-full border px-3 text-xs font-semibold transition", o === value ? "border-transparent bg-brand-gradient text-white shadow-glow" : "border-ink-200 bg-white text-ink-700 hover:border-brand-300 hover:text-brand-700")}>
          {o}
        </button>
      ))}
    </div>
  );
}

/* ---------- Forms ---------- */
export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block min-w-0", className)}>
      <span className="mb-1 block text-xs font-semibold text-ink-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-500">{hint}</span>}
    </label>
  );
}
const inputCls = "h-10 w-full rounded-xl border border-ink-200 bg-white px-3 text-sm text-ink-900 shadow-[inset_0_1px_2px_rgba(20,20,43,.04)] transition placeholder:text-ink-400 hover:border-ink-300 focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-100";
export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputCls, props.className)} />;
}
export function Select({ options, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { options: string[] }) {
  return (
    <select {...props} className={cn(inputCls, "pr-8", props.className)}>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
}
/** A select whose values differ from the text shown. */
export function Choice({ choices, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { choices: [string, string][] }) {
  return (
    <select {...props} className={cn(inputCls, "pr-8", props.className)}>
      {choices.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
    </select>
  );
}
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn(inputCls, "h-auto min-h-[96px] py-2", props.className)} />;
}
export function Toggle({ label, sub, defaultOn = false, onChange, disabled }: { label: ReactNode; sub?: ReactNode; defaultOn?: boolean; onChange?: (on: boolean) => void; disabled?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div className="min-w-0">
        <div className="text-sm font-semibold text-ink-900">{label}</div>
        {sub && <div className="text-xs text-ink-600">{sub}</div>}
      </div>
      <button role="switch" aria-checked={on} aria-label={typeof label === "string" ? label : undefined} disabled={disabled} onClick={() => { setOn(!on); onChange?.(!on); }} className={cn("relative h-6 disabled:opacity-50 w-11 shrink-0 rounded-full transition", on ? "bg-brand-gradient shadow-glow" : "bg-ink-300")}>
        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition", on ? "left-[22px]" : "left-0.5")} />
      </button>
    </div>
  );
}
export function SearchBox({ value, onChange, placeholder = "Search", className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-500" aria-hidden />
      <input aria-label={placeholder} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={cn(inputCls, "pl-10")} />
    </div>
  );
}

/* ---------- Overlays ---------- */
export function Drawer({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm" onClick={onClose} />
      <div className={cn("animate-pop absolute right-0 top-0 flex h-full w-full flex-col rounded-l-none bg-white shadow-pop sm:rounded-l-3xl", wide ? "max-w-2xl" : "max-w-md")}>
        <div className="relative flex items-center justify-between overflow-hidden border-b border-ink-100 px-5 py-4 sm:rounded-tl-3xl">
          <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-brand-gradient" />
          <h2 className="font-display text-lg font-bold text-ink-900">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-xl p-2 text-ink-600 transition hover:rotate-90 hover:bg-brand-50 hover:text-brand-700"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 md:p-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-ink-100 bg-ink-50/60 px-5 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, subtitle, children, footer, wide }: { open: boolean; onClose: () => void; title: ReactNode; subtitle?: ReactNode; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm" onClick={onClose} />
      <div className={cn("animate-pop relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-pop sm:rounded-3xl", wide ? "max-w-2xl" : "max-w-lg")}>
        <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-brand-gradient" />
        <div className="flex items-start justify-between gap-3 px-5 pt-5">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-ink-900">{title}</h2>
            {subtitle && <p className="mt-0.5 text-[13px] text-ink-600">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-1 -mt-1 rounded-xl p-2 text-ink-600 transition hover:rotate-90 hover:bg-brand-50 hover:text-brand-700"><X className="h-5 w-5" /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-ink-100 bg-ink-50/60 px-5 py-4">{footer}</div>}
      </div>
    </div>
  );
}

/* ---------- Form modal ---------- */
export type FormField = {
  label: string;
  /** key in the submitted values; the label when left out */
  name?: string;
  /** [value, text] pairs for a select whose value differs from its text */
  choices?: [string, string][];
  type?: "text" | "password" | "number" | "date" | "time" | "email" | "tel" | "select" | "textarea" | "file";
  options?: string[];
  placeholder?: string;
  hint?: string;
  defaultValue?: string;
  required?: boolean;
  /** take the full row in the two-column layout */
  full?: boolean;
};

/** The fields of a form, laid out two to a row on wider screens. */
export function FormFields({ fields }: { fields: FormField[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {fields.map((f) => {
        const wide = f.full || f.type === "textarea" || f.type === "file";
        const label = f.required ? `${f.label} *` : f.label;
        return (
          <Field key={f.label} label={label} hint={f.hint} className={wide ? "sm:col-span-2" : undefined}>
            {f.choices ? (
              <Choice name={f.name ?? f.label} choices={f.choices} defaultValue={f.defaultValue} required={f.required} />
            ) : f.type === "select" ? (
              <Select name={f.name ?? f.label} options={f.options ?? []} defaultValue={f.defaultValue} required={f.required} />
            ) : f.type === "textarea" ? (
              <Textarea name={f.name ?? f.label} placeholder={f.placeholder} defaultValue={f.defaultValue} required={f.required} />
            ) : f.type === "file" ? (
              <span className="flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50/50 px-4 py-5 text-center transition hover:border-brand-400">
                <UploadCloud className="h-7 w-7 text-brand-500" aria-hidden />
                <span className="mt-1 text-[13px] font-semibold text-ink-800">{f.placeholder ?? "Choose a file or drop it here"}</span>
                <input type="file" name={f.name ?? f.label} required={f.required} className="mt-2 w-full max-w-xs text-xs text-ink-600 file:mr-2 file:rounded-lg file:border-0 file:bg-brand-100 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-brand-700" />
              </span>
            ) : (
              <Input name={f.name ?? f.label} type={f.type ?? "text"} placeholder={f.placeholder} defaultValue={f.defaultValue} required={f.required} />
            )}
          </Field>
        );
      })}
    </div>
  );
}

/**
 * A button that opens a modal form. Submitting checks required fields, then shows a
 * success state and a toast. Use it for every "Add …" or "New …" action.
 * Pass open/onClose to control it from elsewhere instead of rendering its own button.
 */
export function FormModal({
  label, icon, variant = "primary", size, title, subtitle, fields, submit, done, wide, children, onDone, open: openProp, onClose, onSubmit,
}: {
  /** saves for real: the modal closes when it resolves and shows the message when it throws */
  onSubmit?: (values: Record<string, string>, data: FormData) => Promise<unknown>;
  label?: string; icon?: LucideIcon; variant?: BtnProps["variant"]; size?: BtnProps["size"];
  title: string; subtitle?: string; fields?: FormField[]; submit: string; done?: string; wide?: boolean;
  children?: ReactNode; onDone?: () => void;
  open?: boolean; onClose?: () => void;
}) {
  const [own, setOwn] = useState(false);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { toast } = useToast();
  const id = useId();
  const controlled = openProp !== undefined;
  const isOpen = controlled ? openProp : own;
  const close = () => { setSaved(false); setError(""); if (controlled) onClose?.(); else setOwn(false); };
  return (
    <>
      {!controlled && label && <Button variant={variant} size={size} icon={icon} onClick={() => setOwn(true)}>{label}</Button>}
      <Modal
        open={isOpen}
        onClose={close}
        title={title}
        subtitle={subtitle}
        wide={wide}
        footer={saved ? undefined : <><Button onClick={close}>Cancel</Button><Button type="submit" form={id} variant="primary" disabled={busy}>{busy ? "Saving…" : submit}</Button></>}
      >
        {saved ? (
          <div className="animate-pop flex flex-col items-center py-6 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-lg"><CheckCircle2 className="h-7 w-7" aria-hidden /></span>
            <p className="mt-3 font-display text-lg font-bold">{done ?? "Saved"}</p>
            <p className="mt-1 text-sm text-ink-600">Sample data only. Nothing was really saved.</p>
            <Button className="mt-4" variant="primary" onClick={close}>Done</Button>
          </div>
        ) : (
          <form
            id={id}
            onSubmit={async (e) => {
              e.preventDefault();
              if (!onSubmit) { setSaved(true); toast(done ?? "Saved"); onDone?.(); return; }
              const data = new FormData(e.currentTarget);
              const values = Object.fromEntries([...data].filter((x): x is [string, string] => typeof x[1] === "string").map(([k, v]) => [k, v.trim()]));
              setBusy(true); setError("");
              try { await onSubmit(values, data); close(); if (done) toast(done); onDone?.(); }
              catch (x) { setError(x instanceof Error ? x.message : "Something went wrong. Please try again."); }
              finally { setBusy(false); }
            }}
            className="space-y-4"
          >
            {error && <div role="alert"><Notice tone="red">{error}</Notice></div>}
            {children}
            {fields && <FormFields fields={fields} />}
          </form>
        )}
      </Modal>
    </>
  );
}

/* ---------- Detail page ---------- */
/** Full-page view of one record (a school, a student…) opened from a table. */
export function DetailPage({ back, title, subtitle, avatar, badges, actions, stats, children }: {
  back: { href: string; label: string }; title: string; subtitle?: ReactNode; avatar?: ReactNode; badges?: ReactNode; actions?: ReactNode;
  stats?: [string, ReactNode][]; children: ReactNode;
}) {
  return (
    <Stack>
      <Link href={back.href} className="inline-flex w-fit items-center gap-1.5 rounded-xl px-2 py-1 text-[13px] font-semibold text-ink-600 transition hover:bg-white hover:text-brand-700">
        <ArrowLeft className="h-4 w-4" aria-hidden />{back.label}
      </Link>
      <section className="relative overflow-hidden rounded-3xl bg-brand-gradient p-5 text-white shadow-lift md:px-6">
        <span aria-hidden className="dots pointer-events-none absolute inset-0" />
        <span aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10" />
        <div className="relative flex flex-wrap items-center gap-4">
          {avatar && <div className="shrink-0">{avatar}</div>}
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-xl font-bold leading-tight md:text-2xl">{title}</h1>
            {subtitle && <p className="mt-1 text-[13px] text-white/85">{subtitle}</p>}
            {badges && <div className="mt-2 flex flex-wrap gap-1.5">{badges}</div>}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
        {stats && (
          <div className="relative mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {stats.map(([k, v]) => (
              <div key={k} className="rounded-xl bg-white/15 px-3 py-2 ring-1 ring-white/20 backdrop-blur">
                <p className="font-display text-base font-bold leading-tight">{v}</p>
                <p className="truncate text-xs text-white/80">{k}</p>
              </div>
            ))}
          </div>
        )}
      </section>
      {children}
    </Stack>
  );
}

/** Badge that reads well on a gradient header. */
export function GlassBadge({ children }: { children: ReactNode }) {
  return <span className="inline-flex items-center rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold ring-1 ring-white/30">{children}</span>;
}

/** Asks before an action that changes something (suspend, reject…). */
export function ConfirmButton({ label, icon, variant = "secondary", title, text, confirm, done, danger, onConfirm, size }: {
  /** does the action for real; the message is shown when it throws */
  onConfirm?: () => Promise<unknown>; size?: BtnProps["size"];
  label: string; icon?: LucideIcon; variant?: BtnProps["variant"]; title: string; text: ReactNode; confirm: string; done: string; danger?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();
  const go = async () => {
    setBusy(true);
    try { await onConfirm?.(); toast(done); }
    catch (x) { toast(x instanceof Error ? x.message : "Something went wrong. Please try again."); }
    finally { setBusy(false); setOpen(false); }
  };
  return (
    <>
      <Button variant={variant} size={size} icon={icon} onClick={() => setOpen(true)}>{label}</Button>
      <Modal open={open} onClose={() => setOpen(false)} title={title} footer={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant={danger ? "danger" : "primary"} disabled={busy} onClick={go}>{confirm}</Button></>}>
        <div className="text-sm text-ink-700">{text}</div>
      </Modal>
    </>
  );
}

/* ---------- Data table ---------- */
export type Column<T> = { key: string; label: string; render?: (row: T) => ReactNode; align?: "left" | "right" | "center"; sort?: (row: T) => string | number; className?: string; hideOnMobile?: boolean };
export function DataTable<T extends Record<string, unknown>>({
  columns, rows, searchKeys, filter, pageSize = 8, onRowClick: onRowClickProp, rowHref, toolbar, empty = "Nothing here yet", searchPlaceholder = "Search",
}: {
  columns: Column<T>[];
  rows: T[];
  searchKeys?: (keyof T)[];
  filter?: { key: keyof T; label?: string; options: string[] };
  pageSize?: number;
  onRowClick?: (row: T) => void;
  /** open this page when a row is clicked */
  rowHref?: (row: T) => string;
  toolbar?: ReactNode;
  empty?: string;
  searchPlaceholder?: string;
}) {
  const router = useRouter();
  const onRowClick = onRowClickProp ?? (rowHref ? (row: T) => router.push(rowHref(row)) : undefined);
  const [q, setQ] = useState("");
  const [f, setF] = useState("All");
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    let r = rows;
    if (q && searchKeys) r = r.filter((row) => searchKeys.some((k) => String(row[k] ?? "").toLowerCase().includes(q.toLowerCase())));
    if (filter && f !== "All") r = r.filter((row) => String(row[filter.key]) === f);
    if (sort) {
      const col = columns.find((c) => c.key === sort.key);
      const get = col?.sort ?? ((row: T) => (row[sort.key] as string | number) ?? "");
      r = [...r].sort((a, b) => (get(a) > get(b) ? 1 : get(a) < get(b) ? -1 : 0) * sort.dir);
    }
    return r;
  }, [rows, q, f, sort, searchKeys, filter, columns]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const cur = Math.min(page, pages - 1);
  const shown = filtered.slice(cur * pageSize, cur * pageSize + pageSize);

  return (
    <div className="min-w-0">
      {(searchKeys || filter || toolbar) && (
        <div className="mb-3 flex flex-wrap items-center gap-2.5">
          {searchKeys && <SearchBox value={q} onChange={(v) => { setQ(v); setPage(0); }} placeholder={searchPlaceholder} className="w-full sm:w-72" />}
          {filter && <Chips options={["All", ...filter.options]} value={f} onChange={(v) => { setF(v); setPage(0); }} />}
          {toolbar && <div className="ml-auto flex flex-wrap gap-2">{toolbar}</div>}
        </div>
      )}
      <div className="relative -mx-4 overflow-x-auto md:-mx-5">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="border-y border-ink-100 bg-brand-50/50 text-left">
              {columns.map((c) => (
                <th key={c.key} scope="col" className={cn("px-4 py-2.5 text-[11px] font-bold md:px-5 uppercase tracking-wider text-ink-500", c.align === "right" && "text-right", c.align === "center" && "text-center", c.className)}>
                  {c.label ? <button className="inline-flex items-center gap-1 uppercase tracking-wider hover:text-brand-700" onClick={() => setSort((s) => (s?.key === c.key ? { key: c.key, dir: s.dir === 1 ? -1 : 1 } : { key: c.key, dir: 1 }))}>
                    {c.label}
                    {sort?.key === c.key && (sort.dir === 1 ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />)}
                  </button> : <span className="sr-only">Actions</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.length === 0 && (
              <tr><td colSpan={columns.length} className="px-5 py-10 text-center text-ink-600">{empty}</td></tr>
            )}
            {shown.map((row, i) => (
              <tr
                key={i}
                onClick={onRowClick ? (e) => { if ((e.target as HTMLElement).closest("button, a, input, select, label")) return; onRowClick(row); } : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                onKeyDown={onRowClick ? (e) => e.key === "Enter" && onRowClick(row) : undefined}
                className={cn("border-b border-ink-100 transition last:border-0 hover:bg-brand-50/40", onRowClick && "cursor-pointer focus:bg-brand-50 focus:outline-none")}
              >
                {columns.map((c) => (
                  <td key={c.key} className={cn("px-4 py-2.5 align-middle text-ink-700 md:px-5", c.align === "right" && "text-right tabular-nums", c.align === "center" && "text-center", c.className)}>
                    {c.render ? c.render(row) : String(row[c.key] ?? "")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filtered.length > pageSize && (
        <div className="mt-4 flex items-center justify-between text-sm text-ink-600">
          <span>{cur * pageSize + 1}–{Math.min(filtered.length, (cur + 1) * pageSize)} of {filtered.length}</span>
          <div className="flex gap-1">
            <button aria-label="Previous page" disabled={cur === 0} onClick={() => setPage(cur - 1)} className="rounded-xl border border-ink-200 bg-white p-2 shadow-card transition hover:border-brand-300 hover:text-brand-700 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
            <button aria-label="Next page" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)} className="rounded-xl border border-ink-200 bg-white p-2 shadow-card transition hover:border-brand-300 hover:text-brand-700 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Small helpers ---------- */
export function Money({ v, compact }: { v: number; compact?: boolean }) {
  return <span className="tabular-nums">{inr(v, compact)}</span>;
}
export function inr(v: number, compact?: boolean) {
  if (compact) {
    if (Math.abs(v) >= 1e7) return `₹${(v / 1e7).toFixed(2)} Cr`;
    if (Math.abs(v) >= 1e5) return `₹${(v / 1e5).toFixed(1)} L`;
  }
  return "₹" + v.toLocaleString("en-IN");
}

export function useDisclosure<T = true>() {
  const [item, setItem] = useState<T | null>(null);
  return { item, open: (x: T) => setItem(x), close: () => setItem(null), isOpen: item !== null };
}
