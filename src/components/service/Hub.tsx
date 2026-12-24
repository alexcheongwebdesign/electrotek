/** Ways from a hub to its service pages. Every item has one link that says what the service does, and a direct enquiry beside it. */
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { SLink } from "@/components/site/SLink";
import { Dart } from "@/components/site/Adapters";
import { ALL_ITEMS } from "@/lib/catalogue";
import { serviceCopy, type ServiceId } from "@/lib/service-copy";
import { SERVICE_PHOTOS } from "@/lib/service-photos";
import { service } from "@/lib/services";
import { cn } from "@/lib/utils";
import { Art } from "./Art";
import { OldQuestion } from "./Asks";
import { useScrollStep } from "./kit";

/** The full catalogue name where the list uses a shorter one, for people who hear the link. */
const fullName = (id: string) => { const s = service(id), row = serviceCopy(id).row; return s.name === row ? null : <span className="sr-only">, {s.name}</span>; };

/** The one link to a service: its name with an arrow, and what it does in a sentence. */
export function GoLink({ id, as: H = "h3" }: { id: string; as?: "h3" | "h4" }) {
  const { row, line } = serviceCopy(id), words = row.split(" "), last = words.pop(); // the arrow stays with the last word
  return <SLink href={service(id).path} className="go"><H>{words.map(w => `${w} `).join("")}<span className="whitespace-nowrap">{last}{"\u00A0"}<Dart /></span>{fullName(id)}</H><span className="go-line">{line}</span></SLink>;
}
export const AskLink = ({ id }: { id: string }) => <SLink href={service(id).ask} className="go-ask">Ask about this<span className="sr-only">: {service(id).name}</span></SLink>;

/** One line of a service directory. The row keeps the service's own address, such as #legacy. */
export function ServiceRow({ id }: { id: string }) {
  const anchor = ALL_ITEMS.find(x => x.id === id)!.anchor;
  return <li id={anchor} data-row={anchor} className="srow"><OldQuestion id={id} /><GoLink id={id} as="h4" /><AskLink id={id} /></li>;
}

const TILE_SIZES = { mosaic: "(max-width: 899px) max(95vw, 345px), 830px", zigzag: "(max-width: 767px) max(95vw, 345px), (max-width: 899px) 850px, 720px", shelf: "(max-width: 899px) max(95vw, 345px), 830px", ledger: "(max-width: 899px) max(95vw, 345px), 360px" };

/** `skip`: an item whose anchor already names a section of the page. `layout`: mosaic (Glint), zigzag (SDKs), ledger (Engineering), shelf (Support). */
export function ServiceTiles({ ids, layout, skip }: { ids: string[]; layout: "mosaic" | "zigzag" | "ledger" | "shelf"; skip?: string }) {
  return <ul className={cn("stiles", `is-${layout}`)}>{ids.map(id => { const s = service(id), c = ALL_ITEMS.find(x => x.id === id);
    const anchor = c?.anchor ?? "training-page";
    return <li key={id} id={id === skip ? undefined : c?.anchor} data-row={anchor} className={cn("stile", layout === "ledger" && SERVICE_PHOTOS[id as ServiceId].tall && "has-tall")}>
      <SLink href={s.path} className="stile-pic" tabIndex={-1} aria-hidden="true"><Art id={id} decorative tall={layout === "ledger"} stackedAt={899} sizes={TILE_SIZES[layout]} /></SLink>
      <div className="stile-copy"><OldQuestion id={id} /><GoLink id={id} /><AskLink id={id} /></div></li>; })}</ul>;
}

/** A sequence that lights up as it is scrolled through, or when a step is pressed. */
export function FollowSteps({ steps, label, className }: { steps: { t: string; d: string; media: ReactNode }[]; label: string; className?: string }) {
  const ref = useRef<HTMLOListElement>(null);
  const [pick, setPick] = useState<number | null>(null);
  const scrolled = useScrollStep(ref, steps.length, pick !== null);
  const at = pick ?? scrolled;
  return <ol ref={ref} className={cn("follow", className)} aria-label={label} style={{ "--n": steps.length, "--i": at } as CSSProperties}>{steps.map((s, i) => <li key={s.t} className={cn(i <= at && "is-past", i === at && "is-on")}>
    <button type="button" aria-current={i === at ? "step" : undefined} onClick={() => setPick(i)}><span className="follow-pic">{s.media}</span><span className="follow-t"><i aria-hidden="true">{i + 1}</i><strong>{s.t}</strong><span>{s.d}</span></span></button></li>)}</ol>;
}
