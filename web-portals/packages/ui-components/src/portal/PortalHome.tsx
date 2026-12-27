import Link from "next/link";
import { redirect } from "next/navigation";
import { themeOf } from "@ai-gurukul/design-system/themes";
import { LIVE } from "@ai-gurukul/utilities/config";
import { getPanel } from "@ai-gurukul/utilities/panels";

/** Start page of a portal that runs alone. */
export function PortalHome({ name, panels }: { name: string; panels: string[] }) {
  if (LIVE) redirect("/login");
  if (panels.length === 1) redirect(`/${panels[0]}`);
  return (
    <main data-theme="indigo" className="bg-mesh min-h-screen p-6">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-display text-2xl font-bold">{name}</h1>
        <p className="mt-1 text-sm text-ink-600">Pick a role. All data is sample data.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {panels.map((id) => {
            const p = getPanel(id)!, t = themeOf(id);
            return (
              <Link key={id} href={`/${id}`} data-theme={t.theme} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-ink-200/60 hover:ring-brand-300">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-xl" aria-hidden>{t.emoji}</span>
                <span><span className="block font-display font-bold">{p.name}</span><span className="block text-sm text-ink-600">{p.description}</span></span>
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}
