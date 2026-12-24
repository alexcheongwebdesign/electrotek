import { useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { Pic, type PictureName } from "@/components/site/Pic";
import { Btn2, PhotoCrop, Scene, Seg, useScene, type NoteApi } from "../kit";

/* T1: sample, check, decision. The board trial uses two crops of one photograph at the same scale; the check marks the joint. */
const KIT = { board: { label: "Board", tiles: ["One representative board", "Two joined contacts", "Both teams accept the result"], bring: "Would it catch the fault that matters on your board? Bring a typical board and that fault.", dud: "this board does not show the agreed fault, so the check has nothing to find. Choose another sample before deciding.", win: "Success: the joined contacts are pointed out, and both teams agree with the result." }, machine: { label: "Equipment", tiles: ["One representative machine", "One event the host needs", "The host receives the right value"], bring: "Bring one machine, its interface and the event you need.", dud: "the machine never produced the agreed event, so nobody can judge the connection. Choose another moment or machine before deciding.", win: "Success: the event reaches the host with the value both teams expected." } } as const;
const SLOT = ["Sample", "Check", "Decision"]; const MIX = [2, 0, 1];
const MachineTrial = ({ at }: { at: number | null }) => <div className="trial2 is-link" data-look={at ?? "all"}>
  <figure><span className="endpic"><Pic name="open-machine" alt="Assembly machine with its wiring in view" sizes="(max-width: 767px) 46vw, 330px" /></span><figcaption><strong>Machine</strong>The one you choose for the trial</figcaption></figure>
  <div className="trial-link"><strong>One event</strong><i aria-hidden="true" /></div>
  <figure><span className="endpic"><Pic name="control-room" alt="Two operators at a control desk with monitors" sizes="(max-width: 767px) 60vw, 480px" pos="70% 50%" /></span><figcaption><strong>Host</strong>Shows the value both teams expect</figcaption></figure></div>;
export function TilesScene() {
  const [s, set, reset] = useScene<{ kind: keyof typeof KIT; at: number[]; dud: boolean }>("T1", { kind: "board", at: MIX, dud: false });
  const [near, setNear] = useState<number | null>(null);
  // at[tile] = the slot it sits in. A tap sends a tile to its own slot and swaps the one that was there.
  const place = (t: number) => { const o = s.at.indexOf(t); const n = [...s.at]; n[o] = n[t]!; n[t] = t; set({ at: n }); setNear(t); };
  const right = s.at.filter((x, i) => x === i).length, k = KIT[s.kind], look = near ?? (right === 3 ? 1 : null);
  return <Scene title="Put the trial in order" hint="Tap a tile to move it under the right heading."
    status={right === 3 && s.dud ? `Inconclusive: ${k.dud}` : right === 3 ? k.win : `${right} of 3 tiles in place. ${k.bring}`} onReset={() => { reset(); setNear(null); }}
    controls={<><Seg label="Trial" value={s.kind} options={[["board", "Board"], ["machine", "Equipment"]] as const} onPick={x => { set({ kind: x, at: MIX, dud: false }); setNear(null); }} /><Btn2 disabled={right === 3} onClick={() => { set({ at: [0, 1, 2] }); setNear(null); }}>Arrange for me</Btn2><Btn2 disabled={right !== 3} pressed={right === 3 && s.dud} onClick={() => set({ dud: !s.dud })}>Try an unclear sample</Btn2></>}>
    {s.kind === "board" ? <div className="trial2" data-look={look ?? "all"}>
        <figure><PhotoCrop name="solder-inspection-macro" area={[.6, .33, .26, .293]} at={["46vw", "390px"]} alt="Soldered contacts with clear gaps between them" /><figcaption><strong>Separate contacts</strong>What the team expects to see</figcaption></figure>
        <figure><PhotoCrop name="solder-inspection-macro" area={[.345, .4, .26, .293]} at={["46vw", "390px"]} alt="Two contacts joined by solder"><svg className="trial-ring" viewBox="0 0 400 300" aria-hidden="true"><ellipse cx="200" cy="194" rx="104" ry="84" pathLength={1} /></svg></PhotoCrop><figcaption><strong>Joined contacts</strong>The one target in this trial</figcaption></figure></div>
      : <MachineTrial at={look} />}
    <div className="tiles">{SLOT.map((t, i) => <div key={t} className="tile-slot" style={{ "--k": i } as CSSProperties}>{t}</div>)}
      {k.tiles.map((t, i) => <button key={t} type="button" className={cn("tile", s.at[i] === i && "is-right")} style={{ "--k": s.at[i] } as CSSProperties} onClick={() => place(i)} onFocus={() => setNear(i)} onBlur={() => setNear(null)}>{i === 2 && right === 3 && s.dud ? "No decision yet" : t}<span className="sr-only">{s.at[i] === i ? `, in place under ${SLOT[i]}` : `, now under ${SLOT[s.at[i]!]}. Move it.`}</span></button>)}</div>
  </Scene>;
}

/* T2: a labelled floor plan. The route joins the stops in the order they are chosen, and each stop keeps its own note. */
const PT = [["Access", 84, 236, "Entry, safety rules and working hours"], ["Equipment", 300, 96, "Which system, where it stands and what it does today"], ["Verification", 452, 214, "The check that shows the task is done"]] as const;
export function SiteScene({ note }: { note: NoteApi }) {
  const [s, set, reset] = useScene<{ on: number[] }>("T2", { on: [] });
  const d = s.on.map((i, n) => `${n ? "L" : "M"}${PT[i]![1]} ${PT[i]![2]}`).join(" ");
  const press = (i: number) => set(p => ({ on: p.on.includes(i) ? p.on.filter(x => x !== i) : [...p.on, i] }));
  return <Scene title="Walk the visit on a floor plan" hint="Choose the stops in the order you would prepare them."
    status={s.on.length === 3 ? `Three stops prepared: ${s.on.map(i => PT[i]![0].toLowerCase()).join(", then ")}.` : s.on.length ? `${PT[s.on.at(-1)!]![0]}: ${PT[s.on.at(-1)!]![3].toLowerCase()}.` : "No stops chosen."} onReset={reset}
    extra={<Btn2 disabled={!s.on.length} onClick={() => note.add(s.on.map(i => `${PT[i]![0]}: `).join("\n"))}>Add the checklist to my note</Btn2>}>
    <div className="site"><div className="site-plan"><svg viewBox="0 0 540 300" aria-hidden="true"><rect x="10" y="10" width="520" height="280" rx="10" fill="#fff" stroke="#53657A" strokeWidth="4" /><path d="M200 10v110M200 170v120M380 10v80M380 140v150" stroke="#53657A" strokeWidth="4" /><path d="M48 290h64" stroke="#fff" strokeWidth="6" /><path d="M48 290a64 64 0 0 1 64-64" stroke="#53657A" strokeWidth="2" fill="none" strokeDasharray="5 5" />
        <g fill="#DDE7EE">{[[222, 176, 140, 22], [222, 236, 140, 22], [400, 40, 110, 50], [40, 80, 120, 56]].map(([x, y, w, h]) => <rect key={`${x}${y}`} x={x} y={y} width={w} height={h} rx="4" />)}</g><rect x="222" y="58" width="140" height="22" rx="4" fill="#BDECE7" stroke="#05525C" strokeWidth="2" />
        <g fontSize="17" fontWeight="700" fill="#111D33"><text x="30" y="44">Reception</text><text x="224" y="44">Line</text><text x="400" y="30">Quality</text></g>
        {s.on.length > 1 && <path key={d} d={d} pathLength={1} className="site-route" />}</svg>
        {PT.map(([t, x, y], i) => <button key={t} type="button" className={cn("spot", s.on.includes(i) && "is-on", s.on.at(-1) === i && "is-last")} style={{ left: `${x / 5.4}%`, top: `${y / 3}%` }} aria-pressed={s.on.includes(i)} onClick={() => press(i)}><span aria-hidden="true">{s.on.includes(i) ? s.on.indexOf(i) + 1 : "+"}</span><span className="sr-only">{t}</span></button>)}</div>
      <ul className="site-list">{PT.map(([t, , , c], i) => <li key={t} className={cn(s.on.includes(i) && "is-on")}><button type="button" aria-pressed={s.on.includes(i)} onClick={() => press(i)}><i aria-hidden="true">{s.on.includes(i) ? s.on.indexOf(i) + 1 : ""}</i><span><strong>{t}</strong>{c}</span></button></li>)}</ul></div>
  </Scene>;
}

/* T3: every row shows both values. One divider runs through all of them and leans towards the side being read. */
const SET = [["Screen title", "Line A", "Line A", false], ["Shown after a scan", "ID only", "ID and result", true], ["Next step", "Operator chooses", "Shown on screen", true], ["Report period", "One shift", "One shift", false]] as const;
export function DiffScene() {
  const [s, set, reset] = useScene<{ v: number }>("T3", { v: 20 }); const mid = s.v === 50;
  return <Scene title="Compare today with the request" hint="Both values stay readable. Move the divider to lean towards one side."
    status={mid ? "Two settings change: “Shown after a scan” and “Next step”. Two stay the same." : s.v < 50 ? "Leaning on today: after a scan the operator sees the ID only and chooses the next step." : "Leaning on the request: after a scan the ID and result appear, with the next step on screen."} onReset={reset}
    controls={<><label className="cfg-range"><span>Today</span><input type="range" min="0" max="100" step="5" value={s.v} aria-label="Slide from today to requested" aria-valuetext={mid ? "Both sides equal" : s.v < 50 ? "Leaning on today" : "Leaning on the request"} onChange={e => set({ v: Number(e.target.value) })} /><span>Requested</span></label><Btn2 pressed={mid} onClick={() => set({ v: mid ? 20 : 50 })}>Show both</Btn2></>}>
    <div className={cn("diff", s.v < 50 ? "is-old" : s.v > 50 && "is-new")} style={{ "--v": s.v / 100 } as CSSProperties}><table><thead><tr><th scope="col">Setting</th><th scope="col">Today</th><th scope="col">Requested</th></tr></thead>
      <tbody>{SET.map(([n, a, b, ch]) => <tr key={n} className={cn(ch && "is-diff")}><th scope="row">{n}<small>{ch ? "Changes" : "Stays the same"}</small></th><td data-l="Today">{a}</td><td data-l="Requested">{b}</td></tr>)}</tbody></table></div>
    <p className="diff-check"><strong>How to check it</strong> Scan one board. The ID and its result should appear together, with the next step on screen.</p>
  </Scene>;
}

/* T4: each step leaves a small receipt. The trace stops at the first step that has none. */
export const STEP = [["Start the application", "The main window opened"], ["Open the job", "The job name was on screen"], ["Scan the board", "The board ID appeared"], ["Show the result", "The result was beside the ID"]] as const;
export const lastStepNote = (ok: number) => `Last step that worked: ${STEP[ok]![0].toLowerCase()}.\nFirst step that failed: ${STEP[ok + 1]![0].toLowerCase()}.\nRecent change: \nProduct and version: `;
export function LastStepScene({ note }: { note: NoteApi }) {
  const [s, set, reset] = useScene<{ ok: number | null }>("T4", { ok: null });
  const bad = s.ok === null ? null : s.ok + 1;
  const text = s.ok === null ? "" : lastStepNote(s.ok);
  return <Scene title="Mark the last step that worked" hint="Press a step. The trace stops at the first one without a receipt."
    status={s.ok === null ? "No step marked yet." : `Worked up to “${STEP[s.ok]![0].toLowerCase()}”. The problem first shows at “${STEP[bad!]![0].toLowerCase()}”.`} onReset={reset}
    extra={<div className="issue"><p><strong>Suggested summary</strong></p><p className={cn("issue-text", s.ok !== null && "is-in")} key={s.ok}>{text || "Your summary appears here."}</p><Btn2 disabled={s.ok === null} onClick={() => note.add(text)}>Use this in my note</Btn2></div>}>
    <ol className={cn("steps4", bad !== null && "is-set")} style={{ "--b": bad ?? 0 } as CSSProperties}>{STEP.map(([t, r], i) => { const ok = s.ok !== null && i <= s.ok, no = i === bad; return <li key={t} className={cn(ok && "is-ok", no && "is-bad", bad !== null && i > bad && "is-after")}><button type="button" disabled={i === STEP.length - 1} aria-pressed={s.ok === i} onClick={() => set({ ok: i })}><i aria-hidden="true">{ok ? "✓" : no ? "✕" : i + 1}</i>{t}</button><p className="slip">{ok ? <><b>Seen</b>{r}</> : no ? <><b>Not seen</b>What appeared instead?</> : bad !== null ? <><b>Not reached</b>Leave this one out</> : <><b>Receipt</b>What would you see here?</>}</p></li>; })}</ol>
  </Scene>;
}

/* T5: a card for each system, with only the sites in use. Rows can be renamed and nothing is stored. */
export function CoverScene({ note }: { note: NoteApi }) {
  const [s, set, reset] = useScene<{ many: boolean; names: string[]; on: string[] }>("T5", { many: false, names: ["Inspection station", "Host connection", "Operator software"], on: ["0-0"] });
  const sites = s.many ? [0, 1, 2] : [0]; const live = s.on.filter(k => sites.includes(Number(k.split("-")[1])));
  const at = (r: number) => sites.filter(i => live.includes(`${r}-${i}`)).map(i => `Site ${i + 1}`);
  const text = s.names.map((nm, r) => at(r).length ? `${nm}: ${at(r).join(", ")}` : "").filter(Boolean).join("\n");
  return <Scene title="Mark what you would like covered" hint="Rename a system, add sites and press a square."
    status={`${live.length} item${live.length === 1 ? "" : "s"} requested across ${s.many ? "three sites" : "one site"}. Nothing is agreed yet.`} onReset={reset}
    controls={<Seg label="Sites" value={s.many ? "many" : "one"} options={[["one", "One site"], ["many", "Several sites"]] as const} onPick={k => set({ many: k === "many" })} />}
    extra={<Btn2 disabled={!text} onClick={() => note.add(`Requested cover\n${text}`)}>Add this to my note</Btn2>}>
    <div className="cover2" style={{ "--n": sites.length } as CSSProperties}>
      {s.names.map((nm, r) => <div key={r} className="cover2-row"><div className="cover2-sys"><input value={nm} maxLength={40} aria-label={`System ${r + 1}`} onChange={e => set(p => ({ names: p.names.map((x, i) => (i === r ? e.target.value : x)) }))} /><span>{at(r).length} of {sites.length} requested</span></div>
        <div className="cover2-sites">{sites.map(i => { const k = `${r}-${i}`, on = s.on.includes(k); return <button key={k} type="button" className={cn(on && "is-on")} aria-pressed={on} aria-label={`${nm}, site ${i + 1}: ${on ? "requested" : "add"}`} onClick={() => set(p => ({ on: on ? p.on.filter(x => x !== k) : [...p.on, k] }))}><b>Site {i + 1}</b>{on ? "Requested" : "Add"}</button>; })}</div></div>)}
      <p className="cover2-sum"><span>Requested in total</span><strong key={live.length}>{live.length}<small> of {sites.length * 3}</small></strong><span>{sites.map(i => `Site ${i + 1}: ${live.filter(k => k.endsWith(`-${i}`)).length}`).join("  ·  ")}</span></p>
      <div className="cover2-open"><p>Still open until the contract</p><ul><li>Work that is included</li><li>Work that is excluded</li><li>Servicing dates, visits and response</li></ul></div></div>
  </Scene>;
}

/* TRAIN: what each role learns to do with the station we install. Every step practised adds its line to the session card. */
const ROLE = {
  operator: { label: "Operator", task: "Run the station and read its result", steps: [["Load the program for this board", "Program", "Ready for this board"], ["Place the board and run the inspection", "Inspection", "Finished"], ["Read the result and find the marked place", "Result", "Fail, with one place marked"]], q: "Next: when to call an engineer" },
  engineer: { label: "Engineer", task: "Set the station up for a new board", steps: [["Capture a board you know is good", "Reference", "Good board saved"], ["Mark the areas to check", "Areas", "Marked in Mask Editor"], ["Record which part belongs in each place", "Parts", "Named in Component Studio"]], q: "Next: test the setup on your own boards" },
} as const;
export function SessionScene() {
  const [s, set, reset] = useScene<{ r: keyof typeof ROLE; n: number }>("TRAIN", { r: "operator", n: 0 }); const r = ROLE[s.r], end = s.n === 3;
  return <Scene title="Learn to use the station" hint="Choose a role, then work through its three steps."
    status={end ? `${r.label} steps finished. ${r.q}.` : `${r.label}: ${r.task.toLowerCase()}. Step ${s.n + 1} of 3 is next.`} onReset={reset}
    controls={<><Seg label="Role" value={s.r} options={[["operator", "Operator"], ["engineer", "Engineer"]] as const} onPick={k => set({ r: k, n: 0 })} /><Btn2 disabled={end} onClick={() => set(p => ({ n: Math.min(3, p.n + 1) }))}>Practise the next step</Btn2></>}>
    <div className="task3" key={s.r}><div className="task3-steps"><p>{r.task}</p><ol style={{ "--n": s.n } as CSSProperties}>{r.steps.map(([t], i) => <li key={t} className={cn(i < s.n && "is-done", i === s.n && "is-now")}><i aria-hidden="true">{i < s.n ? "✓" : i + 1}</i>{t}</li>)}</ol></div>
      <div className="slip3"><p>At the station</p><dl className="dl-plain">{r.steps.map(([, a, b], i) => <div key={a} className={cn(i < s.n && "is-on")}><dt>{a}</dt><dd>{i < s.n ? b : "To practise"}</dd></div>)}</dl><p className={cn("slip3-q", end && "is-on")}>{end ? r.q : "Your trainer stays with you for each step"}</p></div></div>
  </Scene>;
}

/** Second section on support pages: a photo-led preparation sequence and what the conversation covers. */
type Area = readonly [number, number, number, number];
type Step = [title: string, say: string, name: PictureName, area: Area, alt: string];
const PANEL: [PictureName, Area, string] = ["machine-panel", [.04, .06, .84, .86], "Hand on the touch screen of a machine control panel"], NOTES: [PictureName, Area, string] = ["planning-notes-poster", [.5, .36, .5, .6], "Notebook with a hand-drawn flowchart"];
const PREP: Record<string, { title: string; steps: Step[]; talk: string }> = {
  T1: { title: "Before the trial starts", talk: "Expect to discuss the sample, the view of it and what both teams would accept as a useful answer.", steps: [["Choose the sample", "One board or machine that is typical of the line.", "component-inspection-macro", [0, .3, .7, .5], "Circuit board with small parts and one empty position"], ["Agree the check", "One difference or exchange to look for.", "connector-inspection-macro", [.18, .1, .66, .75], "Cable plug held just above its socket on a board"], ["Review together", "Look at the result with the people who will use it.", "shared-board", [.2, .04, .8, .96], "Two people looking closely at a circuit board together"]] },
  T2: { title: "Before anyone travels", talk: "Expect to discuss who will be on site, what may be touched and how long the line can stop.", steps: [["Confirm access", "Entry, safety rules and a contact on the day.", "workshop-handover", [.02, .02, .96, .84], "Two people talking beside a laptop in a workshop"], ["Identify the equipment", "The model, its location and a photo if allowed.", ...PANEL], ["Agree the check", "How you will both know the task is done.", ...NOTES]] },
  T3: { title: "Before a setting is changed", talk: "Expect to discuss what the setting affects, who approves the change and how to go back.", steps: [["Find the version", "The product name and version, if shown.", ...PANEL], ["Note today’s value", "Write down what it does now.", ...NOTES], ["Describe the result", "Say what should happen after the change.", "operator-panel", [0, .04, 1, .96], "Operator reading a control screen"]] },
  T4: { title: "Before you report it", talk: "Expect to discuss the last working step, any change since then and whether the line has stopped.", steps: [["Keep it as it is", "Note what is on the screen before restarting.", "operator-panel", [0, .04, 1, .96], "Operator reading a control screen"], ["Write down the time", "When it last worked and when it stopped.", ...NOTES], ["List recent changes", "Software, network, product or people.", "app-check", [0, 0, 1, 1], "Support engineer with a headset working at two screens"]] },
  T5: { title: "Before you ask for cover", talk: "Expect to discuss which systems matter most, how they are used and what the agreement should say.", steps: [["List the systems", "What is installed and how old it is.", ...PANEL], ["List the sites", "Where each one stands and who runs it.", "board-lanes-sm", [.2, .1, .6, .8], "Circuit boards standing in rows on a line"], ["Choose the work", "Checks, updates, visits or advice.", "bench-instrument", [.1, .1, .85, .85], "Bench instrument with a blank screen"]] },
  TRAIN: { title: "Before the session", talk: "Expect to discuss how many people attend, what they already do and what they should manage on their own.", steps: [["Name the roles", "Operators, quality staff, engineers or developers.", "team-tablet-sm", [.1, .02, .84, .8], "Three colleagues looking at a tablet beside a production line"], ["Choose the equipment", "The machine and software they work with every day.", ...PANEL], ["Pick one task", "Something to practise from start to finish.", "bench-training", [0, 0, 1, 1], "Gloved hands loading a circuit board into a machine"]] },
};
export function PrepSequence({ id }: { id: string }) {
  const p = PREP[id]!; const [s, set] = useScene<{ at: number }>(`${id}-prep`, { at: 0 }); const list = useRef<HTMLOListElement>(null);
  return <div className="prepseq"><div className="prepseq-head"><h2 className="section-title">{p.title}</h2><p className="prepseq-talk">{p.talk}</p></div>
    <ol ref={list}>{p.steps.map(([t, d, name, area, alt], i) => <li key={t} className={cn(s.at === i && "is-on")}><button type="button" aria-expanded={s.at === i} onClick={() => set({ at: i })}><PhotoCrop name={name} area={area} alt={alt} ratio={4 / 3} /><span className="prepseq-t"><i aria-hidden="true">{i + 1}</i><span><strong>{t}</strong><span className="prepseq-d">{d}</span></span></span></button></li>)}</ol></div>;
}
