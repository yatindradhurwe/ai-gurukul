"use client";

import type { ComponentType } from "react";
import { useState } from "react";
import { BookOpen, KeyRound, LifeBuoy, LogOut, MessageSquare, Phone, PlayCircle, Smartphone } from "lucide-react";
import { Avatar, Button, Card, Chips, FormModal, Grid, SearchBox, Toggle, cn } from "@ai-gurukul/ui-components/ui";
import { Do, Form, List, Page, Split } from "@ai-gurukul/ui-components/kit";
import { getPanel, navItems } from "@ai-gurukul/utilities/panels";
import { subPages } from "@ai-gurukul/utilities/pages";
import { rainbow } from "@ai-gurukul/design-system/themes";
import Link from "next/link";

export type CommonProps = { panel: string };

function Me({ panel }: CommonProps) {
  const p = getPanel(panel)!;
  return (
    <Page title="My profile" sub={`${p.name} · ${p.org}`}>
      <Split side={<>
        <Card title="Sign-in and safety"><List items={[["Password", "Changed 12 Oct", <FormModal key="p" label="Change" size="sm" variant="secondary" title="Change password" submit="Save password" done="Password changed" fields={[{ label: "Current password", type: "password", required: true, full: true }, { label: "New password", type: "password", required: true, hint: "At least 8 letters and numbers" }, { label: "Type it again", type: "password", required: true }]} />]]} icon={KeyRound} /><Toggle defaultOn label="2-step sign-in" sub="A code by SMS each time you use a new device" /></Card>
        <Card title="Signed in on"><List icon={Smartphone} items={[["This device", "Raipur · now", "Active"], ["Android phone", "Durg · yesterday", <Do key="d" size="sm" label="Sign out" done="Signed out of Android phone" />]]} /><Button full className="mt-3" variant="danger" icon={LogOut} href="/login">Sign out</Button></Card>
      </>}>
        <Card><div className="flex items-center gap-4"><Avatar name={p.who} size={64} /><div className="min-w-0 flex-1"><p className="font-display text-lg font-bold">{p.who}</p><p className="text-sm text-ink-600">{p.name} · {p.org}</p></div><FormModal label="Change photo" variant="secondary" size="sm" title="Change photo" submit="Save photo" done="Photo saved" fields={[{ label: "Photo", type: "file", placeholder: "JPG or PNG, face clearly visible", required: true }]} /></div></Card>
        <Card title="Your details"><Form submit="Save changes" done="Profile saved" fields={[{ label: "Name", defaultValue: p.who, required: true }, { label: "Phone", type: "tel", defaultValue: "98765 43210", required: true }, { label: "Email", type: "email", placeholder: "you@example.in" }, { label: "Language", type: "select", options: ["English", "हिंदी", "छत्तीसगढ़ी"] }]} /></Card>
        <Card title="What to tell you about"><div className="divide-y divide-ink-100"><Toggle defaultOn label="Important alerts" sub="App and SMS" /><Toggle defaultOn label="Messages from people" sub="App" /><Toggle label="Weekly summary" sub="WhatsApp, every Saturday" /><Toggle defaultOn label="Quiet hours" sub="No sounds from 10 pm to 7 am" /></div></Card>
      </Split>
    </Page>
  );
}

