/**
 * Editorial content for the 32 service pages: the 31 catalogue items plus the existing training enquiry page.
 * Names, enquiry keys and the supply list stay in lib/catalogue.ts. Each page keeps its own address here.
 */
import { ALL_ITEMS, itemHref, type CatalogueItem } from "@/lib/catalogue";
import { contactHref } from "@/lib/site";
import { serviceCopy } from "@/lib/service-copy";
import type { PictureName } from "@/lib/pictures";
import type { ClipName } from "@/components/site/ClipPlayer";

export type Family = "glint" | "nexus" | "connectivity" | "sdk" | "engineering" | "support";
export type Opening = { kind: "photo"; name: PictureName; alt: string; pos?: string; shape?: "tall" | "wide" }
  | { kind: "clip"; clip: ClipName; alt: string; name: string; shape?: "tall" } | { kind: "demo" };

export type Service = {
  id: string; name: string; short: string; family: Family; path: string; ask: string; meta: string;
  lead: string; prep: string; placeholder: string; related: string;
  /** Text equivalent of the whole example, for visits without script. */
  still: string;
  opening: Opening; theme: "sea" | "navy" | "mint" | "aqua";
};

type Row = Omit<Service, "name" | "ask" | "path" | "short" | "lead"> & { slug: string; short?: string };

export const FAMILIES: Record<Family, { base: string; hub: string; label: string }> = {
  glint: { base: "/glint", hub: "/glint#services", label: "Glint AI – Visual Inspection" },
  nexus: { base: "/glint/nexus", hub: "/glint#nexus", label: "Glint AI – Nexus" },
  connectivity: { base: "/equipment-connectivity", hub: "/equipment-connectivity#situations", label: "Equipment Connectivity" },
  sdk: { base: "/software-development-kits", hub: "/software-development-kits#products", label: "Cimetrix SDKs" },
  engineering: { base: "/engineering-integration", hub: "/engineering-integration#scope", label: "Engineering & Integration" },
  support: { base: "/training-support", hub: "/training-support#choose-help", label: "Training & Technical Support" },
};

