import { asset } from "@/lib/base";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { Expand } from "lucide-react";
import { Btn, Disclosure, Faqs } from "@/components/site/Shell";
import { SLink } from "@/components/site/SLink";
import { ImageViewer } from "@/components/site/ImageViewer";
import { Dart, SweepButton } from "@/components/site/Adapters";
import { PASS, SHOTS, Shot } from "@/components/template/Gallery";
import { Choices, type Choice } from "@/components/template/Choices";
import { Head, LastQuestions, Sparkle } from "@/components/template/primitives";
import { GLINT_NEXUS } from "@/lib/catalogue";
import { OldQuestion, useMovedQuestion } from "@/components/service/Asks";
import { AskLink, GoLink, ServiceTiles } from "@/components/service/Hub";
import { detailHref } from "@/lib/services";
import { Pic } from "@/components/site/Pic";
import { useScene } from "@/components/service/kit";
import { BoardRun } from "@/components/glint/BoardRun";
import { Turn, TurnStill } from "@/components/glint/Turn";
import { WeekBars } from "@/components/service/scenes/nexus";
import { contactHref } from "@/lib/site";
import { BOARD_EVALUATION, carryNote } from "@/lib/enquiry-note";
import { BOARD_TRIAL } from "@/lib/service-copy";
import { reducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const GLINT_ENQUIRY = contactHref("glint");
/** Every board evaluation button opens the Visual Inspection enquiry and says, in memory, what it is for. */
const Evaluate = ({ variant = "primary" }: { variant?: "primary" | "ghost" }) => <Btn href={GLINT_ENQUIRY} variant={variant} onClick={() => carryNote(GLINT_ENQUIRY, "", BOARD_EVALUATION)}>Request a board evaluation</Btn>;
const NEXUS_ENQUIRY = contactHref("nexus");
const STATION = { src: asset("/images/glint-station-reference.png"), width: 1117, height: 1012, title: "Glint AI – Visual Inspection station",
  alt: "Labelled drawing of the Visual Inspection station: inspection monitor, camera and LED lighting inside the enclosure, infeed and outfeed conveyors, and the start and stop control panel",
  description: "The complete station with its parts named." };

const ANSWER = "Two contacts are joined. The ring marks the joint so the operator checks the right place first.";

const SAY = { hold: "You held it, as the recorded decision did.", accept: "You accepted it. The recorded decision was to hold it, so a reason would help the next reviewer." } as const;

/**
 * One joint and one decision. The record is a replay of board B-014 from the five steps above, so the visitor's decision
 * never changes it: both are shown apart. The marked state belongs to this history entry, so Back from an enquiry restores
 * it at once, and Reset or a fresh visit starts unmarked.
 */
function BoardJourney() {
  const navigate = useNavigate();
  const entry = useRouterState({ select: s => !!(s.location.state as { found?: boolean }).found });
  const [found, setFound] = useState(false); // as the server renders it; the entry applies before the first paint
  const [still, setStill] = useState(true); // restored states appear without replaying the ring
  const [s, set] = useScene<{ say: keyof typeof SAY | null; why: string }>("glint-journey", { say: null, why: "" });
  const whyId = useId();
  useLayoutEffect(() => { setFound(entry); }, [entry]);
  const said = useRef<HTMLParagraphElement>(null);
  // On a phone the answer can sit just below the screen: bring it into view, and only as far as it needs.
  const decide = (say: keyof typeof SAY) => { set(say === "hold" ? { say, why: "" } : { say }); requestAnimationFrame(() => said.current?.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "instant" : "smooth" })); };
  const toggle = () => {
    const next = !found; setStill(false); setFound(next); set({ say: null, why: "" });
    void navigate({ to: "/glint", search: true, hash: true, replace: true, resetScroll: false, hashScrollIntoView: false,
      state: ((prev: Record<string, unknown>) => ({ ...prev, found: next })) as never });
  };
  return <div className={cn("bj challenge", found && "is-found", still && "is-still", s.say && "is-said")} id="challenge">
    <noscript dangerouslySetInnerHTML={{ __html: "<style>.challenge-ring,.challenge-ring-back{stroke-dashoffset:0!important}#challenge-answer{display:none!important}</style>" }} />
    <div className="bj-head"><h2 className="section-title">Can you spot the solder bridge?</h2><p className="challenge-ask">Look for two contacts joined by solder.</p></div>
    <ol id="how-result" className="bj-three">
      <li><h3><i aria-hidden="true">1</i>Capture</h3>
        <figure className="bj-frame"><Pic name="station-chamber" alt="Camera and a ring of LED lighting above a board inside the Visual Inspection station" sizes="(max-width: 767px) 95vw, (max-width: 1099px) 620px, 560px" /></figure>
        <p>The camera takes the picture under the same light for every board.</p></li>
      <li><h3><i aria-hidden="true">2</i>Find the joint</h3>
        <figure className="bj-frame challenge-photo">
          <Pic name="solder-inspection-macro" alt="Close-up of a chip on a circuit board, with a row of soldered contacts along its lower edge" sizes="(max-width: 767px) 125vw, (max-width: 1099px) 800px, 760px" />
          <svg viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <ellipse className="challenge-ring-back" cx="730" cy="604" rx="104" ry="88" pathLength={1} />
            <ellipse className="challenge-ring" cx="730" cy="604" rx="104" ry="88" pathLength={1} />
          </svg>
        </figure>
        <div className="bj-tell"><SweepButton aria-describedby="challenge-answer" onClick={toggle} className={cn("needs-js", found && "is-set")}>{found ? "Reset" : "Show the joint"}</SweepButton>
          <p id="challenge-answer" className="challenge-answer" aria-live="polite">{found ? ANSWER : ""}</p>
          <noscript dangerouslySetInnerHTML={{ __html: `<p class="challenge-answer">${ANSWER}</p>` }} /></div></li>
      <li><h3><i aria-hidden="true">3</i>Decide</h3>
        <div className="bj-frame bj-card"><p>Board B-014<span>Inspection record</span></p>
          <dl className="bj-rec"><div><dt>Station result</dt><dd>{found ? "Possible defect" : "Find the joint first"}</dd></div><div><dt>Recorded decision</dt><dd>{s.say ? "Held for rework" : "Shown after yours"}</dd></div></dl>
          <p className="bj-who">What would you do?</p>
          <div className="bj-do needs-js"><button type="button" className="scene-btn" disabled={!found} aria-pressed={s.say === "hold"} onClick={() => decide("hold")}>Hold the board</button><button type="button" className="scene-btn" disabled={!found} aria-pressed={s.say === "accept"} onClick={() => decide("accept")}>Accept it</button></div></div>
        <div className="bj-after"><p ref={said} className="bj-say" role="status">{s.say ? SAY[s.say] : found ? "Would you hold this board or accept it?" : "Show the joint, then decide. Both results are kept."}</p>
        {s.say === "accept" && <div className="bj-why"><label htmlFor={whyId}>Record a reason (optional)</label><input id={whyId} type="text" maxLength={160} value={s.why} onChange={e => set({ why: e.target.value })} /><p>Your note stays on this page.</p></div>}
        {s.say && <div className="bj-then"><SLink href={detailHref("N3")}>See how B-014 is traced<Dart /></SLink></div>}</div></li>
    </ol>
    <div id="your-defect" className="bj-yours"><div><h2>Could it flag your defect?</h2><p>Describe one visible fault and how you recognise it. A board known to be good gives us something to compare it with.</p></div><Evaluate /></div>
  </div>;
}

