import { type CSSProperties } from "react";
import { Disclosure, TextLink } from "@/components/site/Shell";
import { detailHref, service } from "@/lib/services";
import { cn } from "@/lib/utils";
import { Btn2, Scene, Seg, Track, useRun, useScene } from "../kit";

/* D1: one event crosses three checkpoints. Each keeps its own line of text once the event has passed. */
const EV = { cycle: { label: "Cycle finished", says: ["Noticed: the cycle has ended", "Turned into an event report", "Received: cycle finished"] }, alarm: { label: "Alarm raised", says: ["Noticed: an alarm is active", "Reported as an alarm message", "Received: alarm raised"] } } as const;
const LAY = [["Your application", "Machine logic your developers write"], ["Communications layer", "Built with CIMConnect"], ["Factory host", "The customer’s system"]] as const;
export function TraceLayersScene() {
  const [s, set, reset] = useScene<{ ev: keyof typeof EV; at: number }>("D1", { ev: "cycle", at: -1 });
  const [run, stop] = useRun(), e = EV[s.ev];
  const go = (ev: keyof typeof EV) => { set({ ev, at: -1 }); run(3, 240, i => set({ at: i })); };
  return <Scene title="Follow one event out of your application" hint="Pick an event the host might need." className="is-dark"
    status={s.at < 0 ? "No event sent yet." : s.at < 2 ? `${e.label}: on its way to the host…` : `${e.label}: one event, seen at all three checkpoints. The factory host has it.`} onReset={() => { stop(); reset(); }}
    controls={<Seg label="Event" value={s.at < 0 ? null : s.ev} options={[["cycle", "Cycle finished"], ["alarm", "Alarm raised"]] as const} onPick={go} />}
    extra={<Disclosure summary="What the message means, in plain words"><p>Your application decides that something happened. The communications layer puts it into SECS/GEM terms. The host receives it and applies the factory’s own rules.</p></Disclosure>}>
    <div className="checks3">{LAY.map(([t, d], i) => <div key={t} className="checks3-cell">{i > 0 && <Track run={s.at >= i ? 1 : 0} ms={220} packet={e.label} state={s.at >= i ? "on" : "idle"} label={i === 1 ? "Event" : "SECS/GEM"} />}
      <div className={cn("check3", s.at >= i && "is-on", i === 1 && "is-kit")}><strong>{t}</strong><span>{d}</span><p>{s.at >= i ? e.says[i] : "Nothing yet"}</p></div></div>)}</div>
  </Scene>;
}

