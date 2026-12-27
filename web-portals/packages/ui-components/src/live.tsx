"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, Inbox } from "lucide-react";
import { api, query, type Service } from "@ai-gurukul/api-client/client";
import { Badge, Button, Empty, Notice, Stack, useToast, type Tone } from "@ai-gurukul/ui-components/ui";
import { label } from "@ai-gurukul/utilities/format";

export type Query<T> = { data?: T; error?: string; loading: boolean; reload: () => Promise<void>; set: (d: T) => void };

/** Loads one answer from a service. A null path means "not yet". Old answers never replace newer ones. */
export function useApi<T>(service: Service, path: string | null): Query<T> {
  const [state, setState] = useState<{ path: string | null; data?: T; error?: string }>({ path: null });
  const run = useRef(0);
  const reload = useCallback(async () => {
    if (path === null) return;
    const n = ++run.current;
    try {
      const data = await api<T>(service, path);
      if (n === run.current) setState({ path, data });
    } catch (e) {
      if (n === run.current) setState({ path, error: (e as Error).message });
    }
  }, [service, path]);
  useEffect(() => {
    const latest = run;
    void reload();
    return () => { latest.current++; };
  }, [reload]);
  const set = useCallback((data: T) => { run.current++; setState({ path, data }); }, [path]);
  const mine = state.path === path;
  return { data: mine ? state.data : undefined, error: mine ? state.error : undefined, loading: path !== null && !mine, reload, set };
}

type Page<T> = { items: T[]; nextCursor?: string | null; total: number };
export type List<T> = { items: T[]; total: number; error?: string; loading: boolean; more?: () => Promise<void>; reload: () => Promise<void> };

/** A list that the service sends page by page. */
export function useList<T>(service: Service, path: string | null, q: Record<string, string | number | boolean | null | undefined> = {}): List<T> {
  const url = path === null ? null : path + query({ limit: 50, ...q });
  const first = useApi<Page<T>>(service, url);
  const [extra, setExtra] = useState<{ url: string | null; items: T[]; next?: string | null }>({ url: null, items: [] });
  const mine = extra.url === url && first.data;
  const next = mine ? extra.next : first.data?.nextCursor;
  const { toast } = useToast();
  return {
    items: [...(first.data?.items ?? []), ...(mine ? extra.items : [])],
    total: first.data?.total ?? 0,
    error: first.error,
    loading: first.loading,
    more: next ? async () => {
      try {
        const p = await api<Page<T>>(service, `${url}&cursor=${encodeURIComponent(next)}`);
        setExtra((x) => ({ url, items: [...(x.url === url ? x.items : []), ...p.items], next: p.nextCursor }));
      } catch (e) { toast((e as Error).message); }
    } : undefined,
    reload: async () => { setExtra({ url: null, items: [] }); await first.reload(); },
  };
}

/** Waits for typing to stop before asking the service. */
export function useDebounced(value: string, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v.trim();
}

/** Runs an action, shows the result in a toast, and says if it worked. */
export function useAct() {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const act = useCallback(async (fn: () => Promise<unknown>, done?: string) => {
    setBusy(true);
    try { await fn(); if (done) toast(done); return true; }
    catch (e) { toast((e as Error).message); return false; }
    finally { setBusy(false); }
  }, [toast]);
  return { act, busy };
}

export function Skeleton() {
  return <div aria-busy="true" className="animate-pulse space-y-3"><div className="h-10 rounded-lg bg-ink-100" /><div className="h-10 rounded-lg bg-ink-100" /><div className="h-10 rounded-lg bg-ink-100" /></div>;
}

export function Failed({ text, retry }: { text: string; retry: () => void }) {
  return <Notice tone="red" icon={AlertTriangle}><div className="flex flex-wrap items-center gap-3" role="alert">{text}<Button size="sm" onClick={retry}>Try again</Button></div></Notice>;
}

/** Shows a skeleton while loading, the problem when it failed, and the content when it is there. */
export function Load<T>({ q, children }: { q: Query<T>; children: (data: T) => ReactNode }) {
  if (q.error) return <Failed text={q.error} retry={q.reload} />;
  if (q.data === undefined) return <Skeleton />;
  return <>{children(q.data)}</>;
}

/** The same for a list, with "Show more" and a message when it is empty. */
export function ListOf<T>({ list, empty, children }: { list: List<T>; empty: string; children: (items: T[]) => ReactNode }) {
  const [busy, setBusy] = useState(false);
  if (list.error) return <Failed text={list.error} retry={list.reload} />;
  if (list.loading) return <Skeleton />;
  if (!list.items.length) return <Empty icon={Inbox} title="Nothing here" text={empty} />;
  return (
    <Stack>
      {children(list.items)}
      <p className="flex items-center justify-between text-xs text-ink-600">
        Showing {list.items.length} of {list.total}
        {list.more && <Button size="sm" disabled={busy} onClick={async () => { setBusy(true); await list.more!(); setBusy(false); }}>Show more</Button>}
      </p>
    </Stack>
  );
}

const TONES: Record<string, Tone> = {
  active: "green", present: "green", approved: "green", paid: "green", done: "green", verified: "green", admitted: "green", enrolled: "green", issued: "green", registered: "green",
  pilot: "blue", new: "blue", scheduled: "blue", received: "blue", cold: "blue", contacted: "blue", counselling: "violet", applied: "violet", form_submitted: "blue", test_interview: "violet", principal_review: "amber",
  renewal_due: "amber", waiting: "amber", late: "amber", leave: "amber", due: "amber", warm: "amber", in_progress: "amber", open: "amber", documents_check: "amber",
  suspended: "red", expired: "red", absent: "red", declined: "red", rejected: "red", missing: "red", missed: "red", hot: "red", overdue: "red",
};
export const Status = ({ value }: { value: string }) => <Badge tone={TONES[value]}>{label(value)}</Badge>;

/** Put above screens that are not connected to a service yet, so nobody takes sample data for real. */
export function SampleNotice() {
  return <div className="mb-4 print:hidden"><Notice tone="amber" icon={AlertTriangle}>This screen is not connected yet. Everything on it is sample data.</Notice></div>;
}
