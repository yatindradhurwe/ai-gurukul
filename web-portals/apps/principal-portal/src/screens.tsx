"use client";

import { createScreenHost, type PanelModule } from "@ai-gurukul/ui-components/portal/screens";

// Used when this portal runs alone. In the main website the host loads the same files as a remote (tools/build-remote.mjs).
const PARTS: Record<string, () => Promise<PanelModule>> = {
  "principal/screens": () => import("./panels/principal/screens"),
  "principal/pages": () => import("./panels/principal/pages"),
  "principal/live": () => import("./panels/principal/live"),
};

const Host = createScreenHost((panel, part) => PARTS[`${panel}/${part}`](), true);
export function ScreenHost(props: React.ComponentProps<typeof Host>) { return <Host {...props} />; }
