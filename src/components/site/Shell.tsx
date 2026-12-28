import { asset } from "@/lib/base";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Menu, X } from "lucide-react";
import { useRouterState } from "@tanstack/react-router";
import { EMAIL, GLINT_PARTS, OFFERINGS, OFFICES, PHONE, PHONE_HREF, SUPPORT_SHORTCUT, isOpen } from "@/lib/site";
import { Horizon } from "./Horizon";
import { SLink } from "./SLink";
import { foldClick } from "@/lib/fold";
import { servicesIn, type Family } from "@/lib/services";
import { cn } from "@/lib/utils";

const logoWhite = asset("/images/02-electrotek-logo-white.png");

export function Btn({ href, children, variant = "primary", className, onClick }: { href: string; children: ReactNode; variant?: "primary" | "ghost" | "outline"; className?: string; onClick?: () => void }) {
  return <SLink href={href} {...(onClick ? { onClick } : {})} className={cn("et-btn", `et-btn-${variant}`, className)}>{children}</SLink>;
}

export function TextLink({ href, children, light, className }: { href: string; children: ReactNode; light?: boolean; className?: string }) {
  // The arrow stays on the line of the last word.
  const cut = typeof children === "string" ? children.lastIndexOf(" ") + 1 : 0;
  const arrow = <span aria-hidden="true" className="et-dart">→</span>;
  return <SLink href={href} className={cn("et-textlink", light && "is-light", className)}>{typeof children === "string" ? <>{children.slice(0, cut)}<span className="whitespace-nowrap">{children.slice(cut)}{arrow}</span></> : <>{children}{arrow}</>}</SLink>;
}

/** The pages under each of the five capabilities, grouped as the hub groups them. Only one family is ever open. */
const GROUPS: Record<string, [label: string, family: Family][]> = {
  glint: [["Visual Inspection", "glint"], ["Nexus", "nexus"]], connectivity: [["Equipment Connectivity", "connectivity"]], sdk: [["Cimetrix SDKs", "sdk"]],
  engineering: [["Engineering & Integration", "engineering"]], training: [["Training & Technical Support", "support"]],
};
const SubLinks = ({ slug, onPick }: { slug: string; onPick: () => void }) => <>{GROUPS[slug]!.map(([label, fam], _, all) => <div key={fam} className="et-subgroup">
  {all.length > 1 && <p>{label}</p>}<ul>{servicesIn(fam).map(s => <li key={s.id}><SLink href={s.path} onClick={onPick}>{s.name}</SLink></li>)}</ul></div>)}</>;

/** Glint AI has two equal parts, so its row links to both without being opened first. */
const Parts = ({ slug, onPick }: { slug: string; onPick: () => void }) => slug === "glint" ? <ul className="et-parts">{GLINT_PARTS.map(p => <li key={p.href}><SLink href={p.href} onClick={onPick}>{p.name}</SLink></li>)}</ul> : null;

