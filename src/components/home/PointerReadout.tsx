import { useEffect, useRef } from "react";

/**
 * The live X and Y of the pointer beside the visitor's own arrow, on the homepage only. It is decoration: hidden from assistive
 * technology, never stored, absent on touch and with reduced motion, and out of the way over controls, links and selected text.
 */
export function PointerReadout() {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = el.current!, m = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const [bx, by] = [...box.querySelectorAll("b")] as [HTMLElement, HTMLElement];
    let raf = 0, x = 0, y = 0, over: Element | null = null, inside = false;
    const draw = () => {
      raf = 0;
      over = inside ? document.elementFromPoint(x, y) : null;
      const busy = !over || !!over.closest("a, button, input, textarea, select, label, summary, [role=slider], [draggable=true], dialog") || !!window.getSelection()?.toString();
      box.classList.toggle("is-on", !busy);
      if (busy) return;
      const w = 104, h = 44, left = x + 20 + w > window.innerWidth ? x - 16 - w : x + 20, top = y + 18 + h > window.innerHeight ? y - 12 - h : y + 18;
      box.style.transform = `translate3d(${left}px, ${top}px, 0)`;
      box.classList.toggle("is-left", left < x);
      const pic = !!over!.closest("picture, img, video, figure, .hstage, .band-photo, h1, h2, h3, p");
      box.classList.toggle("on-pic", pic);
      box.classList.toggle("on-light", !pic && !over!.closest(".on-dark-focus, .text-on-dark, .et-header, .et-footer, .inspect-panel, .monitor-panel"));
      bx.textContent = `${Math.round(x)}PX`; by.textContent = `${Math.round(y)}PX`;
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; x = e.clientX; y = e.clientY; inside = true; ask(); };
    const out = () => { inside = false; ask(); };
    const start = () => {
      stop(); if (!m.matches) return;
      window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("scroll", ask, { passive: true });
      document.documentElement.addEventListener("pointerleave", out); document.addEventListener("selectionchange", ask);
    };
    const stop = () => {
      cancelAnimationFrame(raf); raf = 0; box.classList.remove("is-on");
      window.removeEventListener("pointermove", move); window.removeEventListener("scroll", ask);
      document.documentElement.removeEventListener("pointerleave", out); document.removeEventListener("selectionchange", ask);
    };
    start(); m.addEventListener("change", start);
    return () => { stop(); m.removeEventListener("change", start); };
  }, []);
  return <div ref={el} className="xy" aria-hidden="true"><span>X: <b>0PX</b></span><span>Y: <b>0PX</b></span></div>;
}
