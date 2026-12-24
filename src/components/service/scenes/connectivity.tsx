import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { Pic, type PictureName } from "@/components/site/Pic";
import { cn } from "@/lib/utils";
import { Box, Btn2, Scene, Seg, Track, useRun, useScene, useScrollStep, type NoteApi } from "../kit";

/** One end of a labelled path, shown as the real thing. */
const EndPic = ({ name, pos }: { name: PictureName; pos?: string }) => <span className="endpic"><Pic name={name} alt="" sizes="220px" pos={pos} /></span>;

/* C1: two tracks, one for each direction. A request goes out on the first, its value comes back on the second. */
export function ExchangeScene() {
  const [s, set, reset] = useScene<{ mode: "alarm" | "event" | "status"; sent: boolean }>("C1", { mode: "alarm", sent: false });
  const [run, setRun] = useState(0); const st = s.sent && s.mode === "status", al = s.sent && s.mode === "alarm", ev = s.sent && !st, what = al ? "Alarm: door open" : "Cycle complete";
  return <Scene title="Send one message each way" hint="Choose a message and follow it."
    status={!s.sent ? "Nothing has been sent yet." : al ? "The door opened, so the equipment raised an alarm without being asked. The host now holds “Alarm: door open”." : ev ? "The cycle finished, so the equipment reported it. The host now holds “Cycle complete”." : "The host asked for the operating status. The equipment returned its current value, “Ready”."}
    onReset={() => { reset(); setRun(0); }}
    controls={<Seg label="Message" value={s.sent ? s.mode : null} options={[["alarm", "Raise an alarm"], ["event", "Cycle finished"], ["status", "Request status"]] as const} onPick={m => { set({ mode: m, sent: true }); setRun(r => r + 1); }} />}>
    <div className="twoway">
      <div className={cn("endpoint", ev && "is-from")}><EndPic name="machine-cycle-poster" /><strong>Equipment</strong><span>{al ? "Door open, stopped" : ev ? "Cycle finished" : st ? "Status: Ready" : "Running a cycle"}</span></div>
      <div className="twoway-mid">
        <Track rev run={run} packet="Status?" state={st ? "on" : "idle"} label="Host asks the equipment" ms={420} />
        <Track run={run} packet={st ? "Ready" : what} state={s.sent ? "on" : "idle"} label="Equipment tells the host" ms={480} delay={st ? 460 : 0} /></div>
      <div className={cn("endpoint", st && "is-from")}><EndPic name="control-screens" pos="20% 50%" /><strong>Factory host</strong><span key={run} className={cn(s.sent && "is-got")} style={{ "--wait": st ? "940ms" : "480ms" } as CSSProperties}>{al ? "Received: alarm, door open" : ev ? "Received: cycle complete" : st ? "Received: Ready" : "Nothing received yet"}</span></div>
    </div>
  </Scene>;
}

