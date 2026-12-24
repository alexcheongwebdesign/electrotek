/** Building blocks shared by every page. */
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Sparkle({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("h-3.5 w-3.5 shrink-0 fill-spark", className)}>
    <path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0z" />
  </svg>;
}

/** The questions people ask before they enquire. The enquiry itself follows in the shared closing panel. */
export function LastQuestions({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section id={id} className="lastq"><div className="page-grid"><h2 className="section-title">{title}</h2>{children}</div></section>;
}

/** Section heading used on the pale surface. */
export function Head({ title, copy, id }: { title: ReactNode; copy?: ReactNode; id?: string }) {
  return <div className="sec-head"><h2 id={id} className="section-title">{title}</h2>{copy && <p>{copy}</p>}</div>;
}
