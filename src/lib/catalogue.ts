/**
 * The public catalogue. Pages, the contact form and its allowlist all read from here.
 */

export type Topic = "glint" | "nexus" | "connectivity" | "sdk" | "engineering" | "evaluation" | "support" | "training" | "general";
export type ContextParam = "service" | "product" | "standard" | "scope";

export type CatalogueItem = {
  id: string;
  /** Visible public name. */
  name: string;
  /** Permanent section id on its page. */
  anchor: string;
  /** Visible buyer copy. */
  copy: string;
  topic: Topic;
  /** Query key and value carried to the contact form. Absent for T1 (its own topic). */
  param?: ContextParam;
  key?: string;
  /** Message prompt shown on the contact form when this item is selected. */
  prompt?: string;
};

const it = (x: CatalogueItem) => x;

export const GLINT_INSPECTION = [
  it({ id: "G1", name: "Machine Vision Inspection", anchor: "inspection", topic: "glint", param: "service", key: "machine-vision", copy: "Capture an assembled board under controlled light and compare it with a known-good example." }),
  it({ id: "G2", name: "PCB Defect Detection", anchor: "defects", topic: "glint", param: "service", key: "pcb-defects", copy: "Flag visible differences such as solder joining adjacent contacts or an unexpected empty component position." }),
  it({ id: "G3", name: "OCR and Barcode Inspection", anchor: "ocr-barcode", topic: "glint", param: "service", key: "ocr-barcode", copy: "Read a printed marking or barcode as part of the board inspection. Bring the marking you need checked." }),
  it({ id: "G4", name: "Inspection Review and Rework", anchor: "rework", topic: "glint", param: "service", key: "review-rework", copy: "Review a flagged area at the station or offline and use the inspection result to guide rework." }),
];

export const GLINT_NEXUS = [
  it({ id: "N1", name: "Yield and Shift Analytics", anchor: "yield", topic: "nexus", param: "service", key: "yield-shift", copy: "Compare yield across a shift and see which workstation changed." }),
  it({ id: "N2", name: "Defect Alerts", anchor: "alerts", topic: "nexus", param: "service", key: "defect-alerts", copy: "Review alerts for failures or an increase in a defect. Identify which condition should prompt a closer look." }),
  it({ id: "N3", name: "Inspection Traceability", anchor: "traceability", topic: "nexus", param: "service", key: "traceability", copy: "Look up the inspection result for a particular board. Agree which board identifier connects it to that record." }),
  it({ id: "N4", name: "Automated Reporting", anchor: "reporting", topic: "nexus", param: "service", key: "reporting", copy: "Prepare an inspection summary on demand or schedule a report for the next shift." }),
  it({ id: "N5", name: "AI Production Assistant", anchor: "assistant", topic: "nexus", param: "service", key: "assistant", copy: "Ask a question about the inspection data, then check the relevant figures in Nexus." }),
];

export const CONNECTIVITY = [
  it({ id: "C1", name: "SECS/GEM Integration", anchor: "secs-gem", topic: "connectivity", param: "service", key: "secs-gem", copy: "Identify the events and status values the equipment needs to exchange with the factory host." }),
  it({ id: "C2", name: "GEM300 Integration", anchor: "gem300", topic: "connectivity", param: "service", key: "gem300", copy: "Map the specified carrier, substrate and job functions to the way the equipment processes material." }),
  it({ id: "C3", name: "EDA / Interface A Integration", anchor: "eda-interface-a", topic: "connectivity", param: "service", key: "eda-interface-a", copy: "Define which equipment data a collection system needs and which equipment model and collection requirements apply." }),
  it({ id: "C4", name: "PLC/PC-Based Equipment Connectivity", anchor: "plc-pc", topic: "connectivity", param: "service", key: "plc-pc", copy: "Identify the PLC or industrial PC and the interface it already exposes. Describe the signal or value the receiving system needs." }),
  it({ id: "C5", name: "Host Controller Plus (Customized Solution)", anchor: "host-controller-plus", topic: "connectivity", param: "service", key: "host-controller-plus", copy: "Have a requirement for Host Controller Plus? Tell us which equipment interfaces and host-side exchanges are involved." }),
  it({ id: "C6", name: "Gem Converter Plus (Customized Solution)", anchor: "gem-converter-plus", topic: "connectivity", param: "service", key: "gem-converter-plus", copy: "Describe the existing equipment interface and the GEM exchange the customer expects. We’ll review the conversion requirement." }),
  it({ id: "C7", name: "GEM300 Converter (Customized Solution)", anchor: "gem300-converter", topic: "connectivity", param: "service", key: "gem300-converter", copy: "List the GEM300 functions in the customer specification and what the equipment currently provides. We’ll review the gap." }),
  it({ id: "C8", name: "Equipment Gem Controller (Customized Solution)", anchor: "equipment-gem-controller", topic: "connectivity", param: "service", key: "equipment-gem-controller", copy: "Tell us the machine model and the controller requirement you need to discuss." }),
  it({ id: "C9", name: "Legacy Connectivity", anchor: "legacy", topic: "connectivity", param: "service", key: "legacy", copy: "Start with the interface on the installed machine. We’ll review which available events or data can be used for the requested connection." }),
];