/* C2: an original isometric carrier. One substrate lifts 12px and a line runs from it to its job card. */
export function CarrierArt({ slot, job = true }: { slot: number | null; job?: boolean }) {
  const lift = slot === null ? null : { x: 96 + slot * 36 + 182, y: 196 + slot * 17 - 88 - 74 - 12 };
  return <svg viewBox="0 0 520 330" className="carrier" role="img" aria-label={`Drawing of a carrier with five numbered slots${slot === null ? "" : `, substrate ${slot + 1} raised`}`}>
    <path d="M60 210 250 300 460 200 270 110z" fill="#0A3847" /><path d="M60 210v26l190 90v-26z" fill="#05525C" /><path d="M250 300v26l210-100v-26z" fill="#111D33" />
    {[0, 1, 2, 3, 4].map(i => { const x = 96 + i * 36, y = 196 + i * 17; const up = slot === i;
      return <g key={i} className={cn("wafer", up && "is-up", up && !job && "is-open")}><path d={`M${x} ${y}l182-88v-74l-182 88z`} fill={up ? "#BDECE7" : "#EEF7F6"} stroke={up ? "#0A7A70" : "#8FB7BD"} strokeWidth={up ? 4 : 2} /><circle cx={x + 17} cy={y - 28} r="14" fill={up ? "#FEBD21" : "#111D33"} /><text x={x + 17} y={y - 22} fontSize="17" fontWeight="700" textAnchor="middle" fill={up ? "#111D33" : "#fff"}>{i + 1}</text></g>; })}
    <path d="M60 210v-34l12 6v34z M250 300v-34l14-7v34z" fill="#32BEAF" />
    {lift && <path key={`${slot}${job}`} className={cn("carrier-trace", !job && "is-cut")} pathLength={1} d={`M${lift.x} ${lift.y + 24}H520`} />}
  </svg>;
}
export function CarrierScene() {
  const [s, set, reset] = useScene<{ slot: number | null; job: boolean }>("C2", { slot: null, job: true });
  const id = s.slot === null ? null : `S-0${s.slot + 1}`;
  return <Scene title="Follow one substrate to its job" hint="Choose a slot. Then remove the job from the specification."
    status={!id ? "Five substrates in one carrier." : s.job ? `Substrate ${id}, in slot ${s.slot! + 1}, belongs to job J-07.` : `Substrate ${id} is still in slot ${s.slot! + 1}, but no job is specified for it. Ask which job function the factory expects.`} onReset={reset}
    controls={<><Seg label="Slot" value={s.slot === null ? null : String(s.slot)} options={[0, 1, 2, 3, 4].map(i => [String(i), `Slot ${i + 1}`] as const)} onPick={k => set({ slot: Number(k) })} />
      <Btn2 pressed={!s.job} onClick={() => set({ job: !s.job, slot: s.slot ?? 2 })}>{s.job ? "Remove the job" : "Restore the job"}</Btn2></>}>
    <div className="gem300"><CarrierArt slot={s.slot} job={s.job} />
      <div className={cn("jobcard", id && "is-on", id && !s.job && "is-cut")} key={`${id}${s.job}`}><p>{s.job ? "Job J-07" : "Job not specified"}</p><dl className="dl-plain"><div><dt>Carrier</dt><dd>C-01</dd></div><div><dt>Slot</dt><dd>{id ? s.slot! + 1 : "–"}</dd></div><div><dt>Substrate</dt><dd>{id ?? "–"}</dd></div></dl></div></div>
  </Scene>;
}