/** Every figure here can be read in the dashboard shown on the yield card. */
function Exchange() {
  return <div className="conversation-example">
    <p className="question-bubble">Which workstation had the lowest yield?</p>
    <div className="answer-bubble"><Sparkle className="h-5 w-5" /><div><p>machine-d, at 69.2% for 12–18 October. The four machines together reached 89.4%.</p></div></div>
  </div>;
}

const PARTS = [
  { t: "Inspection monitor", d: "Shows the board and its result to the operator.", x: 50, y: 25 },
  { t: "Camera and LED lighting", d: "Sit inside the enclosure, above the board, so the light stays the same.", x: 50, y: 40 },
  { t: "Conveyors", d: "Carry each board in on one side and out on the other.", x: 21, y: 57 },
  { t: "Control panel", d: "Holds the start and stop controls.", x: 59, y: 72 },
];
function StationParts() {
  const [at, setAt] = useState(0);
  return <div className="parts"><div className="parts-art"><img src={asset("/images/station-parts.webp")} width={916} height={985} loading="lazy" alt="Visual Inspection station with a monitor above a lit enclosure and a conveyor through the middle" />
      {PARTS.map((p, i) => <button key={p.t} type="button" className={cn("spot needs-js", at === i && "is-on")} style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-pressed={at === i} onClick={() => setAt(i)}><span aria-hidden="true">{i + 1}</span><span className="sr-only">{p.t}</span></button>)}</div>
    <ol className="parts-list">{PARTS.map((p, i) => <li key={p.t} className={cn(at === i && "is-on")}><button type="button" aria-pressed={at === i} onClick={() => setAt(i)}><i aria-hidden="true">{i + 1}</i><span><strong>{p.t}</strong><span className="parts-d">{p.d}</span></span></button></li>)}</ol></div>;
}
/** The brochure's proof of concept. The last figure was a target, never a measured result. */
const PROOF = [["1 image", "was used for each board"], ["Under 30 s", "was the reported cycle time"], ["Below 5%", "was the target for false calls"]] as const;
const LISTED = [
  ["Application", ".NET Framework, Python and React.js"],
  ["Data", "SQL databases and PostgreSQL"],
  ["Equipment interface", "Modbus TCP/RTU"],
  ["AI", "Agentic AI, and large language models with retrieval-augmented generation"],
];
/**
 * The six applications of Visual Inspection, grouped by when a team uses them. All three summaries stay in view; choosing
 * one shows its picture and, on request, what each application does.
 */