export const SDKS = [
  it({ id: "D1", name: "CIMConnect", anchor: "cimconnect", topic: "sdk", param: "product", key: "cimconnect", copy: "Build SECS/GEM communication into an equipment application. Start with an event the host needs to receive." }),
  it({ id: "D2", name: "CIM300", anchor: "cim300", topic: "sdk", param: "product", key: "cim300", copy: "Implement GEM300 behaviour for the carrier, substrate or job scenarios specified by the factory." }),
  it({ id: "D3", name: "CIMPortal Plus", anchor: "cimportal-plus", topic: "sdk", param: "product", key: "cimportal-plus", copy: "Build an EDA / Interface A interface for equipment data collection." }),
  it({ id: "D4", name: "CIM Control Framework", anchor: "cim-control-framework", topic: "sdk", param: "product", key: "cim-control-framework", copy: "Structure an equipment control application around functions such as alarms, recipes and operator screens." }),
];

/** SDK requirements (the guide on /software-development-kits). URL key stays `standard`. */
export const SDK_REQUIREMENTS = [
  { key: "secs-gem", name: "SECS/GEM", hint: "Our application must report equipment events or status.", result: "Start with CIMConnect. Which event or status value must your equipment report?", detail: "cimconnect", prompt: "Which event or status must the machine report?" },
  { key: "gem300", name: "GEM300", hint: "The factory names carrier, substrate or job functions.", result: "Explore CIM300. List the carrier, substrate or job functions in your specification.", detail: "cim300", prompt: "Which carrier, substrate or job functions are required?" },
  { key: "eda-interface-a", name: "EDA / Interface A", hint: "A collection system needs equipment data.", result: "Explore CIMPortal Plus. What data must the collection system receive?", detail: "cimportal-plus", prompt: "What data must the collection system receive?" },
  { key: "equipment-control", name: "Equipment application structure", hint: "We are building the application that runs the machine.", result: "Explore CIM Control Framework. Which application functions are you building?", detail: "cim-control-framework", prompt: "Which application functions are you building?" },
  { key: "unsure", name: "I’m unsure", hint: "We have a specification but need help reading it.", result: "Describe the machine and the result you need. A short summary of the specification is enough to start.", detail: "checklist", prompt: "Paste a short excerpt or describe the machine and the result you need." },
] as const;

export const ENGINEERING = [
  it({ id: "E1", name: "Equipment Application Development", anchor: "applications", topic: "engineering", param: "scope", key: "applications", copy: "Develop or adapt the operator workflow in an equipment application. Specify one task the operator must complete." }),
  it({ id: "E2", name: "Custom Middleware Development", anchor: "middleware", topic: "engineering", param: "scope", key: "middleware", copy: "Pass an agreed piece of information between applications. Define the trigger, destination and exception." }),
  it({ id: "E3", name: "Hardware and Software Integration", anchor: "hardware", topic: "engineering", param: "scope", key: "hardware", copy: "Connect a device and its interface to existing software. Define what must happen when the device returns no value." }),
  it({ id: "E4", name: "Turnkey Project Implementation", anchor: "turnkey", topic: "engineering", param: "scope", key: "turnkey", copy: "Agree the project boundary, delivery responsibilities, installation and acceptance checks for a complete implementation." }),
];

export const SUPPORT = [
  it({ id: "T1", name: "Proof of Concept and Evaluation", anchor: "evaluation", topic: "evaluation", copy: "Agree a focused question, a representative example and how the result will be judged before committing to a wider project." }),
  it({ id: "T2", name: "On-Site Support", anchor: "on-site", topic: "support", param: "service", key: "on-site", copy: "Tell us where the equipment is installed, what needs attention and which site access or timing limits apply.", prompt: "Where is the equipment and what task needs attention?" }),
  it({ id: "T3", name: "System Configuration", anchor: "configuration", topic: "support", param: "service", key: "configuration", copy: "Identify the product, version and setting you want to change. Describe the expected behaviour.", prompt: "Which product and setting are you working with?" }),
  it({ id: "T4", name: "Troubleshooting and Software Maintenance", anchor: "troubleshooting", topic: "support", param: "service", key: "troubleshooting", copy: "Tell us what changed, when it started and the last step that worked. Include the affected application and version if known.", prompt: "What changed, and when did you last see it work?" }),
  it({ id: "T5", name: "Annual Servicing Contracts", anchor: "annual", topic: "support", param: "service", key: "annual", copy: "List the systems, sites and service needs you want covered. We’ll discuss the scope of an annual agreement.", prompt: "Which systems, sites and service needs should the agreement cover?" }),
];

export const ALL_ITEMS: CatalogueItem[] = [...GLINT_INSPECTION, ...GLINT_NEXUS, ...CONNECTIVITY, ...SDKS, ...ENGINEERING, ...SUPPORT];

/** The deliberate enquiry link for a catalogue item. */
export function itemHref(x: CatalogueItem) {
  const p = new URLSearchParams({ enquiry: x.topic });
  if (x.param && x.key) p.set(x.param, x.key);
  return `/contact-us?${p.toString()}`;
}
