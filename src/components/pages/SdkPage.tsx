import { useLayoutEffect, useRef } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Btn, Faqs } from "@/components/site/Shell";
import { Dart } from "@/components/site/Adapters";
import { SLink } from "@/components/site/SLink";
import { ClipPlayer } from "@/components/site/ClipPlayer";
import { Pic } from "@/components/site/Pic";
import { Art } from "@/components/service/Art";
import { OldQuestion, useMovedQuestion } from "@/components/service/Asks";
import { AskLink, GoLink } from "@/components/service/Hub";
import { LastQuestions, Head } from "@/components/template/primitives";
import { SDKS, SDK_REQUIREMENTS, itemHref } from "@/lib/catalogue";
import { detailHref } from "@/lib/services";
import { contactHref } from "@/lib/site";
import { cn } from "@/lib/utils";

type Choice = (typeof SDK_REQUIREMENTS)[number]["key"];
const HELP = contactHref("sdk", { standard: "unsure" });
const sdk = (anchor: string) => SDKS.find(d => d.anchor === anchor)!;

/** The task in plain words, the toolkit that covers it, and what to say once it is chosen. */
const TASKS: { key: Choice; task: string; product: string; fact: string }[] = [
  { key: "secs-gem", task: "Send alarms and machine status", product: "cimconnect", fact: "Use SECS/GEM to tell factory software when a cycle ends or an alarm occurs." },
  { key: "gem300", task: "Track wafers and jobs", product: "cim300", fact: "Add GEM300 to CIMConnect when the factory needs to track carriers, wafers and jobs." },
  { key: "eda-interface-a", task: "Collect equipment readings", product: "cimportal-plus", fact: "Use EDA / Interface A to identify and collect readings from individual parts of a machine." },
  { key: "equipment-control", task: "Build the machine application", product: "cim-control-framework", fact: "Organise machine functions such as recipes, alarms and operator settings in one application." },
];

/** Each toolkit beside the words a specification uses for it. `terms` can open the answer that names the same standard. */
const COMPARE: { id: string; terms: { t: string; to?: string }[]; plain: string; bring: string }[] = [
  { id: "D1", terms: [{ t: "SECS/GEM" }], plain: "The machine reports alarms, events and status to factory software.", bring: "One message or event your factory host requires." },
  { id: "D2", terms: [{ t: "GEM300" }, { t: "E90 substrate tracking", to: "cim300-q2" }], plain: "The factory follows carriers, wafers and jobs through the machine. E90 is the part that tracks each wafer.", bring: "One material-handling scenario, and where each wafer goes inside your machine." },
  { id: "D3", terms: [{ t: "EDA / Interface A" }], plain: "A separate system collects readings from named parts of the machine.", bring: "One equipment data item the collection system needs." },
  { id: "D4", terms: [{ t: "Equipment application structure" }], plain: "How the machine’s own software is organised. It is not a communication protocol.", bring: "One operator task the application must support." },
];

/** One small example for each choice: what the machine software has, and what the toolkit makes of it. */
const EXAMPLE: Record<string, [from: string, to: string]> = {
  "secs-gem": ["The door opens while the machine is running", "The factory host receives “Alarm: door open”"],
  gem300: ["A carrier arrives with a wafer in slot 3", "The host can see which job wafer 3 belongs to"],
  "eda-interface-a": ["The process module holds a temperature in °C", "A collection system reads it by name"],
  "equipment-control": ["An operator presses start", "The application checks the recipe and the door first"],
};

const Eg = ({ choice }: { choice: Choice | "" }) => <div className="layers-eg" key={choice}>{EXAMPLE[choice] ? <><p><span>In your machine</span>{EXAMPLE[choice]![0]}</p><i aria-hidden="true">↓</i><p><span>What it gives you</span>{EXAMPLE[choice]![1]}</p></> : <p className="is-none">Choose a task to see which part it uses.</p>}</div>;

