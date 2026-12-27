"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { QrCode } from "lucide-react";
import { PANELS } from "@ai-gurukul/utilities/panels";
import { LIVE } from "@ai-gurukul/utilities/config";
import { LiveLogin } from "./login-live";
import { LoginFrame } from "./login-frame";
import { Button, Field, Input, Segmented, Select, ToastProvider } from "@ai-gurukul/ui-components/ui";

function LoginForm() {
  const [mode, setMode] = useState("Phone");
  const [step, setStep] = useState(0);
  const [role, setRole] = useState(PANELS[1].id);
  const router = useRouter();
  return (
    <LoginFrame role={role}>
          <h1 className="mt-3 font-display text-2xl font-bold lg:mt-0">Welcome back <span aria-hidden>👋</span></h1>
          <p className="mt-1.5 text-sm text-ink-600">Use the phone number or email your school or Kwark registered.</p>
          <form className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); if (mode === "Phone" && step === 0) setStep(1); else router.push(`/${role}`); }}>
            <Field label="I am a"><Select options={PANELS.map((p) => p.name)} value={PANELS.find((p) => p.id === role)?.name} onChange={(e) => setRole(PANELS.find((p) => p.name === e.target.value)!.id)} /></Field>
            <Segmented label="Sign-in method" options={["Phone", "Email"]} value={mode} onChange={(v) => { setMode(v); setStep(0); }} />
            {mode === "Phone" ? (
              step === 0 ? (
                <Field label="Mobile number"><div className="flex gap-2"><span className="flex h-11 shrink-0 items-center whitespace-nowrap rounded-xl border border-ink-200 bg-brand-50 px-3 text-sm font-semibold text-brand-700">🇮🇳 +91</span><Input inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" /></div></Field>
              ) : (
                <Field label="6-digit code" hint="Sent by SMS to +91 98765 43210"><Input inputMode="numeric" autoComplete="one-time-code" placeholder="••••••" maxLength={6} className="tracking-[0.5em]" /></Field>
              )
            ) : (
              <>
                <Field label="Email or user ID"><Input autoComplete="username" placeholder="you@school.in" /></Field>
                <Field label="Password"><Input type="password" autoComplete="current-password" /></Field>
                <Link href="/forgot-password" className="block text-right text-xs font-semibold text-brand-700 hover:underline">Forgot password?</Link>
              </>
            )}
            <Button type="submit" variant="primary" full size="lg">{mode === "Phone" && step === 0 ? "Send code" : "Sign in"}</Button>
            <p className="flex items-center justify-center gap-2 rounded-2xl bg-ink-50 px-3 py-2.5 text-center text-xs text-ink-600"><QrCode className="h-4 w-4 shrink-0 text-brand-600" />Students can also sign in with the QR code on their sign-in slip.</p>
          </form>
    </LoginFrame>
  );
}

export function LoginPage() {
  return <ToastProvider>{LIVE ? <LiveLogin /> : <LoginForm />}</ToastProvider>;
}
