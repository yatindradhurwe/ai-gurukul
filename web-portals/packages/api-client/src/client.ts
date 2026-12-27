"use client";

import type { components as Core } from "./core";
import type { components as School } from "./school";
import type { components as Learning } from "./learning";
import type { components as Ai } from "./ai";
import type { components as Notifications } from "./notifications";
import type { components as Marketplace } from "./marketplace";

/** Types come from each service's openapi.json: pnpm api:types */
export type C = Core["schemas"];
export type S = School["schemas"];
export type L = Learning["schemas"];
export type A = Ai["schemas"];
export type N = Notifications["schemas"];
export type M = Marketplace["schemas"];
/** The first part of the path at the API gateway. */
export type Service = "core" | "school" | "learning" | "ai" | "notifications" | "marketplace";

export class ApiProblem extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

// The access token lives only in memory. The refresh token is in an httpOnly cookie that scripts cannot read.
let token = "";
let expiresAt = 0;
let refreshing: Promise<boolean> | null = null;

export function setToken(t: { accessToken: string; expiresIn: number }) {
  token = t.accessToken;
  expiresAt = Date.now() + (t.expiresIn - 30) * 1000;
}

/** Gets a new access token with the cookie. False means the person must sign in again. */
export function refresh(): Promise<boolean> {
  refreshing ??= (async () => {
    try {
      const r = await fetch("/api/core/v1/auth/refresh", { method: "POST", headers: { "X-Client": "web" } });
      if (r.ok) setToken(await r.json());
      else if (r.status === 401) token = "";
      else throw await problem(r);
      return r.ok;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

async function problem(r: Response): Promise<ApiProblem> {
  const e = (await r.json().catch(() => null))?.error;
  if (!e) return new ApiProblem(r.status, "network", r.status >= 500 ? "The service is not answering. Please try again in a minute." : "Something went wrong.");
  const fields = Object.entries((e.details?.fields ?? {}) as Record<string, string>);
  return new ApiProblem(r.status, e.code, fields.length ? `${e.message} ${fields.map(([k, v]) => `${words(k)}: ${v}`).join(". ")}` : e.message);
}
const words = (k: string) => { const w = k.split(".").pop()!.replace(/([A-Z])/g, " $1").toLowerCase(); return w[0].toUpperCase() + w.slice(1); };

type Options = { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; body?: unknown; form?: FormData; headers?: Record<string, string>; anonymous?: boolean };

async function send(service: Service, path: string, o: Options): Promise<Response> {
  if (!o.anonymous && Date.now() > expiresAt) await refresh();
  const call = () => fetch(`/api/${service}/v1${path}`, {
    method: o.method ?? (o.body !== undefined || o.form ? "POST" : "GET"),
    headers: {
      "X-Client": "web",
      ...(o.body !== undefined && { "Content-Type": "application/json" }),
      ...(token && !o.anonymous && { Authorization: `Bearer ${token}` }),
      ...o.headers,
    },
    body: o.form ?? (o.body !== undefined ? JSON.stringify(o.body) : undefined),
  });
  let r = await call();
  if (r.status === 401 && !o.anonymous && (await refresh())) r = await call();
  if (r.status === 401 && !o.anonymous) window.dispatchEvent(new Event("signed-out"));
  if (!r.ok) throw await problem(r);
  return r;
}

export async function api<T>(service: Service, path: string, options: Options = {}): Promise<T> {
  const r = await send(service, path, options);
  return (r.status === 204 ? undefined : await r.json()) as T;
}
export const core = <T,>(path: string, o?: Options) => api<T>("core", path, o);
export const school = <T,>(path: string, o?: Options) => api<T>("school", path, o);
export const learning = <T,>(path: string, o?: Options) => api<T>("learning", path, o);
export const ai = <T,>(path: string, o?: Options) => api<T>("ai", path, o);
export const notifications = <T,>(path: string, o?: Options) => api<T>("notifications", path, o);
export const marketplace = <T,>(path: string, o?: Options) => api<T>("marketplace", path, o);

/** Downloads a PDF or Excel file. */
export async function download(service: Service, path: string, name: string, options: Options = {}) {
  const url = URL.createObjectURL(await (await send(service, path, options)).blob());
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** ?a=1&b=2 without the empty values. */
export function query(q: Record<string, string | number | boolean | null | undefined>) {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) if (v !== undefined && v !== null && v !== "" && v !== false) u.set(k, String(v));
  const t = u.toString();
  return t && `?${t}`;
}

/** Form values without the empty ones, so the service uses its own defaults. */
export const filled = (v: Record<string, string>) => Object.fromEntries(Object.entries(v).filter(([, x]) => x !== ""));
