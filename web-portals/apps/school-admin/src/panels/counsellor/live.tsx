"use client";

import { Admissions, Counselling, CounsellorHome, Enquiries, Followups, SourcesPage } from "@ai-gurukul/ui-components/shared/erp-office";

export const screens = { "": CounsellorHome, enquiries: Enquiries, leads: () => <Enquiries leads />, followups: Followups, counselling: Counselling, admissions: Admissions, registration: () => <Admissions only="admitted" title="Ready to register" /> };
export const pages = { "enquiries/new": Enquiries, "enquiries/sources": SourcesPage, "leads/board": () => <Enquiries leads />, "followups/calendar": Followups, "counselling/session": Counselling, "admissions/documents": () => <Admissions only="documents_check" title="Document check" />, "admissions/approvals": () => <Admissions only="principal_review" title="With the principal" />, "registration/new": Admissions };
