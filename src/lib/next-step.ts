/** What the shared closing panel asks on each page, and where its button goes. Services use their own question and enquiry. */
import { contactHref } from "@/lib/site";
import { BOARD_EVALUATION } from "@/lib/enquiry-note";
import { SERVICES, type Service } from "@/lib/services";
import { serviceCopy } from "@/lib/service-copy";

export type NextStep = { title: string; copy?: string; label: string; href: string; purpose?: string; service?: Service; also?: { label: string; href: string } };

const PAGES: Record<string, NextStep> = {
  "/": { title: "Tell us what your machine does today and what you need to know.", label: "Start an enquiry", href: contactHref("general") },
  "/glint": { title: "Bring a known-good board and the defect you want to check.", label: "Request a board evaluation", href: contactHref("glint"), purpose: BOARD_EVALUATION },
  "/equipment-connectivity": { title: "Tell us the equipment model and the event your host needs.", label: "Discuss equipment connectivity", href: contactHref("connectivity"), also: { label: "Compare software toolkits", href: "/software-development-kits" } },
  "/software-development-kits": { title: "Unsure? Bring a short excerpt from your specification.", copy: "Add your equipment type and development environment if you know them. Leave confidential specifications out of the form.", label: "Ask us to review an excerpt", href: contactHref("sdk", { standard: "unsure" }) },
  "/engineering-integration": { title: "What should your operator be able to see in one place?", label: "Discuss your integration", href: contactHref("engineering") },
  "/training-support": { title: "Do you need help with a fault, a trial or team training?", label: "Ask for support", href: contactHref("support") },
  "/about-us": { title: "Tell us where your equipment is installed.", label: "Talk to Electrotek", href: "/contact-us" },
  "/contact-us": { title: "Not sure what to include? Start with the machine or the board.", label: "Back to your enquiry", href: "#enquiry" },
};

const NEXUS_STEP: NextStep = { title: "Which stations or shifts do you want to compare?", label: "Discuss Nexus", href: contactHref("nexus") };

/** `nexus` is true once the visitor has opened the Nexus half of the Glint AI page. */
export function nextStep(pathname: string, nexus = false): NextStep {
  const path = pathname.replace(/(.)\/$/, "$1"), s = SERVICES.find(x => x.path === path);
  if (s) return { title: serviceCopy(s.id).closing, label: serviceCopy(s.id).action, href: s.ask, service: s };
  if (path === "/glint" && nexus) return NEXUS_STEP;
  return PAGES[path] ?? PAGES["/"]!;
}
