import base from "../../tools/next-config.mjs";

// This is the host, so links to the host stay on this site.
export default { ...base, env: { NEXT_PUBLIC_HOST_URL: "" } };