/* C3: an item in the equipment model, its unit, and five samples collected in order. A missing sample stays missing. */
const TREE = [["Process module", [["temp", "Temperature"], ["press", "Pressure"]]], ["Load port", [["carrier", "Carrier present"]]]] as const;
const SERIES: Record<string, { unit: string; say: string; v: string[]; y: number[] }> = {
  temp: { unit: "°C", say: "degrees Celsius", v: ["61.2", "63.0", "64.1", "63.7", "64.8"], y: [38, 52, 61, 58, 66] },
  press: { unit: "kPa", say: "kilopascals", v: ["101.8", "101.4", "101.1", "100.3", "100.1"], y: [70, 64, 60, 48, 45] },
  carrier: { unit: "yes or no", say: "a yes or no value", v: ["Yes", "Yes", "No", "No", "Yes"], y: [80, 80, 20, 20, 80] },
};
export function ModelScene() {
  const [s, set, reset] = useScene<{ item: string | null; at: number; gap: boolean }>("C3", { item: null, at: -1, gap: false });
  const [run, stop] = useRun();
  const pick = (item: string, gap = s.gap) => { set({ item, gap, at: -1 }); run(5, 180, i => set({ at: i })); };
  const d = s.item ? SERIES[s.item]! : null, v = d?.y ?? [];
  const name = TREE.flatMap(t => t[1] as readonly (readonly [string, string])[]).find(x => x[0] === s.item)?.[1];
  const lost = (i: number) => s.gap && i === 2;
  return <Scene title="Choose an item, then collect five readings" hint="The item sets the unit. Remove a reading and see what the collector is left with." className="is-dark"
    status={!d ? "No item selected." : s.at < 4 ? `Collecting ${name}…` : s.gap ? `${name}, in ${d.say}: reading 3 is missing. Nothing is drawn in its place.` : `${name}, in ${d.say}: five of five readings received.`} onReset={() => { stop(); reset(); }}
    controls={<><Btn2 disabled={!s.item} onClick={() => s.item && pick(s.item)}>Collect again</Btn2><Btn2 pressed={s.gap} onClick={() => pick(s.item ?? "temp", !s.gap)}>{s.gap ? "Restore the reading" : "Remove a reading"}</Btn2></>}>
    <div className="model">
      <div className="mtree"><p>Equipment</p>{TREE.map(([b, leaves]) => <div key={b} className={cn("mbranch", leaves.some(l => l[0] === s.item) && "is-on")}><p>{b}</p><ul>{leaves.map(([k, l]) => <li key={k}><button type="button" aria-pressed={s.item === k} onClick={() => pick(k)}>{l}<small>{SERIES[k]!.unit}</small></button></li>)}</ul></div>)}</div>
      <div className="trend"><p className="trend-name"><span>{name ?? "Select an item"}</span>{d && s.at >= 0 && <strong className={cn(lost(s.at) && "is-gap")}>{lost(s.at) ? "No value" : <>{d.v[s.at]}{s.item !== "carrier" && <small> {d.unit}</small>}</>}<em>reading {s.at + 1}</em></strong>}</p>
        <svg viewBox="0 0 500 200" role="img" aria-label={d ? `Five readings for ${name}${s.gap ? ", with the third missing" : ""}` : "Empty trend strip"}>
          {[0, 1, 2, 3, 4].map(i => <line key={i} x1={50 + i * 100} x2={50 + i * 100} y1="10" y2="180" stroke="rgb(255 255 255 / .16)" />)}<line x1="10" x2="490" y1="180" y2="180" stroke="rgb(255 255 255 / .5)" />
          {s.at >= 0 && <rect className="trend-cur" x="-1.5" y="6" width="3" height="176" fill="#FEBD21" style={{ transform: `translateX(${50 + s.at * 100}px)` }} />}
          {v.map((y, i) => i < 4 && i < s.at && !lost(i) && !lost(i + 1) && <line key={i} x1={50 + i * 100} y1={180 - y * 1.7} x2={150 + i * 100} y2={180 - v[i + 1]! * 1.7} stroke="#32BEAF" strokeWidth="4" />)}
          {v.map((y, i) => i <= s.at && (lost(i) ? <rect key={i} x="222" y="30" width="56" height="150" fill="none" stroke="#FEBD21" strokeWidth="2" strokeDasharray="6 5" /> : <circle key={i} cx={50 + i * 100} cy={180 - y * 1.7} r="8" fill="#fff" stroke="#32BEAF" strokeWidth="4" />))}
        </svg>
        <ol>{[0, 1, 2, 3, 4].map(i => <li key={i} className={cn(i <= s.at && "is-on", lost(i) && i <= s.at && "is-gap")}>{i > s.at || !d ? <>{i + 1}<span className="sr-only"> of 5, not collected</span></> : lost(i) ? "Missing" : d.v[i]}</li>)}</ol></div>
    </div>
  </Scene>;
}

