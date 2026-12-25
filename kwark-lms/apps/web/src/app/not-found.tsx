import Link from "next/link";
export default function NotFound() {
  return (
    <div data-theme="indigo" className="bg-mesh flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <span className="text-6xl" aria-hidden>🦉</span>
      <h1 className="mt-4 font-display text-2xl font-bold">We could not find this page</h1>
      <p className="mt-1 max-w-sm text-sm text-ink-600">It may have moved, or the link has a small mistake.</p>
      <Link href="/" className="mt-5 inline-flex h-10 items-center rounded-xl bg-brand-gradient px-5 text-sm font-semibold text-white shadow-glow">Go to the start</Link>
    </div>
  );
}
