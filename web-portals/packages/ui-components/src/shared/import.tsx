"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button, Card, DataTable, FormFields, Notice, Stack } from "@ai-gurukul/ui-components/ui";
import { useAct } from "@ai-gurukul/ui-components/live";
import { api, download, type C, type Service } from "@ai-gurukul/api-client/client";

type Row = { row: number; problems: string[]; school?: string; name?: string };

/** Excel import in two steps: check the file, then save the rows that are right. */
export function ImportFlow({ service, base, what, note, back }: { service: Service; base: string; what: string; note: string; back: string }) {
  const [checked, setChecked] = useState<C["ImportOut"] | null>(null);
  const { act, busy } = useAct();
  if (checked?.committed) return <Card title={`${checked.ready} ${what} added`}><p className="mb-4 text-sm">{checked.errors.length > 0 && `${checked.errors.length} rows were left out. Fix them in the file and import only those rows.`}</p><Button variant="primary" href={back}>See them</Button></Card>;
  const errors = (checked?.errors ?? []) as Row[];
  return (
    <Stack>
      <Card title="1. Fill in the file" subtitle={note}><Button icon={Download} onClick={() => void act(() => download(service, `${base}/template.xlsx`, `${what}-template.xlsx`))}>Download the Excel template</Button></Card>
      <Card title="2. Check the file" subtitle="Nothing is saved yet">
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); void act(async () => setChecked(await api(service, base, { form }))); }}>
          <FormFields fields={[{ label: "Excel or CSV file", name: "file", type: "file", required: true, hint: "Up to 2,000 rows and 5 MB" }]} />
          <Button type="submit" disabled={busy}>{busy ? "Checking…" : "Check file"}</Button>
        </form>
      </Card>
      {checked && <Card title="3. Save">
        <Notice tone={errors.length ? "amber" : "green"}>{checked.ready} of {checked.rows} rows are ready.{errors.length > 0 && ` ${errors.length} rows have a problem and will be left out.`}</Notice>
        {errors.length > 0 && <div className="mt-4"><DataTable rows={errors} columns={[{ key: "row", label: "Row" }, { key: "name", label: "Name", render: (r) => r.name ?? r.school ?? "–" }, { key: "problems", label: "Problem", render: (r) => r.problems.join(". ") }]} /></div>}
        <Button className="mt-4" variant="primary" disabled={busy || !checked.ready} onClick={() => void act(async () => setChecked(await api(service, `${base}/${checked.id}/commit`, { method: "POST" })))}>{busy ? "Saving…" : `Add ${checked.ready} ${what}`}</Button>
      </Card>}
    </Stack>
  );
}
