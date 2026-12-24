import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Btn, Disclosure, Faqs } from "@/components/site/Shell";
import { contactHref } from "@/lib/site";
import { detailHref } from "@/lib/services";
import { useMovedQuestion } from "@/components/service/Asks";
import { ServiceTiles } from "@/components/service/Hub";
import { SLink } from "@/components/site/SLink";
import { Dart } from "@/components/site/Adapters";
import { BoardPhoto, type Carried } from "./BoardPhoto";
import { Box, Seg, Track, useEntryKey, useScrollStep } from "@/components/service/kit";
import { OperatorView, type WorkflowView } from "@/components/site/OperatorView";
import { Pic } from "@/components/site/Pic";
import { Head } from "@/components/template/primitives";
import { cn } from "@/lib/utils";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const STAGES = [
  ["Scope", "Current workflow and typical input", "Boundaries, exceptions and expected output"],
  ["Design", "Interface documentation and access constraints", "Which team owns each change"],
  ["Implementation", "Suitable test environment and test records", "What will be developed, configured and checked"],
  ["Installation and handover", "Site access and named users", "Commissioning steps, acceptance checks, training and follow-up"],
];

/** One line per state, shown once directly under the switch. */
const OUTCOME: Record<WorkflowView, string> = {
  current: "The operator checks two screens.",
  proposed: "B-014 and its result appear together.",
  missing: "Review needed. No result has been matched.",
};

const LAYERS = [
  { t: "Device", d: <>A reader supplies the board ID, <span className="whitespace-nowrap">B-014</span>.</>, ask: "Which device supplies the ID, and what does it send?" },
  { t: "Middleware", d: "The ID and the inspection result are matched.", ask: "What tells you that a result belongs to this board?" },
  { t: "Application", d: "The operator sees one screen with both.", ask: "What does the operator need to do next?" },
];
/** Three layers behind one screen, in the same order as their list. The board ID moves down through them as the reader scrolls. */
function Exploded() {
  const ref = useRef<HTMLOListElement>(null), art = useRef<HTMLDivElement>(null);
  const [pick, setPick] = useState<number | null>(null);
  const scrolled = useScrollStep(ref, 3, false, art);
  const at = pick ?? scrolled;
  return <div className="explode" data-at={at}>
    <div ref={art} className="explode-art" aria-hidden="true" style={{ "--at": at } as CSSProperties}><b className="explode-id">B-014</b>{[0, 1, 2].map(i => <div key={i} className={cn("plane", `is-${i}`, i <= at && "is-lit", i === at && "is-on")}><span><i>{i + 1}</i>{LAYERS[i]!.t}</span>
      {i === 0 && <b className="plane-dev">▮▯▮▮▯▮</b>}{i === 1 && <b className="plane-mid"><i /> <em>Pass</em></b>}{i === 2 && <b className="plane-app"><em>Pass</em></b>}</div>)}</div>
    <ol ref={ref} onPointerLeave={() => setPick(null)}>{LAYERS.map((l, i) => <li key={l.t} className={cn(i === at && "is-on")}><button type="button" aria-current={i === at ? "step" : undefined} onClick={() => setPick(i)}><strong>{i + 1}. {l.t}</strong><span>{l.d}</span><span className="explode-ask">{l.ask}</span></button></li>)}</ol>
  </div>;
}

