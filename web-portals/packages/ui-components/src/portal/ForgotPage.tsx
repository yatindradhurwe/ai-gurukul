import { LIVE } from "@ai-gurukul/utilities/config";
import { PublicPage } from "@ai-gurukul/ui-components/PublicPage";
import { ForgotForm } from "./ForgotForm";
import { LiveForgot } from "./login-live";

export function ForgotPage() {
  return <PublicPage theme="indigo" title="Forgot password" sub="We send a code, then you choose a new password">{LIVE ? <LiveForgot /> : <ForgotForm />}</PublicPage>;
}
