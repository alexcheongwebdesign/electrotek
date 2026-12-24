import { z } from "zod";
import { CONNECTIVITY, ENGINEERING, GLINT_INSPECTION, GLINT_NEXUS, SDKS, SDK_REQUIREMENTS, SUPPORT, type CatalogueItem, type ContextParam } from "@/lib/catalogue";

/** For anyone who has not chosen a topic or a service yet. */
const OPEN_PROMPT = "Machine model, what happens now, and what you need to see.";

/** Enquiry topics. `value` is what ?enquiry= accepts and what is submitted. */
export const ENQUIRY_TYPES = [
  { value: "glint", label: "Glint AI – Visual Inspection", help: "Describe one visible defect and how you recognise it. Mention whether you have a known-good board." },
  { value: "nexus", label: "Glint AI – Nexus", help: "Which inspection records, shifts or workstations do you want to understand?" },
  { value: "connectivity", label: "Equipment Connectivity", help: OPEN_PROMPT },
  { value: "sdk", label: "Cimetrix SDKs", help: "Which toolkit or requirement are you considering? What environment are you building in?" },
  { value: "engineering", label: "Engineering & Integration", help: "What happens today and what should change?" },
  { value: "evaluation", label: "Proof of Concept and Evaluation", help: "Which question do you want to test, and how would you judge the result?" },
  { value: "support", label: "Technical support", help: "The last step that worked, what happened next, and where the system is installed." },
  { value: "training", label: "Training", help: "Which product does your team use, and what should people learn to do?" },
  { value: "general", label: "General enquiry", help: OPEN_PROMPT },
] as const;

export type EnquiryValue = (typeof ENQUIRY_TYPES)[number]["value"];

/** Old deep links that must keep working. Supplier contact arrives as a neutral general enquiry. */
const ALIASES: Record<string, EnquiryValue> = { software: "engineering", supplier: "general" };

export function enquiryFromQuery(q: string | null): EnquiryValue | "" {
  if (!q) return "";
  const v = Object.prototype.hasOwnProperty.call(ALIASES, q) ? ALIASES[q]! : q;
  return ENQUIRY_TYPES.some(t => t.value === v) ? (v as EnquiryValue) : "";
}

/** One optional detail for the form: which key it travels under, its label and its visible name. */
export type DetailOption = { param: ContextParam; key: string; name: string; prompt?: string | undefined };
export type DetailGroup = { label: string; options: DetailOption[] };

const fromItems = (items: CatalogueItem[]): DetailOption[] => items.map(i => ({ param: i.param!, key: i.key!, name: i.name, prompt: i.prompt }));

/** Allowlisted details per topic. SDK offers two alternatives (requirement or product) in one choice. */
export const DETAILS: Partial<Record<EnquiryValue, DetailGroup[]>> = {
  glint: [{ label: "Service", options: fromItems(GLINT_INSPECTION) }],
  nexus: [{ label: "Service", options: fromItems(GLINT_NEXUS) }],
  connectivity: [{ label: "Service", options: fromItems(CONNECTIVITY) }],
  sdk: [
    { label: "Requirement", options: SDK_REQUIREMENTS.map(r => ({ param: "standard" as const, key: r.key, name: r.name === "I’m unsure" ? "Help me choose" : r.name, prompt: r.prompt })) },
    { label: "Product", options: fromItems(SDKS) },
  ],
  engineering: [{ label: "Project scope", options: fromItems(ENGINEERING) }],
  support: [{ label: "Service", options: fromItems(SUPPORT.filter(s => s.param)) }],
};

export const CONTEXT_LABEL: Record<ContextParam, string> = { service: "Service", product: "Product", standard: "Requirement", scope: "Project scope" };
export const DETAIL_PARAMS: ContextParam[] = ["service", "product", "standard", "scope"];

export const detailValue = (d: { param: string; key: string }) => `${d.param}:${d.key}`;

export function findDetail(topic: EnquiryValue | "", value: string): DetailOption | undefined {
  if (!topic) return undefined;
  for (const g of DETAILS[topic] ?? []) for (const o of g.options) if (detailValue(o) === value) return o;
  return undefined;
}

/**
 * Reads the optional detail from a query for a topic. Only that topic's own keys count.
 * Two valid alternatives (an SDK product and a requirement) are a conflict: nothing is chosen.
 */
export function detailFromQuery(topic: EnquiryValue | "", q: URLSearchParams): { detail: string; conflict: boolean } {
  if (!topic) return { detail: "", conflict: false };
  const found: string[] = [];
  for (const g of DETAILS[topic] ?? []) for (const o of g.options) if (q.get(o.param) === o.key) found.push(detailValue(o));
  const unique = [...new Set(found)];
  if (unique.length > 1) return { detail: "", conflict: true };
  return { detail: unique[0] ?? "", conflict: false };
}

export const helpFor = (v: string, detail?: DetailOption) => detail?.prompt ?? ENQUIRY_TYPES.find(t => t.value === v)?.help ?? OPEN_PROMPT;
export const labelFor = (v: string) => ENQUIRY_TYPES.find(t => t.value === v)?.label ?? "General enquiry";

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Enter your full name.").max(100),
  email: z.string().trim().min(1, "Enter your work email.").email("Enter a valid email address, such as name@company.com.").max(255),
  company: z.string().trim().min(1, "Enter your company name.").max(150),
  type: z.enum(ENQUIRY_TYPES.map(t => t.value) as [EnquiryValue, ...EnquiryValue[]], { message: "Select an enquiry type." }),
  purpose: z.string().trim().max(120).optional().or(z.literal("")),
  message: z.string().trim().min(1, "Tell us what you need.").max(5000),
  phone: z.string().trim().max(40).regex(/^[+\d\s().-]*$/, "Use digits, spaces and an optional +.").optional().or(z.literal("")),
});
export type ContactInput = z.infer<typeof contactSchema>;
