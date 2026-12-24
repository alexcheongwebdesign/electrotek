/**
 * Hands a visitor's note, and what the enquiry is for, to the enquiry form in memory only. Neither is ever placed in the
 * address, in browser storage or in a log, and only the enquiry they were meant for can pick them up, once.
 */
type Carried = { text: string; purpose: string };
let pending: (Carried & { href: string }) | null = null;
export const BOARD_EVALUATION = "Board evaluation";
export function carryNote(href: string, text: string, purpose = "") { pending = text.trim() || purpose ? { href, text: text.trim(), purpose } : null; }
export function takeNote(search: string): Carried {
  const p = pending; pending = null;
  if (!p) return { text: "", purpose: "" };
  const a = new URLSearchParams(p.href.split("?")[1]), b = new URLSearchParams(search);
  a.sort(); b.sort();
  return a.toString() === b.toString() ? { text: p.text, purpose: p.purpose } : { text: "", purpose: "" };
}