const ROWS: Row[] = [
  { id: "G1", slug: "inspection", family: "glint", theme: "navy", related: "G2",
    prep: "Bring a reference board and tell us about any viewing constraints.", placeholder: "Our reference board is… The area we cannot see clearly is…",
    still: "A good board is captured first. A mask is placed over one component, so only that area is compared with the known-good image. The part expected there is then recorded.",
    opening: { kind: "clip", clip: "board-pan", name: "the circuit board video", alt: "Close view moving across a green circuit board with inductors and small chips" },
    meta: "See how a known-good board image, controlled lighting and inspection masks define where Visual Inspection looks on an assembled circuit board." },
  { id: "G2", slug: "defects", family: "glint", theme: "sea", related: "G4",
    prep: "Name the defect and the smallest relevant area.", placeholder: "The defect we need to catch is… The smallest area that matters is…",
    still: "Three pictures: solder joining two adjacent contacts, an empty component position, and a cable plug apart from its board header. The operator checks the marked place in each.",
    opening: { kind: "clip", clip: "board-close", shape: "tall", name: "the board video", alt: "Dark circuit board packed with rows of small parts" },
    meta: "Compare a solder bridge, an empty component position and a connector that is not seated, and see what an operator checks in each." },
  { id: "G3", slug: "ocr-barcode", family: "glint", theme: "aqua", related: "N3",
    prep: "Bring the marking and the format you expect.", placeholder: "The marking is printed on… The format looks like…",
    still: "The label carries the text B-014 and a barcode. Each is read separately and compared with the expected value B-014. A label that reads B-041 is readable but does not match. An unreadable marking gives no value and asks for a review.",
    opening: { kind: "photo", name: "marked-part", alt: "Chip with a printed marking on a dark red circuit board" },
    meta: "Check printed text and barcodes as part of a board inspection, compare the reading with the expected value and see what an unreadable marking means." },
  { id: "G4", slug: "rework", family: "glint", theme: "navy", related: "N3",
    prep: "Explain who reviews the result and where.", placeholder: "Results are reviewed by… They work at…",
    still: "A flagged picture goes either to a review at the station or to an offline review. The station’s original result, the reviewer’s decision and the note are recorded as three separate entries.",
    opening: { kind: "photo", name: "microscope-bench", pos: "60% 60%", alt: "Quality technician checking a small circuit board under a bench microscope" },
    meta: "Follow a flagged area from the inspection result to a review at the station or offline, and see how the decision is recorded." },
  { id: "N1", slug: "yield", family: "nexus", theme: "navy", related: "N2",
    prep: "Identify the workstations and the reporting period.", placeholder: "We compare these workstations… The period we report on is…",
    still: "12 to 18 October: machine-a 93.1%, machine-b 91.5%, machine-c 88.2%, machine-d 69.2%. All four together 89.4%.",
    opening: { kind: "demo" },
    meta: "Compare yield across workstations for the same dates in Nexus and see which one to look at first." },
  { id: "N2", slug: "alerts", family: "nexus", theme: "sea", related: "N4",
    prep: "Describe the condition and the role that should be told.", placeholder: "Tell the shift engineer when…",
    still: "Five inspections: pass, fail, pass, fail, fail. With a single-failure rule the second one opens a notice. With a two-in-a-row rule the fifth one does.",
    opening: { kind: "demo" },
    meta: "Choose a rule and see which inspection would call for a closer look in Nexus." },
  { id: "N3", slug: "traceability", family: "nexus", theme: "mint", related: "G3",
    prep: "Name the identifier and the record you need.", placeholder: "Our boards carry… We need to look up…",
    still: "Tag B-014 leads to one record: Station A, possible defect, held for rework. A tag with no matching record leaves the result blank.",
    opening: { kind: "demo" },
    meta: "Follow a board tag to its inspection record, and see what happens when no record matches." },
  { id: "N4", slug: "reporting", family: "nexus", theme: "navy", related: "N1",
    prep: "Specify the timing and the fields.", placeholder: "The next shift needs… by…",
    still: "Choose Now for a summary of the current period, or Scheduled to place the summary on the next shift.",
    opening: { kind: "demo" },
    meta: "Prepare an inspection summary now or place it on the next shift, and decide what the supervisor needs at handover." },
  { id: "N5", slug: "assistant", family: "nexus", theme: "sea", related: "N1",
    prep: "Bring a question and the figures that should support it.", placeholder: "We would ask… The answer should come from…",
    still: "Question: which workstation had the lowest yield? Answer: machine-d, at 69.2% for 12 to 18 October. The figure is in the yield table beside it.",
    opening: { kind: "demo" },
    meta: "Ask a question about inspection data and check the figure that supports the answer in the yield table." },

  { id: "C1", slug: "secs-gem", family: "connectivity", theme: "navy", related: "D1",
    prep: "List one event and the values it must carry.", placeholder: "The host must be told when… It needs these values…",
    still: "The equipment reports a finished cycle to the host. Separately, the host asks for the operating status and the equipment returns the value.",
    opening: { kind: "demo" },
    meta: "See a cycle event travel to the factory host and a status request travel back, then list the event and values your factory needs." },
  { id: "C2", slug: "gem300", family: "connectivity", theme: "sea", related: "D2",
    prep: "Bring the specified functions and the material flow.", placeholder: "The specification names… Material arrives by…",
    still: "A carrier holds five substrates in slots. Choosing a slot lifts its substrate and shows the job it belongs to. If the job is not specified, that link still needs clarifying.",
    opening: { kind: "demo" },
    meta: "Pick a slot in a drawn carrier and see how the substrate and its job relate before scoping GEM300 work." },
  { id: "C3", slug: "eda-interface-a", family: "connectivity", theme: "navy", related: "D3",
    prep: "List the data items and the requested collection conditions.", placeholder: "The collector needs… whenever…",
    still: "An equipment model lists the items under each module. Choosing one shows five collected readings in order. A missing reading stays visible as a gap.",
    opening: { kind: "demo" },
    meta: "Choose an item in an equipment model, step through five readings and see how a missing value shows as a gap." },
  { id: "C4", slug: "plc-pc", family: "connectivity", theme: "sea", related: "E3",
    prep: "Give the controller, the interface and the value needed.", placeholder: "The controller is… The value we need is…",
    still: "A PLC or an industrial PC offers a value through its interface, and the value reaches the receiving system. If the interface is unknown, that is the first question to answer.",
    opening: { kind: "photo", name: "status-light", pos: "50% 60%", alt: "Red and amber signal light on top of a machine" },
    meta: "Start from the PLC or industrial PC you have, find the interface it offers today and trace one value to the system that needs it." },
  { id: "C5", slug: "host-controller-plus", short: "Host Controller Plus", family: "connectivity", theme: "mint", related: "C1",
    prep: "Bring the host-side requirement and the equipment list.", placeholder: "Upstream we have… Downstream we have… The host needs…",
    still: "Upstream and downstream equipment each exchange information with an existing host through Host Controller Plus. For every route, we need the information, its direction and its trigger.",
    opening: { kind: "demo" },
    meta: "Trace an exchange between upstream or downstream equipment and an existing host, and see what each route needs you to specify." },
  { id: "C6", slug: "gem-converter-plus", short: "Gem Converter Plus", family: "connectivity", theme: "aqua", related: "C9",
    prep: "Provide the existing interface and the desired exchange.", placeholder: "The equipment software gives… The customer expects…",
    still: "A field from the equipment is matched to the information the requested event needs. When no field supplies it, the line stays broken and becomes a question to answer.",
    opening: { kind: "demo" },
    meta: "Match a field from the equipment software to the GEM information a customer expects, and see what a missing input means." },
  { id: "C7", slug: "gem300-converter", short: "GEM300 Converter", family: "connectivity", theme: "navy", related: "C2",
    prep: "Bring the equipment capability list and the customer specification.", placeholder: "The specification asks for… The equipment already provides…",
    still: "Carrier function required and available, substrate function required and unknown, job function required and missing. The unknown and missing rows become the review checklist.",
    opening: { kind: "demo" },
    meta: "Compare required and available GEM300 functions side by side and build the list of gaps to review for a customised converter." },
  { id: "C8", slug: "equipment-gem-controller", short: "Equipment Gem Controller", family: "connectivity", theme: "mint", related: "C4",
    prep: "Provide the machine model and the controller requirement.", placeholder: "Machine model… The controller must…",
    still: "Three details start the enquiry: the model on the plate, the interface it has today and the event the factory expects.",
    opening: { kind: "demo" },
    meta: "Collect the model, interface and expected event for an equipment controller enquiry in three short steps." },
  { id: "C9", slug: "legacy", family: "connectivity", theme: "sea", related: "C6",
    prep: "Bring the interface documentation or describe what is known.", placeholder: "The machine is… It already produces…",
    still: "Look past the cover to the controller, then the data it already offers, then the system that should receive it. If the interface is unknown, the next step is an assessment.",
    opening: { kind: "demo" },
    meta: "Look behind the cover of an installed machine: its controller, the data it already offers and the system that should receive it." },

  { id: "D1", slug: "cimconnect", family: "sdk", theme: "navy", related: "C1",
    prep: "Name the event and your development environment.", placeholder: "The host needs to receive… We develop in…",
    still: "An event starts in your equipment application, passes through the communications layer built with the toolkit and reaches the factory host.",
    opening: { kind: "photo", name: "developer-desk", pos: "60% 50%", alt: "Developer writing code at a desk with two monitors" },
    meta: "Trace an equipment event from your application through the communications layer to the factory host, and see where CIMConnect fits." },
  { id: "D2", slug: "cim300", family: "sdk", theme: "sea", related: "C2",
    prep: "Bring the required functions and your application context.", placeholder: "The factory requires… Our application is…",
    still: "Each requirement in the specification brings related objects with it: a job refers to substrates, and a substrate sits in a carrier. Anything the specification does not name stays unselected.",
    opening: { kind: "demo" },
    meta: "Choose a requirement from a factory specification and see the carrier, substrate and job objects it depends on." },
  { id: "D3", slug: "cimportal-plus", family: "sdk", theme: "navy", related: "C3",
    prep: "Name the collection requirement and the equipment model.", placeholder: "The collection system is… It needs…",
    still: "Open a branch of the equipment model, choose the items the collector needs and they appear in the collection list.",
    opening: { kind: "demo" },
    meta: "Open an equipment model, choose the data items a collector needs and see them gathered in one list." },
  { id: "D4", slug: "cim-control-framework", family: "sdk", theme: "mint", related: "E1",
    prep: "Describe the functions being built and your existing application.", placeholder: "We are building… Today the application…",
    still: "One task, three layers: what the operator does, what the application coordinates and what each device is responsible for.",
    opening: { kind: "clip", clip: "planning-notes", name: "the planning video", alt: "Hands at a keyboard beside a notebook with a hand-drawn flowchart" },
    meta: "Separate an operator task, application behaviour and device responsibilities, and see what an equipment application has to coordinate." },

  { id: "E1", slug: "applications", family: "engineering", theme: "sea", related: "D4",
    prep: "Bring one task and its exception.", placeholder: "The operator needs to… If that fails…",
    still: "Three screens: scan the board, confirm the result, and handle an exception. One field asks for attention on each.",
    opening: { kind: "clip", clip: "app-developer", name: "the developer video", alt: "Developer working at a computer screen" },
    meta: "Step through a three-screen operator task: scan, confirm and exception. Then describe the task your operator needs to finish." },
  { id: "E2", slug: "middleware", family: "engineering", theme: "navy", related: "E3",
    prep: "Name both applications and the matching rule.", placeholder: "Application one is… Application two is… They match on…",
    still: "Two records with the same board ID pass the matching gate and appear together. When the IDs differ, the second record goes to an exception lane and the operator view stays clear.",
    opening: { kind: "demo" },
    meta: "Send two records to a matching gate, see them join on one board ID and watch a mismatch divert to an exception lane." },
  { id: "E3", slug: "hardware", family: "engineering", theme: "sea", related: "C4",
    prep: "Bring the device model and the available interface.", placeholder: "The device is… If it does not answer, we want…",
    still: "With a valid value, the device answers and the application shows it. With no response, the request stops at a timeout and the application says so.",
    opening: { kind: "photo", name: "part-check", pos: "60% 60%", alt: "Technician in glasses holding a small relay up to inspect it" },
    meta: "Compare a valid device response with no response at all, and define what your application should show in each case." },
  { id: "E4", slug: "turnkey", family: "engineering", theme: "mint", related: "T1",
    prep: "List the site constraints, responsibilities and acceptance criteria.", placeholder: "The project covers… It is finished when…",
    still: "Three milestones, each with a question and an owner to agree: scope, installation and acceptance.",
    opening: { kind: "photo", name: "workshop-handover", pos: "50% 30%", alt: "Two people discussing work beside a laptop in a workshop" },
    meta: "Move through scope, installation and acceptance, and see the handover question to agree at each milestone." },

  { id: "T1", slug: "evaluation", family: "support", theme: "sea", related: "G2",
    prep: "State the test question and the acceptance condition.", placeholder: "We want to find out whether… We would accept it if…",
    still: "For a board: one representative board, the defect that matters, and the result both teams accept. For equipment: one machine, the exchange that matters, and the data the host should receive.",
    opening: { kind: "demo" },
    meta: "Put a sample, a check and a decision in order, for a board or a machine, and plan a focused proof of concept." },
  { id: "T2", slug: "on-site", family: "support", theme: "navy", related: "T4",
    prep: "Give the location, the task and any timing constraints.", placeholder: "The equipment is at… Access is possible…",
    still: "A visit has three points to prepare: how to get in, which equipment needs attention and how the finished work will be checked.",
    opening: { kind: "photo", name: "site-walk", pos: "50% 20%", shape: "tall", alt: "Service engineer working on a production machine with a tool case open beside him" },
    meta: "Walk through access, equipment and verification on a simple site plan and build a checklist for a support visit." },
  { id: "T3", slug: "configuration", family: "support", theme: "aqua", related: "T4",
    prep: "Identify the product, version and setting.", placeholder: "Product and version… Today it… We need it to…",
    still: "Two settings change and two stay the same. Only the changed ones are marked, so the request is clear.",
    opening: { kind: "demo" },
    meta: "Slide between a before and after summary to see only what changes, then describe the setting you need changed." },
  { id: "T4", slug: "troubleshooting", family: "support", theme: "sea", related: "T2",
    prep: "Give the symptom and the last working step. Leave out passwords and production records.", placeholder: "It last worked at… Since then we changed…",
    still: "Mark the last step that worked. The next step is where the problem first shows, and those two facts make a useful summary.",
    opening: { kind: "demo" },
    meta: "Mark the last step that worked and turn it into a short, useful issue summary for Electrotek technical support." },
  { id: "T5", slug: "annual", family: "support", theme: "mint", related: "T2",
    prep: "List the systems and the coverage you need.", placeholder: "Systems… Sites… Work to cover…",
    still: "A grid of systems and sites shows what you would like covered. Requested cover is only a starting point: the terms are agreed in the contract.",
    opening: { kind: "demo" },
    meta: "Mark the systems and sites you want covered in a simple grid and use it to start an annual servicing discussion." },
  { id: "TRAIN", slug: "training", family: "support", theme: "navy", related: "T1",
    prep: "Describe the roles, the equipment and the learning goal.", placeholder: "We have … operators and … engineers. They need to…",
    still: "The operator learns to load a program, run an inspection and read the result. The engineer learns to capture a good board, mark the areas to check and record the parts.",
    opening: { kind: "photo", name: "training-lab", pos: "50% 8%", shape: "wide", alt: "Trainer explaining an open inspection machine to three trainees" },
    meta: "See what operators and engineers learn about running and setting up the machines, software and connections we install." },
];

