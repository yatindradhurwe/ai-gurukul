"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { QrCode } from "lucide-react";
import { Button, Card, Field, Input, Notice, Segmented } from "@ai-gurukul/ui-components/ui";
import { core, setToken, type C } from "@ai-gurukul/api-client/client";
import { PHONE_PASSWORD } from "@ai-gurukul/utilities/config";
import { LoginFrame } from "@ai-gurukul/ui-components/portal/login-frame";

type SignedIn = C["Tokens"] | C["TwoStep"];
type Code = { sentTo: string; devCode?: string | null };

/** Runs the submit of a small form and keeps its error and busy state. */
function useSubmit() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true); setError("");
    try { await fn(); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };
  return { error, busy, run, setError };
}

const Problem = ({ text }: { text: string }) => (text ? <div role="alert"><Notice tone="red">{text}</Notice></div> : null);
/** Development only: the service returns the code because no SMS company is connected. */
const DevCode = ({ code }: { code?: string | null }) => (code ? <Notice tone="amber">Test mode, no SMS is sent. Your code is <b>{code}</b>.</Notice> : null);
const CodeInput = () => <Input name="code" inputMode="numeric" autoComplete="one-time-code" placeholder="••••••" pattern="\d{6}" maxLength={6} required autoFocus className="tracking-[0.5em]" />;

export function LiveLogin() {
  const router = useRouter();
  const [mode, setMode] = useState("Phone");
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState<Code | null>(null);
  const [second, setSecond] = useState<C["TwoStep"] | null>(null);
  const { error, busy, run, setError } = useSubmit();

  const byCode = mode === "Phone" && !PHONE_PASSWORD;

  const enter = (t: SignedIn) => {
    if ("challenge" in t) return setSecond(t);
    setToken(t);
    const next = new URLSearchParams(location.search).get("next") ?? "";
    // Only a page of the person's own panel, never an address someone put in the link.
    router.replace(t.panel && (next === `/${t.panel}` || next.startsWith(`/${t.panel}/`)) ? next : `/${t.panel}`);
  };

  // The QR code on a sign-in slip opens /login#qr=…
  const scanned = useRef(false);
  useEffect(() => {
    const token = new URLSearchParams(location.hash.slice(1)).get("qr");
    if (!token || scanned.current) return;
    scanned.current = true;
    history.replaceState(null, "", location.pathname);
    void run(async () => enter(await core<SignedIn>("/auth/qr", { body: { token }, anonymous: true })));
  });

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    void run(async () => {
      if (second) return enter(await core<SignedIn>("/auth/2fa/verify", { body: { challenge: second.challenge, code: f.code }, anonymous: true }));
      if (byCode && !sent) {
        setPhone(f.phone);
        return setSent(await core<C["Sent"]>("/auth/otp/send", { body: { to: f.phone, purpose: "sign_in" }, anonymous: true }));
      }
      if (byCode) return enter(await core<SignedIn>("/auth/otp/verify", { body: { to: phone, code: f.code }, anonymous: true }));
      enter(await core<SignedIn>("/auth/login", { body: { identifier: f.identifier, password: f.password, ...(mode === "Student" && { schoolCode: f.schoolCode }) }, anonymous: true }));
    });
  };
  const restart = () => { setSent(null); setSecond(null); setError(""); };
  const step = second ? "second" : sent ? "code" : mode;

  return (
    <LoginFrame role={mode === "Student" ? "student" : "school-admin"}>
      <h1 className="mt-3 font-display text-2xl font-bold lg:mt-0">Welcome back <span aria-hidden>👋</span></h1>
      <p className="mt-1.5 text-sm text-ink-600">Use the phone number, email or student ID your school or Kwark registered.</p>
      <form key={step} className="mt-6 space-y-4" onSubmit={submit}>
        {!second && <Segmented label="Sign-in method" options={["Phone", "Email", "Student"]} value={mode} onChange={(v) => { setMode(v); restart(); }} />}
        <Problem text={error} />
        {second ? (
          <><DevCode code={second.devCode} /><Field label="One more check: 6-digit code" hint={`Sent to ${second.sentTo}`}><CodeInput /></Field></>
        ) : byCode ? (
          sent ? <><DevCode code={sent.devCode} /><Field label="6-digit code" hint={`Sent by SMS to ${sent.sentTo}`}><CodeInput /></Field></>
            : <Field label="Mobile number"><div className="flex gap-2"><span className="flex h-10 shrink-0 items-center whitespace-nowrap rounded-xl border border-ink-200 bg-brand-50 px-3 text-sm font-semibold text-brand-700">🇮🇳 +91</span><Input name="phone" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" defaultValue={phone} required /></div></Field>
        ) : (
          <>
            {mode === "Student" && <Field label="School code" hint="It is on your sign-in slip"><Input name="schoolCode" placeholder="kv-durg" required /></Field>}
            {mode === "Phone"
              ? <Field label="Mobile number"><Input name="identifier" inputMode="tel" autoComplete="username" placeholder="98765 43210" required /></Field>
              : <Field label={mode === "Student" ? "Student ID" : "Email"}><Input name="identifier" autoComplete="username" placeholder={mode === "Student" ? "On your sign-in slip" : "you@school.in"} required /></Field>}
            <Field label="Password"><Input name="password" type="password" autoComplete="current-password" required /></Field>
            {mode !== "Student" ? PHONE_PASSWORD ? <p className="text-xs text-ink-600">Forgot it? Ask your admin.</p> : <Link href="/forgot-password" className="block text-right text-xs font-semibold text-brand-700 hover:underline">Forgot password?</Link> : <p className="text-xs text-ink-600">Forgot it? Ask your class teacher for a new slip.</p>}
          </>
        )}
        <Button type="submit" variant="primary" full size="lg" disabled={busy}>{busy ? "Please wait…" : step === "Phone" && byCode ? "Send code" : "Sign in"}</Button>
        {(sent || second) && <Button variant="ghost" full onClick={restart}>Start again</Button>}
        <p className="flex items-center justify-center gap-2 rounded-2xl bg-ink-50 px-3 py-2.5 text-center text-xs text-ink-600"><QrCode className="h-4 w-4 shrink-0 text-brand-600" />Students can scan the QR code on their sign-in slip with the phone camera.</p>
      </form>
    </LoginFrame>
  );
}

