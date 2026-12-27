import type { Metadata } from "next";
import { PublicPage } from "@ai-gurukul/ui-components/PublicPage";
import { VerifyBody } from "@ai-gurukul/ui-components/shared/verify";
export const metadata: Metadata = { title: "Check a certificate" };
export default function VerifyPage() {
  return <PublicPage theme="indigo" title="Check a certificate" sub="Type the number printed under the QR code"><VerifyBody /></PublicPage>;
}
