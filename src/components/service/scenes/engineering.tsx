import { useState, type CSSProperties } from "react";
import { Pic } from "@/components/site/Pic";
import { cn } from "@/lib/utils";
import { Btn2, Scene, Seg, Track, useScene } from "../kit";

/* E1: the operator's screen and the job it controls. An exception holds the job; scanning again resumes the same one. */
const FR = {
  scan: { label: "Scan", at: 0, job: 0, rows: ["Scan the board", "Waiting", "Not available yet"], says: "The cursor waits in the board ID field. Job J-07 is ready but has not started." },
  confirm: { label: "Confirm", at: 1, job: 1, rows: ["B-014", "Pass: confirm?", "Next board"], says: "The ID is in, so job J-07 is running. The operator checks the result and confirms it." },
  exception: { label: "Exception", at: 2, job: 2, rows: ["No ID read", "No result shown", "Scan again or call for help"], says: "The scan failed, so job J-07 is held. The screen shows one next step and no result." },
} as const;
const JOB = [["Ready", "Waiting for a board ID"], ["Running", "Board ID confirmed"], ["Held", "No board ID to match"]] as const;
export function StoryScene() {
  const [s, set, reset] = useScene<{ f: keyof typeof FR; back: boolean }>("E1", { f: "scan", back: false }); const f = FR[s.f];
  return <Scene title="Follow one job through the screen" hint="Move through the task, then try the exception."
    status={s.back ? "The second scan worked. The same job J-07 is running again, and no second job was created." : f.says} onReset={reset}
    controls={<><Seg label="Moment" value={s.f} options={[["scan", "Scan"], ["confirm", "Confirm"], ["exception", "Exception"]] as const} onPick={k => set({ f: k, back: false })} /><Btn2 disabled={s.f !== "exception"} onClick={() => set({ f: "confirm", back: true })}>Scan again</Btn2></>}>
    <div className={cn("opjob", `is-${s.f}`)}>
      <div className="story" style={{ "--at": f.at } as CSSProperties}><div className="story-top">Operator screen<span>{f.label}</span></div><span className="story-cur" aria-hidden="true" />
        {["Board ID", "Result", "Next step"].map((l, i) => <div key={l} className={cn("story-row", i === f.at && "is-now")}><span>{l}</span><strong>{f.rows[i]}</strong></div>)}</div>
      <div className="jobline" style={{ "--at": f.job } as CSSProperties}><p>Machine job<span>One job, whatever happens on screen</span></p><b className="jobline-token">J-07</b>
        <ol>{JOB.map(([t, d], i) => <li key={t} className={cn(i === f.job && "is-now")}><strong>{t}</strong><span>{d}</span></li>)}</ol></div></div>
  </Scene>;
}

/* E2: two records arrive by ID. A matching pair passes the gate together; a pair that fails stays in a labelled tray. */
export function GateScene() {
  const [s, set, reset] = useScene<{ mode: "match" | "miss" | null }>("E2", { mode: null });
  const [run, setRun] = useState(0); const go = (mode: "match" | "miss") => { set({ mode }); setRun(r => r + 1); };
  const other = s.mode === "miss" ? "B-015" : "B-014", ok = s.mode === "match", no = s.mode === "miss";
  return <Scene title="Send two records to the gate" hint="They pass only when both carry the same board ID."
    status={!s.mode ? "Two applications, one matching rule." : ok ? "Both records carry B-014. They pass together and the operator sees one view." : "B-014 and B-015 don’t match. Both records wait in the exception tray, and the operator’s screen stays clear."} onReset={() => { reset(); setRun(0); }}
    controls={<Seg label="Records" value={s.mode} options={[["match", "Send matching records"], ["miss", "Send a mismatch"]] as const} onPick={go} />}>
    <div className={cn("gate2", s.mode && `is-${s.mode}`)}>
      <div className="gate2-in"><div className="gate-rec"><span>Reader application</span><b>{s.mode ? "ID B-014" : "Board ID"}</b></div><div className={cn("gate-rec", no && "is-odd")}><span>Inspection application</span><b>{s.mode ? `Result for ${other}` : "Inspection result"}</b></div></div>
      <div className="gate2-roads"><Track run={run} ms={420} packet="B-014" state={s.mode ? "on" : "idle"} label="Record 1" /><Track run={run} ms={420} packet={other} state={s.mode ? "on" : "idle"} label="Record 2" /></div>
      <div className="gate2-post"><i aria-hidden="true" /><em key={run}>{!s.mode ? "Same ID?" : ok ? "Same ID" : "Different ID"}</em><i aria-hidden="true" /></div>
      <div className={cn("gate2-out", ok && "is-on")} key={`o${run}`}><span>Operator view</span><strong>{ok ? "B-014" : "Clear"}</strong><p>{ok ? "ID and result shown together" : "No result shown"}</p></div>
      <div className={cn("gate2-tray", no && "is-on")} key={`t${run}`}><span>Exception tray</span>{no ? <><b>ID B-014</b><b>Result for B-015</b><p>Held for a person to check</p></> : <p>Nothing held</p>}</div>
    </div>
  </Scene>;
}

