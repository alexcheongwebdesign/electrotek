import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Btn } from "./Shell";
import { SLink } from "./SLink";
import { keptNote, useEntryKey } from "@/components/service/kit";
import { carryNote } from "@/lib/enquiry-note";
import { GLINT_NEXUS } from "@/lib/catalogue";
import { nextStep } from "@/lib/next-step";
import { cn } from "@/lib/utils";

const NEXUS_ANCHORS = new Set(["nexus", ...GLINT_NEXUS.map(x => x.anchor), "feature-monitor", "feature-ask"]);

/** Board traces that climb from the horizon. x is where a trace starts; jog and top say where it turns and ends. */
const TRACES: [x: number, jog: number, turn: number, top: number][] = [
  [40, 0, 0, 250], [104, 36, 420, 150], [168, 0, 0, 340], [226, -40, 470, 90], [300, 0, 0, 200], [352, 44, 380, 60], [430, 0, 0, 400], [486, -34, 460, 210], [560, 0, 0, 470],
  [1440, 0, 0, 300], [1382, -38, 430, 120], [1318, 0, 0, 380], [1262, 42, 450, 180], [1190, 0, 0, 70], [1132, -46, 400, 260], [1060, 0, 0, 430], [1000, 34, 480, 160], [930, 0, 0, 500],
];
const line = ([x, jog, turn, top]: (typeof TRACES)[number]) => (jog ? `M${x} 620V${turn}l${jog} ${-Math.abs(jog)}V${top}` : `M${x} 620V${top}`);

/**
 * The close of every page: the question that fits the page, one enquiry button, and the lit edge of a board behind it. One light
 * runs along one trace to the button when the panel comes into view; a few short signals follow it for under five seconds.
 */
export function Horizon() {
  const path = useRouterState({ select: s => s.location.pathname }), key = useEntryKey();
  const hash = useRouterState({ select: s => s.location.hash }), picked = useRouterState({ select: s => !!(s.location.state as unknown as { nx?: string }).nx });
  const [nexus, setNexus] = useState(false); // the server can't see an address after #, so it is read once the page is live
  useEffect(() => { const h = hash || window.location.hash.slice(1); setNexus(picked || NEXUS_ANCHORS.has(h)); }, [hash, picked, path]);
  const n = nextStep(path, nexus);
  const root = useRef<HTMLElement>(null), [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = root.current; if (!el) return;
    setSeen(false);
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: .55 });
    io.observe(el); return () => io.disconnect();
  }, [path]);
  const press = (e: MouseEvent) => {
    if (n.href.startsWith("#")) {
      const form = document.getElementById(n.href.slice(1)); if (!form) return;
      e.preventDefault(); form.scrollIntoView({ block: "start" });
      form.querySelector<HTMLElement>("textarea, input:not([type=hidden]), button")?.focus({ preventScroll: true }); return;
    }
    carryNote(n.href, n.service ? keptNote(key, n.service.id) : "", n.purpose);
  };
  return <section ref={root} id="next-step" className={cn("hz on-dark-focus", seen && "is-lit")} aria-labelledby="next-step-title">
    <div className="hz-sky" aria-hidden="true">
      <svg viewBox="0 0 1480 620" preserveAspectRatio="xMidYMax slice">{TRACES.map((t, i) => <g key={t[0]}><path d={line(t)} /><circle cx={t[0] + t[1]} cy={t[3] - 5} r="5" />
        {i % 3 === 0 && <path className="hz-tick" pathLength={100} d={line(t)} style={{ animationDelay: `${700 + (i % 5) * 260}ms` }} />}</g>)}</svg>
      <span className="hz-glow" /><span className="hz-planet" />
    </div>
    <div className="page-grid hz-say">
      <h2 id="next-step-title">{n.title}</h2>
      {n.copy && <p>{n.copy}</p>}
      <div className="hz-do"><SLink href={n.href} className="enq" data-et-enquire="" onClick={press}><span>{n.label}</span><i className="enq-go" aria-hidden="true"><i /><b>→</b></i></SLink>
        {n.also && <Btn href={n.also.href} variant="ghost">{n.also.label}</Btn>}</div>
      <svg className="hz-run" viewBox="0 0 240 200" aria-hidden="true"><path d="M40 284V118l60-60h20V10" pathLength={100} /><path className="hz-light" d="M40 284V118l60-60h20V10" pathLength={100} /><circle cx="120" cy="8" r="5" /></svg>
    </div>
  </section>;
}
