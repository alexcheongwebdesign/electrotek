/** One real picture for each service. A missing entry fails the type check, and scripts/check-media.mjs stops the build. */
import type { PictureName } from "@/lib/pictures";
import type { ServiceId } from "@/lib/service-copy";

/** `sm`: a closer composition for phones. `tall`: a portrait composition for narrow columns. */
export type ServicePhoto = { name: PictureName; pos: string; alt: string; sm?: PictureName; tall?: PictureName };

export const SERVICE_PHOTOS: Record<ServiceId, ServicePhoto> = {
  G1: { name: "processor-board", pos: "45% 45%", alt: "Processor on a green circuit board" },
  G2: { name: "board-close-poster", pos: "50% 60%", alt: "Circuit board packed with rows of small parts" },
  G3: { name: "marked-part", pos: "70% 60%", alt: "Chip with a printed marking on a dark red circuit board" },
  G4: { name: "microscope-bench", pos: "60% 60%", alt: "Quality technician checking a board under a bench microscope" },
  N1: { name: "control-room", pos: "85% 40%", alt: "Supervisor beside a control desk with a colleague at the monitors" },
  N2: { name: "status-light", pos: "50% 60%", alt: "Signal light on a machine" },
  N3: { name: "board-rack", pos: "40% 50%", alt: "Circuit boards standing in a tray" },
  N4: { name: "team-tablet-sm", pos: "50% 40%", alt: "Colleagues looking at a tablet in a factory" },
  N5: { name: "tablet-check", pos: "30% 40%", alt: "Man reading a tablet in a workshop" },
  C1: { name: "machine-cycle-poster", pos: "50% 50%", alt: "Machine tool holding a cutter" },
  C2: { name: "material-line-wide", pos: "60% 50%", alt: "Automated line with material standing in holders", tall: "material-line" },
  C3: { name: "developer-desk-clip-poster", pos: "50% 50%", alt: "Developer typing at a desk" },
  C4: { name: "operator-panel", pos: "40% 50%", alt: "Operator touching a machine control screen" },
  C5: { name: "board-lanes-sm", pos: "50% 60%", alt: "Circuit boards in trays along a production line" },
  C6: { name: "panel-service-wide", pos: "50% 40%", alt: "Technician working behind a machine control panel", tall: "panel-service" },
  C7: { name: "open-machine", pos: "60% 60%", alt: "Assembly machine with its wiring and terminal blocks in view" },
  C8: { name: "tablet-seat", pos: "50% 60%", alt: "Engineer typing on a tablet beside shelves of parts" },
  C9: { name: "cabinet-check", pos: "70% 50%", alt: "Technician shining a light over older equipment cabinets" },
  D1: { name: "developer-desk", pos: "60% 40%", alt: "Developer writing code at a desk with two monitors" },
  D2: { name: "panel-check", pos: "50% 40%", alt: "Two engineers at an industrial machine panel", sm: "panel-check-sm" },
  D3: { name: "bench-scope", pos: "45% 45%", alt: "Digital instrument on a measurement bench" },
  D4: { name: "planning-notes-poster", pos: "80% 70%", alt: "Notebook with a hand-drawn flowchart beside a keyboard" },
  E1: { name: "app-developer-poster", pos: "100% 50%", alt: "Developer beside a screen of code" },
  E2: { name: "developer-side", pos: "60% 40%", alt: "Developer working at two screens beside a factory window", tall: "developer-side" },
  E3: { name: "part-check", pos: "70% 50%", alt: "Technician holding a small relay up to inspect it", tall: "part-check-tall" },
  E4: { name: "workshop-handover", pos: "40% 30%", alt: "Two people talking beside a laptop in a workshop", tall: "workshop-tall" },
  T1: { name: "trial-bench", pos: "50% 50%", alt: "Two engineers discussing one circuit board at a bench" },
  T2: { name: "site-walk", pos: "50% 40%", alt: "Service engineer working on a production machine" },
  T3: { name: "screen-setting", pos: "60% 50%", alt: "Technician pressing the keypad of a machine screen" },
  T4: { name: "app-check", pos: "40% 40%", alt: "Support engineer with a headset working at two screens" },
  T5: { name: "site-tablet", pos: "30% 40%", alt: "Service engineer checking the wiring inside a production machine" },
  TRAIN: { name: "training-lab", pos: "40% 30%", alt: "Trainer explaining an inspection machine to three trainees" },
};

/** Named products whose picture could be mistaken for the product itself. The enquiry form shows their name only. */
export const NAME_ONLY: readonly string[] = ["C5", "C6", "C7", "C8", "D2", "D3"];
