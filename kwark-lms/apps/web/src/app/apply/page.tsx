import type { Metadata } from "next";
import { PublicPage } from "@/components/PublicPage";
import { LIVE } from "@/lib/live/config";
import { LiveApply } from "@/screens/live/apply";
import { ApplyForm } from "@/screens/public";
export const metadata: Metadata = { title: LIVE ? "Admission form" : "Admission form · KV Durg" };
export default function ApplyPage() {
  if (LIVE) return <PublicPage theme="blue" title="Admission form" sub="Takes about 5 minutes"><LiveApply /></PublicPage>;
  return <PublicPage theme="blue" title="Admission form 2027-28" sub="KV Durg · takes about 5 minutes · last date 31 March 2027"><ApplyForm /></PublicPage>;
}
