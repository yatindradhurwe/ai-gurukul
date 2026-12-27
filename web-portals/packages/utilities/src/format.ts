const TZ = "Asia/Kolkata";
const D = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: TZ });
const T = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: TZ });

export const day = (s?: string | null) => (s ? D.format(new Date(s)) : "–");
export const time = (s?: string | null) => (s ? T.format(new Date(s)) : "–");
/** "07:30:00" → "7:30" */
export const clock = (s: string) => s.slice(0, 5).replace(/^0/, "");
/** Today in India as YYYY-MM-DD, whatever the device's own time zone. */
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
export const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
/** Weekday of a YYYY-MM-DD date, Monday = 0, as the services count. */
export const weekday = (iso: string) => (new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7;
/** A date-time field holds local time; the services want the zone too. */
export const withZone = (local: string) => `${local}:00+05:30`;
export const rupees = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN")}`;
export const num = (n: number) => n.toLocaleString("en-IN");
/** "documents_check" → "Documents check" */
export const label = (s: string) => { const w = s.replace(/_/g, " "); return w ? w[0].toUpperCase() + w.slice(1) : ""; };
