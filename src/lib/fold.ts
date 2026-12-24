/**
 * Opens and closes a native details element with its answer growing to its own height. The browser still owns the open state, the
 * keyboard and the address, so without script, or with reduced motion, the same control opens at once.
 */
import type { MouseEvent } from "react";
import { reducedMotion } from "./motion";

const OPEN_MS = 220, CLOSE_MS = 170, EASE = "cubic-bezier(.2, .7, .2, 1)";
const moving = new WeakMap<HTMLDetailsElement, Animation>();

/** Put this on the summary. The element after the summary is the part that grows, so it carries no padding or margin itself. */
export function foldClick(e: MouseEvent<HTMLElement>) {
  const box = e.currentTarget.parentElement as HTMLDetailsElement, body = e.currentTarget.nextElementSibling as HTMLElement | null;
  const closing = box.open && !box.hasAttribute("data-closing");
  if (closing && body?.contains(document.activeElement)) e.currentTarget.focus({ preventScroll: true });
  if (!body || reducedMotion() || typeof body.animate !== "function") return;
  e.preventDefault();
  const from = box.open ? body.getBoundingClientRect().height : 0; // where a reversal picks up
  moving.get(box)?.cancel();
  box.open = true; box.toggleAttribute("data-closing", closing);
  const to = closing ? 0 : body.scrollHeight;
  const run = body.animate({ height: [`${from}px`, `${to}px`], opacity: [closing ? 1 : from ? 1 : 0, closing ? 0 : 1] }, { duration: closing ? CLOSE_MS : OPEN_MS, easing: EASE });
  body.style.overflow = "clip"; moving.set(box, run);
  // Afterwards the height is the browser's again, so wrapping, zoom and rotation all fit the answer.
  const done = () => { if (moving.get(box) !== run) return; moving.delete(box); body.style.overflow = ""; if (closing) box.open = false; box.removeAttribute("data-closing"); };
  run.onfinish = done; run.oncancel = done;
}
