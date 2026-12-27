"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowLeft, Languages, ShieldCheck, Sparkles } from "lucide-react";
import { themeOf } from "@ai-gurukul/design-system/themes";
import { PANELS } from "@ai-gurukul/utilities/panels";
import { Select } from "@ai-gurukul/ui-components/ui";
import { LIVE } from "@ai-gurukul/utilities/config";

/** The picture on the left and the white card on the right, used by the demo and the real sign-in page. */
export function LoginFrame({ role, children }: { role: string; children: ReactNode }) {
  const [lang, setLang] = useState("English");
  const t = themeOf(role);
  const panel = PANELS.find((p) => p.id === role)!;
  return (
    <div data-theme={t.theme} data-kid={t.kid ? "" : undefined} className="bg-mesh grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <div className="relative m-3 hidden flex-col justify-between overflow-hidden rounded-3xl bg-brand-gradient p-10 text-white shadow-lift transition-[background] duration-500 lg:flex">
        <span className="dots pointer-events-none absolute inset-0" aria-hidden />
        <span className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10" aria-hidden />
        <span className="pointer-events-none absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-black/10" aria-hidden />
        <div className="relative flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20 font-display font-bold ring-1 ring-white/30">AG</span><span className="font-display text-xl font-bold">AI Gurukul</span></div>
        <div className="relative">
          <span className="animate-float mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-white/20 text-4xl ring-1 ring-white/30 backdrop-blur" aria-hidden>{t.emoji}</span>
          <p className="text-sm font-bold uppercase tracking-[.2em] text-white/70">{LIVE ? "For schools and families" : `${panel.name} · ${t.tagline}`}</p>
          <p className="mt-3 font-display text-4xl font-bold leading-[1.1]">Every child, every chapter, with an AI teacher by their side.</p>
          <p className="mt-4 max-w-md text-white/85">For schools across Chhattisgarh and India. Made by Kwark Technologies.</p>
        </div>
        <p className="relative flex items-center gap-2 text-sm text-white/80"><ShieldCheck className="h-4 w-4" />Data stored in India · DPDP compliant</p>
      </div>
      <div className="flex flex-col px-5 py-6 md:px-16 md:py-8">
        <div className="flex items-center justify-between">
          {LIVE ? <span /> : <Link href="/" className="flex items-center gap-1 rounded-xl px-2 py-1.5 text-sm font-semibold text-ink-600 hover:bg-white hover:text-brand-700"><ArrowLeft className="h-4 w-4" />All roles</Link>}
          <label className="flex items-center gap-2 text-sm text-ink-600"><Languages className="h-4 w-4" /><span className="sr-only">Language</span><Select options={["English", "हिंदी", "छत्तीसगढ़ी"]} value={lang} onChange={(e) => setLang(e.target.value)} className="h-9 w-36" /></label>
        </div>
        <div className="mx-auto my-auto w-full max-w-md py-8">
          <div className="rounded-3xl bg-white p-5 shadow-pop ring-1 ring-ink-200/60 sm:p-7">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient text-3xl shadow-glow lg:hidden" aria-hidden>{t.emoji}</span>
          {children}
          </div>
          <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-ink-500"><Sparkles className="h-3.5 w-3.5 text-brand-500" />Joy, your AI helper, is waiting inside</p>
        </div>
      </div>
    </div>
  );
}
