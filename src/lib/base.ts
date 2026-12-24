// Site address prefix: "/" on a normal host, "/<repository>/" on GitHub Pages (set by PAGES_BASE at build time).
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

/** Adds the prefix to a public path such as "/images/x.jpg". */
export const asset = (path: string) => (path.startsWith("/") ? BASE + path : path);
/** The page path without the prefix or a closing slash, as the routes are written. */
export const sitePath = () => { const p = window.location.pathname; return (BASE && p.startsWith(BASE) ? p.slice(BASE.length) : p).replace(/(.)\/$/, "$1") || "/"; };
