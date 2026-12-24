import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Pic, type PictureName } from "./Pic";
import { Beam } from "./Beam";

const NodePic = ({ name, pos }: { name: PictureName; pos?: string }) => <span className="et-node-pic"><Pic name={name} alt="" sizes="200px" pos={pos} /></span>;

type Arrow = { dir: "to-host" | "to-equipment"; label: string; dur: number; delay: number };
type Mode = "event" | "status" | "gap";
const ARROWS: Record<Mode, Arrow[]> = {
  event: [{ dir: "to-host", label: "Event report: cycle complete", dur: 480, delay: 0 }],
  status: [
    { dir: "to-equipment", label: "Request: current operating state", dur: 360, delay: 0 },
    { dir: "to-host", label: "Response: status value", dur: 360, delay: 400 },
  ],
  gap: [{ dir: "to-host", label: "Stops here: no signal to read", dur: 420, delay: 0 }],
};

/** What each end holds, in words, so the exchange reads without the beam. */
const ENDS: Record<Mode, [equipment: string, host: string]> = {
  event: ["Signal: cycle finished", "Received: cycle complete"],
  status: ["Holds its operating state", "Asks for the state"],
  gap: ["The controller offers no signal", "No event received"],
};

/** Equipment to factory host exchange. Arrows are permanent; each `play` change runs the beam once. */
export function EventDiagram({ mode, play, onReplay }: { mode: Mode; play?: number | undefined; onReplay?: () => void }) {
  const arrows = ARROWS[mode];
  const box = useRef<HTMLDivElement>(null);
  // The beam runs only once both endpoints are on screen; a request made while they are off screen waits for them.
  const [run, setRun] = useState<number | undefined>(undefined);
  useEffect(() => {
    if (play === undefined) return;
    const el = box.current; if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top >= 0 && r.bottom <= window.innerHeight) { setRun(play); return; }
    const io = new IntersectionObserver(([e]) => { if (e && e.intersectionRatio >= 0.95) { setRun(play); io.disconnect(); } }, { threshold: [0.95] });
    io.observe(el); return () => io.disconnect();
  }, [play]);
  const l0 = useRef<HTMLSpanElement>(null), l1 = useRef<HTMLSpanElement>(null);
  const lines = [l0, l1];
  return <figure className={cn("et-xchg", mode === "gap" && "is-gap")}>
    {onReplay && <div className="et-xchg-head"><span>Message exchange</span><button type="button" className="et-textbtn et-replay needs-js" onClick={onReplay}>Replay</button></div>}
    <div className="et-xchg-row" ref={box}>
      <div className={cn("et-node", mode === "event" && "is-sender")}><NodePic name="open-machine" /><strong>Equipment</strong><span className="et-node-has">{ENDS[mode][0]}</span></div>
      <div className="et-link">
        <span className="et-link-name">SECS/GEM interface</span>
        {arrows.map((a, i) => <div key={`${mode}-${i}`} className={cn("et-flow", a.dir)}>
          <span ref={lines[i]} className="et-flow-line" aria-hidden="true">{mode === "gap" && <b key={run}>×</b>}</span>
          <span className="et-flow-label">{arrows.length > 1 && <span className="et-flow-num" aria-hidden="true">{i + 1}</span>}<span className="et-flow-dir">{arrows.length > 1 ? `Step ${i + 1} · ` : ""}{a.dir === "to-host" ? "Equipment to host" : "Host to equipment"}</span>{a.label}</span>
        </div>)}
      </div>
      <div className={cn("et-node", mode === "status" && "is-sender")}><NodePic name="control-screens" pos="20% 50%" /><strong>Factory host</strong><span className="et-node-has">{ENDS[mode][1]}</span><span className="et-node-desc">The factory software that communicates with the machine</span></div>
      {run !== undefined && arrows.map((a, i) => <Beam key={`${mode}-${i}`} containerRef={box} alongRef={lines[i]!} reverse={a.dir === "to-equipment"} reach={mode === "gap" ? .46 : 1} run={run} duration={a.dur} delay={a.delay} />)}
    </div>
    <figcaption className="et-note">Available events and values depend on the equipment interface.</figcaption>
  </figure>;
}

export function SdkDiagram({ focus }: { focus?: "app" | "toolkit" | undefined } = {}) {
  return <figure className="et-sdk">
    <div className="et-sdk-row">
      <div className="et-sdk-boundary">
        <span className="et-sdk-tag">Equipment</span>
        <div className={cn("et-sdk-layer", focus === "app" && "is-focus")}><strong>Your equipment application</strong><span>Machine-specific logic your developers build</span></div>
        <div className={cn("et-sdk-layer is-sdk", focus === "toolkit" && "is-focus")}><strong>Communication toolkit</strong><span>Reusable functions for the factory interface</span></div>
      </div>
      <div className="et-sdk-link" aria-hidden="true"><span /></div>
      <div className="et-sdk-layer is-host"><strong>Factory host or data collector</strong><span>The system on the other side of the connection</span></div>
    </div>
    <figcaption className="et-note">The equipment design and factory requirement determine the connection. CIM Control Framework sits at application level: it structures the equipment application itself, not the connection.</figcaption>
  </figure>;
}
