import type { FormField } from "@ai-gurukul/ui-components/ui";
import { school, type S } from "@ai-gurukul/api-client/client";
import { useApi } from "@ai-gurukul/ui-components/live";

export const GRADES = ["Nursery", "LKG", "UKG", ...Array.from({ length: 12 }, (_, i) => String(i + 1))];
export const STAFF_ROLES = ["Teacher", "Counsellor", "Accountant", "Transport manager", "Warden", "Clerk", "Librarian", "Driver", "Peon", "Lab assistant"];
export const LEAVE_TYPES = ["Sick leave", "Casual leave", "Earned leave", "Family function", "Other"];
export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const gradeName = (g: string) => (/^\d/.test(g) ? `Class ${g}` : g);
const grades = GRADES.map((g): [string, string] => [g, gradeName(g)]);

export const useClasses = () => useApi<S["ClassOut"][]>("school", "/classes");
/** [id, label] pairs for a class picker. */
export const classChoices = (l: S["ClassOut"][] = [], none?: string): [string, string][] => [...(none === undefined ? [] : [["", none] as [string, string]]), ...l.map((c): [string, string] => [c.id, c.label])];
export const teacherChoices = (l: S["StaffOut"][] = []): [string, string][] => [["", "Nobody yet"], ...l.map((t): [string, string] => [t.id, t.name])];
export const useTeachers = () => useApi<{ items: S["StaffOut"][] }>("school", "/staff?role=Teacher&limit=200").data?.items;

/** "2026-27" on or after 1 April 2026. */
export function academicYear(plus = 0) {
  const d = new Date(), y = d.getFullYear() - (d.getMonth() < 3 ? 1 : 0) + plus;
  return `${y}-${String((y + 1) % 100).padStart(2, "0")}`;
}

/** The questions of an admission form. The names match ApplicationIn. */
export const APPLICATION_FIELDS = (e?: { childName: string; classSought: string; parentName: string; phone: string; email: string | null }): FormField[] => [
  { label: "Child's name", name: "childName", required: true, full: true, defaultValue: e?.childName },
  { label: "Date of birth", name: "dob", type: "date", required: true },
  { label: "Girl or boy", name: "gender", type: "select", options: ["Girl", "Boy", "Other"] },
  { label: "Class", name: "classSought", choices: grades, defaultValue: e?.classSought },
  { label: "School year", name: "session", type: "select", options: [academicYear(1), academicYear()] },
  { label: "Parent's name", name: "parentName", required: true, defaultValue: e?.parentName },
  { label: "Phone", name: "phone", type: "tel", required: true, placeholder: "98765 43210", defaultValue: e?.phone },
  { label: "Email", name: "email", type: "email", defaultValue: e?.email ?? "" },
  { label: "Last school", name: "previousSchool" },
  { label: "Address", name: "address", type: "textarea" },
];
export const CLASS_FIELD: FormField = { label: "Class", name: "classSought", choices: grades };
export const CLASS_FORM = (teachers?: S["StaffOut"][], c?: S["ClassOut"]): FormField[] => [
  ...(c ? [] : [{ label: "Class", name: "grade", choices: grades }, { label: "Section", name: "section", required: true, placeholder: "A" }] as FormField[]),
  { label: "Class teacher", name: "classTeacherId", choices: teacherChoices(teachers), defaultValue: c?.classTeacherId ?? "" },
  { label: "Room", name: "room", placeholder: "e.g. 12", defaultValue: c?.room },
  { label: "Seats", name: "seats", type: "number", defaultValue: String(c?.seats ?? 40), required: true },
  { label: "Teaching language", name: "medium", type: "select", options: ["Hindi", "English"], defaultValue: c?.medium },
  { label: "Stream", name: "stream", choices: [["", "None"], ["Science", "Science"], ["Commerce", "Commerce"], ["Arts", "Arts"]], defaultValue: c?.stream, hint: "Only for classes 11 and 12" },
];
export const classBody = (v: Record<string, string>) => ({ ...v, seats: Number(v.seats), classTeacherId: v.classTeacherId || null });

export const STUDENT_FORM = (classes: [string, string][]): FormField[] => [
  { label: "Child's name", name: "name", required: true, full: true },
  { label: "Date of birth", name: "dob", type: "date", required: true },
  { label: "Girl or boy", name: "gender", type: "select", options: ["Girl", "Boy", "Other"] },
  { label: "Class", name: "classId", choices: classes },
  { label: "Roll number", name: "rollNo", type: "number", hint: "Next free number if empty" },
  { label: "Admission number", name: "admissionNo", hint: "Made for you if empty" },
  { label: "Bus route", name: "busRoute" },
  { label: "Parent's name", name: "parentName", required: true },
  { label: "Parent is the child's", name: "relation", type: "select", options: ["Mother", "Father", "Guardian"] },
  { label: "Parent's phone", name: "parentPhone", type: "tel", required: true, hint: "The parent signs in with it" },
  { label: "Parent's email", name: "parentEmail", type: "email" },
  { label: "Address", name: "address", type: "textarea" },
];
export function addStudent(v: Record<string, string>) {
  const { parentName, relation, parentPhone, parentEmail, rollNo, classId, admissionNo, ...rest } = v;
  return school<S["StudentOut"]>("/students", { body: { ...rest, classId: classId || null, admissionNo: admissionNo || null, rollNo: rollNo ? Number(rollNo) : null, contacts: [{ name: parentName, relation, phone: parentPhone, email: parentEmail || null, reminders: true }] } });
}
