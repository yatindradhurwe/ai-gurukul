"use client";

import { Stack } from "@ai-gurukul/ui-components/ui";
import { Page } from "@ai-gurukul/ui-components/kit";
import { AllSubjects, AttendanceDay, ClassDetail, Classes, Covers, Holidays, RegisterPage, StudentLeavePage, Timetable, TimetableBuilder } from "@ai-gurukul/ui-components/shared/erp-classes";
import { Admissions, Inventory, ReportCards, Settings } from "@ai-gurukul/ui-components/shared/erp-office";
import { Certificates, ImportStudents, LeaveTable, MyLeave, Promote, Staff, StaffDetail, StaffRegister, StudentDetail, Students } from "@ai-gurukul/ui-components/shared/erp-people";
import { SchoolHome } from "@ai-gurukul/ui-components/shared/school-home";
import { RoleEditor } from "@ai-gurukul/ui-components/shared/roles";

const StudentsWithPapers = () => <Stack><Students panel="school-admin" /><Certificates /></Stack>;
export const screens = { "": SchoolHome, students: StudentsWithPapers, staff: Staff, admissions: Admissions, classes: Classes, timetable: Timetable, attendance: AttendanceDay, exams: ReportCards, inventory: Inventory, settings: Settings };
export const details = { students: ({ id }: { id: string }) => <StudentDetail id={id} panel="school-admin" />, staff: StaffDetail, classes: ClassDetail };
export const pages = {
  "students/import": ImportStudents, "students/promote": Promote,
  "staff/register": StaffRegister, "staff/leave": () => <Stack><MyLeave /><LeaveTable view="staff" /></Stack>,
  "admissions/application": Admissions, "classes/subjects": AllSubjects,
  "timetable/builder": TimetableBuilder, "timetable/covers": Covers, "timetable/holidays": Holidays,
  "attendance/register": RegisterPage, "attendance/leave": StudentLeavePage,
  "inventory/library": () => <Inventory only="Library" />,
  "settings/branding": Settings, "settings/academic-year": Holidays, "settings/roles": () => <Page title="Roles" sub="What each role in your school may see and do"><RoleEditor /></Page>,
};