const item = (id: string): CatalogueItem | undefined => ALL_ITEMS.find(x => x.id === id);

export const SERVICES: Service[] = ROWS.map(({ slug, ...r }) => {
  const c = item(r.id);
  const name = c ? c.name : "Training for your team";
  return { ...r, lead: serviceCopy(r.id).intro, name, short: r.short ?? name, path: `${FAMILIES[r.family].base}/${slug}`, ask: c ? itemHref(c) : contactHref("training") };
});

export const service = (id: string): Service => SERVICES.find(s => s.id === id)!;
/** The page for a catalogue item or the training entry. Enquiry links stay in itemHref. */
export const detailHref = (id: string) => service(id).path;
export const servicesIn = (f: Family) => SERVICES.filter(s => s.family === f);
export const findService = (f: Family, slug: string) => SERVICES.find(s => s.family === f && s.path === `${FAMILIES[f].base}/${slug}`);
export const serviceByAsk = (topic: string, detail: string) => SERVICES.find(s => {
  const q = new URLSearchParams(s.ask.split("?")[1]);
  if (q.get("enquiry") !== topic) return false; q.delete("enquiry");
  const [k, v] = [...q.entries()][0] ?? [];
  return k ? `${k}:${v}` === detail : !detail;
});

/** What is enough to start with when there is no specification to hand. */
const START: Record<Family, string> = {
  glint: "No specification? The type of board and the fault you want to catch are enough to start.",
  nexus: "No specification? The stations you run and one question about a shift are enough to start.",
  connectivity: "No specification? The machine model and one thing you need it to report are enough to start.",
  sdk: "No specification? One sentence on what your software needs to do is enough to start.",
  engineering: "No specification? What the operator does today and where it goes wrong are enough to start.",
  support: "No specification? The system you use and what you need help with are enough to start.",
};
export const startWith = (s: Service) => START[s.family];

/** Overview lists once carried one question each. An old address such as /glint#yield-q3 now belongs to the service page. */
export function movedQuestion(hubPath: string, hash: string): string | undefined {
  const m = /^(.+)-q[1-3]$/.exec(hash);
  return m ? SERVICES.find(s => FAMILIES[s.family].hub.split("#")[0] === hubPath && s.path.endsWith(`/${m[1]}`))?.path : undefined;
}
