/** True when the app uses the real services instead of sample data. Set when the app is built. */
export const LIVE = process.env.NEXT_PUBLIC_LIVE === "1";
export const isId = (x: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
