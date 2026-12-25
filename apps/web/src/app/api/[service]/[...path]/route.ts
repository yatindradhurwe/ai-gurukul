import type { NextRequest } from "next/server";
import { LIVE } from "@/lib/live/config";

/**
 * Passes browser calls on to the services: /api/core/v1/me goes to core-service's /v1/me.
 * The browser only ever talks to this site, so the sign-in cookie stays first-party and no CORS is needed.
 */
export const dynamic = "force-dynamic";

const SERVICES: Record<string, string> = {
  core: process.env.CORE_URL ?? "http://localhost:8001",
  school: process.env.SCHOOL_URL ?? "http://localhost:8002",
};
const REQUEST_HEADERS = ["authorization", "content-type", "accept", "cookie", "user-agent", "x-client", "x-forwarded-for", "idempotency-key"];
const RESPONSE_HEADERS = ["content-type", "content-disposition", "cache-control", "retry-after"];

const refuse = (status: number, code: string, message: string) => Response.json({ error: { code, message, details: {} } }, { status });

async function pass(req: NextRequest): Promise<Response> {
  const [, , service, ...parts] = req.nextUrl.pathname.split("/");
  const base = SERVICES[service];
  // Only plain segments are let through, so %69nternal, .. and the like cannot reach the service-to-service paths.
  const plain = parts.every((p) => /^[A-Za-z0-9_-][A-Za-z0-9._-]*$/.test(p));
  if (!LIVE || !base || !plain || parts[0] !== "v1" || parts[1]?.toLowerCase() === "internal") return refuse(404, "not_found", "Not found.");

  const headers = new Headers();
  for (const h of REQUEST_HEADERS) {
    const v = req.headers.get(h);
    if (v) headers.set(h, v);
  }
  const body = req.method === "GET" || req.method === "HEAD" ? undefined : await req.arrayBuffer();
  let r: Response;
  try {
    r = await fetch(`${base}/${parts.join("/")}${req.nextUrl.search}`, { method: req.method, headers, body, redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(60_000) });
  } catch {
    return refuse(502, "service.unreachable", "The service is not answering. Please try again in a minute.");
  }
  const out = new Headers({ "Cache-Control": "no-store" });
  for (const h of RESPONSE_HEADERS) {
    const v = r.headers.get(h);
    if (v) out.set(h, v);
  }
  for (const c of r.headers.getSetCookie()) out.append("Set-Cookie", c);
  return new Response(r.status === 204 ? null : r.body, { status: r.status, headers: out });
}

export { pass as GET, pass as POST, pass as PUT, pass as PATCH, pass as DELETE };