/* C4: one named signal leaves its own terminal and crosses to the receiving application. */
export function SourceScene() {
  const [s, set, reset] = useScene<{ src: "plc" | "pc"; known: boolean; sent: boolean }>("C4", { src: "plc", known: true, sent: false });
  const [run, setRun] = useState(0);
  const go = (p: Partial<typeof s>) => { set({ ...p, sent: true }); setRun(r => r + 1); };
  return <Scene title="Trace one value from its source" hint="Switch the source, then try an unknown interface."
    status={!s.sent ? "Choose where the value comes from." : s.known ? `“Cycle count” leaves the ${s.src === "plc" ? "PLC at terminal 3" : "industrial PC from its counter field"} and reaches the receiving system.` : "The interface is unknown, so the value stops at its source. Find the controller model or manual first."} onReset={() => { reset(); setRun(0); }}
    controls={<><Seg label="Source" value={s.sent ? s.src : null} options={[["plc", "PLC"], ["pc", "Industrial PC"]] as const} onPick={k => go({ src: k })} /><Btn2 pressed={!s.known} onClick={() => go({ known: !s.known })}>{s.known ? "Interface unknown" : "Interface known"}</Btn2></>}>
    <div className="signalpath"><div className={cn("ctrl", s.sent && "is-live")} data-src={s.src}>
        {s.src === "plc" ? <div className="terminals" aria-hidden="true">{["Door", "Alarm", "Cycle count", "Ready"].map((t, i) => <span key={t} className={cn(i === 2 && "is-it")}><b>{i + 1}</b>{t}</span>)}</div>
          : <div className="pcapp" aria-hidden="true"><p>Machine software</p><span>Recipe<b>A-12</b></span><span className="is-it">Cycle count<b>128</b></span><span>Mode<b>Auto</b></span></div>}
        <strong>{s.src === "plc" ? "PLC" : "Industrial PC"}</strong><span>{s.src === "plc" ? "The value sits on terminal 3" : "The value sits in a field on its screen"}</span></div>
      <Track run={run} ms={450} packet="Cycle count" className={cn(!s.known && "is-early")} state={!s.sent ? "idle" : s.known ? "on" : "cut"} label={s.known ? "Available interface" : "Interface unknown"} />
      <Box key={run} kind="Receiving application" title="Cycle count" value={!s.sent ? "Waiting" : s.known ? "128 received" : "No value received"} on={s.sent && s.known} bad={s.sent && !s.known} wait={s.sent && s.known ? 450 : 0} /></div>
  </Scene>;
}

/* C5: every route has its own origin. One payload travels it; the others stay quiet. */
const REQ = {
  "up-event": ["Upstream to host", "Carrier arrived", "Which event starts the report, and which values travel with it?"], "up-request": ["Host to upstream", "Ready to send?", "What may the host ask the upstream equipment for?"],
  "down-event": ["Downstream to host", "Unit finished", "What tells the host that the downstream equipment is ready or finished?"], "down-request": ["Host to downstream", "Ready to receive?", "Which value or status should the downstream equipment return?"],
} as const;
export function LanesScene() {
  const [s, set, reset] = useScene<{ end: "up" | "down" | null; ex: "event" | "request" }>("C5", { end: null, ex: "event" });
  const [run, setRun] = useState(0); const go = (p: Partial<typeof s>) => { set(p); setRun(r => r + 1); };
  const r = s.end ? REQ[`${s.end}-${s.ex}`] : null, rev = s.ex === "request", pay = r?.[1] ?? "";
  return <Scene title="Follow one payload" hint="Choose the equipment, then who starts the exchange."
    status={r ? `${r[0]}: ${r[2]}` : "Two kinds of equipment, one controller, one existing host."} onReset={() => { reset(); setRun(0); }}
    controls={<><Seg label="Equipment" value={s.end} options={[["up", "Upstream"], ["down", "Downstream"]] as const} onPick={k => go({ end: k })} /><Seg label="Exchange" value={s.end ? s.ex : null} options={[["event", "Equipment reports"], ["request", "Host requests"]] as const} onPick={k => go({ ex: k, end: s.end ?? "up" })} /></>}>
    <div className="routes" data-end={s.end ?? "none"}>
      {(["up", "down"] as const).map(e => { const on = s.end === e; return <div key={e} className={cn("route", `is-${e}`, on && "is-on")}><div className={cn("endpoint", on && !rev && "is-from")}><EndPic name={e === "up" ? "board-lanes-sm" : "open-machine"} /><strong>{e === "up" ? "Upstream" : "Downstream"}</strong><span>{e === "up" ? "Sends material in" : "Takes material out"}</span></div>
        <Track rev={rev} run={on ? run : 0} ms={200} delay={rev ? 220 : 0} packet={pay} state={on ? "on" : "idle"} label={e === "up" ? "Upstream interface" : "Downstream interface"} /></div>; })}
      <div className={cn("routes-mid", s.end && "is-on")}><strong>Host Controller Plus</strong><span>{r ? r[0] : "Choose a route"}</span></div>
      <Track rev={rev} run={s.end ? run : 0} ms={200} delay={rev ? 0 : 220} packet={pay} state={s.end ? "on" : "idle"} label="Host interface" className="routes-out" />
      <div className={cn("endpoint routes-host", s.end && rev && "is-from")}><EndPic name="control-screens" pos="20% 50%" /><strong>Factory host</strong><span>Already in place</span></div>
    </div>
    <div className={cn("req-card", r && "is-in")} key={r?.[0]}><span>We need from you</span><strong>{r ? r[2] : "Choose a route to see the question it raises."}</strong></div>
  </Scene>;
}

