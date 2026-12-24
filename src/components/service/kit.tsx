/** Shared parts for the worked examples on the service pages: remembered state, the frame, and a few drawn pieces. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Pic, type PictureName } from "@/components/site/Pic";
import { PICTURES } from "@/lib/pictures";
import { reducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** State of each example, per history entry, in memory for this tab only. Back restores it; a fresh visit starts clean. */
const kept = new Map<string, unknown>();

/** The note a visitor has written on a service page, for the closing enquiry button. Read when it is pressed, from memory only. */
export const keptNote = (entry: string, id: string) => (kept.get(`${entry}|${id}-note`) as { text?: string } | undefined)?.text ?? "";

export function useEntryKey() {
  return useRouterState({ select: s => { const st = s.location.state as { __TSR_key?: string; key?: string }; return st.__TSR_key ?? st.key ?? "first"; } });
}

export function useScene<T extends object>(id: string, initial: T) {
  const key = `${useEntryKey()}|${id}`;
  // Start as the server renders it, then apply this entry's state before the first paint.
  const [state, setState] = useState<T>(initial);
  const at = useRef<string | null>(null);
  const latest = useRef(state);
  useLayoutEffect(() => {
    const saved = kept.get(key) as T | undefined;
    if (saved) { latest.current = saved; setState(saved); }
    else if (at.current) kept.set(key, latest.current); // an in-page link made a new entry: carry the example over
    at.current = key;
  }, [key]);
  const set = useCallback((patch: Partial<T> | ((p: T) => Partial<T>)) => {
    const next = { ...latest.current, ...(typeof patch === "function" ? patch(latest.current) : patch) };
    latest.current = next; if (at.current) kept.set(at.current, next); setState(next);
  }, []);
  const reset = useCallback(() => set(initial), [set]); // eslint-disable-line react-hooks/exhaustive-deps
  return [state, set, reset] as const;
}

export { reducedMotion };

/** Calls `step(i)` for each step, `ms` apart. A new run stops the previous one; reduced motion goes straight to the end. */
export function useRun() {
  const timers = useRef<number[]>([]);
  const stop = useCallback(() => { timers.current.forEach(clearTimeout); timers.current = []; }, []);
  useEffect(() => stop, [stop]);
  const run = useCallback((count: number, ms: number, step: (i: number) => void) => {
    stop();
    if (reducedMotion()) { step(count - 1); return; }
    for (let i = 0; i < count; i++) timers.current.push(window.setTimeout(() => step(i), i * ms));
  }, [stop]);
  return [run, stop] as const;
}

/** Which of `n` steps the reader has scrolled to inside `ref`, or -1 before it. */
/** `pinned`: a picture that stays above the list on small screens. The step is then the first one whose heading is still below it. */
export function useScrollStep(ref: RefObject<HTMLElement | null>, n: number, off = false, pinned?: RefObject<HTMLElement | null>) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (off) return;
    let raf = 0;
    const read = () => {
      raf = 0; const el = ref.current; if (!el) return;
      const r = el.getBoundingClientRect(), H = window.innerHeight;
      const pin = pinned?.current?.getBoundingClientRect();
      if (pin && pin.left < r.right && pin.right > r.left) {
        const edge = Math.max(pin.bottom, document.querySelector(".et-header")?.getBoundingClientRect().bottom ?? 0);
        const next = [...el.children].findIndex(c => (c.querySelector("strong") ?? c).getBoundingClientRect().top >= edge);
        setStep(next < 0 ? n - 1 : next); return;
      }
      // 0 when the block's middle is at 85% of the screen, 1 when it is at 30%.
      const p = (H * .85 - (r.top + r.height / 2)) / (H * .55);
      setStep(Math.min(n - 1, Math.max(0, Math.floor(p * n))));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read(); window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [ref, n, off, pinned]);
  return step;
}

export function Scene({ title, hint, controls, status, onReset, children, className, extra }: {
  title: string; hint?: ReactNode; controls?: ReactNode; status: ReactNode; onReset: () => void; children: ReactNode; className?: string; extra?: ReactNode;
}) {
  return <div className={cn("scene", className)}>
    <div className="scene-head"><div><h2>{title}</h2>{hint && <p>{hint}</p>}</div></div>
    <div className="scene-controls needs-js">{controls}<button type="button" className="scene-reset" onClick={onReset}>Reset</button></div>
    <div className="scene-stage">{children}</div>
    <p className="scene-status" role="status">{status}</p>
    {extra && <div className="scene-extra">{extra}</div>}
  </div>;
}