function CapabilitiesMenu() {
  const [open, setOpen] = useState(false);
  const [fam, setFam] = useState<string | null>(null);
  const root = useRef<HTMLLIElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
  }, [open]);
  return <li ref={root} className="et-cap-menu" onBlur={e => { if (!root.current?.contains(e.relatedTarget as Node)) setOpen(false); }}>
    <noscript dangerouslySetInnerHTML={{ __html: `<style>.et-js-only{display:none!important}</style><a class="et-navlink" href="${asset("/")}#capabilities">Capabilities</a>` }} />
    <button ref={btn} type="button" className="et-navlink et-js-only" aria-expanded={open} aria-controls={id} onClick={() => { setFam(null); setOpen(o => !o); }}>
      Capabilities<ChevronDown aria-hidden="true" className={cn("et-chev", open && "is-open")} />
    </button>
    <div id={id} className={cn("et-cap-panel", open && "is-open")} hidden={!open}>
      <ul>
        {OFFERINGS.map(o => <li key={o.slug} className={cn("et-fam", fam === o.slug && "is-open")}><div><SLink href={o.href} onClick={() => setOpen(false)}><strong>{o.name}</strong><span>{o.short}</span></SLink>
          <button type="button" aria-expanded={fam === o.slug} aria-controls={`${id}-${o.slug}`} onClick={() => setFam(f => f === o.slug ? null : o.slug)}><ChevronDown aria-hidden="true" /><span className="sr-only">Pages under {o.name}</span></button></div>
          <Parts slug={o.slug} onPick={() => setOpen(false)} />
          <div id={`${id}-${o.slug}`} className="et-fam-sub" hidden={fam !== o.slug}><SubLinks slug={o.slug} onPick={() => setOpen(false)} /></div></li>)}
        <li className="et-cap-help"><SLink href={SUPPORT_SHORTCUT.href} onClick={() => setOpen(false)}><strong>{SUPPORT_SHORTCUT.name}</strong></SLink></li>
      </ul>
    </div>
  </li>;
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [fam, setFam] = useState<string | null>(null);
  const famRef = useRef<HTMLDivElement>(null);
  const pathname = useRouterState({ select: s => s.location.pathname });
  const menuBtn = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { if (!open) setFam(null); }, [open]);
  const enter = (slug: string) => { setFam(slug); requestAnimationFrame(() => famRef.current?.querySelector("button")?.focus()); };
  const back = () => { const was = fam; setFam(null); requestAnimationFrame(() => document.getElementById(`mm-${was}`)?.focus()); };
  useEffect(() => {
    if (!open) return;
    // Escape and outside interaction close the list; Escape returns focus to the opener.
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); menuBtn.current?.focus(); } };
    const onDoc = (e: PointerEvent) => { if (!headerRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDoc);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDoc); };
  }, [open]);
  const cur = (p: string) => (pathname === p ? { "aria-current": "page" as const } : {});
  return <header className="et-header on-dark-focus" ref={headerRef}>
    <a href="#main" className="et-skip">Skip to content</a>
    <nav aria-label="Main" className="page-grid et-nav">
      <SLink href="/" className="et-logo"><img src={logoWhite} alt="Electrotek home" width={1920} height={350} /></SLink>
      <ul className="et-nav-list">
        <li><SLink href="/glint" className="et-navlink" {...cur("/glint")}>Glint AI</SLink></li>
        <CapabilitiesMenu />
        <li><SLink href="/#why-electrotek" className="et-navlink">Why Electrotek</SLink></li>
        <li><SLink href="/about-us" className="et-navlink" {...cur("/about-us")}>About Us</SLink></li>
      </ul>
      <div className="et-nav-end">
        <Btn href="/contact-us" className="et-nav-cta">Talk to an engineer</Btn>
        <SLink href="/contact-us" className="et-navlink et-mobile-only" {...cur("/contact-us")}>Contact</SLink>
        <noscript dangerouslySetInnerHTML={{ __html: `<a class="et-navlink et-mobile-only" href="${asset("/")}#capabilities">Capabilities</a>` }} />
        <button ref={menuBtn} type="button" className="et-menu-btn et-mobile-only et-js-only" aria-expanded={open} aria-controls="et-mobile-menu" onClick={() => setOpen(o => !o)}>
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}<span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        </button>
      </div>
    </nav>
    <div id="et-mobile-menu" className={cn("et-mobile-menu", open && "is-open")} hidden={!open}>
      {fam ? <div ref={famRef} className="page-grid et-mm-fam">
        <button type="button" className="et-mm-back" onClick={back}><ChevronLeft aria-hidden="true" />All capabilities</button>
        {(o => <SLink href={o.href} className="et-mm-hub" onClick={() => setOpen(false)}>{o.name}<span>Overview</span></SLink>)(OFFERINGS.find(o => o.slug === fam)!)}
        <SubLinks slug={fam} onPick={() => setOpen(false)} />
      </div> : <ul className="page-grid">
        {OFFERINGS.map(o => <li key={o.slug} className="et-mm-row"><SLink href={o.href} onClick={() => setOpen(false)}><strong>{o.name}</strong><span>{o.short}</span></SLink>
          <button id={`mm-${o.slug}`} type="button" onClick={() => enter(o.slug)}><ChevronRight aria-hidden="true" /><span className="sr-only">Pages under {o.name}</span></button><Parts slug={o.slug} onPick={() => setOpen(false)} /></li>)}
        <li><SLink href={SUPPORT_SHORTCUT.href} onClick={() => setOpen(false)}>{SUPPORT_SHORTCUT.name}</SLink></li>
        <li className="et-mm-sep"><SLink href="/#why-electrotek" onClick={() => setOpen(false)}>Why Electrotek</SLink></li>
        <li><SLink href="/about-us" onClick={() => setOpen(false)}>About Us</SLink></li>
      </ul>}
    </div>
  </header>;
}

