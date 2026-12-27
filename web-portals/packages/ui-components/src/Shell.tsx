"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, ChevronDown, CircleHelp, Command, Info, Languages, LogOut, Menu, Repeat, Search, Sparkles, UserRound, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { PANELS, getPanel, navItems, type Panel } from "@ai-gurukul/utilities/panels";
import { SUBPAGES, subPages } from "@ai-gurukul/utilities/pages";
import features from "@ai-gurukul/utilities/sample/features.json";
import { PANEL_THEME, rainbow, themeOf } from "@ai-gurukul/design-system/themes";
import { livePanel } from "@ai-gurukul/permissions/menu";
import { useSession } from "@ai-gurukul/authentication/session";
import { useApi, useDebounced } from "@ai-gurukul/ui-components/live";
import { core, type C, type N, type S } from "@ai-gurukul/api-client/client";
import { Avatar, Badge, ToastProvider, cn, useToast } from "@ai-gurukul/ui-components/ui";

type Feature = { id: string; feature: string; phase: string; priority: string; status: string; service: string };
const FEATURES = features as Feature[];

function useActiveSlug(panel: Panel) {
  const path = usePathname();
  const rest = path.replace(`/${panel.id}`, "").replace(/^\//, "");
  return rest.split("/")[0] ?? "";
}

/** The bell, with the number of messages not read yet. Shows no number when the service is not answering. */
function Unread({ href }: { href: string }) {
  const { data, reload } = useApi<N["Unread"]>("notifications", "/inbox/unread");
  useEffect(() => {
    const again = () => void reload();
    const timer = setInterval(() => { if (!document.hidden) again(); }, 120_000);
    window.addEventListener("inbox-changed", again);
    return () => { clearInterval(timer); window.removeEventListener("inbox-changed", again); };
  }, [reload]);
  const n = data?.unread ?? 0;
  return (
    <Link href={href} aria-label={n ? `Notifications, ${n} not read` : "Notifications"} className="flex h-11 min-w-11 items-center justify-center rounded-xl text-ink-600 hover:bg-brand-50">
      <span className="relative"><Bell className="h-5 w-5" aria-hidden />{n > 0 && <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-bold text-white ring-2 ring-white">{n > 99 ? "99+" : n}</span>}</span>
    </Link>
  );
}

/** Small menu of the pages inside the current module. */
function ModuleNav({ panel }: { panel: Panel }) {
  const slug = useActiveSlug(panel);
  const path = usePathname();
  const list = subPages(panel.id, slug);
  const base = `/${panel.id}/${slug}`;
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = ref.current, on = nav?.querySelector<HTMLElement>("[aria-current]");
    if (nav && on) nav.scrollLeft = on.offsetLeft - nav.clientWidth / 2 + on.clientWidth / 2;
  }, [path]);
  if (!list.length) return null;
  const main = navItems(panel).find((i) => i.slug === slug)!;
  return (
    <nav ref={ref} aria-label={`${main.label} pages`} className="no-scrollbar relative mb-4 flex gap-1 overflow-x-auto border-b border-ink-200 print:hidden">
      {[{ id: "", label: main.label }, ...list].map((x) => {
        const href = x.id ? `${base}/${x.id}` : base;
        const on = path === href;
        return <Link key={x.id} href={href} aria-current={on ? "page" : undefined} className={cn("-mb-px shrink-0 border-b-2 px-3 py-2 text-[13px] font-semibold transition", on ? "border-brand-500 text-brand-700" : "border-transparent text-ink-600 hover:text-brand-700")}>{x.label}</Link>;
      })}
    </nav>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-gradient font-display text-xs font-bold text-white shadow-glow", className)}>
      AG
      <span aria-hidden className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-amber-300 ring-2 ring-white/80" />
    </span>
  );
}

