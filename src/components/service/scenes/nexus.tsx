import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { SLink } from "@/components/site/SLink";
import { Dart } from "@/components/site/Adapters";
import { SHOTS, Shot } from "@/components/template/Gallery";
import { Sparkle } from "@/components/template/primitives";
import { cn } from "@/lib/utils";
import { Btn2, PhotoCrop, Scene, Seg, Track, useRun, useScene } from "../kit";

/** Weekly totals read from the dashboard (12–18 October). `from` is the first day each machine's line appears. */
export const WEEK = [["machine-a", 93.1, "16,779", 12], ["machine-b", 91.5, "16,824", 12], ["machine-c", 88.2, "16,815", 12], ["machine-d", 69.2, "3,702", 16]] as const;
export const ALL = ["All four", 89.4, "54,120", 12] as const;
const DAYS = [12, 13, 14, 15, 16, 17, 18];

/** `days` adds the days each machine reported on, with the chosen span outlined. */
export function WeekBars({ hot, days }: { hot?: string | undefined; days?: readonly [number, number] }) {
  return <div className={cn("bars", days && "has-days")}><p className="bars-date">Weekly totals, 12–18 October</p><dl>
    {[...WEEK, ALL].map(([m, v, r, from]) => <div key={m} className={cn("bar", m === hot && "is-hot", hot && m !== hot && "is-dim", m === "All four" && "is-all")}>
      <dt>{m}</dt><dd><span className="bar-track" aria-hidden="true"><i style={{ width: `${v}%` }} /></span><b>{v.toFixed(1)}%</b><small>{r} runs</small>
        {days && <span className="bar-days"><span className="sr-only">Reports on {from}–18 October</span>{DAYS.map(d => <i key={d} aria-hidden="true" className={cn(d >= from && "is-in", d >= days[0] && d <= days[1] && "is-sel")} />)}</span>}</dd></div>)}
  </dl></div>;
}

/* N1: a bracket moves over the days. The figures are weekly totals and never change with it. */
export function YieldScene() {
  const [s, set, reset] = useScene<{ from: number; to: number; touched: boolean }>("N1", { from: 12, to: 18, touched: false });
  const start = useRef<number | null>(null);
  const span = (a: number, b: number) => set({ from: Math.min(a, b), to: Math.max(a, b), touched: true });
  const dayAt = (e: PointerEvent) => { const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-day]"); return el ? Number(el.dataset["day"]) : null; };
  const late = s.from >= 16, whole = s.from === 12 && s.to === 18, name = s.from === s.to ? `${s.from} October` : `${s.from}–${s.to} October`;
  return <Scene title="Move the bracket, then find the row" hint="Drag across the days or use a button. Each row shows the days that machine reported."
    status={!s.touched ? "Four workstations, one week. machine-a is highest at 93.1%." : late ? "machine-d reports only on 16–18 October. Its total for the week is 69.2%, the lowest of the four." : whole ? "Whole week: 54,120 runs and 89.4% together. machine-d is lowest at 69.2%, from only 3,702 runs." : `${name} selected. The rows still show totals for the whole week, because the demo has no daily figures.`}
    onReset={reset}
    controls={<Seg label="Dates" value={!s.touched ? null : s.from === 16 && s.to === 18 ? "late" : whole ? "week" : null} options={[["week", "Whole week"], ["late", "16–18 October"]] as const} onPick={k => (k === "week" ? span(12, 18) : span(16, 18))} />}>
    <div className="yield">
      <div className="days" role="group" aria-label="Days in October"
        onPointerDown={e => { const d = dayAt(e); if (d) { start.current = d; span(d, d); } }} onPointerMove={e => { if (start.current === null) return; const d = dayAt(e); if (d) span(start.current, d); }} onPointerUp={() => { start.current = null; }} onPointerLeave={() => { start.current = null; }}
        style={{ "--a": s.from - 12, "--z": s.to - s.from + 1 } as CSSProperties}>
        {DAYS.map(d => <button key={d} type="button" data-day={d} aria-pressed={d >= s.from && d <= s.to} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); span(d, d); } }}><small>Oct</small>{d}</button>)}
        <span className="days-bracket" aria-hidden="true"><b>{name}</b></span>
      </div>
      <WeekBars hot={s.touched && (late || whole) ? "machine-d" : undefined} days={[s.from, s.to]} />
    </div>
  </Scene>;
}