/* D2: the phrase in the specification opens the objects it depends on, directly under it. */
const SPEC = [["carrier", "carrier functions", ["Carrier", "Load port"]], ["substrate", "substrate tracking", ["Substrate", "Carrier", "Load port"]], ["job", "job functions", ["Job", "Substrate", "Carrier", "Load port"]]] as const;
const WHY: Record<string, string> = { Job: "Says what to do", Substrate: "The material worked on", Carrier: "Holds the substrates", "Load port": "Where the carrier arrives" };
export function FanScene() {
  const [s, set, reset] = useScene<{ r: string | null }>("D2", { r: null });
  const cur = SPEC.find(x => x[0] === s.r);
  return <Scene title="Open a requirement" hint="Press a highlighted phrase, or use the buttons."
    status={!s.r ? "Nothing selected." : s.r === "none" ? "Recipe handling isn’t named in this specification, so nothing is selected. Ask the factory before you build it." : `${cur![2][0]} functions depend on ${cur![2].slice(1).map(x => x.toLowerCase()).join(", ").replace(/, ([^,]*)$/, " and $1")}.`} onReset={reset}
    controls={<div className="req4" role="group" aria-label="Requirement">{([["carrier", "Carrier"], ["substrate", "Substrate"], ["job", "Job"], ["none", "Not named"]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={s.r === k} onClick={() => set({ r: k })}>{l}</button>)}</div>}>
    <div className="fan2"><div className="spec-paper"><span>Factory specification</span><p>The equipment shall support {SPEC.map(([k, t], i) => <span key={k}>{i === 2 ? " and " : i ? ", " : ""}<button type="button" className={cn("spec-mark", s.r === k && "is-on")} aria-pressed={s.r === k} onClick={() => set({ r: k })}>{t}</button></span>)}.</p></div>
      <div className={cn("fan2-stem", cur && "is-open")} aria-hidden="true" key={`s${s.r}`} />
      {cur ? <ul className="fan2-out" key={s.r} style={{ "--n": cur[2].length } as CSSProperties}>{cur[2].map((o, i) => <li key={o} className={cn(!i && "is-first")} style={{ "--k": i } as CSSProperties}><small>{i ? "Needed by it" : "Named in the text"}</small><strong>{o}</strong><span>{WHY[o]}</span></li>)}</ul>
        : <p className="fan2-none">{s.r === "none" ? "Not named in the specification, so nothing opens." : "The objects behind a requirement open here."}</p>}</div>
  </Scene>;
}

/* D3: a branch folds into a manifest: each chosen item once, with how many and its unit. */
const BR = [["Process module", [["Temperature", "1", "°C"], ["Pressure", "1", "kPa"], ["Process state", "1", "State name"]]], ["Load port", [["Carrier present", "2", "Yes or no"], ["Door state", "2", "State name"]]], ["Transfer robot", [["Arm position", "3", "mm"]]]] as const;
const LEAVES = BR.flatMap(([b, l]) => l.map(x => [x[0], x[1], x[2], b] as const));
export function LeafScene() {
  const [s, set, reset] = useScene<{ open: number | null; got: string[] }>("D3", { open: 0, got: [] });
  const flip = (x: string) => set(p => ({ got: p.got.includes(x) ? p.got.filter(y => y !== x) : [...p.got, x] }));
  const rows = s.got.map(g => LEAVES.find(l => l[0] === g)!), total = rows.reduce((n, r) => n + Number(r[1]), 0);
  return <Scene title="Build the collector’s list" hint="Open a branch. Press an item to add it, and again to take it off." className="is-dark"
    status={rows.length ? `${rows.length} item${rows.length > 1 ? "s" : ""} on the list, ${total} value${total > 1 ? "s" : ""} to collect: ${s.got.join(", ")}.` : "The list is empty."} onReset={reset}
    controls={<Btn2 disabled={!s.got.length} onClick={() => set(p => ({ got: p.got.slice(0, -1) }))}>Undo</Btn2>}>
    <div className="leaf"><div className="mtree"><p>Equipment</p>{BR.map(([b, l], i) => <div key={b} className={cn("mbranch", s.open === i && "is-on")}><button type="button" className="mbranch-t" aria-expanded={s.open === i} onClick={() => set({ open: s.open === i ? null : i })}>{b}<span aria-hidden="true">{s.open === i ? "–" : "+"}</span></button>
        {s.open === i && <ul>{l.map(([x, , u]) => <li key={x}><button type="button" aria-pressed={s.got.includes(x)} onClick={() => flip(x)}>{x}<small>{u}</small></button></li>)}</ul>}</div>)}</div>
      <div className="manifest"><p>Collector list</p><table><thead><tr><th scope="col">Item</th><th scope="col">Values</th><th scope="col">Unit</th></tr></thead><tbody>{rows.map(r => <tr key={r[0]}><th scope="row">{r[0]}<small>{r[3]}</small></th><td>{r[1]}</td><td>{r[2]}</td></tr>)}{!rows.length && <tr className="is-empty"><td colSpan={3}>Items you choose appear here</td></tr>}</tbody>{!!rows.length && <tfoot><tr><th scope="row">Total</th><td>{total}</td><td>values</td></tr></tfoot>}</table></div></div>
  </Scene>;
}

/* D4: one task fans the application into three layers. The operator display on the front one shows the result. */
const TASK = { job: { label: "Start a job", l: ["Choose the job and press start", "Check the recipe and the door before starting", "Door, stage and process unit each report ready"], show: ["Job J-07 running", ""] }, alarm: { label: "Clear an alarm", l: ["Read the alarm and confirm the check", "Hold the job until the check is confirmed", "The device that raised the alarm reports its state"], show: ["Alarm: door open", "No alarms. Ready"] }, recipe: { label: "Change a recipe", l: ["Choose a different recipe", "Allow the change only between jobs", "Each device receives its own settings"], show: ["Recipe B selected", ""] } } as const;
const LN = ["Operator task", "Application behaviour", "Device responsibilities"], REST = ["What the person does", "What the software coordinates", "What each device handles"];
export function StackScene() {
  const [s, set, reset] = useScene<{ t: keyof typeof TASK | null; clear: boolean }>("D4", { t: null, clear: false });
  const [run, stop] = useRun(), t = s.t ? TASK[s.t] : null, alarm = s.t === "alarm" && !s.clear;
  const pick = (k: keyof typeof TASK) => { stop(); set({ t: k, clear: false }); if (k === "alarm") run(4, 420, i => { if (i === 3) set({ clear: true }); }); };
  return <Scene title="Pull one task apart" hint="Choose a task. The layers fan out to show who does what."
    status={!t ? "Three layers, closed together. The operator display is ready." : s.t === "alarm" ? (s.clear ? "The check is confirmed and the device reports normal, so the display returns to ready. The held job can continue." : "An alarm is showing. The application holds the job until the check is confirmed.") : `${t.label}: the application coordinates the middle layer. ${t.l[1]}.`} onReset={() => { stop(); reset(); }}
    controls={<Seg label="Task" value={s.t} options={(Object.keys(TASK) as (keyof typeof TASK)[]).map(k => [k, TASK[k].label] as const)} onPick={pick} />}>
    <div className="fanout"><ol className={cn("sheets", t && "is-apart")}>{LN.map((n, i) => <li key={n} className={cn(i === 1 && "is-mid")} style={{ "--k": i } as CSSProperties}><strong>{n}</strong><span>{t ? t.l[i] : REST[i]}</span></li>)}</ol>
      <div className={cn("opdisplay", alarm && "is-alarm")}><p>Operator display</p><strong key={`${s.t}${s.clear}`}>{!t ? "Ready" : s.t === "alarm" ? t.show[s.clear ? 1 : 0] : t.show[0]}</strong><span>{alarm ? "Job held" : s.t === "alarm" ? "Job may continue" : t ? "No alarms" : "Waiting for a task"}</span></div></div>
  </Scene>;
}

/** Second section on SDK pages: where the toolkit sits, and who can build it for you. */
const PLACE: Record<string, { at: number; copy: string; build: string }> = {
  D1: { at: 1, copy: "CIMConnect sits between your application and the factory host. Your developers decide when an event happens. The toolkit gives them the functions to report it.", build: "C1" },
  D2: { at: 1, copy: "CIM300 sits in the same layer and adds the material-handling behaviour: carriers, substrates and jobs.", build: "C2" },
  D3: { at: 2, copy: "CIMPortal Plus sits beside the host connection. It gives a separate collection system a structured view of equipment data.", build: "C3" },
  D4: { at: 0, copy: "CIM Control Framework is not a communication protocol. It structures the equipment application itself.", build: "E1" },
};
export function ToolkitPlace({ id }: { id: string }) {
  const p = PLACE[id]!, s = service(id), b = service(p.build);
  const L = [["Equipment application", "Operator screens, recipes, alarms"], ["Host communication", "Events, status and material handling"], ["Data collection interface", "Structured equipment data"]];
  return <div className="place"><figure className="place-art"><p className="place-tag">Your equipment</p>{L.map(([a, d], i) => <div key={a} className={cn(i === p.at && "is-here")}><strong>{a}</strong><span>{i === p.at ? s.name : d}</span></div>)}<p className="place-out">{p.at === 2 ? "Collection system" : p.at === 1 ? "Factory host" : "Operator and devices"}</p></figure>
    <div><h2 className="section-title">Where {s.name} fits</h2><p className="tpl-body">{p.copy}</p>
      <div className="place-or"><p><strong>Your developers build it</strong>Ask about the toolkit, your environment and the first requirement.</p><p><strong>You want it built for you</strong>Electrotek can do the implementation as a project.</p></div>
      <TextLink href={detailHref(b.id)}>{`See ${b.short}`}</TextLink></div></div>;
}
