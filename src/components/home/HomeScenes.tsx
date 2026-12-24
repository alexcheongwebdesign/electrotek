import { useEffect, useRef, useState } from "react";
import { Mail, Phone } from "lucide-react";
import { SLink } from "@/components/site/SLink";
import { Btn } from "@/components/site/Shell";
import { EventDiagram } from "@/components/site/Diagrams";
import { OperatorView } from "@/components/site/OperatorView";
import { Pic, type PictureName } from "@/components/site/Pic";
import { PhotoCrop, useScrollStep } from "@/components/service/kit";
import { useInView } from "@/hooks/use-in-view";
import { detailHref } from "@/lib/services";
import { EMAIL, PHONE, PHONE_HREF } from "@/lib/site";
import { cn } from "@/lib/utils";

/** The labelled cycle report. The beam passes once when the chapter is reached, then on Replay. */
export function CycleReport() {
  const [ref, seen] = useInView<HTMLDivElement>(0.4);
  const [n, setN] = useState(1);
  return <div ref={ref} className="w-full"><EventDiagram mode="event" play={seen ? n : undefined} onReplay={() => setN(x => x + 1)} /></div>;
}

/** A named standard is picked out of a short specification, then leads to its toolkit. */
export function SpecMatch() {
  const [ref, seen] = useInView<HTMLElement>(0.5);
  return <figure ref={ref} className={cn("spec spec-move", seen && "is-in")}><blockquote className="spec-paper"><span>Factory specification</span><p>The equipment shall support <mark>GEM300</mark> carrier and job functions.</p></blockquote>
    <p className="spec-answer"><span>Start with</span><strong>CIM300</strong></p></figure>;
}

/** Two displays close into one when the chapter is reached. */
export function JoinViews() {
  const [ref, seen] = useInView<HTMLElement>(0.55);
  const [joined, setJoined] = useState(true);
  useEffect(() => { setJoined(false); }, []);
  useEffect(() => { if (!seen) return; const t = window.setTimeout(() => setJoined(true), 500); return () => window.clearTimeout(t); }, [seen]);
  return <figure ref={ref} className="join-views"><OperatorView view={joined ? "proposed" : "current"} />
    <figcaption><span>Operator screen</span><button type="button" className="et-textbtn needs-js" onClick={() => setJoined(j => !j)}>{joined ? "Show two screens" : "Join the screens"}</button></figcaption></figure>;
}

/** Two different needs, kept apart: a stopped line gets a person at once, planned work gets its own page. */
export function SupportScene() {
  return <div className="support-scene"><figure><Pic name="bench-training" alt="Gloved hands loading a circuit board into a machine" sizes="(max-width: 767px) 91vw, 550px" /></figure>
    <div className="help-split"><div><h4>Something has stopped</h4>
      <div className="help-direct"><a href={PHONE_HREF}><Phone aria-hidden="true" /><span>Singapore and Penang</span><strong>{PHONE}</strong></a><a href={`mailto:${EMAIL}`}><Mail aria-hidden="true" /><span>Email</span><strong>{EMAIL}</strong></a></div>
      <p className="help-else"><SLink href={detailHref("T4")}>Describe the last step that worked</SLink></p></div>
    <div><h4>You are planning ahead</h4><p className="help-else"><SLink href={detailHref("T1")}>Plan an evaluation</SLink> or <SLink href={detailHref("TRAIN")}>arrange training</SLink></p></div></div></div>;
}

const STEPS: { t: string; d: string; name: PictureName; area: readonly [number, number, number, number]; alt: string }[] = [
  { t: "Choose a sample", d: "One board that is typical of your line.", name: "processor-board", area: [.14, .1, .68, .76], alt: "Dark circuit board with a processor and many small parts" },
  { t: "Agree what to check", d: "One visible difference, named in advance.", name: "connector-inspection-macro", area: [.16, .08, .7, .8], alt: "Cable plug held just above its socket on a board" },
  { t: "Review the result", d: "Decide together whether it is useful.", name: "microscope-bench", area: [0, 0, 1, 1], alt: "Quality technician checking a small board under a bench microscope" },
];
/** Three pictures in a row. The current step follows the scroll, or a press. */
export function SampleToDecision() {
  const ref = useRef<HTMLOListElement>(null);
  const [pick, setPick] = useState<number | null>(null);
  const scrolled = useScrollStep(ref, 3);
  const at = pick ?? scrolled;
  useEffect(() => { if (pick === null) return; const off = () => setPick(null); const t = window.setTimeout(() => window.addEventListener("scroll", off, { once: true, passive: true }), 400); return () => { window.clearTimeout(t); window.removeEventListener("scroll", off); }; }, [pick]);
  return <section id="sample" className="s2d"><div className="page-grid">
    <div className="s2d-head"><h2 className="section-title">From sample to decision</h2><Btn href={detailHref("T1")} variant="outline">Plan an evaluation</Btn></div>
    <ol ref={ref} data-at={at}>{STEPS.map((s, i) => <li key={s.t} className={cn(i <= at && "is-past", i === at && "is-on")}><button type="button" aria-current={i === at ? "step" : undefined} onClick={() => setPick(i)}>
      <PhotoCrop name={s.name} area={s.area} alt={s.alt} ratio={4 / 3} /><span className="s2d-t"><i aria-hidden="true">{i + 1}</i><strong>{s.t}</strong><span>{s.d}</span></span></button></li>)}</ol>
  </div></section>;
}