/** The failure path is drawn as large as the good one, because it is the one people forget to agree. */
function ScanFails() {
  const [read, setRead] = useState(false); const [run, setRun] = useState(0);
  const go = (ok: boolean) => { setRead(ok); setRun(r => r + 1); };
  return <div className="fails"><div className="scene-controls needs-js"><Seg label="Board label" value={read ? "ok" : "bad"} options={[["bad", "ID missing"], ["ok", "ID read"]] as const} onPick={k => go(k === "ok")} /></div>
    <div className="fails-map">
      <Box kind="Reader" title={read ? "B-014" : "No ID"} value={read ? "Label read" : "Label not read"} on={read} bad={!read} />
      <div className={cn("fails-way", read && "is-live")}><Track run={read ? run : 0} ms={380} packet="B-014" state={read ? "on" : "idle"} label="ID known" /><Box kind="Match" title="Result found for B-014" value="Pass" on={read} wait={350} /></div>
      <div className={cn("fails-way is-stop", !read && "is-live")}><Track run={read ? 0 : run} ms={380} packet="No ID" state={read ? "idle" : "on"} label="ID missing" /><Box kind="Hold" title="Review needed" value="No result is matched" bad={!read} wait={350} /></div>
    </div>
    <p className="stage-line" role="status">{read ? "The ID is known, so its own result can be shown." : "Without an ID, a result could belong to another board. The operator is asked instead."}</p></div>;
}

const HANDOVER = ["The operator knows where the ID comes from", "Someone owns each interface", "The missing-ID message has been seen and understood", "The acceptance checks are written down", "The team knows who to call afterwards"];
function Handover() {
  const [done, setDone] = useState<number[]>([]);
  return <div className="ready"><ul>{HANDOVER.map((h, i) => <li key={h}><label className={cn(done.includes(i) && "is-on")}><input type="checkbox" checked={done.includes(i)} onChange={() => setDone(d => d.includes(i) ? d.filter(x => x !== i) : [...d, i])} /><span className="ready-box" aria-hidden="true"><Check /></span>{h}</label></li>)}</ul>
    <p className="stage-line" role="status">{done.length === HANDOVER.length ? "Ready to agree with us." : `${done.length} of ${HANDOVER.length} ready on your side.`}</p></div>;
}

/**
 * Two examples share the opening stage. Only #board-photo opens the photo exercise; the plain page and #example open the
 * operator screens, and any other address leaves the stage as it is. The links between them are ordinary anchors, so Back
 * returns to the example that was open. `:target` rules in the stylesheet show the right one before the page is interactive.
 */
const landed = new Set<string>(); // entries that have already been brought to the photo exercise; Back restores their own position
function useStage() {
  const hash = useRouterState({ select: s => s.location.hash });
  const [photo, setPhoto] = useState(false);
  const swapped = useRef(false), entry = useEntryKey();
  useLayoutEffect(() => { const h = hash || window.location.hash.slice(1); if (h === "board-photo") setPhoto(true); else if (!h || h === "example") setPhoto(false); }, [hash]);
  // The exercise was hidden when the browser looked for the address, so a first arrival is brought to it here.
  useEffect(() => {
    if ((hash || window.location.hash.slice(1)) !== "board-photo" || landed.has(entry)) return;
    landed.add(entry);
    const t = window.setTimeout(() => document.getElementById("board-photo")?.scrollIntoView({ block: "start" }), 60);
    return () => window.clearTimeout(t);
  }, [hash, entry]);
  // The pressed link leaves with its example, so focus moves to the heading of the one that replaces it.
  useEffect(() => { if (!swapped.current) return; swapped.current = false; document.getElementById(photo ? "board-photo-title" : "example-title")?.focus({ preventScroll: true }); }, [photo]);
  return { photo, swap: () => { swapped.current = true; } };
}

