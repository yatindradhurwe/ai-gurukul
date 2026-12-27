import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LIVE } from "@ai-gurukul/utilities/config";
import { ArrowRight, BookOpen, Brain, LogIn, ShieldCheck, Sparkles, Trophy, Users } from "lucide-react";
import { LOGIN_FEATURES, PANELS, navItems } from "@ai-gurukul/utilities/panels";
import { screenCount } from "@ai-gurukul/utilities/pages";
import { themeOf } from "@ai-gurukul/design-system/themes";
import features from "@ai-gurukul/utilities/sample/features.json";

const SURFACE: Record<string, string> = { web: "Web", "web+app": "Web + app", app: "Mainly app", display: "Classroom screen" };
const SPOTLIGHT = ["student", "teacher", "principal", "parent"];

export const metadata: Metadata = { title: { absolute: "Kwark LMS" } };

export default function Home() {
  if (LIVE) redirect("/login");
  const screens = PANELS.reduce((n, p) => n + screenCount(p), 0);
  const covered = new Set([...LOGIN_FEATURES, ...PANELS.flatMap((p) => navItems(p).flatMap((i) => i.features))]);
  const spotlight = SPOTLIGHT.map((id) => PANELS.find((p) => p.id === id)!).filter(Boolean);
  const others = PANELS.filter((p) => !SPOTLIGHT.includes(p.id));

  return (
    <div data-theme="fuchsia" className="bg-mesh min-h-screen overflow-x-hidden">
      {/* header */}
      <header className="glass sticky top-0 z-30 border-b border-white/60">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6">
          <div className="flex items-center gap-3">
            <span className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-gradient font-display text-sm font-bold text-white shadow-glow">KL<span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-amber-300 ring-2 ring-white" /></span>
            <span className="font-display text-lg font-bold">Kwark LMS</span>
          </div>
          <Link href="/login" className="inline-flex h-11 items-center gap-2 rounded-2xl bg-brand-gradient px-5 text-sm font-semibold text-white shadow-glow transition hover:-translate-y-px hover:brightness-110"><LogIn className="h-4 w-4" />Sign in</Link>
        </div>
      </header>

      <main>
        {/* hero */}
        <section className="relative mx-auto max-w-7xl px-4 pb-8 pt-8 md:px-6 md:pb-12 md:pt-12">
          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-brand-700 shadow-card ring-1 ring-brand-100"><Sparkles className="h-3.5 w-3.5" />AI-powered learning for every school</p>
              <h1 className="mt-5 font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-ink-900 sm:text-4xl lg:text-5xl">
                Where every child <span className="text-brand-gradient">loves to learn</span> and every teacher shines.
              </h1>
              <p className="mt-4 max-w-xl text-sm text-ink-600 md:text-base">One bright, friendly platform for students, teachers, principals and parents — with Joy, an AI tutor, by everyone&apos;s side.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/student" className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-gradient px-5 text-sm font-semibold text-white shadow-glow transition hover:-translate-y-0.5 hover:brightness-110">🚀 Try the student app<ArrowRight className="h-4 w-4" /></Link>
                <a href="#roles" className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-ink-800 shadow-card ring-1 ring-ink-200 transition hover:ring-brand-300">See all roles</a>
              </div>
              <dl className="mt-7 grid max-w-md grid-cols-3 gap-3">
                {[["Roles", PANELS.length, "from-violet-500 to-fuchsia-500"], ["Screens", screens, "from-sky-500 to-cyan-400"], ["Features", `${covered.size}/${(features as unknown[]).length}`, "from-amber-400 to-orange-500"]].map(([k, v, g]) => (
                  <div key={k as string} className="rounded-2xl bg-white p-3 shadow-card ring-1 ring-ink-200/60">
                    <dd className={`bg-gradient-to-r ${g} bg-clip-text font-display text-xl font-extrabold text-transparent sm:text-2xl md:text-3xl`}>{v}</dd>
                    <dt className="text-xs font-semibold text-ink-500">{k}</dt>
                  </div>
                ))}
              </dl>
            </div>

            {/* hero art: playful stacked cards */}
            <div className="relative mx-auto aspect-square w-full max-w-[400px]" aria-hidden>
              <div className="absolute inset-6 rounded-[3rem] bg-brand-gradient opacity-90 shadow-lift" />
              <div className="dots absolute inset-6 rounded-[3rem]" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="animate-float w-[70%] rounded-[2rem] bg-white p-5 shadow-pop">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-orange-400 text-2xl">🦉</span>
                    <div><p className="font-display text-lg font-bold">Hi Priya!</p><p className="text-xs text-ink-500">Level 7 · Space Explorer</p></div>
                  </div>
                  <div className="mt-4 h-3 overflow-hidden rounded-full bg-ink-100"><div className="h-full w-[68%] rounded-full bg-brand-gradient" /></div>
                  <p className="mt-1.5 text-right text-[11px] font-semibold text-ink-500">320 XP to Level 8</p>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
                    <span className="rounded-xl bg-orange-50 py-2 text-orange-700">🔥 12 days</span>
                    <span className="rounded-xl bg-violet-50 py-2 text-violet-700">⚡ 2,480</span>
                    <span className="rounded-xl bg-emerald-50 py-2 text-emerald-700">🏆 #3</span>
                  </div>
                </div>
              </div>
              <div className="animate-float absolute left-0 top-10 flex items-center gap-2 rounded-2xl bg-white px-3 py-2 text-xs font-bold shadow-pop [animation-delay:-1.5s]"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100"><Trophy className="h-4 w-4 text-emerald-600" /></span>Quiz ace!</div>
              <div className="animate-float absolute bottom-12 right-0 flex items-center gap-2 rounded-2xl bg-white px-3 py-2 text-xs font-bold shadow-pop [animation-delay:-3s]"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-100"><Brain className="h-4 w-4 text-sky-600" /></span>Ask Joy anything</div>
              <div className="animate-float absolute bottom-2 left-8 flex items-center gap-2 rounded-2xl bg-white px-3 py-2 text-xs font-bold shadow-pop [animation-delay:-2s]"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100"><BookOpen className="h-4 w-4 text-rose-600" /></span>Ch 8 done ✓</div>
            </div>
          </div>
        </section>

        {/* spotlight roles */}
        <section id="roles" className="mx-auto max-w-7xl scroll-mt-20 px-4 md:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold md:text-2xl">Pick your role</h2>
              <p className="mt-1 text-ink-600">Every role has its own colours and its own home. All data is sample data.</p>
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {spotlight.map((p) => {
              const t = themeOf(p.id);
              return (
                <Link key={p.id} href={`/${p.id}`} data-theme={t.theme} className="group relative flex min-h-[200px] flex-col overflow-hidden rounded-3xl bg-brand-gradient p-5 text-white shadow-lift transition duration-300 hover:-translate-y-1.5 hover:shadow-pop">
                  <span className="dots pointer-events-none absolute inset-0" aria-hidden />
                  <span className="pointer-events-none absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-white/15 transition duration-500 group-hover:scale-125" aria-hidden />
                  <span className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 text-2xl ring-1 ring-white/30 transition group-hover:rotate-6 group-hover:scale-110" aria-hidden>{t.emoji}</span>
                  <p className="relative mt-4 font-display text-xl font-bold">{p.name}</p>
                  <p className="relative mt-1 flex-1 text-sm text-white/85">{p.description}</p>
                  <p className="relative mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-sm font-semibold backdrop-blur">{screenCount(p)} screens<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></p>
                </Link>
              );
            })}
          </div>

          <h3 className="mt-10 font-display text-lg font-bold">More roles</h3>
          <div className="mt-4 grid gap-4 pb-16 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((p) => {
              const t = themeOf(p.id);
              return (
                <Link key={p.id} href={`/${p.id}`} data-theme={t.theme} className="group flex items-start gap-3.5 rounded-2xl bg-white p-4 shadow-card ring-1 ring-ink-200/60 transition duration-300 hover:-translate-y-1 hover:shadow-lift hover:ring-brand-200">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-xl shadow-glow transition group-hover:scale-110" aria-hidden>{t.emoji}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-display text-base font-bold">{p.name}</span>
                      <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">{SURFACE[p.surface]}</span>
                    </span>
                    <span className="mt-1 block text-sm text-ink-600">{p.description}</span>
                    <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">{screenCount(p)} screens<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <footer className="border-t border-ink-200/60 bg-white/60">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-ink-500 md:px-6">
            <p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" />Data stored in India · DPDP compliant</p>
            <p className="flex items-center gap-2"><Users className="h-4 w-4" />Kwark Technologies · UI design build</p>
          </div>
        </footer>
      </main>
    </div>
  );
}