/* C6: a named field crosses one conversion rule. Drag it onto the rule, or press it. */
const FIELDS = [["done", "Cycle finished", "Flag from the equipment software"], ["count", "Cycle count", "Number from the equipment software"], ["none", "No field available", "Nothing exposes it today"]] as const;
const RULE: Record<string, string> = { done: "When “Cycle finished” turns on, start the event", count: "Which change in the count means a cycle ended?", none: "No field to read. The rule has no input" };
export function MapScene() {
  const [s, set, reset] = useScene<{ f: string | null }>("C6", { f: null }); const [run, setRun] = useState(0);
  const [drag, setDrag] = useState<{ k: string; x: number; y: number } | null>(null); const from = useRef({ x: 0, y: 0 }); const moved = useRef(false);
  const target = useRef<HTMLDivElement>(null), good = s.f === "done", field = FIELDS.find(f => f[0] === s.f);
  const take = (k: string) => { set({ f: k }); setRun(r => r + 1); };
  const down = (k: string) => (e: PointerEvent<HTMLButtonElement>) => { from.current = { x: e.clientX, y: e.clientY }; moved.current = false; e.currentTarget.setPointerCapture(e.pointerId); setDrag({ k, x: 0, y: 0 }); };
  const move = (e: PointerEvent) => { if (!drag) return; const x = e.clientX - from.current.x, y = e.clientY - from.current.y; if (Math.hypot(x, y) > 6) moved.current = true; setDrag({ ...drag, x, y }); };
  const up = (e: PointerEvent) => { if (!drag) return; const r = target.current!.getBoundingClientRect(); if (moved.current && e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top - 20 && e.clientY < r.bottom + 20) take(drag.k); setDrag(null); };
  return <Scene title="Match a field to the requested event" hint="Press a field, or drag it onto the rule."
    status={!s.f ? "The customer asks for a “cycle complete” event." : good ? "Matched: “Cycle finished” can start the event. We still confirm the mapping for this equipment." : s.f === "count" ? "A count alone doesn’t say when a cycle ends. Which change in the count should start the event?" : "Nothing supplies this today, so the event stays open. Which output, log or message changes when a cycle ends?"} onReset={() => { reset(); setRun(0); }}>
    <div className="convert">
      <div className="map-col"><p>1. The equipment gives</p>{FIELDS.map(([k, t, d]) => <button key={k} type="button" className={cn("map-field", s.f === k && "is-on", drag?.k === k && "is-drag")} aria-pressed={s.f === k} style={drag?.k === k ? { transform: `translate(${drag.x}px, ${drag.y}px)` } : undefined}
        onPointerDown={down(k)} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)} onClick={() => { if (!moved.current) take(k); moved.current = false; }}><strong>{t}</strong><span>{d}</span></button>)}</div>
      <Track run={run} ms={260} packet={field && s.f !== "none" ? field[1] : "Nothing"} className={cn(s.f === "none" && "is-early")} state={!s.f ? "idle" : s.f === "none" ? "cut" : "on"} label="Field" />
      <div ref={target} className={cn("rulebox", s.f && (good ? "is-on" : "is-bad"))}><p>2. The rule</p><strong key={s.f}>{s.f ? RULE[s.f] : "Drop a field here"}</strong></div>
      <Track run={run} ms={260} delay={280} packet="Cycle complete" className="is-early" state={good ? "on" : s.f ? "cut" : "idle"} label="Event" />
      <div className={cn("map-target", good && "is-on", s.f && !good && "is-bad")}><p>3. The customer expects</p><strong>Cycle complete</strong><em>{!s.f ? "Needs a trigger" : good ? "Trigger: Cycle finished" : "Still open. Nothing is sent"}</em></div>
    </div>
  </Scene>;
}

