import { asset } from "@/lib/base";
import { useState, type ReactNode } from "react";
import { SLink } from "@/components/site/SLink";
import { Dart } from "@/components/site/Adapters";
import { Pic } from "@/components/site/Pic";
import { service } from "@/lib/services";
import { cn } from "@/lib/utils";

const TILES: { id: string; face: string; caption: string; about: string; title: string; copy: string; media: ReactNode }[] = [
  { id: "G3", face: "face-sea", caption: "Read a chip marking", about: "About the marking", title: "Can the marking be read?", copy: "Visual Inspection reads printed text and barcodes as part of the board inspection, so the result can be linked to that board.",
    media: <Pic name="marked-part" alt="Chip with a printed marking on a dark red circuit board" sizes="(max-width: 767px) max(95vw, 428px), 830px" pos="70% 60%" /> },
  { id: "C4", face: "face-mint", caption: "Check a machine signal", about: "About the signal light", title: "What does the machine already say?", copy: "A PLC or industrial PC may already hold the value another system needs. Start with the interface it has.",
    media: <Pic name="status-light" alt="Red and amber signal light on a machine" sizes="(max-width: 767px) 95vw, 600px" pos="50% 62%" /> },
  { id: "N1", face: "face-navy", caption: "Compare four workstations", about: "About the yield chart", title: "Which workstation needs a closer look?", copy: "Compare the same dates across workstations before you look for a cause.",
    media: <img src={asset("/images/yield-chart-detail.webp")} width={1244} height={406} loading="lazy" alt="Nexus chart, 15 to 18 October: three machines stay above 85%, one runs below 70%" className="is-chart" /> },
];

/** Three of the original preview boxes. The face appears on hover, keyboard focus or a tap; the caption and link never leave. */
export function Closer() {
  const [open, setOpen] = useState<string | null>(null);
  return <section id="closer" className="closer"><div className="page-grid">
    <h2 className="section-title">A closer look at the line</h2>
    <ul className="closer-grid">{TILES.map(t => { const s = service(t.id), on = open === t.id; return <li key={t.id} className={cn("closer-tile", t.face, on && "is-revealed")}>
      <div className="closer-pic">
        <div className="closer-shot">{t.media}</div>
        <div className="closer-face"><h3>{t.title}</h3><p>{t.copy}</p></div>
        <button type="button" className="closer-more needs-js" aria-expanded={on} onClick={() => setOpen(on ? null : t.id)}>{on ? "Show the picture" : t.about}</button>
      </div>
      <div className="closer-cap on-dark-focus"><span>{t.caption}</span><SLink href={s.path}>Explore {s.name}<Dart /></SLink></div>
    </li>; })}</ul>
  </div></section>;
}