/** Forgot password, and the first password of someone who was invited. */
export function LiveForgot() {
  const [to, setTo] = useState("");
  const [sent, setSent] = useState<Code | null>(null);
  const [done, setDone] = useState(false);
  const { error, busy, run, setError } = useSubmit();
  if (done) return <Card title="Password saved"><p className="mb-4 text-sm">You are signed out on every device. Sign in with the new password.</p><Button variant="primary" href="/login">Sign in</Button></Card>;
  return (
    <Card>
      <form
        key={sent ? "new" : "who"} className="max-w-md space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
          if (sent && f.password !== f.again) return setError("The two passwords are not the same.");
          void run(async () => {
            if (!sent) { setTo(f.to); return setSent(await core<C["Sent"]>("/auth/otp/send", { body: { to: f.to, purpose: "password_reset" }, anonymous: true })); }
            await core("/auth/password/reset", { body: { to, code: f.code, newPassword: f.password }, anonymous: true });
            setDone(true);
          });
        }}
      >
        <Problem text={error} />
        {!sent ? <Field label="Phone number or email"><Input name="to" autoComplete="username" placeholder="98765 43210" required /></Field> : <>
          <DevCode code={sent.devCode} />
          <Field label="6-digit code" hint={`Sent to ${sent.sentTo}. It works for 5 minutes.`}><CodeInput /></Field>
          <Field label="New password" hint="At least 10 characters"><Input name="password" type="password" minLength={10} autoComplete="new-password" required /></Field>
          <Field label="Type it again"><Input name="again" type="password" minLength={10} autoComplete="new-password" required /></Field>
        </>}
        <Button type="submit" variant="primary" disabled={busy}>{sent ? "Save password" : "Send code"}</Button>
      </form>
    </Card>
  );
}
