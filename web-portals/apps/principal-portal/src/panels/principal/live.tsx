"use client";

import { Stack } from "@ai-gurukul/ui-components/ui";
import { AttendanceDay } from "@ai-gurukul/ui-components/shared/erp-classes";
import { Approvals } from "@ai-gurukul/ui-components/shared/erp-office";
import { SchoolHome } from "@ai-gurukul/ui-components/shared/school-home";

export const screens = { "": () => <Stack><SchoolHome principal /><Approvals /></Stack>, approvals: Approvals, reports: AttendanceDay };
export const pages = { "approvals/history": () => <Approvals history /> };