/** Where each toolkit sits, drawn as layers beside the choices. The chosen one slides out, its connection lights up and one example shows what it does. */
function Layers({ choice }: { choice: Choice | "" }) {
  const lanes: [Choice, string, string][] = [["secs-gem", "CIMConnect", "Events and status"], ["gem300", "CIM300", "Carriers and jobs"], ["eda-interface-a", "CIMPortal Plus", "Equipment data"]];
  return <figure id="layers" className={cn("layers", choice && `is-${choice}`)}>
    <div className="layers-top"><span>Factory systems</span></div>
    <div className="layers-tks">{lanes.map(([k, n, d]) => <div key={k} className={cn("tk", choice === k && "is-on")}><i className="tk-link" aria-hidden="true" /><strong>{n}</strong><span>{d}</span></div>)}</div>
    <div className={cn("layers-app", choice === "equipment-control" && "is-on")}><strong>Your equipment application</strong><span>CIM Control Framework structures this layer</span></div>
    <div className="layers-top is-base"><span>Sensors, motion and machine hardware</span></div>
    <Eg choice={choice} />
    <figcaption>Your specification and equipment design decide the final structure.</figcaption>
  </figure>;
}
/** One choice at a time, each opening directly under its own button. The choice lives in the address, one per history entry. */
function Tasks({ choice, pick }: { choice: Choice | ""; pick: (c: Choice | "") => void }) {
  const held = useRef<{ el: HTMLElement; top: number } | null>(null);
  // The answer above closes as this one opens: keep the pressed row where it was.
  useLayoutEffect(() => { const h = held.current; held.current = null; if (!h) return; const d = h.el.getBoundingClientRect().top - h.top; if (Math.abs(d) > 1) window.scrollBy({ top: d, behavior: "instant" }); }, [choice]);
  const named = TASKS.find(t => t.key === choice);
  return <><noscript dangerouslySetInnerHTML={{ __html: "<style>.pick-panel[hidden]{display:block!important}.pick-pm,.pick-foot button .pick-pm{display:none!important}</style>" }} />
    <p className="sr-only" role="status">{named ? `${sdk(named.product).name} details are open below your choice.` : ""}</p>
    <ul className="picks">{TASKS.map(t => { const on = choice === t.key, d = sdk(t.product); return <li key={t.key} data-row={`pick-${t.key}`} className={cn("pick", on && "is-on")}>
      {on && <span id="sdk-result" className="spot-id" />}
      <h3><button type="button" aria-expanded={on} aria-controls={`pick-${t.key}`} onClick={e => { held.current = { el: e.currentTarget, top: e.currentTarget.getBoundingClientRect().top }; pick(on ? "" : t.key); }}><span className="pick-task">{t.task}</span><span className="pick-sdk">{d.name}</span><span className="pick-pm" aria-hidden="true" /></button></h3>
      <div id={`pick-${t.key}`} className="pick-panel" hidden={!on}><p>{t.fact}</p><Eg choice={t.key} /><div className="pick-do"><Btn href={detailHref(d.id)}>{`Explore ${d.name}`}</Btn><SLink href={itemHref(d)} className="go-ask">Ask about {d.name}</SLink></div></div>
    </li>; })}</ul></>;
}

/** The four toolkits side by side, one row each. Every row keeps the toolkit's own address, such as #cim300. */
function Compare() {
  return <table className="et-table cmp"><caption className="sr-only">What your specification may name, and the toolkit for it</caption>
    <thead><tr><th scope="col">Cimetrix toolkit</th><th scope="col">Your specification says</th><th scope="col">In plain words</th><th scope="col">Bring to the first conversation</th></tr></thead>
    <tbody>{COMPARE.map(({ id, terms, plain, bring }) => { const anchor = SDKS.find(d => d.id === id)!.anchor; return <tr key={id} id={anchor} data-row={anchor}>
      <th scope="row"><OldQuestion id={id} /><div className="cmp-kit"><SLink href={detailHref(id)} className="cmp-pic" tabIndex={-1} aria-hidden="true"><Art id={id} decorative sizes="150px" /></SLink><div><GoLink id={id} /><AskLink id={id} /></div></div></th>
      <td data-label="Your specification says"><strong>{terms.map(({ t, to }, i) => <span key={t}>{i > 0 && " or "}{to ? <SLink href={`${detailHref(id)}#${to}`} className="xlink">{t}<span className="sr-only">, which standards match</span></SLink> : t}</span>)}</strong></td><td data-label="In plain words">{plain}</td><td data-label="Bring">{bring}</td></tr>; })}</tbody>
  </table>;
}

