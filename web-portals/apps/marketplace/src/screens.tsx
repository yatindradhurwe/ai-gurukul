"use client";

import { createScreenHost, type PanelModule } from "@ai-gurukul/ui-components/portal/screens";

// Used when this portal runs alone. In the main website the host loads the same files as a remote (tools/build-remote.mjs).
const PARTS: Record<string, () => Promise<PanelModule>> = {
  "learner/screens": () => import("./panels/learner/screens"),
  "learner/pages": () => import("./panels/learner/pages"),
  "learner/live": () => import("./panels/learner/live"),
  "provider/screens": () => import("./panels/provider/screens"),
  "provider/pages": () => import("./panels/provider/pages"),
  "provider/live": () => import("./panels/provider/live"),
  "seller/screens": () => import("./panels/seller/screens"),
  "seller/pages": () => import("./panels/seller/pages"),
  "seller/live": () => import("./panels/seller/live"),
};

const Host = createScreenHost((panel, part) => PARTS[`${panel}/${part}`](), true);
export function ScreenHost(props: React.ComponentProps<typeof Host>) { return <Host {...props} />; }
