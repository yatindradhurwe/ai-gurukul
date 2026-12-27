"use client";

import Link from "next/link";
import { ChevronRight, Pencil } from "lucide-react";
import { findRecord } from "@ai-gurukul/utilities/sample/records";
import { findItem, getPanel } from "@ai-gurukul/utilities/panels";
import { Badge, Card, ConfirmButton, DetailPage, FormModal, GlassBadge, Grid, Joy, KV, Stack, Tabs, Timeline } from "@ai-gurukul/ui-components/ui";
import { statusTone } from "@ai-gurukul/ui-components/shared/widgets";

/** The page for one record from data/records.ts, opened by clicking its table row. */
export function RecordDetail({ panel, slug, id }: { panel: string; slug: string; id: string }) {
  const found = findRecord(panel, slug, id);
  const p = getPanel(panel);
  const item = p && findItem(p, slug);
  if (!found || !item) return <p>Not found.</p>;
  const { kind, view: v } = found;
  const editFields = v.sections.flatMap((s) => s.fields).slice(0, 8).map(([label, value]) => ({ label, defaultValue: value }));

  const details = (
    <Stack>
      {v.joy && <Joy title="Joy's take">{v.joy}</Joy>}
      <Grid cols={v.sections.length > 1 ? 2 : 2}>
        {v.sections.map((s) => (
          <Card key={s.title} title={s.title}><KV items={s.fields} /></Card>
        ))}
        {v.timeline && v.sections.length < 2 && <Card title="Recent activity"><Timeline items={v.timeline} /></Card>}
      </Grid>
    </Stack>
  );
  const related = v.related && (
    <Card title={v.related.title}>
      <ul className="-my-1 divide-y divide-ink-100">
        {v.related.items.map((r, i) => {
          const inner = (
            <>
              <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-ink-900">{r.title}</span>{r.sub && <span className="block text-xs text-ink-600">{r.sub}</span>}</span>
              {r.badge && <Badge tone={statusTone(r.badge)}>{r.badge}</Badge>}
              {r.href && <ChevronRight className="h-4 w-4 text-ink-400" aria-hidden />}
            </>
          );
          return (
            <li key={i}>
              {r.href ? <Link href={r.href} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-brand-50/60">{inner}</Link> : <div className="flex items-center gap-3 py-2.5">{inner}</div>}
            </li>
          );
        })}
      </ul>
    </Card>
  );
  const tabs = [
    { id: "d", label: "Details", content: details },
    ...(v.timeline && v.sections.length >= 2 ? [{ id: "a", label: "Activity", content: <Card title="Activity"><Timeline items={v.timeline} /></Card> }] : []),
    ...(related ? [{ id: "r", label: v.related!.title, count: v.related!.items.length, content: related }] : []),
  ];

  return (
    <DetailPage
      back={{ href: `/${panel}/${slug}`, label: item.label }}
      title={v.title}
      subtitle={v.subtitle}
      avatar={<span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-2xl font-bold ring-1 ring-white/30" aria-hidden>{v.emoji ?? v.title.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase()}</span>}
      badges={<>{v.status && <GlassBadge>{v.status}</GlassBadge>}{v.badges?.map((b) => <GlassBadge key={b}>{b}</GlassBadge>)}<GlassBadge>{kind.noun} · {id}</GlassBadge></>}
      actions={<>
        {v.actions?.map((a, i) => <ConfirmButton key={a.label} label={a.label} variant={i === 0 && v.editable === false ? "light" : "glass"} title={a.title} text={a.text} confirm={a.label} done={a.done} danger={a.danger} />)}
        {v.editable !== false && <FormModal label="Edit" icon={Pencil} variant="light" title={`Edit ${kind.noun.toLowerCase()}`} subtitle={v.title} submit="Save changes" done={`${kind.noun} updated`} fields={editFields} />}
      </>}
      stats={v.stats}
    >
      {tabs.length > 1 ? <Tabs tabs={tabs} /> : details}
    </DetailPage>
  );
}