function Inbox({ panel }: CommonProps) {
  const p = getPanel(panel)!;
  const areas = navItems(p).filter((i) => i.slug).slice(0, 6);
  const [f, setF] = useState("All");
  const [read, setRead] = useState<Record<number, boolean>>({ 3: true, 4: true, 5: true });
  const text = ["has something new for you", "was updated", "needs a quick look", "is ready to open", "changed yesterday", "summary is ready"];
  const list = areas.map((a, i) => ({ ...a, i, text: `${a.label} ${text[i]}`, when: ["2 min ago", "1 h ago", "3 h ago", "Yesterday", "Yesterday", "18 Dec"][i] })).filter((x) => f === "All" || !read[x.i]);
  return (
    <Page narrow title="Notifications" sub="Everything that needs you, newest first" actions={<Button onClick={() => setRead(Object.fromEntries(areas.map((_, i) => [i, true])))}>Mark all as read</Button>}>
      <Chips options={["All", "Unread"]} value={f} onChange={setF} />
      <Card>
        {list.length === 0 && <p className="py-6 text-center text-sm text-ink-600">You have read everything. 🎉</p>}
        <ul className="-my-2 divide-y divide-ink-100">
          {list.map((x) => (
            <li key={x.slug}><Link href={`/${panel}/${x.slug}`} onClick={() => setRead({ ...read, [x.i]: true })} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-brand-50/60">
              <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", rainbow(x.i).soft)}><x.icon className="h-4 w-4" aria-hidden /></span>
              <span className="min-w-0 flex-1"><span className={cn("block text-sm", read[x.i] ? "text-ink-700" : "font-semibold text-ink-900")}>{x.text}</span><span className="text-xs text-ink-500">{x.when}</span></span>
              {!read[x.i] && <span className="h-2.5 w-2.5 rounded-full bg-brand-gradient" aria-label="Unread" />}
            </Link></li>
          ))}
        </ul>
      </Card>
    </Page>
  );
}

function Help({ panel }: CommonProps) {
  const p = getPanel(panel)!;
  const [q, setQ] = useState("");
  const items = navItems(p).flatMap((i) => [{ t: i.label, href: `/${panel}${i.slug ? `/${i.slug}` : ""}`, s: "Main page" }, ...subPages(panel, i.slug).map((x) => ({ t: x.label, href: `/${panel}/${i.slug}/${x.id}`, s: i.label }))]).filter((x) => `${x.t} ${x.s}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <Page title="Help" sub="Find a page, read a guide or talk to us">
      <SearchBox value={q} onChange={setQ} placeholder="What do you want to do?" className="max-w-xl" />
      <Split side={<>
        <Card title="Talk to us"><List items={[["Call 1800-000-000", "Free · 8 am to 8 pm", <Phone key="i" className="h-4 w-4 text-brand-600" />], ["WhatsApp", "Replies in 10 minutes", <MessageSquare key="i" className="h-4 w-4 text-brand-600" />]]} /><FormModal label="Report a problem" icon={LifeBuoy} title="Report a problem" submit="Send" done="Sent. We will reply today." fields={[{ label: "What went wrong?", type: "textarea", required: true }, { label: "Page", type: "select", options: navItems(p).map((i) => i.label), full: true }, { label: "Screenshot", type: "file" }]} /></Card>
        <Card title="My requests"><List items={[["HELP-2091 · Cannot open a file", "Answered yesterday", "Resolved"], ["HELP-2117 · Wrong name shown", "Sent today", "Open"]]} /></Card>
      </>}>
        <Card title="Go to a page" subtitle={`${items.length} pages`}><div className="grid gap-x-6 sm:grid-cols-2">{items.slice(0, 16).map((x) => <Link key={x.href} href={x.href} className="flex items-center gap-2 border-b border-ink-100 py-2 text-sm hover:text-brand-700"><BookOpen className="h-4 w-4 shrink-0 text-brand-500" aria-hidden /><span className="min-w-0 flex-1 truncate font-medium">{x.t}</span><span className="truncate text-xs text-ink-500">{x.s}</span></Link>)}</div>{items.length === 0 && <p className="text-sm text-ink-600">No page matches. Try a shorter word, or report a problem.</p>}</Card>
        <Grid cols={3}>{["Your first day", "Change your language", "Use it with slow internet"].map((t, i) => <Card key={t}><PlayCircle className="h-6 w-6 text-brand-600" aria-hidden /><p className="mt-2 text-sm font-semibold">{t}</p><p className="text-xs text-ink-600">{i + 2} min video · Hindi and English</p></Card>)}</Grid>
      </Split>
    </Page>
  );
}

export const common: Record<string, ComponentType<CommonProps>> = { me: Me, inbox: Inbox, help: Help };
