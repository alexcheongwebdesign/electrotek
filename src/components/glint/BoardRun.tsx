import { asset } from "@/lib/base";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Pic, type PictureName } from "@/components/site/Pic";
import { useFrames } from "@/hooks/use-frames";
import { useTry } from "@/hooks/use-try";
import { cn } from "@/lib/utils";

const COUNT = 130, LIVE = "(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)";
const file = (i: number) => asset(`/media/board-run/${String(i).padStart(3, "0")}.webp`);

/** Scroll progress to footage. The footage waits under the camera while the check, the result and the review are explained. */
const TRACK: [p: number, frame: number][] = [[0, 0], [.02, 0], [.18, 12], [.22, 12], [.4, 64], [.8, 64], [.98, 129], [1, 129]];
const between = (track: readonly (readonly number[])[], x: number, col: number) => {
  const i = track.findIndex(t => t[0]! >= x); if (i <= 0) return (i < 0 ? track.at(-1)! : track[0]!)[col]!;
  const a = track[i - 1]!, b = track[i]!; return a[col]! + (b[col]! - a[col]!) * ((x - a[0]!) / (b[0]! - a[0]! || 1));
};
/** Where each stage has settled, for the step buttons. */
const REST = [.12, .395, .5, .7, 1];

/** Labels that ride on the machine: frame, x and y in the picture, followed as the camera moves. */
const PINS: { t: string; from: number; to: number; at: [frame: number, x: number, y: number][] }[] = [
  { t: "The board triggers the check", from: .05, to: .25, at: [[0, .54, .59], [6, .523, .6], [12, .513, .6], [20, .5, .61], [28, .43, .64]] },
  { t: "Camera and ring light", from: .27, to: .44, at: [[12, .64, .35], [20, .637, .33], [28, .633, .3], [35, .628, .26], [45, .628, .235], [55, .628, .205], [64, .625, .195]] },
  { t: "The marked area", from: .44, to: .8, at: [[64, .594, .625]] },
  { t: "Out on the conveyor", from: .93, to: 1.1, at: [[100, .86, .33], [129, .815, .365]] },
];

const RING = <svg viewBox="0 0 860 573" aria-hidden="true"><ellipse cx="430" cy="304" rx="112" ry="92" pathLength={1} /></svg>;
type Stage = { t: string; d: string; still: PictureName; alt: string; more?: ReactNode };
const STAGES: Stage[] = [
  { t: "The board arrives", d: "A signal from the line starts the check. An operator can also start it by hand.", still: "run-1", alt: "A circuit board on a conveyor, about to enter an inspection station" },
  { t: "The camera takes its picture", d: "Every board gets the same light. Engineers prepared three things first:", still: "run-2", alt: "The board under a camera and a ring light inside the station",
    more: <ul className="run-prep"><li>A picture of a good board</li><li>The areas to check</li><li>The parts expected there</li></ul> },
  { t: "The marked area is compared", d: "The software compares that area with the good board and marks what looks different.", still: "run-4", alt: "Close view of the board under the ring light",
    more: <div className="run-pair"><figure><Pic name="joint-reference" alt="A row of soldered contacts, each one separate" sizes="(max-width: 899px) 46vw, 230px" /><figcaption>Good board</figcaption></figure><figure className="is-found"><Pic name="joint-found" alt="The same contacts with solder joining two of them, ringed" sizes="(max-width: 899px) 46vw, 230px" />{RING}<figcaption>This board</figcaption></figure></div> },
  { t: "A person checks the result", d: "The station records a possible defect first. A reviewer then looks at the marked joint and decides what to do.", still: "joint-found", alt: "Close view of solder joining two contacts, the joint the reviewer looks at" },
  { t: "The record keeps both", d: "The first result stays in the record, with the reviewer’s decision beside it.", still: "run-5", alt: "The board leaving the station on the conveyor",
    more: <Link to="/glint" hash="challenge" state={{ found: true } as never} className="run-yours">Review the joint yourself<span className="et-dart is-down" aria-hidden="true">↓</span></Link> },
];
const RECORD = [["Start", "Line signal"], ["Picture", "Saved"], ["Area checked", "Marked joint"], ["Station result", "Possible defect"], ["Review", "Held for rework"]] as const;

/**
 * One board from arrival to record. Wide screens keep the machine in place and move it with the scroll, forwards and back.
 * Phones, reduced motion and visits without script get the same five stages as pictures in reading order.
 * `?try=steps` shows the same frames without the scroll distance, moved by the step buttons only.
 */
