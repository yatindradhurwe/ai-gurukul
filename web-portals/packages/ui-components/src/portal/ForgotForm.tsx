"use client";

import { FormFields } from "@ai-gurukul/ui-components/ui";
import { Wizard } from "@ai-gurukul/ui-components/kit";

export function ForgotForm() {
  return (
    <Wizard finish="Save password" done={{ title: "Password changed", text: "You can sign in with the new one now.", href: "/login", label: "Sign in" }} steps={[
      { title: "Who are you", content: <FormFields fields={[{ label: "Phone number or email", full: true, placeholder: "98765 43210" }]} /> },
      { title: "Code", content: <FormFields fields={[{ label: "6-digit code", full: true, placeholder: "••••••", hint: "Sent by SMS. It works for 10 minutes." }]} /> },
      { title: "New password", content: <FormFields fields={[{ label: "New password", type: "password", hint: "At least 8 letters and numbers" }, { label: "Type it again", type: "password" }]} /> },
    ]} />
  );
}
