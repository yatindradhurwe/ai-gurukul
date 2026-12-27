"use client";

import { createScreenHost, type PanelModule } from "@ai-gurukul/ui-components/portal/screens";

// Used when this portal runs alone. In the main website the host loads the same files as a remote (tools/build-remote.mjs).
const PARTS: Record<string, () => Promise<PanelModule>> = {
  "government/screens": () => import("./panels/government/screens"),
  "government/pages": () => import("./panels/government/pages"),
  "government/live": () => import("./panels/government/live"),
};

const Host = createScreenHost((panel, part) => PARTS[`${panel}/${part}`](), true);
export function ScreenHost(props: React.ComponentProps<typeof Host>) { return <Host {...props} />; }
