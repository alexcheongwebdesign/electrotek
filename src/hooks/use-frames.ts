import { useEffect, useRef } from "react";

/**
 * A run of pictures drawn on a canvas. The files load coarse first, so an early scroll already has something close to show,
 * and are decoded off the main thread a few at a time. Nothing loads until `on`.
 */
export function useFrames(path: (i: number) => string, count: number, on: boolean, onReady?: (loaded: number) => void) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const api = useRef({ draw: (_: number) => {} });
  const ready = useRef(onReady); ready.current = onReady;
  useEffect(() => {
    if (!on) return;
    const ctx = canvas.current?.getContext("2d", { alpha: false }); if (!ctx) return;
    const stop = new AbortController(), files: (Blob | undefined)[] = [], live = new Map<number, ImageBitmap>(), asked = new Set<number>();
    const KEEP = 22;
    let want = 0, shown = -1, got = 0;
    const paint = () => {
      let best = -1;
      live.forEach((_, k) => { if (best < 0 || Math.abs(k - want) < Math.abs(best - want)) best = k; });
      if (best >= 0 && best !== shown) { ctx.drawImage(live.get(best)!, 0, 0, ctx.canvas.width, ctx.canvas.height); shown = best; ctx.canvas.dataset["frame"] = String(best); }
    };
    const decode = (k: number) => {
      const f = files[k]; if (!f || live.has(k) || asked.has(k)) return;
      asked.add(k);
      createImageBitmap(f).then(b => {
        asked.delete(k); if (stop.signal.aborted) { b.close(); return; }
        live.set(k, b);
        if (live.size > KEEP) { const far = [...live.keys()].sort((a, c) => Math.abs(c - want) - Math.abs(a - want))[0]!; live.get(far)!.close(); live.delete(far); }
        paint();
      }).catch(() => asked.delete(k));
    };
    const near = () => { let k = -1; files.forEach((f, i) => { if (f && (k < 0 || Math.abs(i - want) < Math.abs(k - want))) k = i; }); if (k >= 0) decode(k); for (let d = 1; d < 6; d++) { decode(want + d); decode(want - d); } };
    api.current.draw = k => { const next = Math.max(0, Math.min(count - 1, Math.round(k))); if (next === want && shown === next) return; want = next; near(); paint(); };
    const order: number[] = [];
    for (const step of [16, 4, 1]) for (let i = 0; i < count; i += step) if (!order.includes(i)) order.push(i);
    if (!order.includes(count - 1)) order.push(count - 1);
    const next = async (): Promise<void> => {
      const k = order.shift(); if (k === undefined || stop.signal.aborted) return;
      try { const r = await fetch(path(k), { signal: stop.signal, priority: "low" }); if (r.ok) { files[k] = await r.blob(); got++; if (Math.abs(k - want) < 17) near(); ready.current?.(got); } } catch { /* the still behind the canvas stays */ }
      return next();
    };
    for (let i = 0; i < 6; i++) void next();
    return () => { stop.abort(); live.forEach(b => b.close()); live.clear(); api.current.draw = () => {}; };
  }, [on, count]); // eslint-disable-line react-hooks/exhaustive-deps
  return [canvas, api] as const;
}
