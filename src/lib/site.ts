/**
 * Shared site facts. Everything here appears on public pages, so only verified
 * details belong in it.
 */

/** Keeps search engines out until launch. */
export const NOINDEX = true;

/**
 * Web3Forms public access key for Electrotek's enquiry inbox.
 * While empty, the contact form checks its fields and sends nothing.
 */
export const WEB3FORMS_KEY = "";

/** While true, every page outside OPEN_PAGES (and the pages under them) shows "Web Coding In Progress". Set to false to open them all. */
export const IN_PROGRESS = true;
const OPEN_PAGES = ["/equipment-connectivity", "/software-development-kits"];
export const isOpen = (path: string) => !IN_PROGRESS || path === "/" || OPEN_PAGES.some(p => path === p || path.startsWith(`${p}/`));

export const EMAIL = "info@electrotek.io";
export const PHONE = "+65 6569 0178";
export const PHONE_HREF = "tel:+6565690178";

export const OFFICES = [
  { id: "sg", name: "Singapore (HQ)", lines: ["18 Boon Lay Way, #08-103 TradeHub 21", "Singapore 609966"], email: EMAIL, phone: PHONE },
  { id: "pg", name: "Malaysia, Penang", lines: ["22 Jalan Vervea 7, Floor 1", "14110 Bandar Cassia, Pulau Pinang"], email: EMAIL, phone: PHONE },
] as const;

export type Offering = { slug: string; href: string; name: string; short: string };
export const OFFERINGS: Offering[] = [
  { slug: "glint", href: "/glint", name: "Glint AI", short: "Check a board or investigate a shift" },
  { slug: "connectivity", href: "/equipment-connectivity", name: "Equipment Connectivity", short: "Get machine data to the factory host" },
  { slug: "sdk", href: "/software-development-kits", name: "Cimetrix SDKs", short: "Build it with our developers" },
  { slug: "engineering", href: "/engineering-integration", name: "Engineering & Integration", short: "Have Electrotek integrate it" },
  { slug: "training", href: "/training-support", name: "Training & Technical Support", short: "Plan a trial, servicing or training" },
];

/** Glint AI is one offering with two equal parts. Both start on /glint, and menus, footer and the homepage link to each directly. */
export const GLINT_PARTS = [
  { href: "/glint#challenge", name: "Visual Inspection", family: "glint" },
  { href: "/glint#nexus", name: "Nexus", family: "nexus" },
] as const;

export const SUPPORT_SHORTCUT = { href: "/training-support#support", name: "Help with installed equipment" };


export const contactHref = (enquiry?: string, extra?: Record<string, string>) => {
  const p = new URLSearchParams();
  if (enquiry) p.set("enquiry", enquiry);
  if (extra) for (const [k, v] of Object.entries(extra)) p.set(k, v);
  const q = p.toString();
  return q ? `/contact-us?${q}` : "/contact-us";
};

/** Builds the head() meta for a content route. */
export function pageMeta(title: string, description: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      ...(NOINDEX ? [{ name: "robots", content: "noindex, nofollow" }] : []),
    ],
  };
}
