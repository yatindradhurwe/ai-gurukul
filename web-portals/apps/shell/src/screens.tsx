"use client";

import { createScreenHost } from "@ai-gurukul/ui-components/portal/screens";
import { loadPart } from "./remotes";

const Host = createScreenHost(loadPart, false);
export function ScreenHost(props: React.ComponentProps<typeof Host>) { return <Host {...props} />; }