/* C7: each requirement slides towards its slot in the carrier. Only one of them has somewhere to go. */
const FN = [["carrier", "Carrier", "Identify the carrier at the load port", "ok", "Fits. Available today"], ["substrate", "Substrate", "Track each substrate by slot", "unknown", "Stops short. Nobody has confirmed it"], ["job", "Job", "Start and follow a job", "missing", "No slot. Not provided today"]] as const;
export function GapScene({ note }: { note: NoteApi }) {
  const [s, set, reset] = useScene<{ seen: string[]; at: string | null }>("C7", { seen: [], at: null });
  const cur = FN.find(f => f[0] === s.at), gaps = FN.filter(f => s.seen.includes(f[0]) && f[3] !== "ok");
  const line = gaps.map(g => `${g[1]} function: ${g[3] === "missing" ? "required, not available today" : "required, availability unknown"}`).join("\n");
  return <Scene title="Slide each requirement into the carrier" hint="Choose each function the specification asks for."
    status={!cur ? "Three functions are required." : cur[3] === "ok" ? `${cur[1]}: required and available. No gap.` : `${cur[1]}: ${cur[3] === "missing" ? "required, but there is no matching function today." : "required, but nobody has confirmed it yet."} Added to the checklist.`} onReset={reset}
    controls={<Seg label="Required function" value={s.at} options={FN.map(f => [f[0], f[1]] as const)} onPick={k => set(p => ({ at: k, seen: p.seen.includes(k) ? p.seen : [...p.seen, k] }))} />}
    extra={<div className="gaplist"><p><strong>Checklist of gaps</strong></p><ul className="et-checks">{gaps.length ? gaps.map(g => <li key={g[0]}>{g[1]}: {g[3] === "missing" ? "agree how it will be provided" : "find out what the equipment does today"}</li>) : <li>Nothing added yet</li>}</ul><Btn2 disabled={!gaps.length} onClick={() => note.add(line)}>Add the gaps to my note</Btn2></div>}>
    <ul className="docks"><li className="docks-head" aria-hidden="true"><span>The specification asks for</span><span>The equipment today</span></li>
      {FN.map(([k, n, d, st, l]) => { const seen = s.seen.includes(k); return <li key={k} className={cn("dock", `st-${st}`, seen && "is-tried", s.at === k && "is-now")}><span className="dock-tile"><strong>{n}</strong>{d}</span><span className="dock-slot"><i aria-hidden="true">{seen ? (st === "ok" ? "✓" : st === "unknown" ? "?" : "×") : ""}</i><b>{seen ? l : "Not compared yet"}</b></span></li>; })}</ul>
  </Scene>;
}