function Sidebar({ panel, onNavigate }: { panel: Panel; onNavigate?: () => void }) {
  const active = useActiveSlug(panel);
  const t = themeOf(panel.id);
  let n = 0;
  return (
    <nav aria-label={`${panel.name} menu`} className="bg-sidebar flex h-full flex-col text-white">
      <Link href="/" className="flex items-center gap-2.5 px-4 pb-3 pt-4">
        <Logo />
        <span className="min-w-0">
          <span className="block font-display text-[15px] font-bold leading-tight">AI Gurukul</span>
          <span className="block truncate text-xs text-white/60">{t.tagline}</span>
        </span>
      </Link>
      <div className="mx-3 mb-2 flex items-center gap-2.5 rounded-xl bg-white/10 p-2 ring-1 ring-white/10">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-base" aria-hidden>{t.emoji}</span>
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-semibold">{panel.name}</span>
          <span className="block truncate text-xs text-white/60">{panel.org}</span>
        </span>
      </div>
      <div className="thin-scrollbar flex-1 overflow-y-auto px-3 pb-4">
        {panel.groups.map((g, gi) => (
          <div key={gi} className="mb-1">
            {g.label && <p className="px-2.5 pb-1 pt-2.5 text-[10px] font-bold uppercase tracking-[.16em] text-white/45">{g.label}</p>}
            <ul className="space-y-0.5">
              {g.items.map((i) => {
                const on = i.slug === active;
                const Icon = i.icon;
                const c = rainbow(n++);
                return (
                  <li key={i.slug}>
                    <Link
                      href={`/${panel.id}${i.slug ? `/${i.slug}` : ""}`}
                      onClick={onNavigate}
                      aria-current={on ? "page" : undefined}
                      className={cn("group flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] font-medium transition", on ? "bg-white text-ink-900 shadow-lg" : "text-white/80 hover:bg-white/10 hover:text-white")}
                    >
                      <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition", on ? cn("bg-gradient-to-br text-white shadow-md", c.chip) : cn("bg-white/10 group-hover:scale-110", c.icon))}>
                        <Icon className="h-[15px] w-[15px]" aria-hidden />
                      </span>
                      <span className="truncate">{i.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="m-3 overflow-hidden rounded-xl bg-brand-gradient p-[1px]">
        <div className="dots rounded-[11px] bg-black/20 p-2.5 text-xs text-white/80">
          <p className="flex items-center gap-1.5 font-semibold text-white"><Sparkles className="h-3.5 w-3.5" />Joy, your AI helper</p>
          <p className="mt-0.5">Press <kbd className="rounded bg-white/20 px-1 font-sans">Ctrl K</kbd> to ask anything</p>
        </div>
      </div>
    </nav>
  );
}

function Palette({ panel, open, onClose }: { panel: Panel; open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const router = useRouter();
  const { toast } = useToast();
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (open) setTimeout(() => ref.current?.focus(), 10);
    else setQ("");
  }, [open]);
  const session = useSession();
  const asked = useDebounced(q);
  const wanted = open && session && asked.length > 1 ? `/search?q=${encodeURIComponent(asked)}` : null;
  const people = useApi<C["Hit"][]>("core", wanted);
  const records = useApi<S["Hit"][]>("school", session?.me.active?.schoolId ? wanted : null);
  const HITS: Record<string, string> = { school: "institutes", student: "students", staff: "staff", class: "classes" };
  const hits = [...(people.data ?? []), ...(records.data ?? [])].filter((h) => navItems(panel).some((i) => i.slug === HITS[h.kind]));
  const items = useMemo(() => navItems(panel).filter((i) => i.label.toLowerCase().includes(q.toLowerCase())), [panel, q]);
  const subs = useMemo(() => (q.trim() ? Object.entries(SUBPAGES[panel.id] ?? {}).flatMap(([slug, l]) => l.map((x) => ({ ...x, slug, parent: navItems(panel).find((i) => i.slug === slug)?.label ?? "" }))).filter((x) => `${x.label} ${x.parent}`.toLowerCase().includes(q.toLowerCase())).slice(0, 12) : []), [panel, q]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[75] flex items-start justify-center p-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Search and Ask Joy">
      <div className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm" onClick={onClose} />
      <div className="animate-pop relative w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-pop">
        <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-brand-gradient" />
        <div className="flex items-center gap-3 border-b border-ink-100 px-5">
          <Sparkles className="h-5 w-5 text-brand-500" aria-hidden />
          <input
            ref={ref}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "Enter" && items[0]) { router.push(`/${panel.id}${items[0].slug ? `/${items[0].slug}` : ""}`); onClose(); }
              else if (e.key === "Enter" && subs[0]) { router.push(`/${panel.id}/${subs[0].slug}/${subs[0].id}`); onClose(); }
            }}
            placeholder="Search pages or ask Joy anything"
            className="h-14 flex-1 bg-transparent text-[15px] outline-none"
            aria-label="Search"
          />
          <kbd className="rounded border border-ink-200 px-1.5 text-xs text-ink-500">Esc</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {q && !session && (
            <li>
              <button onClick={() => { toast(`Joy is looking into "${q}"`); onClose(); }} className="flex w-full items-center gap-3 rounded-2xl bg-brand-50 px-3 py-2.5 text-left text-sm hover:bg-brand-100">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-gradient text-white"><Sparkles className="h-4 w-4" aria-hidden /></span>
                <span>Ask Joy: <span className="font-semibold">{q}</span></span>
              </button>
            </li>
          )}
          {hits.map((h) => (
            <li key={h.id}>
              <Link href={`/${panel.id}/${HITS[h.kind]}/${h.id}`} onClick={onClose} className="flex items-center justify-between gap-3 rounded-2xl px-3 py-2 text-sm font-medium text-ink-800 hover:bg-brand-50">{h.title}<span className="text-xs font-normal text-ink-500">{h.sub}</span></Link>
            </li>
          ))}
          {items.map((i, n) => {
            const Icon = i.icon;
            return (
              <li key={i.slug}>
                <Link href={`/${panel.id}${i.slug ? `/${i.slug}` : ""}`} onClick={onClose} className="flex items-center gap-3 rounded-2xl px-3 py-2 text-sm font-medium text-ink-800 hover:bg-brand-50">
                  <span className={cn("flex h-8 w-8 items-center justify-center rounded-xl", rainbow(n).soft)}><Icon className="h-4 w-4" aria-hidden /></span>
                  {i.label}
                </Link>
              </li>
            );
          })}
          {subs.map((s) => (
            <li key={`${s.slug}/${s.id}`}>
              <Link href={`/${panel.id}/${s.slug}/${s.id}`} onClick={onClose} className="flex items-center justify-between gap-3 rounded-2xl px-3 py-2 text-sm font-medium text-ink-800 hover:bg-brand-50">{s.label}<span className="text-xs font-normal text-ink-500">{s.parent}</span></Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Menu_({ button, children, label }: { button: ReactNode; children: (close: () => void) => ReactNode; label: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);
  return (
    <div className="relative" ref={ref}>
      <button aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-xl p-2 text-ink-700 transition hover:bg-brand-50 hover:text-brand-700">
        {button}
      </button>
      {open && <div className="animate-pop absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-ink-100 bg-white p-2 shadow-pop">{children(() => setOpen(false))}</div>}
    </div>
  );
}

const LANGS = ["English", "हिंदी", "छत्तीसगढ़ी"];
const LANG_KEYS = ["English", "Hindi", "Chhattisgarhi"];

function Topbar({ panel, onMenu, onSearch }: { panel: Panel; onMenu: () => void; onSearch: () => void }) {
  const session = useSession();
  const [lang, setLang] = useState(session ? LANGS[Math.max(0, LANG_KEYS.indexOf(session.me.language))] : LANGS[0]);
  const { toast } = useToast();
  const chooseLang = async (l: string) => {
    if (session) try { await core("/me", { method: "PATCH", body: { language: LANG_KEYS[LANGS.indexOf(l)] } }); } catch (e) { return toast((e as Error).message); }
    setLang(l);
    toast(`Language set to ${l}`);
  };
  return (
    <header className="glass sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-white/60 px-3 shadow-[0_1px_0_rgba(20,20,43,.05)] md:px-6">
      <button onClick={onMenu} aria-label="Open menu" className="rounded-xl p-2 text-ink-700 hover:bg-brand-50 lg:hidden"><Menu className="h-5 w-5" /></button>
      <Link href="/" className="lg:hidden" aria-label="AI Gurukul home"><Logo className="h-9 w-9 rounded-xl text-xs" /></Link>
      <button onClick={onSearch} className="group flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-ink-200/80 bg-white/80 px-3.5 text-left text-sm text-ink-500 shadow-card transition hover:border-brand-300 md:max-w-md">
        <Search className="h-4 w-4 shrink-0 text-brand-500" aria-hidden />
        <span className="truncate">Search or ask <span className="font-semibold text-brand-gradient">Joy</span>…</span>
        <span className="ml-auto hidden items-center gap-0.5 rounded-lg bg-ink-100 px-1.5 py-0.5 text-xs font-semibold text-ink-600 sm:flex"><Command className="h-3 w-3" />K</span>
      </button>
      <div className="ml-auto flex items-center gap-1">
        <Menu_ label="Language" button={<><Languages className="h-5 w-5" /><span className="hidden text-sm font-medium xl:inline">{lang}</span></>}>
          {(close) => (
            <div>
              <p className="px-3 py-2 text-xs font-semibold text-ink-500">Language</p>
              {LANGS.map((l) => (
                <button key={l} onClick={() => { close(); void chooseLang(l); }} className={cn("flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-brand-50", l === lang && "font-semibold text-brand-700")}>
                  {l}{l === lang && <span aria-hidden>✓</span>}
                </button>
              ))}
            </div>
          )}
        </Menu_>
        {session?.me.active?.schoolId && <Unread href={`/${panel.id}/inbox`} />}
        {!session && <Menu_ label="Notifications" button={<span className="relative"><Bell className="h-5 w-5" /><span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-orange-400 text-[9px] font-bold text-white ring-2 ring-white">3</span></span>}>
          {(close) => (
            <div>
              <p className="px-3 py-2 text-xs font-semibold text-ink-500">Notifications</p>
              {[
                ["3 items waiting for your approval", "2 min ago"],
                ["Fee reminder sent to 42 parents", "1 h ago"],
                ["Weekly report is ready", "Yesterday"],
              ].map(([t, s]) => (
                <div key={t} className="flex gap-3 rounded-xl px-3 py-2 hover:bg-brand-50"><span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", rainbow(t).dot)} /><div><p className="text-sm font-medium text-ink-900">{t}</p><p className="text-xs text-ink-500">{s}</p></div></div>
              ))}
              <Link href={`/${panel.id}/inbox`} onClick={close} className="mt-1 block rounded-xl border-t border-ink-100 px-3 py-2 text-center text-sm font-semibold text-brand-700 hover:bg-brand-50">See all</Link>
            </div>
          )}
        </Menu_>}
        <Menu_ label="Account and role" button={<><Avatar name={panel.who} size={32} /><span className="hidden text-left md:block"><span className="block text-sm font-semibold leading-tight text-ink-900">{panel.who}</span><span className="block text-xs text-ink-600">{panel.name}</span></span><ChevronDown className="hidden h-4 w-4 md:block" /></>}>
          {(close) => (
            <div>
              <p className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-ink-500"><Repeat className="h-3.5 w-3.5" />{session ? "Your schools and roles" : "Switch role (demo)"}</p>
              <div className="max-h-72 overflow-y-auto">
                {session?.me.memberships.map((m) => (
                  <button key={m.id} onClick={() => { close(); session.switchTo(m.id).catch((e: Error) => toast(e.message)); }} className={cn("flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm hover:bg-brand-50", m.id === session.me.active?.id && "bg-brand-50 font-semibold text-brand-700")}>
                    <span aria-hidden>{PANEL_THEME[m.panel]?.emoji}</span><span className="flex-1">{m.roleName}</span><span className="text-xs text-ink-500">{m.schoolName ?? "Kwark"}</span>
                  </button>
                ))}
                {!session && PANELS.map((p) => (
                  <Link key={p.id} href={`/${p.id}`} onClick={close} className={cn("flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm hover:bg-brand-50", p.id === panel.id && "bg-brand-50 font-semibold text-brand-700")}>
                    <span aria-hidden>{PANEL_THEME[p.id]?.emoji}</span><span className="flex-1">{p.name}</span><span className="text-xs text-ink-500">{p.who}</span>
                  </Link>
                ))}
              </div>
              <div className="mt-1 border-t border-ink-100 pt-1">
                <Link href={`/${panel.id}/me`} onClick={close} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-brand-50"><UserRound className="h-4 w-4" />My profile</Link>
                <Link href={`/${panel.id}/help`} onClick={close} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-brand-50"><CircleHelp className="h-4 w-4" />Help</Link>
                {session
                  ? <button onClick={() => void session.signOut()} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-rose-700 hover:bg-rose-50"><LogOut className="h-4 w-4" />Sign out</button>
                  : <Link href="/login" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-rose-700 hover:bg-rose-50"><LogOut className="h-4 w-4" />Sign out</Link>}
              </div>
            </div>
          )}
        </Menu_>
      </div>
    </header>
  );
}

function FeatureFooter({ panel }: { panel: Panel }) {
  const slug = useActiveSlug(panel);
  const item = navItems(panel).find((i) => i.slug === slug);
  const [open, setOpen] = useState(false);
  if (!item) return null;
  const list = item.features.map((id) => FEATURES.find((f) => f.id === id)).filter(Boolean) as Feature[];
  return (
    <div className="mt-6 rounded-xl border border-dashed print:hidden border-ink-300 bg-white/60 backdrop-blur">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-2 px-4 py-3 text-left text-[13px] text-ink-600">
        <Info className="h-4 w-4" aria-hidden />
        <span>Feature register: <span className="font-semibold text-ink-800">{list.map((f) => f.id).join(", ")}</span></span>
        <ChevronDown className={cn("ml-auto h-4 w-4 transition", open && "rotate-180")} />
      </button>
      {open && (
        <ul className="divide-y divide-ink-100 border-t border-ink-200 text-sm">
          {list.map((f) => (
            <li key={f.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2">
              <span className="w-16 font-mono text-xs font-semibold text-brand-700">{f.id}</span>
              <span className="min-w-0 flex-1 text-ink-800">{f.feature}</span>
              <Badge>{f.phase}</Badge>
              <Badge tone={f.priority === "P0" ? "red" : f.priority === "P1" ? "amber" : "gray"}>{f.priority}</Badge>
              <span className="text-xs text-ink-500">{f.service}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function BottomTabs({ panel }: { panel: Panel }) {
  const active = useActiveSlug(panel);
  const items = navItems(panel).slice(0, 5);
  return (
    <nav aria-label="Quick tabs" className="glass fixed inset-x-2 bottom-2 z-40 grid rounded-3xl border border-white/70 p-1.5 pb-[calc(.375rem+env(safe-area-inset-bottom))] shadow-pop lg:hidden" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
      {items.map((i) => {
        const Icon = i.icon;
        const on = i.slug === active;
        return (
          <Link key={i.slug} href={`/${panel.id}${i.slug ? `/${i.slug}` : ""}`} aria-current={on ? "page" : undefined} className={cn("flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-semibold transition", on ? "text-brand-700" : "text-ink-500")}>
            <span className={cn("flex h-7 w-11 items-center justify-center rounded-lg transition", on && "bg-brand-gradient text-white shadow-glow")}><Icon className="h-5 w-5" aria-hidden /></span>
            <span className="max-w-full truncate px-1">{i.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

/** Menu items that belong to a module a school can turn off. */

export function Shell({ panelId, children }: { panelId: string; children: ReactNode }) {
  const session = useSession();
  const panel = useMemo(() => livePanel(getPanel(panelId)!, session?.me), [panelId, session?.me]);
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);
  const path = usePathname();
  useEffect(() => setDrawer(false), [path]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((x) => !x); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  const appLike = panel.surface === "app" || panel.surface === "web+app";
  const t = themeOf(panel.id);
  return (
    <div data-theme={t.theme} data-kid={t.kid ? "" : undefined}>
    <ToastProvider>
      <div className="bg-mesh min-h-screen">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[90] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">Skip to content</a>
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-[240px] lg:block">
          <Sidebar panel={panel} />
        </aside>
        {drawer && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
            <div className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm" onClick={() => setDrawer(false)} />
            <div className="animate-pop absolute inset-y-0 left-0 w-[260px] max-w-[85vw] overflow-hidden rounded-r-3xl shadow-pop">
              <button onClick={() => setDrawer(false)} aria-label="Close menu" className="absolute right-3 top-6 z-10 rounded-xl p-1.5 text-white/80 hover:bg-white/10"><X className="h-5 w-5" /></button>
              <Sidebar panel={panel} onNavigate={() => setDrawer(false)} />
            </div>
          </div>
        )}
        <div className="lg:pl-[240px]">
          <Topbar panel={panel} onMenu={() => setDrawer(true)} onSearch={() => setPalette(true)} />
          <main id="main" className={cn("mx-auto max-w-[1440px] px-3 py-4 sm:px-4 md:px-6 md:py-5", appLike && "pb-24 lg:pb-6")}>
            <ModuleNav panel={panel} />
            {children}
            {!session && <FeatureFooter panel={panel} />}
          </main>
        </div>
        {appLike && <BottomTabs panel={panel} />}
        <Palette panel={panel} open={palette} onClose={() => setPalette(false)} />
      </div>
    </ToastProvider>
    </div>
  );
}