/* E3: a request goes out and a value comes back. Zero is a value; silence is an empty reading with a reason. */
const ANS = { ok: { l: "Valid value", dev: "Reading: 4.2 V", pk: "4.2 V", app: "4.2 V", d: "Received from the device", s: "The device answers in time. The application shows 4.2 V." }, zero: { l: "Zero", dev: "Reading: 0.0 V", pk: "0.0 V", app: "0.0 V", d: "Received. Zero is a real reading", s: "The device answers with zero. That is a real reading, so the application shows 0.0 V." }, none: { l: "No response", dev: "Silent", pk: "No answer", app: "No value", d: "Timed out. The device did not answer", s: "No answer before the timeout. The reading stays empty and says why. It is not shown as zero." } } as const;
export function SignalScene() {
  const [s, set, reset] = useScene<{ mode: keyof typeof ANS | null; tries: number }>("E3", { mode: null, tries: 0 });
  const [run, setRun] = useState(0); const go = (mode: keyof typeof ANS, tries = 1) => { set({ mode, tries }); setRun(r => r + 1); };
  const a = s.mode ? ANS[s.mode] : null, none = s.mode === "none";
  return <Scene title="Ask the device for a value" hint="Compare an answer, a zero and silence."
    status={!a ? "The application has not asked yet." : none && s.tries > 1 ? `Asked ${s.tries} times without an answer. Check the device and its cable before trying again.` : a.s} onReset={() => { reset(); setRun(0); }}
    controls={<><Seg label="Device answer" value={s.mode} options={(Object.keys(ANS) as (keyof typeof ANS)[]).map(k => [k, ANS[k].l] as const)} onPick={k => go(k)} /><Btn2 disabled={!none} onClick={() => go("none", s.tries + 1)}>Retry</Btn2></>}>
    <div className="reqret"><div className={cn("rr-app", a && !none && "is-on", none && "is-bad")}><span>Application</span><strong key={run} style={{ "--wait": "860ms" } as CSSProperties}>{a ? a.app : "–"}</strong><p>{a ? a.d : "Nothing asked yet"}</p></div>
      <div className="rr-mid"><Track run={run} ms={340} packet="Value?" state={a ? "on" : "idle"} label="1. Request" /><Track rev run={run} ms={340} delay={440} packet={a ? a.pk : ""} state={!a ? "idle" : none ? "cut" : "on"} label={none ? "2. Timeout" : "2. Return"} /></div>
      <div className={cn("rr-dev", none && "is-off")}><span className="endpic"><Pic name="bench-instrument" alt="" sizes="220px" pos="60% 50%" /></span><strong>Bench device</strong><p>{a ? a.dev : "Ready"}</p></div></div>
  </Scene>;
}