const STAGES: { t: string; d: string; media: ReactNode; cap: string; apps: [name: string, use: string, detail: string][] }[] = [
  { t: "Set up", d: "Capture a good board, mark the areas to check and record which parts belong there.",
    media: <figure><Pic name="mask-editor" alt="Mask Editor with drawing tools on the left and a board with its parts and joints uncovered" sizes="(max-width: 899px) 95vw, 640px" /></figure>,
    cap: "In Mask Editor, the bright areas are checked and the shaded areas are left out.",
    apps: [["Camera", "Capture a board your team knows is good.", "Live preview or a single capture from a USB camera. Set the resolution, region offset, exposure, gain, pixel format and image flip. A GPIO line keeps the strobe light in step with each picture."],
      ["Mask Editor", "Mark the areas to check and leave out.", "Draw rectangles, ellipses, polygons or brush strokes to include or exclude an area. Undo, redo, invert, clear and combine masks. Component Studio and Inspection both use the saved mask."],
      ["Component Studio", "Identify which part belongs in each position.", "Detect parts, find similar ones, group them and name them automatically. Sort surface-mount and through-hole parts. Record the reference designator, category, bounding box, rotation, polarity and sensitivity."]] },
  { t: "Inspect", d: "Check the live image and show a pass or fail result at the station.",
    media: <ImageViewer image={PASS} trigger={<button type="button" className="jr-screen"><img src={PASS.src} alt={PASS.alt} width={PASS.width} height={PASS.height} loading="lazy" /><span className="hstage-open"><Expand aria-hidden="true" /><span className="sr-only">Enlarge the screen</span></span></button>} />,
    cap: "The operator screen shows the result beside the inspected board.",
    apps: [["Inspection", "Check the live image and send a result to the line.", "Choose the model and program, then run it by hand or from a PLC digital input. The software locates pads, passives and ICs, then compares what is present, and where, with what you expect. The result can go to the PLC, and reading a code can attach the board’s ID. One documented setup uses Modbus RTU and keeps local records in SQLite, CSV logs and run folders with images."]] },
  { t: "Review", d: "Check what was flagged, record a decision and tune how later boards are assessed.",
    media: <figure><Pic name="rework-screen" alt="Rework screen with a list of inspected boards marked pass or fail beside the chosen board" sizes="(max-width: 899px) 95vw, 640px" /></figure>,
    cap: "Rework lists each inspected board, so a reviewer can open a failed one at the station or later.",
    apps: [["Rework", "Review a failed inspection and record a decision.", "Filter the failures, examine the outlines over the image, change a verdict and add a note. Reviews can happen during inspection or offline."],
      ["Diagnose", "Adjust how the next inspection is assessed.", "Review run data and tune thresholds and parameters. Inspection uses the new settings when it runs. Check each change on representative boards."]] },
];
function StationJourney() {
  const [s, set] = useScene<{ at: number }>("glint-stages", { at: 0 });
  const held = useRef<{ el: HTMLElement; top: number } | null>(null);
  // On phones the panel above closes as this one opens, so the pressed step is held where it was.
  useLayoutEffect(() => { const h = held.current; held.current = null; if (h) window.scrollBy({ top: h.el.getBoundingClientRect().top - h.top, behavior: "instant" }); }, [s.at]);
  return <div className="jr" id="prepare"><noscript dangerouslySetInnerHTML={{ __html: "<style>@layer base{.jr-panel.jr-panel[hidden]{display:grid!important}}</style>" }} />
    <div className="jr-steps">{STAGES.map((x, i) => { const on = i === s.at; return [
      <button key={x.t} type="button" className={cn("jr-step", on && "is-on")} aria-expanded={on} aria-controls={`stage-${i + 1}`} onClick={e => { if (on) return; held.current = { el: e.currentTarget, top: e.currentTarget.getBoundingClientRect().top }; set({ at: i }); }}><i aria-hidden="true">{i + 1}</i><span><strong>{x.t}</strong><span>{x.d}</span></span></button>,
      <div key={`${x.t}-panel`} id={`stage-${i + 1}`} className="jr-panel" hidden={!on}>
        <div className="jr-media">{x.media}</div>
        <div className="jr-say"><h4>{x.apps.map(a => a[0]).join(", ").replace(/, ([^,]*)$/, " and $1")}</h4><p>{x.cap}</p>
          <Disclosure summary={<>Technical details<span className="sr-only">: {x.t}</span></>}><dl>{x.apps.map(([n, use, more]) => <div key={n}><dt>{n}</dt><dd><strong>{use}</strong>{more}</dd></div>)}</dl></Disclosure></div></div>]; })}</div>
  </div>;
}

