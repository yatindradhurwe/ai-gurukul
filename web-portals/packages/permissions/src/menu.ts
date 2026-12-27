import type { C } from "@ai-gurukul/api-client/client";
import type { Panel } from "@ai-gurukul/utilities/panels";

/** Which school module a menu item belongs to. Items of a module that is switched off are hidden. */
const MODULE_OF: Record<string, string> = { fees: "finance", accounts: "finance", transport: "transport", bus: "transport", hostel: "hostel", live: "live", ads: "ads", shop: "shop", insights: "attention", sell: "teacher_courses" };
const PLATFORM_PANELS = ["super-admin", "government"];

/** The panel with the signed-in person's name and school, without the modules their school has turned off. */
export function livePanel(panel: Panel, me?: C["MeOut"]): Panel {
  if (!me) return panel;
  const shown = (slug: string) => !MODULE_OF[slug] || PLATFORM_PANELS.includes(panel.id) || me.modules.includes(MODULE_OF[slug]);
  return {
    ...panel, who: me.name, name: me.active?.roleName ?? panel.name, org: me.branding?.appName || me.active?.schoolName || "Kwark",
    groups: panel.groups.map((g) => ({ ...g, items: g.items.filter((i) => shown(i.slug)) })).filter((g) => g.items.length),
  };
}