/* E4: one checklist fills in as ownership moves from the project team to the site. */
const MS = { scope: ["Scope", "Which interfaces and machines are inside the project, and which stay with you?", "Agreed by both teams", "Both teams", ["Machines and interfaces listed", "What stays with you is written down"]], install: ["Installation", "Who provides site access, power and a test window?", "Sample owner: your site team", "Site team", ["Access and power arranged", "Test window agreed"]], accept: ["Acceptance", "Which checks show that the work is finished?", "Sample owner: the person who signs off", "Person who signs off", ["Checks run together", "Operators shown the result"]] } as const;
export function MilestoneScene() {
  const [s, set, reset] = useScene<{ m: keyof typeof MS }>("E4", { m: "scope" }); const keys = Object.keys(MS) as (keyof typeof MS)[], i = keys.indexOf(s.m), m = MS[s.m];
  return <Scene title="Watch the handover list fill in" hint="Move to a stage. Its questions, its owner and its checks go on the list."
    status={`${m[0]}: ${m[1]} ${m[2]}.`} onReset={reset}>
    <div className="handover" style={{ "--i": i } as CSSProperties}><ol className="ho-stages">{keys.map((k, n) => <li key={k}><button type="button" aria-pressed={s.m === k} className={cn(n < i && "is-past")} onClick={() => set({ m: k })}><i aria-hidden="true">{n < i ? "✓" : n + 1}</i>{MS[k][0]}</button></li>)}<span className="ho-baton" aria-hidden="true" /></ol>
      <div className="ho-q" key={s.m}><span>Question to agree</span><strong>{m[1]}</strong></div>
      <div className="ho-list"><p>Handover checklist<b>Now with: {m[3]}</b></p><ul>{keys.map((k, n) => MS[k][4].map(t => <li key={t} className={cn(n < i && "is-done", n === i && "is-now")}><i aria-hidden="true">{n < i ? "✓" : ""}</i><span>{t}<small>{MS[k][3]}</small></span><em>{n < i ? "Done" : n === i ? "This stage" : "Later"}</em></li>))}</ul></div></div>
  </Scene>;
}

/** Second section on engineering pages: the operator's task before and after, and one handover check. */
const BA: Record<string, { title: string; before: string[]; after: string[]; check: string }> = {
  E1: { title: "One task, before and after", before: ["Scan the board", "Open a second screen", "Search for the result", "Write down the next step"], after: ["Scan the board", "Check the result", "Confirm the next step"], check: "The operator completes the task and one exception without help." },
  E2: { title: "What the operator stops doing", before: ["Read the ID in one application", "Find the result in another", "Compare the two by eye"], after: ["See the ID and result together", "Act on anything held as an exception"], check: "A matching pair appears, and a mismatch is held, in front of both teams." },
  E3: { title: "What the application has to say", before: ["Ask the device", "See an old value", "Guess whether it answered"], after: ["Ask the device", "See the value or “No response”", "Follow the agreed next step"], check: "Disconnect the device and confirm the application shows no old value." },
  E4: { title: "From separate jobs to one handover", before: ["Several suppliers", "Several start dates", "No shared finish line"], after: ["One agreed scope", "Named owners", "One acceptance check"], check: "Walk through the acceptance list together before anyone signs." },
};
export function BeforeAfter({ id }: { id: string }) {
  const b = BA[id]!; const [s, set] = useScene<{ after: boolean }>(`${id}-ba`, { after: false }); const list = s.after ? b.after : b.before;
  return <div className="ba"><div className="ba-copy"><h2 className="section-title">{b.title}</h2><div className="needs-js"><Seg label="Operator task" value={s.after ? "after" : "before"} options={[["before", "Before"], ["after", "After"]] as const} onPick={k => set({ after: k === "after" })} /></div>
      <p className="ba-check"><strong>Handover check</strong>{b.check}</p></div>
    <ol className={cn("ba-steps", s.after && "is-after")} key={String(s.after)} aria-live="polite">{list.map((t, i) => <li key={t} style={{ "--k": i } as CSSProperties}><span aria-hidden="true">{i + 1}</span>{t}</li>)}</ol>
    <noscript dangerouslySetInnerHTML={{ __html: `<p class="ba-check"><strong>After</strong>${b.after.join(". ")}.</p>` }} /></div>;
}
