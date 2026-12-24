import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export type Choice = { id: string; label: ReactNode; sub?: string; theme: "sea" | "mint" | "navy" | "aqua"; body: ReactNode; aliases?: string[] };
const THEME = { sea: "inspect-panel on-dark-focus", mint: "decide-panel", navy: "monitor-panel on-dark-focus", aqua: "ask-panel" };
const PHONE = "(max-width: 767px)";

/**
 * The original numbered guide, showing one answer at a time. `side` keeps the numbered list beside the panel (Home);
 * `top` puts the questions in a row above it (Nexus). On phones every label stays in reach and the answer opens
 * directly under its own label. The choice lives in this history entry under `stateKey`, so Back restores it and a
 * fresh visit starts on the first. In the `top` layout the panel is only as tall as the open answer. Hidden answers stay in the page, so addresses and no-script visits still work.
 */
export function Choices({ label, items, stateKey, layout = "side", numbered = true }: { label: string; items: Choice[]; stateKey: string; layout?: "side" | "top"; numbered?: boolean }) {
  const navigate = useNavigate();
  const hash = useRouterState({ select: s => s.location.hash });
  const entry = useRouterState({ select: s => (s.location.state as unknown as Record<string, string | undefined>)[stateKey] });
  const find = (h: string | undefined) => items.findIndex(c => c.id === h || !!(h && c.aliases?.includes(h)));
  // Always start on the first answer, as the server renders it, then apply this visit's choice before the first paint.
  const [active, setActive] = useState(0);
  const [still, setStill] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const was = useRef(0); // height before a press, so a question row above the panel can ease to its new height

  useLayoutEffect(() => { const n = entry ? find(entry) : find(hash || window.location.hash.slice(1)); if (n >= 0) setActive(n); }, [entry, hash]); // eslint-disable-line react-hooks/exhaustive-deps
  // An address that names an answer opens it, then brings its question below the header.
  useEffect(() => {
    if (entry) return;
    const n = find(hash || window.location.hash.slice(1)); if (n < 0) return;
    const t = window.setTimeout(() => (window.matchMedia(PHONE).matches ? buttons.current[n] : layout === "side" ? root.current?.closest("section") : root.current)?.scrollIntoView({ block: "start" }), 60);
    return () => window.clearTimeout(t);
  }, [hash, entry]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const el = root.current, from = was.current; was.current = 0;
    if (!el || !from || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = el.offsetHeight; if (to === from) return;
    const clip = "inset(-8px -8px 0 -8px)";
    el.animate([{ height: `${from}px`, clipPath: clip }, { height: `${to}px`, clipPath: clip }], { duration: 220, easing: "ease-out" });
  }, [active]);

  const choose = (i: number) => {
    if (i === active) return;
    was.current = layout === "top" && !window.matchMedia(PHONE).matches ? root.current?.offsetHeight ?? 0 : 0;
    const btn = buttons.current[i]; const top = btn?.getBoundingClientRect().top ?? 0;
    setStill(false); setActive(i);
    void navigate({ to: ".", search: true, hash: true, replace: true, resetScroll: false, hashScrollIntoView: false,
      state: ((prev: Record<string, unknown>) => ({ ...prev, [stateKey]: items[i]!.id })) as never });
    // On phones the answer above closes as this one opens: hold the pressed label still while the heights change.
    if (btn && window.matchMedia(PHONE).matches) {
      const end = performance.now() + 260;
      const hold = () => { const d = btn.getBoundingClientRect().top - top; if (Math.abs(d) > .5) window.scrollBy({ top: d, behavior: "instant" }); if (performance.now() < end) requestAnimationFrame(hold); };
      requestAnimationFrame(hold);
    }
  };

  return <div ref={root} className={cn("choices", `is-${layout}`, still && "is-still")} role="group" aria-label={label} style={{ "--n": items.length, "--i": active } as CSSProperties}>
    <noscript dangerouslySetInnerHTML={{ __html: "<style>.choices{display:block!important}.choice-tab,.choice-mark{display:none!important}.choice-panel{display:block!important;position:static!important;visibility:visible!important;opacity:1!important;margin-bottom:20px}</style>" }} />
    <span className="choice-mark" aria-hidden="true" />
    {items.map((c, i) => {
      const on = active === i;
      return [
        <button key={`${c.id}-t`} ref={el => { buttons.current[i] = el; }} type="button" className={cn("choice-tab", on && "is-on")} style={{ "--k": i } as CSSProperties} aria-expanded={on} aria-controls={c.id} onClick={() => choose(i)}>
          {numbered && <span className="choice-num" aria-hidden="true">0{i + 1}</span>}<span className="choice-label">{c.label}{c.sub && <small>{c.sub}</small>}</span><span className="choice-chev" aria-hidden="true" />
        </button>,
        <div key={c.id} id={c.id} className={cn("choice-panel", on && "is-on")}><div className="choice-clip"><div className={cn("choice-body", THEME[c.theme])}>{c.body}</div></div></div>,
      ];
    })}
  </div>;
}
