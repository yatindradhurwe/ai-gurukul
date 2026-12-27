"use client";

import { useState } from "react";
import { BadgeCheck, SearchX } from "lucide-react";
import { Button, Card, Field, Input, KV, Notice, Stack } from "@ai-gurukul/ui-components/ui";

export function VerifyBody() {
  const [id, setId] = useState("");
  const [res, setRes] = useState<boolean | null>(null);
  return (
    <Stack>
      <Card><form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); setRes(id.trim().toUpperCase() === "AGC-7K2P-91QX"); }}><Field label="Certificate number" hint="Try AGC-7K2P-91QX" className="min-w-[220px] flex-1"><Input required value={id} onChange={(e) => { setId(e.target.value); setRes(null); }} placeholder="AGC-XXXX-XXXX" /></Field><Button type="submit" variant="primary" className="mb-5 h-10">Check</Button></form></Card>
      {res === true && <Card className="animate-pop"><p className="flex items-center gap-2 font-display text-lg font-bold text-emerald-700"><BadgeCheck className="h-6 w-6" aria-hidden />This certificate is real</p><div className="mt-3"><KV cols={3} items={[["Name", "Kunal Patel"], ["Course", "Class 10 Maths in Hindi"], ["Teacher", "Ravi Kumar"], ["Finished", "12 December 2026"], ["Hours", "38"], ["Score", "86%"]]} /></div></Card>}
      {res === false && <Notice tone="red" icon={SearchX}>We have no certificate with this number. Check the letters and try again.</Notice>}
    </Stack>
  );
}
