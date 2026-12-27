import Link from "next/link";
import type { ReactNode } from "react";
import { ToastProvider } from "@ai-gurukul/ui-components/ui";

/** Frame for pages that anyone can open without signing in. */
export function PublicPage({ theme, title, sub, children }: { theme: string; title: string; sub: string; children: ReactNode }) {
  return (
    <div data-theme={theme} className="bg-mesh min-h-screen">
      <ToastProvider>
        <header className="glass border-b border-white/60"><div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4"><Link href="/" className="flex items-center gap-2 font-display font-bold"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient text-xs text-white">AG</span>AI Gurukul</Link><Link href="/login" className="text-sm font-semibold text-brand-700">Sign in</Link></div></header>
        <main className="mx-auto max-w-3xl px-4 py-6"><h1 className="font-display text-xl font-bold md:text-2xl">{title}</h1><p className="mb-4 mt-1 text-sm text-ink-600">{sub}</p>{children}</main>
      </ToastProvider>
    </div>
  );
}
