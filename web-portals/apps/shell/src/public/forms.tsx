"use client";

import { Check } from "lucide-react";
import { FormFields, Notice, Stack } from "@ai-gurukul/ui-components/ui";
import { Wizard } from "@ai-gurukul/ui-components/kit";
import { CLASSES } from "@ai-gurukul/utilities/sample/mock";

export function ApplyForm() {
  return (
    <Wizard finish="Send form" done={{ title: "Form sent. Thank you!", text: "Your number is ADM-27-0148. The school will message you within 3 days.", href: "/", label: "Done" }} steps={[
      { title: "Child", content: <FormFields fields={[{ label: "Child's name", full: true }, { label: "Date of birth", type: "date" }, { label: "Class", type: "select", options: [...new Set(CLASSES.map((c) => `Class ${c.split("-")[0]}`))] }, { label: "Last school" }, { label: "Last result (%)", type: "number" }]} /> },
      { title: "Parent", content: <FormFields fields={[{ label: "Your name" }, { label: "Relation", type: "select", options: ["Mother", "Father", "Guardian"] }, { label: "Phone", type: "tel", placeholder: "98765 43210" }, { label: "Email (if you have one)", type: "email" }, { label: "Address", type: "textarea" }, { label: "Needs school bus?", type: "select", options: ["No", "Yes"] }]} /> },
      { title: "Papers", content: <FormFields fields={[{ label: "Birth certificate", type: "file" }, { label: "Last report card", type: "file" }, { label: "Photo of the child", type: "file" }]} /> },
      { title: "Send", content: <Stack><Notice tone="green" icon={Check}>Almost done. Please check your phone number, because the school will message you there.</Notice><label className="flex items-start gap-2.5 text-sm"><input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand-600" />I agree that the school may use these details for admission only.</label></Stack> },
    ]} />
  );
}
