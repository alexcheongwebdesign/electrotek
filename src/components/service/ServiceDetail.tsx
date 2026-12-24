/** One layout family for the 32 service pages. Each page supplies its own opening, example, decision section and words. */
import { useId, type ReactNode } from "react";
import { Mail, Phone } from "lucide-react";
import { ClipPlayer } from "@/components/site/ClipPlayer";
import { Pic } from "@/components/site/Pic";
import { Dart } from "@/components/site/Adapters";
import { SLink } from "@/components/site/SLink";
import { carryNote } from "@/lib/enquiry-note";
import { FAMILIES, service, startWith, type Service } from "@/lib/services";
import { serviceCopy } from "@/lib/service-copy";
import { EMAIL, PHONE, PHONE_HREF } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Art } from "./Art";
import { AskGroup, QUESTIONS } from "./Asks";
import { useScene, type NoteApi } from "./kit";
import { AcceptReview, FilmScene, LabelScene, MaskScene, ReviewScene } from "./scenes/glint";
import { AlertScene, AssistantScene, DataView, ReportScene, TraceScene, YieldScene } from "./scenes/nexus";
import { CarrierScene, ExchangeScene, GapScene, LanesScene, MapScene, ModelScene, NeedsMap, PeelScene, PlateScene, SourceScene } from "./scenes/connectivity";
import { FanScene, LeafScene, StackScene, ToolkitPlace, TraceLayersScene } from "./scenes/sdk";
import { BeforeAfter, GateScene, MilestoneScene, SignalScene, StoryScene } from "./scenes/engineering";
import { CoverScene, DiffScene, SessionScene, LastStepScene, PrepSequence, SiteScene, TilesScene } from "./scenes/support";

const SCENES: Record<string, (n: NoteApi) => ReactNode> = {
  G1: () => <MaskScene />, G2: () => <FilmScene />, G3: () => <LabelScene />, G4: () => <ReviewScene />,
  N1: () => <YieldScene />, N2: () => <AlertScene />, N3: () => <TraceScene />, N4: () => <ReportScene />, N5: () => <AssistantScene />,
  C1: () => <ExchangeScene />, C2: () => <CarrierScene />, C3: () => <ModelScene />, C4: () => <SourceScene />, C5: () => <LanesScene />, C6: () => <MapScene />, C7: n => <GapScene note={n} />, C8: n => <PlateScene note={n} />, C9: () => <PeelScene />,
  D1: () => <TraceLayersScene />, D2: () => <FanScene />, D3: () => <LeafScene />, D4: () => <StackScene />,
  E1: () => <StoryScene />, E2: () => <GateScene />, E3: () => <SignalScene />, E4: () => <MilestoneScene />,
  T1: () => <TilesScene />, T2: n => <SiteScene note={n} />, T3: () => <DiffScene />, T4: n => <LastStepScene note={n} />, T5: n => <CoverScene note={n} />, TRAIN: () => <SessionScene />,
};

function Decision({ s, note }: { s: Service; note: NoteApi }) {
  switch (s.family) {
    case "glint": return <AcceptReview id={s.id} />;
    case "nexus": return <DataView id={s.id} />;
    case "connectivity": return <NeedsMap id={s.id} note={note} />;
    case "sdk": return <ToolkitPlace id={s.id} />;
    case "engineering": return <BeforeAfter id={s.id} />;
    default: return <PrepSequence id={s.id} />;
  }
}

const OPEN_SIZES = { tall: "(max-width: 767px) max(95vw, 347px), (max-width: 899px) 97vw, 610px", wide: "(max-width: 767px) max(95vw, 347px), (max-width: 1500px) 96vw, 1440px", plain: "(max-width: 767px) max(95vw, 369px), (max-width: 899px) 97vw, 840px" };
function OpeningMedia({ s }: { s: Service }) {
  const o = s.opening;
  if (o.kind === "demo") return null;
  const sizes = OPEN_SIZES[o.shape ?? "plain"];
  return <figure className={cn("sd-media", o.kind === "clip" && "is-clip", o.shape && `is-${o.shape}`)}>{o.kind === "clip" ? <ClipPlayer first clip={o.clip} alt={o.alt} name={o.name} sizes={sizes} /> : <Pic name={o.name} alt={o.alt} sizes={sizes} pos={o.pos} eager />}</figure>;
}