/* C8: a neutral plate with three fields. One frame moves between them and each field asks its own question. */
const PLATE = [["Model", "Machine model: (from the plate)", "Which model is on the plate, and what year or serial number does it show?", [6, 8, 52, 30]], ["Interface", "Interface today: (port, protocol or not known)", "Which port or protocol does it offer today? “Not known” is a useful answer.", [6, 50, 88, 18]], ["Expected event", "The factory expects: (for example, cycle complete)", "Which one event or value does the factory ask for first?", [6, 76, 88, 16]]] as const;
export function PlateScene({ note }: { note: NoteApi }) {
  const [s, set, reset] = useScene<{ on: number[]; at: number | null }>("C8", { on: [], at: null });
  const cur = s.at === null ? null : PLATE[s.at]!, f = cur?.[3];
  return <Scene title="Three details start the enquiry" hint="Press each number. The frame moves to that field and the question changes."
    status={!cur ? "Nothing noted yet." : `${cur[0]}: ${cur[2]}`} onReset={reset}
    extra={<Btn2 disabled={!s.on.length} onClick={() => note.add([...s.on].sort().map(i => PLATE[i]![1]).join("\n"))}>Add these lines to my note</Btn2>}>
    <div className="cplate"><div className="cplate-art">
      <div className="cplate-id" aria-hidden="true"><small>Model</small><b>?</b><small>Serial</small></div><div className="cplate-ports" aria-hidden="true"><i /><i /><i /><small>Interface</small></div><div className="cplate-ev" aria-hidden="true"><small>Event to report</small><b>?</b></div>
      {f && <span className="cplate-frame" aria-hidden="true" style={{ left: `${f[0]}%`, top: `${f[1]}%`, width: `${f[2]}%`, height: `${f[3]}%` }} />}
      {PLATE.map(([t, , , [l, y, w, h]], i) => <button key={t} type="button" className={cn("spot", s.on.includes(i) && "is-on")} style={{ left: `${l + w - (i ? 6 : 0)}%`, top: `${y + h / 2}%` }} aria-pressed={s.at === i} onClick={() => set(p => ({ at: i, on: p.on.includes(i) ? p.on : [...p.on, i] }))}><span aria-hidden="true">{i + 1}</span><span className="sr-only">{t}</span></button>)}
    </div>
    <div className="cplate-ask"><div className="cplate-q" key={s.at}><span>{cur ? `${s.at! + 1}. ${cur[0]}` : "Next question"}</span><strong>{cur ? cur[2] : "Press a number on the plate."}</strong></div>
      <ol className="plate-note">{PLATE.map(([t, l], i) => <li key={t} className={cn(s.on.includes(i) && "is-on")}><strong>{t}</strong><span>{s.on.includes(i) ? l : "Not asked yet"}</span></li>)}</ol></div></div>
  </Scene>;
}

/* C9: panels slide aside as the reader scrolls; the buttons do the same. An unknown interface stops at a request for papers. */
const PEEL = [["Cover", "The machine as installed."], ["Controller", "What runs the machine: a PLC, a PC or a dedicated controller."], ["Available data", "Messages, logs or outputs it already produces. Check one of them first."], ["Receiving system", "Where the event should arrive."]] as const;
export function PeelScene() {
  const [s, set, reset] = useScene<{ n: number | null; known: boolean }>("C9", { n: null, known: true });
  const ref = useRef<HTMLDivElement>(null); const scrolled = useScrollStep(ref, 4, s.n !== null);
  const raw = s.n ?? scrolled; const n = s.known ? raw : Math.min(raw, 2), held = !s.known && n === 2;
  return <Scene title="Look behind the cover" hint="Panels open as you scroll. You can also use the buttons."
    status={held ? "The interface is unknown, so this stops at a request for documents. The next step is an assessment of what you have." : `${PEEL[n]![0]}. ${PEEL[n]![1]}`} onReset={reset}
    controls={<><Btn2 disabled={n === 0} onClick={() => set({ n: Math.max(0, n - 1) })}>Back one layer</Btn2><Btn2 disabled={n >= (s.known ? 3 : 2)} onClick={() => set({ n: n + 1 })}>Open the next layer</Btn2><Btn2 pressed={!s.known} onClick={() => set({ known: !s.known, n: s.known ? 2 : n })}>{s.known ? "Interface unknown" : "Interface known"}</Btn2></>}>
    <div className="cut" ref={ref}><div className="cut-body">{PEEL.map(([t], i) => <div key={t} className={cn("cut-panel", `is-p${i}`, i < n && "is-off", i === n && "is-top")} style={{ zIndex: 4 - i, "--k": i } as CSSProperties} aria-hidden={i !== n || undefined}><strong>{!s.known && i === 2 ? "Documents needed" : t}</strong>{PANEL(i, s.known)}</div>)}</div>
      <ol className="peel-list">{PEEL.map(([t], i) => <li key={t} className={cn(i <= n && "is-on", i === n && "is-here")}>{!s.known && i >= 2 ? (i === 2 ? "Document request" : "On hold") : t}</li>)}</ol></div>
  </Scene>;
}
const PANEL = (i: number, known: boolean): ReactNode => i === 0 ? <div className="cut-photo"><Pic name="cabinet-doors" alt="" sizes="(max-width: 767px) 95vw, 830px" pos="50% 60%" /></div>
  : i === 1 ? <div className="cut-ctl"><Pic name="terminal-blocks" alt="" sizes="(max-width: 767px) 95vw, 830px" pos="50% 75%" /><div className="cut-cards">{["Power", "CPU", "Inputs", "Outputs"].map(t => <span key={t}>{t}</span>)}</div></div>
  : i === 2 ? (known ? <ul className="cut-list"><li>Output: cycle lamp</li><li>Log line: “cycle end”</li><li>Message: alarm number</li></ul> : <ul className="cut-list is-ask"><li>Model plate or manual</li><li>A photo of the connector</li><li>Any log or printout</li></ul>)
  : <div className="cut-photo"><Pic name="control-room" alt="" sizes="(max-width: 767px) 95vw, 830px" pos="70% 40%" /><span>Receives “cycle complete”</span></div>;