/** One choice out of a few, as native buttons with a highlight that slides to the chosen one. */
export function Seg<K extends string>({ label, value, options, onPick }: { label: string; value: K | null; options: readonly (readonly [K, string])[]; onPick: (k: K) => void }) {
  const i = options.findIndex(o => o[0] === value);
  return <div className="seg" role="group" aria-label={label} style={{ "--n": options.length, "--i": Math.max(0, i) } as CSSProperties}>
    <span className={cn("seg-mark", i < 0 && "is-off")} aria-hidden="true" />
    {options.map(([k, l]) => <button key={k} type="button" aria-pressed={value === k} onClick={() => onPick(k)}>{l}</button>)}
  </div>;
}

export const Btn2 = ({ onClick, children, pressed, disabled }: { onClick: () => void; children: ReactNode; pressed?: boolean; disabled?: boolean }) =>
  <button type="button" className="scene-btn" disabled={disabled} onClick={onClick} {...(pressed === undefined ? {} : { "aria-pressed": pressed })}>{children}</button>;

/** A connection between two boxes: across on wide screens, downwards on phones. `run` changes send one pulse along it. */
export function Wire({ run = 0, ms = 400, delay = 0, rev, state = "idle", label }: { run?: number; ms?: number; delay?: number; rev?: boolean; state?: "idle" | "on" | "cut"; label?: string | undefined }) {
  return <span className={cn("wire", rev && "is-rev", `is-${state}`)} style={{ "--ms": `${ms}ms`, "--dl": `${delay}ms` } as CSSProperties}>
    {label && <em>{label}</em>}
    <span className="wire-line" aria-hidden="true">{run > 0 && <i key={run} className="wire-pulse" />}{state === "cut" && <b>×</b>}</span>
  </span>;
}

/** A labelled box in a diagram. `value` appears once whatever feeds it has arrived. */
export function Box({ kind, title, value, on, bad, wait = 0, children, className }: { kind?: string; title: string; value?: ReactNode; on?: boolean; bad?: boolean; wait?: number; children?: ReactNode; className?: string }) {
  return <div className={cn("dbox", on && "is-on", bad && "is-bad", className)} style={{ "--wait": `${wait}ms` } as CSSProperties}>
    {kind && <span className="dbox-kind">{kind}</span>}<strong>{title}</strong>{value !== undefined && <span className="dbox-value">{value}</span>}{children}
  </div>;
}

/** A part of a photograph. The chosen area (fractions of the picture) is centred and always covers the frame; without `ratio` the frame takes the area's shape. `at` is the frame's drawn width. */
export function PhotoCrop({ name, area, alt, ratio, at = ["92vw", "466px"], children, className }: { name: PictureName; area: readonly [number, number, number, number]; alt: string; ratio?: number; at?: readonly [phone: string, wide: string]; children?: ReactNode; className?: string }) {
  const { w, h } = PICTURES[name], [x, y, cw, ch] = area, r = ratio ?? (cw * w) / (ch * h), tall = r * h / w; // picture height, as a share of the frame, at 100% width
  const k = Math.max(1 / cw, 1 / tall);
  const put = (c: number, size: number) => Math.min(0, Math.max(1 - size, .5 - c * size)) * 100;
  return <span className={cn("pcrop", className)} style={{ aspectRatio: r }}>
    <Pic name={name} alt={alt} sizes={`(max-width: 767px) calc(${at[0]} * ${k.toFixed(2)}), calc(${at[1]} * ${k.toFixed(2)})`} style={{ width: `${k * 100}%`, left: `${put(x + cw / 2, k)}%`, top: `${put(y + ch / 2, k * tall)}%` }} />{children}
  </span>;
}

/**
 * A labelled track between two ends: across on wide screens, down on phones. Each new `run` sends one named packet along
 * it. The packet rests where it stopped, so the result can be read without the movement: at the far end, or at the break.
 */
export function Track({ run = 0, packet, label, state, rev, ms = 480, delay = 0, className }: { run?: number; packet: string; label: ReactNode; state: "idle" | "on" | "cut"; rev?: boolean; ms?: number; delay?: number; className?: string }) {
  return <div className={cn("trk", `is-${state}`, rev && "is-rev", className)} style={{ "--ms": `${ms}ms`, "--dl": `${delay}ms` } as CSSProperties}>
    <span className="trk-label">{label}</span>
    <span className="trk-road"><i className="trk-line" aria-hidden="true" />{state === "cut" && <b className="trk-stop" aria-hidden="true">×</b>}{state !== "idle" && <span key={run} className={cn("trk-packet", run > 0 && "is-sent")}>{packet}</span>}</span>
  </div>;
}

/** Shared between an example and the note beside the enquiry link. */
export type NoteApi = { add: (line: string) => void };