export function EngineeringPage() {
  useMovedQuestion();
  const { photo, swap } = useStage();
  const [view, setView] = useState<WorkflowView>("current");
  const screens = useRef<HTMLDivElement>(null), [from, setFrom] = useState<Carried | null>(null); // the ID on the operator screen goes along to the photo
  return <>
    <section className="open-work"><div className="page-grid">
      <div className="work-head"><h1 className="open-title">Bring machine data into one operator screen</h1><p className="open-lead">Electrotek connects devices and software so operators can see the right result and act when something is missing.</p></div>
      <div id="example" className="work-stage integration">
      <div className="stage-screens" hidden={photo}>
        <h2 id="example-title" tabIndex={-1} className="sr-only">Two screens or one</h2>
        <div className="view-bar">
          <ToggleGroup type="single" aria-label="Choose a workflow" className="et-toggle" value={view}
            onValueChange={v => { if (v) setView(v as WorkflowView); }}>
            {([["current", "Two screens"], ["proposed", "One screen"], ["missing", "Missing board ID"]] as const).map(([v, l]) =>
              <ToggleGroupItem key={v} value={v} className={cn("et-toggle-btn", view === v && "is-on")}>{l}</ToggleGroupItem>)}
          </ToggleGroup>
          <p className="stage-line" aria-live="polite">{OUTCOME[view]}</p>
        </div>
        <div ref={screens}><OperatorView view={view} /></div>
        <div className="work-foot"><p className="work-note">The design depends on your interfaces.</p>
          {view === "missing" && <button type="button" className="et-btn et-btn-outline" onClick={() => setView("proposed")}>Restore ID</button>}</div>
        <p className="stage-swap"><SLink href="/engineering-integration#board-photo" onClick={() => { setFrom({ read: view !== "missing", box: screens.current?.querySelector(".ov-screen strong")?.getBoundingClientRect() }); swap(); }}>{view === "missing" ? "What happens to the photo when the ID is missing?" : "Use B-014 to find the board’s photo"}<Dart /></SLink></p>
      </div>
      <section id="board-photo" aria-labelledby="board-photo-title" className="stage-photo" hidden={!photo}><BoardPhoto from={from} shown={photo} />
        <p className="stage-swap"><SLink href="/engineering-integration#example" onClick={swap}>Back to the operator screen<Dart /></SLink></p></section>
      </div>
      <div className="hero-buttons is-start" hidden={photo}><Btn href={contactHref("engineering")}>Discuss your integration</Btn><Btn href={detailHref("E2")} variant="outline">See the middleware</Btn></div>
    </div></section>

    <section id="under" className="under on-dark-focus"><div className="page-grid">
      <div className="under-head"><h2 className="section-title">Behind the operator screen</h2><p>Three layers do the work behind that one screen.</p></div>
      <Exploded />
    </div></section>

    <section id="exception" className="tpl-section"><div className="page-grid">
      <Head title="When the scan fails" copy="Agree what happens here before anyone writes the software." />
      <ScanFails />
    </div></section>

    <section id="scope" className="tpl-section"><div className="page-grid">
      <Head title="Four ways we can help" copy="Choose the software or project work you want to discuss." />
      <div className="ways"><p><strong>Only need machine data in your factory software?</strong> That is a connection, without a new application. <SLink href="/equipment-connectivity">See equipment connectivity</SLink></p>
        <p><strong>No developers on your team?</strong> Tell us the result you need and we’ll suggest where to start. <SLink href={contactHref("engineering")}>Ask an engineer</SLink></p></div>
      <ServiceTiles ids={["E1", "E2", "E3", "E4"]} layout="ledger" />
    </div></section>

    <section id="delivery" className="tpl-section is-last"><span id="today" /><div className="page-grid">
      <div className="today-panel">
        <figure><Pic name="operator-panel" alt="Operator reading a control screen beside a machine" sizes="(max-width: 767px) 95vw, (max-width: 899px) 950px, 840px" /></figure>
        <div className="on-dark-focus"><h2 className="section-title">Agree the handover first</h2><Handover /><Btn href={contactHref("engineering")}>Discuss your integration</Btn></div>
      </div>
      <Disclosure summary="Handover details, stage by stage"><table className="et-table">
        <thead><tr><th scope="col">Stage</th><th scope="col">Your team brings</th><th scope="col">What to agree</th></tr></thead>
        <tbody>{STAGES.map(([a, b, c]) => <tr key={a}><th scope="row">{a}</th><td data-label="Your team brings">{b}</td><td data-label="What to agree">{c}</td></tr>)}</tbody>
      </table></Disclosure>
      <Faqs items={[
        { q: "Can our team keep part of the work?", a: "Yes. Identify the interfaces and responsibilities you want to retain." },
        { q: "Can you work with existing software?", a: "We’ll review its interfaces and the changes you need." },
      ]} />
    </div></section>
  </>;
}