/** Second section on connectivity pages: what is known, and what still has to be found out. */
export const NEEDS: Record<string, string[]> = {
  C1: ["The event the host needs", "The values it must carry", "The document that names the standard", "The interface on the machine"],
  C2: ["The carrier functions required", "The substrate functions required", "The job functions required", "How material reaches the machine"],
  C3: ["The data items to collect", "When they should be collected", "The equipment model", "The system that collects them"],
  C4: ["The controller model", "The interface it offers", "The value to pass on", "The system that receives it"],
  C5: ["The upstream equipment", "The downstream equipment", "What the host requests", "What the host must receive"],
  C6: ["The value the equipment exposes", "How it can be read", "The GEM event expected", "The exception when a value is missing"],
  C7: ["The functions in the specification", "What the equipment provides", "The equipment behaviour behind each", "Who confirms each function"],
  C8: ["The machine model", "The interface it has today", "The controller requirement", "The event the factory expects"],
  C9: ["The machine and controller", "The interface it exposes", "A message or log from the machine", "The event you want to receive"],
};
export function NeedsMap({ id, note }: { id: string; note: NoteApi }) {
  const rows = NEEDS[id]!;
  const [s, set] = useScene<{ known: number[] }>(`${id}-map`, { known: [0] });
  const flip = (i: number) => set(p => ({ known: p.known.includes(i) ? p.known.filter(x => x !== i) : [...p.known, i] }));
  const text = `We know: ${rows.filter((_, i) => s.known.includes(i)).join(", ").toLowerCase() || "nothing yet"}.\nStill to confirm: ${rows.filter((_, i) => !s.known.includes(i)).join(", ").toLowerCase() || "nothing"}.`;
  return <div className="needs"><div className="needs-copy"><h2 className="section-title">What do you know already?</h2><p className="tpl-body">Press a line to move it across. Gaps are normal: they are where the work starts.</p>
      <p className="needs-count" role="status">{s.known.length} of {rows.length} known</p><button type="button" className="et-btn et-btn-outline needs-js" onClick={() => note.add(text)}>Add this to my note</button></div>
    <div className="needs-map" role="group" aria-label="What is known"><p>We know this</p><p>Still unknown</p>
      {rows.map((r, i) => <button key={r} type="button" aria-pressed={s.known.includes(i)} onClick={() => flip(i)} className={cn(s.known.includes(i) && "is-known")}><span className="needs-chip"><i aria-hidden="true">{s.known.includes(i) ? "✓" : "?"}</i>{r}<span className="sr-only">{s.known.includes(i) ? ": known" : ": still unknown"}</span></span></button>)}</div></div>;
}
