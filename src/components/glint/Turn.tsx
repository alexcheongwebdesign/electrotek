import { asset } from "@/lib/base";
import { useEffect, useRef, useState } from "react";
import { Pic } from "@/components/site/Pic";
import { useFrames } from "@/hooks/use-frames";

const FRAMES = 46, MOVES = "(min-width: 900px) and (prefers-reduced-motion: no-preference)";
const file = (i: number) => asset(`/media/turn/${String(i).padStart(3, "0")}.webp`);

/**
 * The enclosure from the brochure photograph. It turns into the photographed angle once, within 1.6 seconds, then turns
 * away again as the page is scrolled. Phones and reduced motion get the photographed angle as a still: see TurnStill.
 */
export function Turn() {
  const [on, setOn] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const settled = useRef(false), intro = useRef(0);
  const [canvas, frames] = useFrames(file, FRAMES, on, got => { if (got === FRAMES) play(); });
  const scrolled = () => { const r = root.current?.getBoundingClientRect(); return r ? Math.min(1, Math.max(0, -(r.top - 64) / (r.height * .85))) * (FRAMES - 1) : 0; };
  const play = () => {
    if (settled.current || intro.current) return;
    const from = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - from) / 1600), e = 1 - Math.pow(1 - t, 3);
      frames.current.draw((FRAMES - 1) * (1 - e) + scrolled() * e);
      if (t < 1) intro.current = requestAnimationFrame(step); else settled.current = true;
    };
    intro.current = requestAnimationFrame(step);
  };
  useEffect(() => {
    const m = window.matchMedia(MOVES), read = () => setOn(m.matches && !(navigator as { connection?: { saveData?: boolean } }).connection?.saveData);
    read(); m.addEventListener("change", read); return () => m.removeEventListener("change", read);
  }, []);
  useEffect(() => {
    if (!on) return;
    let raf = 0;
    const move = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (settled.current) frames.current.draw(scrolled()); }); };
    window.addEventListener("scroll", move, { passive: true });
    return () => { window.removeEventListener("scroll", move); cancelAnimationFrame(raf); cancelAnimationFrame(intro.current); intro.current = 0; settled.current = false; };
  }, [on]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={root} className="turn" aria-hidden="true">
    <div className="turn-world"><img src={file(FRAMES - 1)} width={1440} height={810} alt="" loading="lazy" /><canvas ref={canvas} width={1440} height={810} /></div>
  </div>;
}

export const TurnStill = () => <div className="turn-still"><Pic name="glint-turn" alt="Visual Inspection station: an aluminium enclosure with an operator monitor on the front and three push buttons below it" sizes="(max-width: 899px) 92vw, 600px" eager /></div>;