/** Where Visual Inspection runs and what it has shown so far. The figures and names come from the brochure. */
function InspectionFacts() {
  return <section id="specifications" className="gfacts"><div className="page-grid">
    <div className="gproof on-dark-focus"><div className="gproof-say"><h2>What did the trial show?</h2><p>Figures from the Glint AI proof of concept. A false call is a good board flagged by mistake.</p></div>
      <dl>{PROOF.map(([n, t]) => <div key={n}><dt>{t}</dt><dd>{n}</dd></div>)}</dl>
      <div className="gproof-note"><p><strong>Your board needs its own trial.</strong> Lighting, part size and what you accept as a pass all change the result.</p><SLink href={detailHref("T1")} className="xlink">Plan an evaluation{"\u00A0"}<Dart /></SLink></div></div>
    <div className="gfacts-two">
      <div><h3>Can it check very small parts?</h3><p>Yes, down to 01005 components. It also reads printed text and barcodes, and flags visible faults. We’ll test the parts you need on your own boards.</p></div>
      <div><h3>Where does the AI run?</h3><p>On your premises. The cloud is optional.</p></div>
    </div>
    <Disclosure summary="What is Glint AI built with?"><p>The parts used depend on your station and how it connects to your line.</p><dl className="spec-list">{LISTED.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></Disclosure>
  </div></section>;
}

function BoardRecord() {
  return <dl className="board-record" aria-label="Board record">
    <div><dt>Board</dt><dd>B-014</dd></div><div><dt>Station</dt><dd>Station A</dd></div><div><dt>Result</dt><dd>Possible defect</dd></div><div><dt>Decision</dt><dd>Held for rework</dd></div>
  </dl>;
}

type Answer = { q: string; title: string; note: string; say?: string; media: ReactNode; more?: ReactNode; wide?: ReactNode; aliases?: string[]; theme: Choice["theme"] };
const ANSWERS: Record<string, Answer> = {
  N1: { q: "Which workstation had the lowest yield?", title: "machine-d, at 69.2%.", note: "12–18 October · four machines", say: "Yield is the share of inspections that pass.", theme: "navy", aliases: ["feature-monitor"], media: <Shot shot={SHOTS.yield} />,
    wide: <WeekBars hot="machine-d" />, more: <><Disclosure summary="Is the station online?"><Shot shot={SHOTS.stations} tight /></Disclosure></> },
  N2: { q: "Is one defect rising?", title: "See what needs a closer look.", note: "Alarm rules and recent alerts", theme: "navy", media: <Shot shot={SHOTS.alerts} /> },
  N3: { q: "What happened to this board?", title: "Look up one board’s result.", note: "Board B-014 · Station A", theme: "sea", media: <BoardRecord />,
    more: <Disclosure summary="Who did what, and when?"><Shot shot={SHOTS.log} tight /></Disclosure> },
  N4: { q: "What does the next shift need?", title: "Send the summary on a schedule.", note: "Reports and email schedules", theme: "navy", media: <Shot shot={SHOTS.reports} />,
    more: <Disclosure summary="Who has access?"><Shot shot={SHOTS.team} tight /></Disclosure> },
  N5: { q: "Can I just ask?", title: "Ask, then check the figures.", note: "Uses the same weekly figures", theme: "aqua", aliases: ["feature-ask"], media: <Exchange />,
    more: <a className="feature-action" href="#yield">Check the figures<span className="et-dart" aria-hidden="true">→</span></a> },
};
const NEXUS: Choice[] = GLINT_NEXUS.map(x => { const a = ANSWERS[x.id]!; return { id: x.anchor, label: a.q, sub: x.name, theme: a.theme, ...(a.aliases ? { aliases: a.aliases } : {}), body: <div className="nx">
  <div className="nx-media">{a.media}</div>
  <div className="nx-side"><p className="nx-note">{a.note}</p><h3>{a.title}</h3>{a.say && <p>{a.say}</p>}
    {a.more}
    <div data-row={x.anchor} className={cn("nx-go", a.theme !== "aqua" && "is-light")}><OldQuestion id={x.id} /><GoLink id={x.id} as="h4" /><AskLink id={x.id} /></div></div>
  {a.wide && <div className="nx-wide">{a.wide}</div>}
</div> }; });

/** Older chapter addresses and where their subject lives now. */
const LEGACY: Record<string, string> = { "feature-inspect": "challenge", follow: "challenge", capture: "challenge", compare: "challenge", inspect: "challenge", "feature-decide": "inside", operator: "inside", review: "inside" };

export function GlintPage() {
  useMovedQuestion();
  const hash = useRouterState({ select: s => s.location.hash });
  useEffect(() => {
    const h = hash || window.location.hash.slice(1);
    const to = LEGACY[h]; if (!to) return;
    const t = window.setTimeout(() => document.getElementById(to)?.scrollIntoView({ block: "start" }), 60);
    return () => window.clearTimeout(t);
  }, [hash]);
  return <>
    <section className="open-glint is-studio text-on-dark on-dark-focus"><Turn /><div className="page-grid">
      <div className="glint-head"><h1 className="open-title"><img src={asset("/images/03-glint-logo.png")} alt="" width={200} height={200} />Glint AI</h1>
        <p className="open-lead">Check circuit boards for visible faults. The station shows the operator where to look.</p>
        <p className="open-limit">We’ll need to test your board before confirming which faults it can detect.</p>
        <a href="#station" className="glint-see">Follow one board<span className="et-dart is-down" aria-hidden="true">↓</span></a></div>
      <TurnStill />
      <ul className="gpaths" aria-label="The two parts of Glint AI">
        <li><span className="gpath-pic is-board"><span><Pic name="component-inspection-macro" alt="Part of a circuit board with one empty position ringed" sizes="410px" /><svg viewBox="0 0 1024 1024" aria-hidden="true"><ellipse cx="368" cy="516" rx="128" ry="98" /></svg></span></span>
          <div><h2>Visual Inspection</h2><p className="gpath-q">Which part of this board needs attention?</p></div>
          <p className="gpath-d">The station checks visible parts and joints, gives a pass or fail result and shows the operator where to look.</p>
          <div className="gpath-do"><Btn href="#challenge">Try Visual Inspection</Btn><Evaluate variant="ghost" /></div></li>
        <li><span className="gpath-pic is-chart"><img src={asset("/images/yield-chart-detail.webp")} width={1244} height={406} alt="Yield chart for four workstations" /></span>
          <div><h2>Nexus</h2><p className="gpath-q">Which workstation or shift needs attention?</p></div>
          <p className="gpath-d">Compare inspection results across connected stations, investigate changes in yield and prepare shift reports.</p>
          <div className="gpath-do"><Btn href="#nexus">Explore Nexus</Btn><Btn href={NEXUS_ENQUIRY} variant="ghost">Discuss Nexus</Btn></div></li>
      </ul>
    </div></section>

    <section id="station"><BoardRun /></section>

    <section className="open-glint is-trial bg-glint text-on-dark on-dark-focus"><div className="page-grid"><BoardJourney /></div></section>

    <section id="inside" className="inside on-dark-focus"><div className="page-grid">
      <div className="inside-head"><h2 className="section-title">Inside the station</h2><p>Electrotek supplies and installs all of it: camera, lighting, computer and inspection software. Press a number to see what each part does.</p></div>
      <StationParts />
      <div className="inside-foot"><ImageViewer image={STATION} trigger={<button type="button" className="et-btn et-btn-ghost"><Expand aria-hidden="true" />See the labelled drawing</button>} /></div>
      <Disclosure summary="How engineers prepare a reference board" className="bj-how is-prep"><StationJourney /></Disclosure>
    </div></section>

    <section id="services" className="tpl-section"><div className="page-grid"><span id="look-for" />
      <Head title="What do you want to check?" copy="Choose a check to see how it works." />
      <ServiceTiles ids={["G1", "G2", "G3", "G4"]} layout="mosaic" />
    </div></section>

    <InspectionFacts />

    <section id="nexus" className="tpl-section"><div className="page-grid">
      <div className="head-row"><Head title="Nexus: what changed in production?" copy="Pick a question to see how the answer looks." /><Btn href={NEXUS_ENQUIRY}>Discuss Nexus</Btn></div>
      <Choices label="Nexus questions" items={NEXUS} stateKey="nx" layout="top" numbered={false} />
      <nav className="nx-all" aria-label="Nexus services"><p>Go straight to a service</p><ul>{GLINT_NEXUS.map(x => <li key={x.id}><SLink href={detailHref(x.id)}>{x.name}<Dart /></SLink></li>)}</ul></nav>
      <Disclosure summary="How do records reach Nexus, and who can see them?" className="nx-how"><dl>
        <div><dt>Sending records</dt><dd>Each connected station sends its inspection records to a central server through Sync Service.</dd></div>
        <div><dt>Who can see them</dt><dd>Agree which people and roles need access, and which records and images they should see.</dd></div>
        <div><dt>Protecting them</dt><dd>Nexus uses end-to-end encryption.</dd></div>
      </dl></Disclosure>
    </div></section>

    <LastQuestions id="evaluation" title="Before you send a board">
      <Faqs items={[
        { q: "What do you need from us?", a: "Start with a board you know is good and one that shows the fault. Together we can decide which areas to inspect and what variation is acceptable." },
        { q: "How do we know it works for our boards?", a: BOARD_TRIAL },
        { q: "Do we need a separate camera?", a: "The station comes with its camera and lighting." },
      ]} />
    </LastQuestions>
  </>;
}