/* N2: inspections pass along a rail, one at a time. Only the one that meets the rule turns over into an alert. */
const EVENTS = [true, false, true, false, false];
const RULES = { single: { label: "Any failure", hit: 1, text: "One inspection failed", look: "Look at board 2 first." }, cluster: { label: "Two failures in a row", hit: 4, text: "Two inspections in a row failed", look: "Look at boards 4 and 5 first." } } as const;
export function AlertScene() {
  const [s, set, reset] = useScene<{ rule: keyof typeof RULES; at: number }>("N2", { rule: "single", at: -1 });
  const [run, stop] = useRun(); const [busy, setBusy] = useState(false);
  const r = RULES[s.rule], hit = s.at === r.hit;
  const play = () => { set({ at: -1 }); setBusy(true); run(r.hit + 1, 280, i => { set({ at: i }); if (i === r.hit) setBusy(false); }); };
  return <Scene title="Play five inspections against a rule" hint="The rail stops at the first match, and that inspection turns into an alert."
    status={hit ? `Inspection ${r.hit + 1} meets the rule. ${r.text}. ${r.look}` : busy ? "Checking each inspection…" : `Rule: ${r.label.toLowerCase()}. Press play.`}
    onReset={() => { stop(); setBusy(false); reset(); }}
    controls={<><Seg label="Rule" value={s.rule} options={[["single", RULES.single.label], ["cluster", RULES.cluster.label]] as const} onPick={k => { stop(); setBusy(false); set({ rule: k, at: -1 }); }} />
      <Btn2 onClick={busy ? () => { stop(); setBusy(false); } : play}>{busy ? "Pause" : hit ? "Play again" : "Play the events"}</Btn2></>}>
    <div className="railrow">
      <ol className="rail" style={{ "--at": s.at } as CSSProperties}><span className="rail-now" aria-hidden="true" />{EVENTS.map((ok, i) => { const alert = hit && i === r.hit; return <li key={i} className={cn(i <= s.at && (ok ? "is-ok" : "is-fail"), alert && "is-alert")}>
        <span className="rail-dot" aria-hidden="true">{i <= s.at ? (ok ? "✓" : "✕") : i + 1}</span>
        <div className="rail-card" key={String(alert)}>{alert ? <><strong>Alert</strong><span>{r.text}.</span></> : <><strong>Board {i + 1}</strong><span>{i <= s.at ? (ok ? "Pass" : "Fail") : "Not inspected yet"}</span></>}</div></li>; })}</ol>
      <figure className={cn("rail-real on-dark-focus", hit && "is-lit")}><Shot shot={SHOTS.alarms} /><figcaption>An alert like this is kept in Nexus with its rule, its time and how it ended.</figcaption></figure>
    </div>
  </Scene>;
}

/* N3: the stub with the board's ID leaves its tag and docks in the one record it belongs to. */
export function TraceScene() {
  const [s, set, reset] = useScene<{ tag: "known" | "unknown" | null }>("N3", { tag: null });
  const [run, setRun] = useState(0); const known = s.tag === "known";
  const rec: [string, string][] = [["Station", "Station A"], ["Result", "Possible defect"], ["Decision", "Held for rework"]];
  return <Scene title="Look up one board" hint="Tear off a stub and see which record it fits."
    status={!s.tag ? "Two board tags. One has a matching record." : known ? "B-014 matches one record from Station A." : "No record matches this tag, so no result is shown."}
    onReset={() => { reset(); setRun(0); }} controls={<Seg label="Board tag" value={s.tag} options={[["known", "B-014"], ["unknown", "Unknown tag"]] as const} onPick={k => { set({ tag: k }); setRun(r => r + 1); }} />}>
    <div className="receipt" data-kind={s.tag ?? "none"}>
      <div className="btag"><span className="btag-hole" aria-hidden="true" /><span>Board tag</span><strong>{s.tag === "unknown" ? "? ? ?" : "B-014"}</strong><i aria-hidden="true" /><em className="btag-stub">{s.tag ? "Stub torn off" : "Stub: board ID"}</em></div>
      <Track run={run} ms={400} packet={s.tag === "unknown" ? "? ? ?" : "B-014"} state={!s.tag ? "idle" : known ? "on" : "cut"} label={s.tag === "unknown" ? "No record has this ID" : "Match on board ID"} />
      <div key={run} className={cn("ticket", known && "is-on", s.tag === "unknown" && "is-none")}><div className="ticket-top">Inspection record<b>{known ? "B-014" : s.tag ? "None found" : "Empty"}</b></div>{known && <PhotoCrop name="solder-inspection-macro" area={[.36, .44, .24, .3]} ratio={2} at={["84vw", "330px"]} alt="Inspection picture kept with B-014: solder joining two contacts" className="ticket-pic" />}<dl className="dl-plain">{rec.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{known ? b : "–"}</dd></div>)}</dl></div>
    </div>
  </Scene>;
}

