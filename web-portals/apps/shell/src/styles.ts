import { portalOf } from "@ai-gurukul/permissions/portals";

// Each portal has its own stylesheet, which also holds every class of the shared packages. Only one is on at a time:
// Tailwind's rules depend on their order, so two at once could overrule each other.
const sheets = new Map<string, { link: HTMLLinkElement; ready: Promise<void> }>();
let shown = "";

const apply = () => sheets.forEach(({ link }, id) => { link.media = id === shown ? "all" : "not all"; });

/** Fetches a portal's stylesheet once. Resolves when it can be used. */
export function loadStyles(portal: string): Promise<void> {
  let s = sheets.get(portal);
  if (!s) {
    const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href: `/remotes/${portal}/remote.css`, media: "not all" });
    const ready = new Promise<void>((ok, fail) => {
      link.onload = () => ok();
      link.onerror = () => { sheets.delete(portal); link.remove(); fail(new Error(`The styles of ${portal} did not load`)); };
    });
    s = { link, ready };
    sheets.set(portal, s);
    document.head.append(link);
    apply();
  }
  return s.ready;
}

export function showStyles(panel: string) {
  shown = portalOf(panel)?.id ?? "";
  apply();
}
