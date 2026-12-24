import { useState, type ReactNode } from "react";
import { Btn, Disclosure, Faqs } from "@/components/site/Shell";
import { SLink } from "@/components/site/SLink";
import { ClipPlayer } from "@/components/site/ClipPlayer";
import { Pic } from "@/components/site/Pic";
import { EventDiagram } from "@/components/site/Diagrams";
import { Art } from "@/components/service/Art";
import { OldQuestion, useMovedQuestion } from "@/components/service/Asks";
import { AskLink, GoLink, ServiceRow } from "@/components/service/Hub";
import { useTry } from "@/hooks/use-try";
import { ALL_ITEMS } from "@/lib/catalogue";
import { contactHref } from "@/lib/site";
import { Head, LastQuestions } from "@/components/template/primitives";
import { cn } from "@/lib/utils";

const ENQ = contactHref("connectivity");
const MODES = {
  event: { label: "A finished cycle", text: "The machine reports that its cycle is complete, and the factory host receives that event." },
  gap: { label: "Signal unavailable", text: "The factory software can’t receive an event the machine never provides, so the message stops at the interface." },
  status: { label: "The machine’s status", text: "The host asks for the operating state. The machine returns the available value." },
} as const;
type Mode = keyof typeof MODES;

/** The directory, by what has to be reported. The photo and note beside each list are for wide screens. */
const GROUPS: { id: string; title: string; ids: string[]; photo: string; note: string; side?: string; copy: string }[] = [
  { id: "standards", title: "Report machine events", ids: ["C1", "C5", "C6"], photo: "C6", note: "Your factory specifies a standard", side: "Have a factory specification?", copy: "Share the part that explains what the machine must report." },
  { id: "material", title: "Track material or collect readings", ids: ["C2", "C7", "C3"], photo: "C2", note: "Your factory names a product or interface", copy: "We match it to what the factory has asked for." },
];

/** Existing machines. The tags come from each service’s own description. */
const INSTALLED: { id: string; tags: string[]; out: string }[] = [
  { id: "C4", tags: ["PLC", "Industrial PC"], out: "Controller signal" }, { id: "C8", tags: ["Events", "Status values"], out: "Available model events" }, { id: "C9", tags: ["Controller", "Software", "Log files"], out: "Interface to confirm" },
];
/**
 * Three ways into an existing machine. The one in focus lights up and its line ends with what could reach the factory
 * software. Every label and link is readable without it. `?try=rows` shows the same three as full-width rows.
 */
function Installed() {
  const rows = useTry("rows"); const [at, setAt] = useState<number | null>(null);
  const leave = () => setAt(null);
  return <section id="installed" className="glow-sec on-dark-focus"><div className="page-grid">
    <div className="glow-head"><h2 className="section-title">Connect installed equipment</h2><div><p>What each route can supply depends on access to the machine.</p></div></div>
    <div className={cn("glow", rows ? "is-rows" : "is-cols")} data-at={at ?? undefined} onPointerLeave={leave} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) leave(); }}>
      <ul>{INSTALLED.map(({ id, tags, out }, i) => { const anchor = ALL_ITEMS.find(x => x.id === id)!.anchor; return <li key={id} id={anchor} data-row={anchor} className={cn("glow-item is-light", at === i && "is-on")} onPointerEnter={e => { if (e.pointerType === "mouse") setAt(i); }} onFocus={() => setAt(i)}>
        <OldQuestion id={id} /><span className="glow-fill" aria-hidden="true"><Art id={id} decorative sizes="(max-width: 899px) 1px, 460px" /></span>
        <span className="glow-n" aria-hidden="true">[0{i + 1}]</span><GoLink id={id} /><ul className="glow-tags" aria-label="What we look at">{tags.map(x => <li key={x}>{x}</li>)}</ul><p className="glow-out">Output: <strong>{out}</strong></p><AskLink id={id} /><span className="glow-arrow" aria-hidden="true">→</span></li>; })}</ul>
      <div className="glow-base" aria-hidden="true"><span className="glow-line" /><i /><i /><i /><b key={at ?? "all"}>{at === null ? "Factory software" : INSTALLED[at]!.out}</b></div>
    </div>
    <div className="dhelp"><Btn href={ENQ}>Help me choose a service</Btn><p>Send the machine model and one thing you need it to report.</p></div>
  </div></section>;
}

/** One value on its way from the controller to the host, for readers who will have to specify it. */
const VALUE_PATH = [
  ["Controller", "Holds the value, such as a counter or a flag that turns on when a cycle ends."],
  ["Driver", "Reads that value in the form the controller uses."],
  ["Connector", "Matches it to a named GEM event or status value."],
  ["Factory host", "Receives the named value, with its unit and meaning agreed in advance."],
] as const;

/** What to have ready. Each question can be answered by someone standing at the machine. */
const READY: { q: string; d: ReactNode }[] = [
  { q: "Which controller does it have?", d: <>A photo of the nameplate is enough to start. <SLink href="/equipment-connectivity/plc-pc">See where a PLC or industrial PC fits</SLink>.</> },
  { q: "What does the operator see when a cycle ends?", d: "A light, a screen message or a counter can point to a signal we could read." },
  { q: "Which event does the factory need first?", d: "Name one event, such as “cycle complete”, and who acts on it." },
  { q: "Has the factory named a standard?", d: "Copy the exact name. If it is GEM300, include the carrier, wafer and job functions it lists." },
];

