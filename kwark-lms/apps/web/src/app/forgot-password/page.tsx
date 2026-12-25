import type { Metadata } from "next";
import { PublicPage } from "@/components/PublicPage";
import { LIVE } from "@/lib/live/config";
import { LiveForgot } from "@/screens/live/login";
import { ForgotForm } from "@/screens/public";
export const metadata: Metadata = { title: "Forgot password" };
export default function ForgotPage() {
  return <PublicPage theme="indigo" title="Forgot password" sub="We send a code, then you choose a new password">{LIVE ? <LiveForgot /> : <ForgotForm />}</PublicPage>;
}
