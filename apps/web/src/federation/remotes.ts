import { createInstance } from "@module-federation/runtime";
import type shared from "./shared.json";

// The website is the "host". Each panel is a "remote": its own build, loaded in the browser when it is opened.
// federation/build.mjs makes the remotes.

/** Where the remotes are served from. Empty = this website, /remotes. Read when the app is built. */
const BASE = (process.env.NEXT_PUBLIC_REMOTES_URL || "/remotes").replace(/\/$/, "");

/** What the host gives to every remote. The keys are checked against shared.json, which the remotes are built with. */
const SHARED: Record<keyof typeof shared, () => Promise<unknown>> = {
  react: () => import("react"),
  "react-dom": () => import("react-dom"),
  "react/jsx-runtime": () => import("react/jsx-runtime"),
  "next/link": () => import("next/link"),
  "next/navigation": () => import("next/navigation"),
  "@/components/charts": () => import("@/components/charts"),
  "@/components/kit": () => import("@/components/kit"),
  "@/components/live": () => import("@/components/live"),
  "@/components/ui": () => import("@/components/ui"),
  "@/data/mock": () => import("@/data/mock"),
  "@/data/records": () => import("@/data/records"),
  "@/lib/details": () => import("@/lib/details"),
  "@/lib/live/client": () => import("@/lib/live/client"),
  "@/lib/live/config": () => import("@/lib/live/config"),
  "@/lib/live/format": () => import("@/lib/live/format"),
  "@/lib/live/session": () => import("@/lib/live/session"),
  "@/lib/pages": () => import("@/lib/pages"),
  "@/lib/panels": () => import("@/lib/panels"),
  "@/lib/themes": () => import("@/lib/themes"),
};

const globalName = (panel: string) => `gurukul_${panel.replaceAll("-", "_")}`;

let host: ReturnType<typeof createInstance> | null = null;
const getHost = () => (host ??= createInstance({
  name: "gurukul_web",
  remotes: [],
  shared: Object.fromEntries(Object.entries(SHARED).map(([name, load]) => [name, {
    version: "1.0.0",
    get: () => load().then((m) => () => m),
    shareConfig: { singleton: true, requiredVersion: false as const },
  }])),
}));

/** Loads one part of a panel, for example loadPanel("teacher", "pages"). Browser only. */
export async function loadPanel<T>(panel: string, part: "screens" | "pages" | "live"): Promise<T> {
  const h = getHost();
  const name = globalName(panel);
  h.registerRemotes([{ name, entry: `${BASE}/${panel}/remoteEntry.js` }]);
  const m = await h.loadRemote<T>(`${name}/${part}`);
  if (!m) throw new Error(`The ${panel} panel has no ${part}`);
  return m;
}
