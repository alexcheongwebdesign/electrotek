/**
 * Button styles adapted from open-source components.
 *  - MagicLink  · Magic UI Interactive Hover Button (MIT, magicuidesign/magicui) · .et-magic .rest/.go
 *  - Dart       · Uiverse vinodjangid07/dangerous-pug-9 arrow (MIT)               · .et-dart
 *  - SweepButton· Uiverse cssbuttons-io/massive-mayfly-74 expanding circle (MIT)  · .et-sweep .circle
 * Notices: see NOTICES.txt at the project root.
 */
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { SLink } from "./SLink";
import { cn } from "@/lib/utils";

/** One native link with one label in the document. The moving copy is drawn by the stylesheet from `data-text`. */
export function MagicLink({ href, children, className }: { href: string; children: string; className?: string }) {
  return <SLink href={href} className={cn("et-magic", className)}>
    <span className="rest">{children}</span>
    <span className="go" aria-hidden="true" data-text={children}><span className="et-magic-arrow" /></span>
  </SLink>;
}

/** Trailing arrow that travels 6px when its row link is hovered or focused. */
export function Dart() {
  return <span className="et-dart" aria-hidden="true">→</span>;
}

/** Expanding-circle button. The label changes; the circle element is kept so the sweep survives. */
export function SweepButton({ children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return <button type="button" {...rest} className={cn("et-sweep", className)}>
    <span className="circle" aria-hidden="true"><span className="arrow" /></span>
    <span className="button-text">{children}</span>
  </button>;
}
