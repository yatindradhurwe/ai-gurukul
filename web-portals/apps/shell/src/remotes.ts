import { createInstance } from "@module-federation/runtime";
import type shared from "../../../tools/shared.json";
import { portalOf } from "@ai-gurukul/permissions/portals";
import type { PanelModule, Part } from "@ai-gurukul/ui-components/portal/screens";
import { loadStyles } from "./styles";

// This website is the "host". Each portal is a "remote": its own app on its own port. In the browser the host fetches
// the portal's code from /remotes/<portal>/, which app/remotes/ passes on to the portal's server.

/** What the host gives to every remote. The keys are checked against tools/shared.json, which the remotes are built with. */
const SHARED: Record<keyof typeof shared, () => Promise<unknown>> = {
  "react": () => import("react"),
  "react-dom": () => import("react-dom"),
  "react/jsx-runtime": () => import("react/jsx-runtime"),
  "next/link": () => import("next/link"),
  "next/navigation": () => import("next/navigation"),
  "@ai-gurukul/ui-components/charts": () => import("@ai-gurukul/ui-components/charts"),
  "@ai-gurukul/ui-components/kit": () => import("@ai-gurukul/ui-components/kit"),
  "@ai-gurukul/ui-components/live": () => import("@ai-gurukul/ui-components/live"),
  "@ai-gurukul/ui-components/ui": () => import("@ai-gurukul/ui-components/ui"),
  "@ai-gurukul/utilities/sample/mock": () => import("@ai-gurukul/utilities/sample/mock"),
  "@ai-gurukul/utilities/sample/records": () => import("@ai-gurukul/utilities/sample/records"),
  "@ai-gurukul/utilities/details": () => import("@ai-gurukul/utilities/details"),
  "@ai-gurukul/api-client/client": () => import("@ai-gurukul/api-client/client"),
  "@ai-gurukul/utilities/config": () => import("@ai-gurukul/utilities/config"),
  "@ai-gurukul/utilities/format": () => import("@ai-gurukul/utilities/format"),
  "@ai-gurukul/authentication/session": () => import("@ai-gurukul/authentication/session"),
  "@ai-gurukul/permissions/portals": () => import("@ai-gurukul/permissions/portals"),
  "@ai-gurukul/utilities/pages": () => import("@ai-gurukul/utilities/pages"),
  "@ai-gurukul/utilities/panels": () => import("@ai-gurukul/utilities/panels"),
  "@ai-gurukul/design-system/themes": () => import("@ai-gurukul/design-system/themes"),
};

const globalName = (portal: string) => `gurukul_${portal.replaceAll("-", "_")}`;

let host: ReturnType<typeof createInstance> | null = null;
const getHost = () => (host ??= createInstance({
  name: "gurukul_web_host",
  remotes: [],
  shared: Object.fromEntries(Object.entries(SHARED).map(([name, load]) => [name, {
    version: "1.0.0",
    get: () => load().then((m) => () => m),
    shareConfig: { singleton: true, requiredVersion: false as const },
  }])),
}));

/** Loads one part of a panel, for example loadPart("teacher", "pages"). Browser only. */
export async function loadPart(panel: string, part: Part): Promise<PanelModule> {
  const portal = portalOf(panel)?.id;
  if (!portal) throw new Error(`No portal owns the ${panel} panel`);
  const h = getHost();
  const name = globalName(portal);
  h.registerRemotes([{ name, entry: `${location.origin}/remotes/${portal}/remoteEntry.js` }]);
  const [m] = await Promise.all([h.loadRemote<PanelModule>(`${name}/${panel}/${part}`), loadStyles(portal)]);
  if (!m) throw new Error(`${portal} has no ${panel}/${part}`);
  return m;
}
