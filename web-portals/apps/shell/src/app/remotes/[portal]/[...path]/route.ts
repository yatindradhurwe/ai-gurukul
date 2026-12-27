import type { NextRequest } from "next/server";
import { getPortal, portalEnv } from "@ai-gurukul/permissions/portals";

/**
 * /remotes/teacher-portal/remoteEntry.js is fetched from the teacher portal's server. Its address is read when the host
 * starts, so a portal can move or be published again without building the host. The browser stays on one site: no CORS.
 */
export const dynamic = "force-dynamic";

const KEEP = ["content-type", "etag", "last-modified"];
const none = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(req: NextRequest, { params }: { params: Promise<{ portal: string; path: string[] }> }) {
  const { portal, path } = await params;
  const p = getPortal(portal);
  if (!p || path.length !== 1 || !/^[\w-]+\.(js|css)$/.test(path[0])) return none(404);
  const base = (process.env[portalEnv(p.id)] || `http://localhost:${p.port}`).replace(/\/$/, "");
  let r: Response;
  try {
    const known = req.headers.get("if-none-match");
    r = await fetch(`${base}/remote/${path[0]}`, { headers: known ? { "If-None-Match": known } : {}, redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(15_000) });
  } catch {
    return none(502);
  }
  if (!r.ok && r.status !== 304) return none(r.status === 404 ? 404 : 502);
  // remoteEntry.js and remote.css keep their names, so the browser asks again. The other files have a new name for each change.
  const headers = new Headers({ "Cache-Control": /^remote(Entry)?\./.test(path[0]) ? "no-cache" : "public, max-age=31536000, immutable" });
  for (const h of KEEP) {
    const v = r.headers.get(h);
    if (v) headers.set(h, v);
  }
  return new Response(r.status === 304 ? null : r.body, { status: r.status, headers });
}
