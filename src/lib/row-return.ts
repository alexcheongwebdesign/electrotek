/**
 * Back and Forward to an overview list. The browser and the router restore the scroll position; this adds keyboard focus
 * on the link that was followed and, only when its row is not in view, brings the row below the sticky header.
 * Each history entry remembers its own row. Only the row's id and link address are kept, never anything a visitor typed.
 */
import type { AnyRouter } from "@tanstack/react-router";

type Left = { row: string; href: string };
const STORE = "et-rows";
const read = (): Record<string, Left> => { try { return JSON.parse(sessionStorage.getItem(STORE) ?? "{}") as Record<string, Left>; } catch { return {}; } };
const write = (all: Record<string, Left>) => { try { sessionStorage.setItem(STORE, JSON.stringify(all)); } catch { /* storage is optional */ } };
const entry = () => { const s = window.history.state as { __TSR_key?: string; key?: string } | null; return s?.__TSR_key ?? s?.key ?? "first"; };

/** Move focus to the page's main heading, as for any newly opened page. */
export function focusHeading() {
  const h1 = document.querySelector<HTMLElement>("main h1");
  if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
}
/** True when this history entry was left through a row, so that row takes focus instead of the heading. */
export const returningToRow = () => Boolean(read()[entry()]);

export function rememberRows(router: AnyRouter) {
  document.addEventListener("click", e => {
    const link = (e.target as Element | null)?.closest?.("a[href]"); if (!link) return;
    const row = link.closest<HTMLElement>("[data-row]"), all = read(), key = entry();
    if (row) all[key] = { row: row.dataset["row"]!, href: link.getAttribute("href")! };
    else if (all[key]) delete all[key]; else return;
    write(all);
  }, true);
  router.subscribe("onRendered", ({ pathChanged }) => {
    if (!pathChanged) return;
    const was = read()[entry()]; if (!was) return;
    requestAnimationFrame(() => {
      const row = document.querySelector(`[data-row="${CSS.escape(was.row)}"]`);
      const link = [...(row?.querySelectorAll<HTMLAnchorElement>("a[href]") ?? [])].find(a => a.getAttribute("href") === was.href && a.tabIndex >= 0);
      if (!row || !link) { focusHeading(); return; }
      link.focus({ preventScroll: true });
      const r = link.getBoundingClientRect(), head = document.querySelector(".et-header")?.getBoundingClientRect().bottom ?? 0;
      if (r.top < Math.max(0, head) - 4 || r.bottom > window.innerHeight + 4) link.scrollIntoView({ block: "center", behavior: "instant" });
    });
  });
}
