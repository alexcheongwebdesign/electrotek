import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { reducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type Chapter = { id: string; label: string; question: string; theme: "sea" | "mint" | "navy" | "aqua"; heading: string; copy: string; action: ReactNode; media: ReactNode };
const THEME = { sea: "inspect-panel on-dark-focus", mint: "decide-panel", navy: "monitor-panel on-dark-focus", aqua: "ask-panel" };

/**
 * A stack of cards beside a numbered list. Each card holds its place under the header while the next one slides over it, and
 * the edges of the earlier cards stay in view at the top. A card taller than the window holds only once its last line has been
 * shown (see --h in journey.css), so the stack never hides anything that has not been readable first.
 *
 * A held card has no fixed place on the page, so addresses, the list and the active mark all use the still marker before it.
 */
export function Guide({ label, chapters }: { label: string; chapters: Chapter[] }) {
  const hash = useRouterState({ select: s => s.location.hash });
  const [active, setActive] = useState(0);
  const marks = useRef<(HTMLElement | null)[]>([]), cards = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const els = cards.current.filter((x): x is HTMLElement => !!x);
    let frame = 0;
    const read = () => {
      frame = 0;
      const tops = marks.current.map(m => m?.getBoundingClientRect().top ?? 0), line = window.innerHeight * .5;
      setActive(Math.max(0, tops.filter(t => t <= line).length - 1));
      // How far the next card has come over this one: 0 while it is clear, 1 when it is fully covered.
      els.forEach((el, i) => {
        const next = els[i + 1]; if (!next) return;
        const box = el.getBoundingClientRect(), over = (box.top + el.offsetHeight - next.getBoundingClientRect().top) / el.offsetHeight;
        el.style.setProperty("--over", Math.min(1, Math.max(0, over)).toFixed(3));
      });
    };
    const ask = () => { frame ||= requestAnimationFrame(read); };
    const size = new ResizeObserver(() => { els.forEach(el => el.style.setProperty("--h", `${el.offsetHeight}px`)); ask(); });
    els.forEach(el => size.observe(el));
    window.addEventListener("scroll", ask, { passive: true }); window.addEventListener("resize", ask);
    return () => { size.disconnect(); cancelAnimationFrame(frame); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, []);

  useEffect(() => {
    const n = chapters.findIndex(c => c.id === (hash || window.location.hash.slice(1))); if (n < 0) return;
    const t = window.setTimeout(() => marks.current[n]?.scrollIntoView({ block: "start" }), 60);
    return () => window.clearTimeout(t);
  }, [hash]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (i: number, calm = reducedMotion()) => marks.current[i]?.scrollIntoView({ behavior: calm ? "instant" : "smooth", block: "start" });
  /** Tabbing back into a covered card brings that card out again. */
  const uncover = (e: FocusEvent<HTMLElement>, i: number) => {
    const next = cards.current[i + 1]; if (!next || !e.target.matches(":focus-visible")) return;
    if (e.target.getBoundingClientRect().bottom > next.getBoundingClientRect().top) go(i, true);
  };

  return <div className="guide">
    <nav aria-label={label} className="guide-rail" style={{ "--n": chapters.length, "--i": active } as CSSProperties}>
      <span className="guide-mark" aria-hidden="true" />
      {chapters.map((c, i) => <button key={c.id} type="button" className={cn("guide-link", active === i && "is-on")} aria-current={active === i ? "true" : undefined} onClick={() => go(i)}>
        <span className="guide-num">0{i + 1}</span><span className="guide-label">{c.label}</span></button>)}
      <p className="guide-now" aria-hidden="true">{chapters[active]!.label}</p>
    </nav>
    <div className="guide-stack">
      {chapters.map((c, i) => [
        <span key={`${c.id}-at`} id={c.id} ref={el => { marks.current[i] = el; }} className="guide-at" style={{ "--k": i } as CSSProperties} />,
        <article key={c.id} ref={el => { cards.current[i] = el; }} className={cn("guide-card", THEME[c.theme])} style={{ "--k": i } as CSSProperties} aria-labelledby={`${c.id}-title`} onFocus={e => uncover(e, i)}>
          <div className="feature-copy-row"><div className="feature-copy"><p className="guide-q">{c.question}</p><h3 id={`${c.id}-title`}>{c.heading}</h3><p>{c.copy}</p></div>{c.action}</div>
          <div className="guide-media">{c.media}</div>
        </article>,
      ])}
    </div>
  </div>;
}
