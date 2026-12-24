import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { SLink } from "@/components/site/SLink";
import { Dart } from "@/components/site/Adapters";
import { Sparkle } from "@/components/template/primitives";
import { useReducedMotion } from "@/hooks/use-in-view";
import { detailHref } from "@/lib/services";

const LINES = [
  { q: "Which workstation had the lowest yield?", href: `${detailHref("N1")}#example` },
  { q: "Where can I check a board record?", href: `${detailHref("N3")}#example` },
  { q: "How do I schedule a report?", href: `${detailHref("N4")}#example` },
] as const;
const TYPE = 1600, ERASE = 20, HOLD = 4000;

/**
 * The original "Ask Glint" bar: each question is typed out behind a blinking cursor, held, then erased for the next one. It is one
 * link to the worked example that answers the question on show. Hover or focus lets the question finish and keeps it there, so the
 * destination cannot change under a reader. Typing waits while the bar is off screen; Pause stops it until Resume.
 */
export function AskBox() {
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  const [n, setN] = useState<number>(LINES[0].q.length); // the whole first question, as the server renders it
  const [erasing, setErasing] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const line = LINES[i]!, full = line.q.length, hold = hover || focus;

  useLayoutEffect(() => { if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setN(0); }, []);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(!!e?.isIntersecting), { threshold: .4 });
    io.observe(el); return () => io.disconnect();
  }, []);
  useEffect(() => { if (reduced) { setN(full); setErasing(false); } }, [reduced, full]);
  useEffect(() => {
    if (reduced || paused || !seen) return;
    if (hold && erasing) { setErasing(false); return; }
    if (hold && n >= full) return;
    const t = window.setTimeout(() => {
      if (!erasing && n < full) setN(n + 1);
      else if (!erasing) setErasing(true);
      else if (n > 0) setN(n - 1);
      else { setErasing(false); setI((i + 1) % LINES.length); }
    }, !erasing ? (n < full ? TYPE / full : HOLD) : n > 0 ? ERASE : 200);
    return () => window.clearTimeout(t);
  }, [n, erasing, i, full, reduced, paused, hold, seen]);

  const go = (d: number) => { const next = (i + d + LINES.length) % LINES.length; setI(next); setErasing(false); setN(reduced || paused ? LINES[next]!.q.length : 0); };
  const pause = () => { if (!paused) { setN(full); setErasing(false); } setPaused(p => !p); };
  return <div ref={box} className="ask" role="group" aria-label="Questions for Glint AI">
    <SLink href={line.href} className="ask-link" aria-label={`Ask Glint AI: ${line.q}`} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}>
      <Sparkle className="h-4 w-4" /><span className="ask-label">Ask Glint AI…</span>
      <span className="ask-text"><span className="ask-size">{LINES.map(l => <span key={l.q}>{l.q}</span>)}</span><span className="ask-type">{line.q.slice(0, n)}{!reduced && <i className="caret" />}</span></span><Dart />
    </SLink>
    <span className="ask-ctl needs-js">
      <button type="button" onClick={() => go(-1)}><ChevronLeft aria-hidden="true" /><span className="sr-only">Previous question</span></button>
      {!reduced && <button type="button" onClick={pause}>{paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}<span className="sr-only">{paused ? "Resume the questions" : "Pause the questions"}</span></button>}
      <button type="button" onClick={() => go(1)}><ChevronRight aria-hidden="true" /><span className="sr-only">Next question</span></button>
    </span>
  </div>;
}
