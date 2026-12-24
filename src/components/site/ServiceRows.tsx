import type { ReactNode } from "react";
import { itemHref, type CatalogueItem } from "@/lib/catalogue";
import { TextLink } from "./Shell";
import { cn } from "@/lib/utils";

/**
 * Confirmed catalogue rows: visible name, short buyer copy and one uniquely named enquiry link.
 * Each row carries its permanent id unless the page gives that id to an enclosing section.
 */
export function ServiceRows({ items, skipIds = [], action = "Ask about", extra, className, headingLevel = 3, rowClass, linkText }: {
  items: CatalogueItem[]; skipIds?: string[]; action?: string; className?: string; rowClass?: (item: CatalogueItem) => string | false | undefined; linkText?: (item: CatalogueItem) => string | undefined;
  extra?: (item: CatalogueItem) => ReactNode; headingLevel?: 3 | 4;
}) {
  const H = headingLevel === 3 ? "h3" : "h4";
  return <ul className={cn("et-svc", className)}>
    {items.map(x => <li key={x.id} id={skipIds.includes(x.anchor) ? undefined : x.anchor} className={cn("et-svc-row", rowClass?.(x))}>
      <div className="et-svc-text">
        <H className="et-svc-name">{x.name}</H>
        <p>{x.copy}</p>
        {extra?.(x)}
      </div>
      <TextLink href={itemHref(x)} className="card-link">{linkText?.(x) ?? `${action} ${x.name}`}</TextLink>
    </li>)}
  </ul>;
}