export function BoardRun() {
  const steps = useTry("steps");
  const [live, setLive] = useState(false), [near, setNear] = useState(false), [at, setAt] = useState(0);
  const root = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), p = useRef(0), glide = useRef(0);
  const [canvas, frames] = useFrames(file, COUNT, live && near);

  const show = (x: number) => {
    p.current = x; const f = between(TRACK, x, 1), el = stage.current; if (!el) return;
    frames.current.draw(f);
    const close = Math.min(1, Math.max(0, (x - .4) / .12)) * Math.min(1, Math.max(0, (.86 - x) / .08));
    el.style.setProperty("--p", x.toFixed(4)); el.style.setProperty("--zoom", (1 + close * .1).toFixed(4));
    el.style.setProperty("--sweep", Math.max(0, 1 - Math.abs(x - .395) / .055).toFixed(3));
    el.querySelectorAll<HTMLElement>(".run-pin").forEach((n, i) => {
      const pin = PINS[i]!, on = x >= pin.from && x < pin.to;
      n.classList.toggle("is-on", on); n.style.left = `${between(pin.at, f, 1) * 100}%`; n.style.top = `${between(pin.at, f, 2) * 100}%`;
    });
    setAt(Math.min(4, Math.floor(x * 5 + 1e-6)));
  };
  const travel = () => { const r = root.current!.getBoundingClientRect(), s = stage.current!; return { r, top: parseFloat(getComputedStyle(s).top) || 0, len: r.height - s.offsetHeight }; };

  useEffect(() => {
    const m = window.matchMedia(LIVE), read = () => setLive(m.matches && !(navigator as { connection?: { saveData?: boolean } }).connection?.saveData);
    read(); m.addEventListener("change", read);
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "150% 0px" });
    if (root.current) io.observe(root.current);
    return () => { m.removeEventListener("change", read); io.disconnect(); };
  }, []);
  useEffect(() => {
    if (!live) return;
    if (steps) { show(REST[0]!); return () => cancelAnimationFrame(glide.current); }
    let raf = 0;
    const read = () => { raf = 0; const { r, top, len } = travel(); show(Math.min(1, Math.max(0, (top - r.top) / Math.max(1, len)))); };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read(); window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [live, steps, near]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (i: number) => {
    const to = REST[i]!;
    if (!steps) { const { r, top, len } = travel(); window.scrollTo({ top: window.scrollY + r.top - top + to * len, behavior: "smooth" }); return; }
    cancelAnimationFrame(glide.current);
    const from = p.current, t0 = performance.now(), ms = 900;
    const step = (now: number) => { const t = Math.min(1, (now - t0) / ms); show(from + (to - from) * (1 - Math.pow(1 - t, 3))); if (t < 1) glide.current = requestAnimationFrame(step); };
    glide.current = requestAnimationFrame(step);
  };

  return <div ref={root} className={cn("run", steps && "is-steps")} data-at={at} style={{ "--at": at } as CSSProperties}>
    <div ref={stage} className="run-stage on-dark-focus">
      <div className="run-world" aria-hidden="true">
        <img src={file(0)} width={1600} height={900} alt="" loading="lazy" /><canvas ref={canvas} width={1600} height={900} /><span className="run-sweep" />
        {PINS.map(x => <span key={x.t} className="run-pin"><i /><b>{x.t}</b></span>)}
      </div>
      <div className="run-say">
        <h2 className="section-title">What happens when a board reaches the station?</h2>
        <a href="#challenge" className="run-skip">Skip the five steps</a>
        <ol className="run-steps">{STAGES.map((s, i) => <li key={s.t} className={cn(i === at && "is-on")}>
          <figure className="run-still"><Pic name={s.still} alt={s.alt} sizes="(max-width: 899px) 92vw, 1px" /></figure>
          <div className="run-card"><h3><i aria-hidden="true">{i + 1}</i>{s.t}</h3><p>{s.d}</p>{s.more}</div></li>)}</ol>
        <div className="run-record"><p>Inspection record<span>Board B-014</span></p>
          <dl>{RECORD.map(([k, v], i) => <div key={k} className={cn(i <= at && "is-in", i === at && "is-new")}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
      </div>
      <nav className="run-nav" aria-label="Five steps of an inspection">
        <button type="button" disabled={at === 0} onClick={() => go(at - 1)}><ChevronUp aria-hidden="true" /><span className="sr-only">Previous step</span></button>
        {STAGES.map((s, i) => <button key={s.t} type="button" className="run-dot" aria-current={i === at ? "step" : undefined} onClick={() => go(i)}><span aria-hidden="true">{i + 1}</span><span className="sr-only">{s.t}</span></button>)}
        <button type="button" disabled={at === 4} onClick={() => go(at + 1)}><ChevronDown aria-hidden="true" /><span className="sr-only">Next step</span></button>
      </nav>
    </div>
  </div>;
}
