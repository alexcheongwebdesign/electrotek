import { Btn } from "@/components/site/Shell";
import { SLink } from "@/components/site/SLink";
import { Pic } from "@/components/site/Pic";
import { Head } from "@/components/template/primitives";
import { useInView } from "@/hooks/use-in-view";
import { EMAIL, OFFICES, PHONE, PHONE_HREF } from "@/lib/site";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

/** The line runs through both dates to the two offices when the section is first seen. Every entry is readable without it. */
function Timeline() {
  const [ref, seen] = useInView<HTMLOListElement>(0.35);
  return <ol ref={ref} className={cn("tline is-three", seen && "is-in")}>
    <li><strong>2017</strong><p>Electrotek began with <SLink href="/equipment-connectivity">equipment connectivity</SLink>.</p><Pic name="terminal-blocks" alt="Green terminal blocks wired inside a control cabinet" sizes="(max-width: 767px) 86vw, 420px" /></li>
    <li><strong>2018</strong><p>Custom middleware, software development, local support and training followed. See <SLink href="/engineering-integration">Engineering &amp; Integration</SLink>.</p><Pic name="planning-notes-poster" alt="Notebook with a hand-drawn flowchart beside a keyboard" sizes="(max-width: 767px) 86vw, 420px" /></li>
    <li><strong>Now</strong><p>Two offices, in Singapore and Penang. <a href="#offices">Find the nearer one</a>.</p><Pic name="board-rack" alt="Circuit boards held in a rack" sizes="(max-width: 767px) 86vw, 420px" /></li>
  </ol>;
}

export function AboutPage() {
  return <>
    <section className="open-us on-dark-focus">
      <figure className="us-photo"><Pic name="machine-wide" alt="Part of an assembly machine with its drives, sensors and wiring in view" sizes="max(100vw, 1156px)" phoneSizes="156vw" pos="62% 50%" eager /></figure>
      <div className="page-grid"><div className="us-copy"><h1 className="open-title">Engineering support in Singapore and Penang</h1>
        <p className="open-lead">Electrotek helps manufacturers connect equipment, inspect circuit boards and support installed systems.</p>
        <div className="hero-buttons is-start"><Btn href="/contact-us">Talk to Electrotek</Btn><Btn href="#offices" variant="ghost">Find an office</Btn></div></div></div>
    </section>

    <section id="who-does-what" className="tpl-section"><div className="page-grid">
      <Head title="What can Electrotek take on?" copy="Each part is agreed with you before the project starts." />
      <div className="roles">
        <div className="roles-et on-dark-focus"><dl>
          <div><dt>Equipment interfaces</dt><dd>We check what the machine can report and <SLink href="/equipment-connectivity">connect it</SLink> to the systems your team uses.</dd></div>
          <div><dt>Operator software</dt><dd>We develop or adapt the screens people work with on the line. <SLink href="/engineering-integration#board-photo">See how a board photo is found</SLink>.</dd></div>
          <div><dt>Glint AI</dt><dd>We supply, install and support <SLink href="/glint">Glint AI</SLink>: the Visual Inspection station and Nexus.</dd></div></dl></div>
        <div id="partners" className="roles-pa"><h3>Who do I call after handover?</h3>
          <p>Agree the first contact before anyone installs anything. Confirm three things with us:</p>
          <ul className="et-checks"><li>Who supplies each part</li><li>Who supports it after handover</li><li>Who your team calls first</li></ul></div>
      </div>
    </div></section>

    <section id="background" className="tpl-section"><div className="page-grid">
      <Head title="How we started" />
      <Timeline />
    </div></section>

    <Offices />
  </>;
}

function Offices() {
  const [office, setOffice] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = OFFICES.length;
  const select = (i: number) => { setOffice(i); tabs.current[i]?.focus(); };
  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowRight: (office + 1) % n, ArrowLeft: (office - 1 + n) % n, Home: 0, End: n - 1 };
    const next = map[e.key]; if (next !== undefined) { e.preventDefault(); select(next); }
  };
  return <section id="offices" className="tpl-section is-last"><div className="page-grid">
    <Head title="Our offices" copy="Tell us where your equipment is installed so we can direct your enquiry." />
    <noscript dangerouslySetInnerHTML={{ __html: "<style>.office-panel.office-hidden{display:grid!important}.office-tabs{display:none!important}</style>" }} />
    <div role="tablist" aria-label="Offices" className="office-tabs" style={{ "--i": office } as CSSProperties} onKeyDown={onKey}>
      {OFFICES.map((o, i) => <button key={o.id} ref={el => { tabs.current[i] = el; }} role="tab" type="button" id={`tab-${o.id}`} aria-controls={`office-${o.id}`} aria-selected={office === i} tabIndex={office === i ? 0 : -1} onClick={() => setOffice(i)}>{o.id === "sg" ? "Singapore" : "Penang"}<span className="sr-only"> · {o.name}</span></button>)}
    </div>
    {OFFICES.map((o, i) => <div key={o.id} id={`office-${o.id}`} role="tabpanel" aria-labelledby={`tab-${o.id}`} className={cn("office-panel", office !== i && "office-hidden")} tabIndex={office === i ? 0 : -1}>
      <address className="not-italic">{o.lines.map(l => <span key={l} className="office-address block">{l}</span>)}</address>
      <p className="office-name" aria-hidden="true">{o.name}</p>
    </div>)}
    <p className="office-direct"><span>General enquiries <a href={`mailto:${EMAIL}`}>{EMAIL}</a></span><span>Phone, both offices <a href={PHONE_HREF}>{PHONE}</a></span></p>
    <div className="et-actions"><Btn href="/contact-us">Talk to Electrotek</Btn></div>
  </div></section>;
}
