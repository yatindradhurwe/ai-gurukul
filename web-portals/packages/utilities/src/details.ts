import { CLASSES, MARKET_COURSES, SCHOOLS, SCHOOL_STUDENTS, staffList, stuId } from "@ai-gurukul/utilities/sample/mock";
import { KINDS } from "@ai-gurukul/utilities/sample/records";

/**
 * Screens whose table rows open a full detail page at /<panel>/<slug>/<id>.
 * Lists every id so the pages can be pre-rendered. The page component for each
 * lives in screens/<panel>.tsx under `details[slug]`.
 */
const CUSTOM: Record<string, Record<string, string[]>> = {
  "super-admin": {
    institutes: SCHOOLS.map((s) => s.code),
    marketplace: MARKET_COURSES.map((c) => c.id),
  },
  "school-admin": {
    students: SCHOOL_STUDENTS.map((s) => stuId(s.adm)),
    staff: staffList().map((s) => s.id),
    classes: CLASSES,
  },
};

/** Every detail page: the custom ones above plus every record in data/records.ts. */
export const DETAIL_IDS: Record<string, Record<string, string[]>> = (() => {
  const out: Record<string, Record<string, string[]>> = {};
  const add = (panel: string, slug: string, ids: string[]) => {
    out[panel] ??= {};
    out[panel][slug] = [...(out[panel][slug] ?? []), ...ids];
  };
  for (const [panel, bySlug] of Object.entries(CUSTOM)) for (const [slug, ids] of Object.entries(bySlug)) add(panel, slug, ids);
  for (const [panel, bySlug] of Object.entries(KINDS)) for (const [slug, kinds] of Object.entries(bySlug)) add(panel, slug, kinds.flatMap((k) => k.rows.map((r) => r.id)));
  return out;
})();

export const hasDetail = (panel: string, slug: string, id: string) => DETAIL_IDS[panel]?.[slug]?.includes(id) ?? false;
export const detailHref = (panel: string, slug: string, id: string) => `/${panel}/${slug}/${encodeURIComponent(id)}`;
