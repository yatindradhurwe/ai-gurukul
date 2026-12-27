import { HOST_URL } from "@ai-gurukul/utilities/config";

/** A portal that runs alone does not have the panels of other portals. */
export function OpenInHost({ panel, name }: { panel: string; name: string }) {
  return (
    <div data-theme="indigo" className="bg-mesh flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <h1 className="font-display text-2xl font-bold">{name} opens in the main website</h1>
      <p className="mt-1 max-w-sm text-sm text-ink-600">This address only has its own portal.</p>
      <a href={`${HOST_URL}/${panel}`} className="mt-5 inline-flex h-10 items-center rounded-xl bg-brand-gradient px-5 text-sm font-semibold text-white shadow-glow">Open {name}</a>
    </div>
  );
}
