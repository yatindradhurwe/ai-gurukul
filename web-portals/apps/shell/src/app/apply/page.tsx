import type { Metadata } from "next";
import { PublicPage } from "@ai-gurukul/ui-components/PublicPage";
import { LIVE } from "@ai-gurukul/utilities/config";
import { LiveApply } from "@/public/apply-live";
import { ApplyForm } from "@/public/forms";
export const metadata: Metadata = { title: LIVE ? "Admission form" : "Admission form · KV Durg" };
export default function ApplyPage() {
  if (LIVE) return <PublicPage theme="blue" title="Admission form" sub="Takes about 5 minutes"><LiveApply /></PublicPage>;
  return <PublicPage theme="blue" title="Admission form 2027-28" sub="KV Durg · takes about 5 minutes · last date 31 March 2027"><ApplyForm /></PublicPage>;
}
