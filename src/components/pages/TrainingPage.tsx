import { useId, useState } from "react";
import { Mail, Phone } from "lucide-react";
import { Btn, Disclosure } from "@/components/site/Shell";
import { SLink } from "@/components/site/SLink";
import { Dart } from "@/components/site/Adapters";
import { useMovedQuestion } from "@/components/service/Asks";
import { FollowSteps, ServiceTiles } from "@/components/service/Hub";
import { PhotoCrop, Seg, Track, useScene } from "@/components/service/kit";
import { STEP, lastStepNote } from "@/components/service/scenes/support";
import { Pic } from "@/components/site/Pic";
import { Head } from "@/components/template/primitives";
import { SUPPORT, itemHref } from "@/lib/catalogue";
import { detailHref } from "@/lib/services";
import { BOARD_TRIAL } from "@/lib/service-copy";
import { carryNote } from "@/lib/enquiry-note";
import { cn } from "@/lib/utils";
import { EMAIL, PHONE, PHONE_HREF, contactHref } from "@/lib/site";

const T = (id: string) => SUPPORT.find(s => s.id === id)!;

const TRIAL = [
  { t: "Bring one board", d: "Representative of what you make.", media: <PhotoCrop name="component-inspection-macro" area={[0, .2, .9, .68]} ratio={4 / 3} alt="Circuit board with small parts and one empty position" /> },
  { t: "Check one thing", d: "The fault or exchange that matters most.", media: <PhotoCrop name="microscope-bench" area={[.22, .42, .4, .4]} ratio={4 / 3} alt="Gloved hands holding a small board under a bench microscope" /> },
  { t: "Agree the result", d: "Both teams decide whether it is useful.", media: <PhotoCrop name="shared-board" area={[.16, 0, .84, 1]} ratio={4 / 3} alt="Two people looking closely at a circuit board together" /> },
];
const ROLES = {
  operator: { name: "Operator", goal: "Run the station and read its result.", list: ["Load the program for the board", "Place the board and run the inspection", "Read the result, find the marked place and know when to call an engineer"] },
  engineer: { name: "Engineer", goal: "Set the station up for a new board.", list: ["Capture a board you know is good", "Mark the areas to check and record the parts", "Adjust the settings and test them on your own boards"] },
} as const;
function WhatYouLearn() {
  const [role, setRole] = useState<keyof typeof ROLES>("operator"); const [run, setRun] = useState(0); const r = ROLES[role];
  return <div className="practise"><div className="needs-js"><Seg label="Who is learning" value={role} options={[["operator", "Operator"], ["engineer", "Engineer"]] as const} onPick={k => { setRole(k); setRun(n => n + 1); }} /></div>
    <div key={role} className="practise-card" role="status"><p><strong>{r.name}</strong>{r.goal}</p><ol>{r.list.map(x => <li key={x}>{x}</li>)}</ol></div>
    <div className="shift"><strong>We show it</strong><Track run={run} ms={480} packet="On your equipment" state="on" label="Then your team tries it" /><strong>You run it</strong></div></div>;
}

const REPORT = itemHref(T("T4"));
/** The last step that worked becomes the start of a note the visitor can edit, and goes along to the enquiry form in memory. */
function LastStep() {
  const [s, set] = useScene<{ ok: number | null; text: string }>("support-last", { ok: null, text: "" }); const id = useId();
  return <><div className="last-step needs-js"><h3 id={`${id}-h`}>Which step last worked?</h3><p>Choose the step closest to yours. There’s no need to restart anything.</p>
      <div className="last-steps" role="group" aria-labelledby={`${id}-h`}>{STEP.slice(0, 3).map(([t], i) => <button key={t} type="button" aria-pressed={s.ok === i} className={cn(s.ok !== null && i <= s.ok && "is-ok")} onClick={() => set({ ok: i, text: lastStepNote(i) })}><i aria-hidden="true">{s.ok !== null && i <= s.ok ? "✓" : i + 1}</i>{t}</button>)}</div>
      {s.ok !== null && <div className="last-note"><label htmlFor={id}>Your note. Change anything you like.</label><textarea id={id} rows={4} value={s.text} onChange={e => set({ text: e.target.value })} /></div>}
      <p className="sr-only" role="status">{s.ok === null ? "" : "A note has been started below the steps."}</p></div>
    <div className="hero-buttons is-start"><Btn href={REPORT} onClick={() => carryNote(REPORT, s.text)}>{s.ok === null ? "Report a problem" : "Continue with this note"}</Btn><Btn href={detailHref("T4")} variant="ghost">Find the last good step</Btn></div></>;
}

export function TrainingPage() {
  useMovedQuestion();
  return <>
    <section className="open-help on-dark-focus"><div className="page-grid">
      <h1 className="open-title">What kind of help do you need?</h1>
      <div className="help-two">
        <div className="help-now"><h2>Something stopped working</h2><p>Call or email first if a line has stopped.</p>
          <div className="help-direct" role="group" aria-label="Contact Electrotek directly">
            <a href={PHONE_HREF}><Phone aria-hidden="true" /><span>Singapore and Penang</span><strong>{PHONE}</strong></a>
            <a href={`mailto:${EMAIL}`}><Mail aria-hidden="true" /><span>Email</span><strong>{EMAIL}</strong></a>
          </div>
          <LastStep /></div>
        <nav className="help-plan" aria-label="Planned support"><h2>Plan training or support</h2>
          <ul>
            <li><SLink href="#evaluation"><strong>Plan an evaluation</strong><Dart /></SLink></li>
            <li><SLink href="#training"><strong>Arrange training</strong><Dart /></SLink></li>
            <li><SLink href="#annual"><strong>Discuss annual servicing</strong><Dart /></SLink></li>
            <li><SLink href={detailHref("T2")}><strong>Prepare a site visit</strong><Dart /></SLink></li>
          </ul>
        </nav></div>
    </div></section>

    <section id="choose-help" className="tpl-section"><span id="support" /><div className="page-grid">
      <Head title="Six ways we can help" copy="Leave passwords, customer records and confidential production files out of any message." />
      <ServiceTiles ids={["T4", "T2", "T3", "T5", "T1", "TRAIN"]} layout="shelf" skip="T1" />
    </div></section>

    <section id="evaluation" className="trial on-dark-focus"><div className="page-grid">
      <div className="head-row"><Head title="What happens in a trial?" copy={T("T1").copy} /><Btn href={detailHref("T1")}>Plan an evaluation</Btn></div>
      <FollowSteps label="A trial in three stages" className="is-photo" steps={TRIAL} />
      <Disclosure summary="How do we know it works for our boards?"><p>{BOARD_TRIAL}</p></Disclosure>
      <Disclosure summary="How are samples handled?"><p>Tell us what the sample is and any limits on sharing it. We agree sample handling separately, before the evaluation starts.</p></Disclosure>
    </div></section>

    <section id="training" className="tpl-section is-last"><div className="page-grid train-row">
      <figure><Pic name="training-pair" phone="training-pair-tall" alt="Trainer pointing at the screen of an inspection machine while a new operator watches" sizes="(max-width: 767px) 92vw, 700px" phoneSizes="95vw" /></figure>
      <div><h2 className="section-title">Learn to use our machines and setups</h2>
        <p className="tpl-body">We train your team on the station, the software and the connections we set up for you. Choose a role to see what they learn.</p>
        <WhatYouLearn />
        <div className="et-actions"><Btn href={contactHref("training")}>Request training</Btn><SLink href={detailHref("TRAIN")} className="xlink">See how training works{"\u00A0"}<Dart /></SLink></div></div>
    </div></section>
  </>;
}