export function ConnectivityPage() {
  useMovedQuestion();
  const [mode, setMode] = useState<Mode>("event");
  const [play, setPlay] = useState<number | undefined>(undefined);
  const pick = (m: Mode) => { setMode(m); setPlay(p => (p ?? 0) + 1); };
  return <>
    <section className="open-link on-dark-focus"><div className="page-grid">
      <div className="link-copy"><h1 className="open-title">Connect your machines to factory software</h1>
        <p className="open-lead">See when a machine finishes a cycle. We first check whether your machine makes that signal available.</p>
        <div className="hero-buttons is-start"><Btn href={ENQ}>Check my machine</Btn><Btn href="#situations" variant="ghost">Find a connection</Btn></div>
        <p className="link-hint">If you only know the machine model, <a href="#installed">start with your existing equipment</a>.</p></div>
      <figure className="link-photo"><Pic name="machine-panel" alt="Hand on the touch screen of a machine control panel" sizes="(max-width: 899px) 1px, 800px" /></figure>
    </div></section>

    <section id="exchange" className="open-signal exchange on-dark-focus"><span id="message" className="spot-id" /><span id="signal" className="spot-id" /><div className="page-grid">
      <div className="signal-head"><h2 className="section-title">Can the factory see when a cycle finishes?</h2>
        <div className="et-toggle" role="group" aria-label="Choose what to follow">
          {(Object.keys(MODES) as Mode[]).map(m => <button key={m} type="button" aria-pressed={mode === m} className={cn("et-toggle-btn", mode === m && "is-on")} onClick={() => pick(m)}>{MODES[m].label}</button>)}
        </div></div>
      <div className="signal-stage">
        <div className="signal-panel">
          <EventDiagram mode={mode} play={play} onReplay={() => setPlay(p => (p ?? 0) + 1)} />
          <p className="stage-line" aria-live="polite">{MODES[mode].text}</p>
          <div className={cn("ask-next", mode === "gap" && "is-on")} aria-hidden={mode !== "gap"}><div><strong>What we’d ask next</strong><ul><li>Can a log file, a controller value or a database supply it instead?</li><li>What should the host do until then? It should never show an old value as a new one.</li></ul></div></div>
          <noscript dangerouslySetInnerHTML={{ __html: `<p class="stage-line">Signal unavailable: ${MODES.gap.text}</p><p class="stage-line">The machine’s status: the host asks for the operating state and the equipment returns the available value.</p>` }} />
        </div>
        <figure className="signal-media">
          <div hidden={mode === "status"}><ClipPlayer clip="machine-cycle" name="the machine video" alt="A machine tool holding a cutter during an automatic tool change" sizes="(max-width: 767px) 92vw, 510px" /></div>
          <div hidden={mode !== "status"}><Pic name="status-light" alt="Red and amber signal light on a machine" sizes="(max-width: 767px) 92vw, 510px" pos="50% 60%" /></div>
          <figcaption key={mode} className="pairline"><span>On the machine</span><strong>{mode === "status" ? "The light is on" : "The cycle ends"}</strong><span>At the host</span><strong>{mode === "event" ? "“Cycle complete” arrives" : mode === "gap" ? "Nothing arrives" : "“What is your status?” gets an answer"}</strong>{mode !== "status" && <small>The clip shows an automatic tool change, one step within a longer cycle.</small>}</figcaption>
        </figure>
      </div>
    </div></section>

    <section id="situations" className="tpl-section directory"><div className="page-grid">
      <Head title="What do you need to connect?" copy="Nine services in three groups. Start with the task that matches your machine." />
      {GROUPS.map((g, i) => <div key={g.id} id={g.id} className="dgroup">
        <div className="dside"><Art id={g.photo} decorative tall stackedAt={899} sizes="(max-width: 899px) 1px, 340px" /><p><strong>{g.note}</strong>{g.side && <span>{g.side} </span>}{g.copy}</p></div>
        <div className="dlist"><h3>{g.title}</h3>{!i && <span id="solutions" className="spot-id" />}<ul>{g.ids.map(id => <ServiceRow key={id} id={id} />)}</ul></div>
      </div>)}
    </div></section>

    <Installed />

    <LastQuestions id="requirements" title="What can your machine provide?">
      <div className="toask"><ol>{READY.map(x => <li key={x.q}><strong>{x.q}</strong><span>{x.d}</span></li>)}</ol>
        <Disclosure summary="How can a controller value reach a factory host?" className="vpath"><ol>{VALUE_PATH.map(([a, d]) => <li key={a}><strong>{a}</strong><span>{d}</span></li>)}</ol>
          <p>The driver and connector have to suit your controller, so we check its model and the value you need before proposing them.</p></Disclosure>
        <Faqs items={[
          { q: "Do we have to know the standard?", a: "No. Start with the information the factory wants and who receives it." },
          { q: "What if the signal is missing?", a: "The factory software cannot receive an event that the machine never provides. Tell us the machine model and what the operator sees when the cycle ends. We can assess the available interface." },
          { q: "Can you work with an existing machine?", a: "We’ll check the available interface against the requirement before agreeing scope." },
          { q: "Does GEM300 apply?", a: "Share the carrier, substrate and job functions named by the factory." },
        ]} /></div>
    </LastQuestions>
  </>;
}