/* N4: the same summary either way. Only its time stamp moves: onto the page now, or into a calendar cell. */
export function ReportScene() {
  const [s, set, reset] = useScene<{ mode: "now" | "later" | null }>("N4", { mode: null });
  const stamp = (t: string) => <b className="stamp">{t}</b>;
  return <Scene title="Now, or for the next shift?" hint="The summary is the same. Choose when it is prepared."
    status={!s.mode ? "The summary is ready to read. Choose its timing." : s.mode === "now" ? "Prepared now: a summary of 12–18 October." : "Scheduled: the same summary, placed at the start of tomorrow’s day shift."}
    onReset={reset} controls={<Seg label="When" value={s.mode} options={[["now", "Now"], ["later", "Scheduled"]] as const} onPick={k => set({ mode: k })} />}>
    <div className="report" data-mode={s.mode ?? "none"}>
      <article className="paper" aria-label="Shift summary"><header><p>Shift summary</p><span className="paper-slot">{s.mode === "now" ? stamp("Prepared now") : s.mode === "later" ? "Stamp moved to the calendar" : "Not stamped yet"}</span></header>
        <p className="paper-lead"><strong>89.4%</strong> yield across four workstations, 12–18 October.</p>
        <table><thead><tr><th scope="col">Workstation</th><th scope="col">Yield</th><th scope="col">Runs</th></tr></thead><tbody>{WEEK.map(([m, v, r]) => <tr key={m} className={cn(m === "machine-d" && "is-low")}><th scope="row">{m}</th><td>{v.toFixed(1)}%</td><td>{r}</td></tr>)}</tbody></table>
        <p className="paper-next"><strong>Look at first:</strong> machine-d. It reported on three days only.</p></article>
      <div className="cal" role="group" aria-label="Shift calendar"><p>Shift calendar</p><div className="cal-grid"><span /><span>Today</span><span>Tomorrow</span>
        <span>Day shift</span><i /><i className={cn(s.mode === "later" && "is-set")}>{s.mode === "later" ? stamp("Shift summary") : <small>Next handover</small>}</i>
        <span>Night shift</span><i /><i /></div></div>
    </div>
  </Scene>;
}

