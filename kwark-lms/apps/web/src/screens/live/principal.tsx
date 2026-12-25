"use client";

import { Stack } from "@/components/ui";
import { AttendanceDay } from "./erp-classes";
import { Approvals } from "./erp-office";
import { SchoolHome } from "./school-admin";

export const screens = { "": () => <Stack><SchoolHome principal /><Approvals /></Stack>, approvals: Approvals, reports: AttendanceDay };
export const pages = { "approvals/history": () => <Approvals history /> };
