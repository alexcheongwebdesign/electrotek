/**
 * Directional beam, ported from Magic UI Animated Beam (MIT, magicuidesign/magicui,
 * apps/www/registry/magicui/animated-beam.tsx, checked 21 Dec 2026). Same idea: a faint base
 * path plus a gradient stroke whose gradient travels along the path. Changes for Electrotek:
 * no "motion" dependency (requestAnimationFrame instead), a single run per `run` change
 * (no looping preset), the path follows one element's long axis, and the previous pass is
 * cancelled immediately when a new one starts. Reduced motion: nothing travels.
 */
import { useEffect, useId, useRef, useState, type RefObject } from "react";

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

export function Beam({ containerRef, alongRef, reverse = false, reach = 1, run, duration = 480, delay = 0 }: {
  containerRef: RefObject<HTMLElement | null>; alongRef: RefObject<HTMLElement | null>;
  reverse?: boolean; /** How far along the line the light gets, from 0 to 1. */ reach?: number; run: number; duration?: number; delay?: number;
}) {
  const id = useId().replace(/:/g, "");
  const [geo, setGeo] = useState({ w: 0, h: 0, x1: 0, y1: 0, x2: 0, y2: 0 });
  const grad = useRef<SVGLinearGradientElement>(null);
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    const update = () => {
      const c = containerRef.current, a = alongRef.current; if (!c || !a) return;
      const cr = c.getBoundingClientRect(), r = a.getBoundingClientRect();
      const horizontal = r.width >= r.height;
      let x1, y1, x2, y2;
      if (horizontal) { y1 = y2 = r.top - cr.top + r.height / 2; x1 = r.left - cr.left; x2 = r.right - cr.left; }
      else { x1 = x2 = r.left - cr.left + r.width / 2; y1 = r.top - cr.top; y2 = r.bottom - cr.top; }
      if (reverse) [x1, x2, y1, y2] = [x2, x1, y2, y1];
      x2 = x1 + (x2 - x1) * reach; y2 = y1 + (y2 - y1) * reach;
      setGeo({ w: cr.width, h: cr.height, x1, y1, x2, y2 });
    };
    update();
    const ro = new ResizeObserver(update);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [containerRef, alongRef, reverse, reach]);

  useEffect(() => {
    const g = grad.current, p = path.current; if (!g || !p || run === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { x1, y1, x2, y2 } = geo;
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len, band = Math.max(40, len * 0.35);
    let raf = 0; const t0 = performance.now() + delay;
    p.style.opacity = "0";
    const frame = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - t0) / duration));
      if (now >= t0) {
        const head = -band + (len + band) * easeOutExpo(t);
        g.setAttribute("x1", String(x1 + ux * head)); g.setAttribute("y1", String(y1 + uy * head));
        g.setAttribute("x2", String(x1 + ux * (head + band))); g.setAttribute("y2", String(y1 + uy * (head + band)));
        p.style.opacity = t >= 1 ? "0" : "1";
      }
      if (t < 1) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); p.style.opacity = "0"; }; // a new run or switch stops this pass at once
  }, [run, geo, duration, delay]);

  if (!geo.w) return null;
  const d = `M ${geo.x1},${geo.y1} L ${geo.x2},${geo.y2}`;
  return <svg aria-hidden="true" className="et-beam" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`} fill="none">
    <path ref={path} d={d} stroke={`url(#${id})`} strokeWidth={4} strokeLinecap="round" style={{ opacity: 0 }} />
    <defs>
      <linearGradient ref={grad} id={id} gradientUnits="userSpaceOnUse" x1={geo.x1} y1={geo.y1} x2={geo.x1} y2={geo.y1}>
        <stop stopColor="#32BEAF" stopOpacity="0" />
        <stop offset="0.6" stopColor="#7ee3d7" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>
    </defs>
  </svg>;
}