export function Footer() {
  return <footer id="contact" className="et-footer on-dark-focus">
    <div className="page-grid et-footer-grid">
      <div>
        <img src={logoWhite} alt="Electrotek" width={1920} height={350} loading="lazy" className="et-footer-logo" />
        <p className="et-signoff">Bridging Automation With Intelligence</p>
        <p>Equipment connectivity, AI PCB inspection and engineering support from Singapore and Penang.</p>
      </div>
      <div>
        <h2 className="et-footer-h">Capabilities</h2>
        <ul>
          {OFFERINGS.map(o => <li key={o.slug}><SLink href={o.href}>{o.name}</SLink>{o.slug === "glint" && <ul className="et-footer-parts">{GLINT_PARTS.map(p => <li key={p.href}><SLink href={p.href}>{p.name}</SLink></li>)}</ul>}</li>)}
        </ul>
      </div>
      <div>
        <h2 className="et-footer-h">Company</h2>
        <ul>
          <li><SLink href="/about-us">About Electrotek</SLink></li>
          <li><SLink href="/#why-electrotek">Why Electrotek</SLink></li>
          <li><SLink href="/training-support#support">Support for installed systems</SLink></li>
          <li><SLink href="/contact-us">Contact us</SLink></li>
        </ul>
      </div>
      <div>
        <h2 className="et-footer-h">Offices</h2>
        {OFFICES.map(o => <address key={o.id}><strong>{o.name}</strong><span className="et-footer-addr"><br />{o.lines.join(", ")}</span></address>)}
        <p className="et-footer-addr-link"><SLink href="/about-us#offices">Office addresses</SLink></p>
        <p className="et-footer-direct">Singapore and Penang enquiries<br /><a href={`mailto:${EMAIL}`}>{EMAIL}</a><br /><a href={PHONE_HREF}>{PHONE}</a></p>
      </div>
    </div>
    <div className="page-grid et-footer-base"><p>© 2026 Electrotek.</p></div>
  </footer>;
}

function InProgress() {
  return <section className="wip on-dark-focus"><div className="page-grid"><h1 className="open-title">Alex is working on <span className="wip-end">it<i>.</i><i>.</i><i>.</i></span></h1>
    <div className="hero-buttons"><Btn href="/">Home</Btn><Btn href="/glint" variant="ghost">Glint AI</Btn><Btn href="/equipment-connectivity" variant="ghost">Equipment Connectivity</Btn><Btn href="/software-development-kits" variant="ghost">Cimetrix SDKs</Btn></div></div></section>;
}

export function Page({ children }: { children: ReactNode }) {
  const open = useRouterState({ select: s => isOpen(s.location.pathname) });
  if (!open) return <><Header /><main id="main" tabIndex={-1}><InProgress /></main><Footer /></>;
  return <><Header /><main id="main" tabIndex={-1}>{children}</main><Horizon /><Footer /></>;
}

/** Plus and minus on a native details element. The answer grows to its own height. */
export function Disclosure({ summary, children, className, id }: { summary: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return <details className={cn("et-disc", className)} id={id}>
    <summary onClick={foldClick}><span>{summary}</span><span className="et-pm" aria-hidden="true" /></summary>
    <div><div className="et-disc-body">{children}</div></div>
  </details>;
}

export function Faqs({ items }: { items: { q: string; a: ReactNode }[] }) {
  return <div className="et-faqs">{items.map(i => <Disclosure key={i.q} summary={i.q}><p>{i.a}</p></Disclosure>)}</div>;
}