export function SdkPage() {
  useMovedQuestion();
  // The selection comes from the router's validated search, so each history entry carries its own choice.
  const search = useSearch({ from: "/software-development-kits" });
  const navigate = useNavigate();
  const choice = (SDK_REQUIREMENTS.some(x => x.key === search.standard) ? search.standard : "") as Choice | "";
  const pick = (c: Choice | "") => void navigate({ to: "/software-development-kits", search: c ? { standard: c } : {}, hash: true, replace: true, resetScroll: false, hashScrollIntoView: false });
  const named = TASKS.find(t => t.key === choice);
  const photo = (sizes: string) => <Pic name="developer-side" alt="Developer working at two screens beside a factory window" sizes={sizes} />;
  return <>
    <section className="open-kit on-dark-focus"><div className="page-grid">
      <div className="kit-copy"><p className="kit-over">Cimetrix software development kits, supplied by Electrotek</p>
        <h1 className="open-title">Build software for your machines</h1>
        <p className="open-lead">Does your team write the machine software? Choose what it needs to do. If you want Electrotek to connect an existing machine, start with <SLink href="/equipment-connectivity">Equipment Connectivity</SLink>.</p>
        <div className="kit-do"><Btn href="#choose">Find a toolkit</Btn></div></div>
      <figure className="kit-photo">{photo("(max-width: 899px) 1px, 560px")}</figure>
    </div></section>

    <section id="choose" className="tpl-section kit-choose"><div className="page-grid">
      {!named && <span id="sdk-result" className="spot-id" />}
      <h2 className="section-title">What do you need to do?</h2>
      <div className="kit-pair"><div><Tasks choice={choice} pick={pick} />
      {choice === "unsure" && <div className="pick-unsure"><p><strong>You don’t need to know the standard.</strong> Describe the machine and the result you need in a short summary. Leave confidential specifications out of it.</p><SLink href={HELP} className="go-ask">Send a short summary</SLink></div>}
        <div className="pick-foot" data-row="compare"><SLink href={HELP} className="pick-link">Help me choose<Dart /></SLink><a href="#architecture" className="pick-link">Compare technical requirements<span className="et-dart is-down" aria-hidden="true">↓</span></a></div></div>
        <Layers choice={choice} /></div>
      <figure className="kit-photo is-after">{photo("(max-width: 899px) 95vw, 1px")}</figure>
    </div></section>

    <section id="products" className="tpl-section"><div className="page-grid">
      <span id="architecture" className="spot-id" /><Head title="Compare the four toolkits" copy="Find the words your specification uses. Open a toolkit to see it at work." />
      <Compare />
    </div></section>

    <section id="who-builds" className="who on-dark-focus"><div className="page-grid">
      <h2 className="section-title">Your team or ours?</h2>
      <div className="who-grid">
        <ClipPlayer clip="developer-desk-clip" name="the developer video" alt="A developer typing at a desk" sizes="(max-width: 767px) 92vw, 780px" />
        <div className="who-side"><h3>Your developers write it</h3><p>Electrotek supplies the toolkit. Your team writes and tests the equipment software with it.</p><Btn href={named ? itemHref(sdk(named.product)) : contactHref("sdk")}>{named ? `Ask about ${sdk(named.product).name}` : "Ask about a toolkit"}</Btn></div>
        <div className="who-side"><h3>No developers? Electrotek builds it</h3><p>Describe the machine and the result you need. We develop the application or the connection as an integration project.</p><Btn href={contactHref("engineering")} variant="ghost">Ask an engineer</Btn></div>
      </div>
    </div></section>

    <LastQuestions id="checklist" title="Before you choose a toolkit">
      <Faqs items={[
        { q: "Which toolkit handles alarms?", a: <>CIMConnect helps your developers report equipment alarms and status using SECS/GEM. If you want Electrotek to connect an existing machine, start with <SLink href="/equipment-connectivity">Equipment Connectivity</SLink>.</> },
        { q: "Can I get a price?", a: "Tell us which toolkit or requirement you’re considering and how you plan to use it." },
        { q: "Will it run in our environment?", a: "Include your operating system, runtime and application version so we can check the fit." },
        { q: "What if two requirements apply?", a: "Choose the first one and mention the second in your message." },
        { q: "We don’t have developers. Can you build it?", a: <>Yes, that’s an integration project. <SLink href="/engineering-integration#scope">See Engineering &amp; Integration</SLink>.</> },
      ]} />
    </LastQuestions>
  </>;
}