/* N5: the Ask Nexus box, then a spotlight on the figure in the original yield view. Chip positions are fractions of that picture. */
const VIEW = [1, .47, 0, .53] as const; // the chart panel: width, top, left, height of the original picture
const ASK = [
  { q: "Which workstation had the lowest yield?", a: "machine-d, at 69.2% for 12–18 October.", b: "It made 3,702 runs, far fewer than the others.", chip: [.732, .5715, .1655, .0375] },
  { q: "What did all four reach together?", a: "89.4% for 12–18 October.", b: "That covers 54,120 runs.", chip: [.021, .5715, .1775, .0375] },
  { q: "Which workstation had the highest yield?", a: "machine-a, at 93.1% for 12–18 October.", b: "It made 16,779 runs.", chip: [.204, .5715, .1705, .0375] },
] as const;
export function AssistantScene() {
  const [s, set, reset] = useScene<{ q: number | null; step: number }>("N5", { q: null, step: 0 });
  const [run, stop] = useRun(); const x = s.q === null ? null : ASK[s.q]!, y = SHOTS.yield, lit = x && s.step >= 3 ? x.chip : null;
  const pick = (i: number) => { set({ q: i, step: 0 }); run(4, 320, n => set({ step: n })); };
  return <Scene title="Ask, then check the figure" hint="Choose a question. The answer comes first, then the place in the yield view it was read from." className="is-dark"
    status={x && s.step >= 2 ? `${x.a} ${x.b}` : x ? "Preparing the answer…" : "Choose one of three questions."} onReset={() => { stop(); reset(); }}
    controls={<div className="ask-list" role="group" aria-label="Questions">{ASK.map((a, i) => <button key={a.q} type="button" aria-pressed={s.q === i} onClick={() => pick(i)}><Sparkle className="h-4 w-4" />{a.q}</button>)}</div>}
    extra={<SLink href="/glint/nexus/yield" className="et-textlink">See how the figures compare<Dart /></SLink>}>
    <div className="asking">
      <div className="asking-box"><p className="asking-q"><Sparkle className="h-5 w-5" /><span>Ask Nexus…</span><strong key={s.q}>{x ? x.q : "Choose a question above"}</strong></p>
        <div className={cn("asking-a", x && s.step >= 1 && "is-in")}><p>{x ? x.a : "The answer appears here."}</p><p className={cn(x && s.step >= 2 && "is-in")}>{x ? x.b : ""}</p></div></div>
      <figure className={cn("evidence", lit && "is-lit")}><div className="evidence-view" style={{ aspectRatio: `${y.w} / ${y.h * VIEW[3]}` }}>
          <img src={y.src} width={y.w} height={y.h} loading="lazy" alt={y.alt} style={{ top: `${-VIEW[1] / VIEW[3] * 100}%` }} />
          {lit && <span className="evidence-spot" aria-hidden="true" style={{ left: `${lit[0] * 100}%`, top: `${(lit[1] - VIEW[1]) / VIEW[3] * 100}%`, width: `${lit[2] * 100}%`, height: `${lit[3] / VIEW[3] * 100}%` }} />}</div>
        <figcaption>{lit ? <><span className="loupe" aria-hidden="true" style={{ aspectRatio: `${lit[2] * y.w} / ${lit[3] * y.h}` }}><img src={y.src} alt="" width={y.w} height={y.h} style={{ width: `${100 / lit[2]}%`, left: `${-lit[0] / lit[2] * 100}%`, top: `${-lit[1] / lit[3] * 100}%` }} /></span>Read from here</> : "Daily yield in Nexus"}</figcaption></figure>
    </div>
  </Scene>;
}

/** Second section on Nexus pages: how to read the evidence, with the real view beside it where the example above has not shown it. */
const READ: Record<string, { title: string; points: [string, string][]; media?: ReactNode }> = {
  N1: { title: "How to read the yield view", media: <Shot shot={SHOTS.yieldDays} />, points: [["Read the counts", "machine-d ran 3,702 inspections. The others ran almost 17,000 each."], ["Then the share", "A small number of runs can move a percentage a long way."], ["Then the record", "The chart shows where to look. Open the inspection records before you name a cause."]] },
  N2: { title: "What to agree for each alert", points: [["The condition", "The rule in the view above watches for yield below 85% over 300 runs."], ["Who is told", "That rule names the roles that receive it: engineers and admins."], ["What ends it", "Recent alarms show when a workstation recovered."]] },
  N3: { title: "What one record needs to answer", points: [["Which board?", "The identifier has to be the same in both places."], ["Which inspection?", "A board can be inspected more than once. Agree which result you need."], ["What next?", "Decide who acts on a result that is still open."]], media: <RecordZoom /> },
  N4: { title: "What goes into a schedule", media: <Shot shot={SHOTS.schedule} />, points: [["The period", "Choose the days the report should cover."], ["The scope", "Choose the machines and products to include."], ["The people", "Decide when it should be ready and who needs it."]] },
  N5: { title: "Before you rely on an answer", points: [["Find the figure", "The spotlight shows where each answer was read from."], ["Count the inspections", "A percentage from a short run can move a long way."], ["Open the record", "Go from the figure to the inspections when something looks wrong."]] },
};
function RecordZoom() {
  const [on, setOn] = useState(0);
  const rows = [["Board", "B-014"], ["Station", "Station A"], ["Result", "Possible defect"], ["Decision", "Held for rework"]];
  return <div className="rec"><p className="rec-top">Inspection record</p>{rows.map(([a, b], i) => <button key={a} type="button" aria-pressed={on === i} onClick={() => setOn(i)} className={cn(on === i && "is-on")}><span>{a}</span><strong>{b}</strong></button>)}</div>;
}
export function DataView({ id }: { id: string }) {
  const r = READ[id]!;
  return <div className={cn("readview", !r.media && "is-text")}>{r.media && <div className="readview-media on-dark-focus">{r.media}</div>}
    <div><h2 className="section-title">{r.title}</h2><ol className="readview-points">{r.points.map(([a, b]) => <li key={a}><strong>{a}</strong>{b}</li>)}</ol></div></div>;
}