export function ServiceDetail({ s }: { s: Service }) {
  const fam = FAMILIES[s.family], rel = service(s.related), noteId = useId();
  const [note, setNote] = useScene<{ text: string }>(`${s.id}-note`, { text: "" });
  const api: NoteApi = { add: line => {
    setNote(p => ({ text: p.text.includes(line.trim()) ? p.text : [p.text.trim(), line.trim()].filter(Boolean).join("\n") }));
    requestAnimationFrame(() => document.getElementById("note")?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  } };
  const demoFirst = s.opening.kind === "demo";
  const dark = s.theme === "sea" || s.theme === "navy";
  const ask = (className: string, label: string) => <SLink href={s.ask} className={className} onClick={() => carryNote(s.ask, note.text)}>{label}</SLink>;
  const words = serviceCopy(s.id);
  const hub = fam.hub.split("#")[0]!;
  const scene = <section id="example" className="sd-example" aria-label="Try it">{SCENES[s.id]!(api)}
    <p className="scene-decide">{words.caption}</p>
    <noscript dangerouslySetInnerHTML={{ __html: `<p class="scene-still"><strong>What it shows.</strong> ${s.still}</p>` }} /></section>;

  return <article className={cn("sd", `t-${s.theme}`, `f-${s.family}`, demoFirst ? "is-demo" : `is-${s.opening.kind}`)}>
    <div className={cn("sd-open", dark && "on-dark-focus")}><div className="page-grid">
      <nav aria-label="Breadcrumb" className="crumbs"><ol><li><SLink href="/">Home</SLink></li><li><SLink href={hub}>{hub === "/glint" ? "Glint AI" : fam.label}</SLink></li>{hub === "/glint" && <li><SLink href={fam.hub}>{s.family === "nexus" ? "Nexus" : "Visual Inspection"}</SLink></li>}<li aria-current="page">{s.name}</li></ol></nav>
      <div className="sd-top">
        <div className="sd-copy"><div className="sd-ask"><h1 className="open-title">{s.name}</h1><p className="sd-q">{words.question}</p></div><div className="sd-say"><p className="sd-lead">{s.lead}</p>
          <div className="sd-actions">{ask("et-btn et-btn-primary", words.action)}<a href={`#${QUESTIONS}`} className="et-textlink">Technical questions<span aria-hidden="true" className="et-dart is-down">↓</span></a>{!demoFirst && <a href="#example" className="et-textlink">Try it<span aria-hidden="true" className="et-dart is-down">↓</span></a>}</div>
          {s.id === "T4" && <p className="sd-direct"><a href={PHONE_HREF}><Phone aria-hidden="true" />{PHONE}<span className="sr-only"> (Singapore and Penang)</span></a><a href={`mailto:${EMAIL}`}><Mail aria-hidden="true" />{EMAIL}</a></p>}</div></div>
        <OpeningMedia s={s} />
      </div>
      {demoFirst && scene}
    </div></div>
    {!demoFirst && <div className="sd-band"><div className="page-grid">{scene}</div></div>}
    <AskGroup id={s.id} />
    {s.id === "G1" && <StationPair />}
    {s.id === "G2" && <MissingChip />}

    <section className="sd-decide"><div className="page-grid"><Decision s={s} note={api} /></div></section>

    <section id="note" className="sd-prepare"><div className="page-grid"><div className="sd-note">
      <div><h2 className="section-title">Start with what you know</h2><p className="tpl-body">{s.prep}</p><p className="sd-nospec">{startWith(s)}</p></div>
      <div className="note-pad"><label htmlFor={noteId}>Your note</label><textarea id={noteId} rows={5} maxLength={2000} value={note.text} placeholder={s.placeholder} onChange={e => setNote({ text: e.target.value })} />
        <p className="note-hint">It moves into the enquiry form with you. It isn’t saved or sent from here.</p>{ask("et-btn et-btn-primary", note.text.trim() ? "Continue with this note" : words.action)}</div>
    </div></div></section>

    <section className="sd-related" aria-label="Related service"><div className="page-grid"><SLink href={rel.path} className="related"><Art id={rel.id} decorative /><span><small>Related: {FAMILIES[rel.family].label}</small><strong>{rel.name}</strong><span className="related-q">{serviceCopy(rel.id).line}</span><span className="related-go">Explore {rel.short}<Dart /></span></span></SLink></div></section>
  </article>;
}

/** The same place on two boards, at the same scale. The red marks are the ones Visual Inspection drew. */
function MissingChip() {
  const sizes = "(max-width: 767px) 95vw, 700px";
  return <section className="sd-pair"><div className="page-grid missing-chip"><div><h2 className="section-title">What does a missing chip look like?</h2><p>Visual Inspection compares each place with a board known to be good, then draws a red box around what differs.</p></div>
    <figure><Pic name="chip-present" alt="Circuit board with a square processor soldered in place" sizes={sizes} /><figcaption><strong>Good board</strong>The processor is in place.</figcaption></figure>
    <figure><Pic name="chip-missing" alt="The same place on another board: the processor is missing and red boxes mark the differences" sizes={sizes} /><figcaption><strong>Flagged board</strong>The processor and the parts around it are missing.</figcaption></figure></div></section>;
}

function StationPair() {
  return <section className="sd-pair"><div className="page-grid pair"><Pic name="station-chamber" alt="Camera and ring of LED lighting above a board inside the station enclosure" sizes="(max-width: 767px) 95vw, 482px" /><div><h2>Where the picture is taken</h2><p>The camera and LED lighting sit inside the station, above the board. The enclosure keeps the light the same from one board to the next.</p></div></div></section>;
}
