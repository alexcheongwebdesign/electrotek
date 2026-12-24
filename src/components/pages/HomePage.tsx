import { useEffect, useRef, useState } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { Expand } from "lucide-react";
import { AskBox } from "@/components/home/AskBox";
import { Closer } from "@/components/home/Closer";
import { PointerReadout } from "@/components/home/PointerReadout";
import { CycleReport, JoinViews, SampleToDecision, SpecMatch, SupportScene } from "@/components/home/HomeScenes";
import { Btn } from "@/components/site/Shell";
import { SLink } from "@/components/site/SLink";
import { ImageViewer } from "@/components/site/ImageViewer";
import { Pic } from "@/components/site/Pic";
import { Dart, MagicLink } from "@/components/site/Adapters";
import { CompareSlider } from "@/components/template/CompareSlider";
import { Guide, type Chapter } from "@/components/template/Guide";
import { PASS } from "@/components/template/Gallery";
import { PhotoBand } from "@/components/template/PhotoBand";
import { GLINT_PARTS } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Sections of earlier homepages that now live on /glint. */
const MOVED: Record<string, string> = { "feature-decide": "feature-decide", "feature-monitor": "feature-monitor", "feature-ask": "feature-ask", nexus: "nexus" };

const Action = ({ href, children }: { href: string; children: string }) => <SLink href={href} className="feature-action">{children}<Dart /></SLink>;

const CHAPTERS: Chapter[] = [
  { id: "feature-inspect", label: "Inspect a board", theme: "sea", question: "Which joint needs a closer look?", heading: "Solder joins two of these contacts.", copy: "The ring shows the operator where to look, and a person decides what happens to the board. Supervisors can follow results across connected workstations.",
    action: <span className="feature-actions">{GLINT_PARTS.map(p => <Action key={p.href} href={p.href}>{p.name}</Action>)}</span>, media: <figure className="feature-figure"><CompareSlider /><figcaption className="media-caption">Drag the handle, or choose a view. The ring marks the joint to look at.</figcaption></figure> },
  { id: "feature-connect", label: "Connect a machine", theme: "mint", question: "Can the machine tell us when a cycle ends?", heading: "The host receives a cycle-complete event.", copy: "The controller must expose that signal. We then connect it to the factory software that needs it.",
    action: <Action href="/equipment-connectivity">Explore connectivity</Action>, media: <CycleReport /> },
  { id: "feature-build", label: "Build machine software", theme: "navy", question: "Which toolkit does our software team need?", heading: "CIM300 fits this requirement.", copy: "The specification asks for GEM300 carrier and job functions. CIM300 adds them to an application built with CIMConnect. Your developers write the machine logic.",
    action: <Action href="/software-development-kits">Cimetrix software development kits</Action>, media: <SpecMatch /> },
  { id: "feature-integrate", label: "Integrate a workflow", theme: "aqua", question: "Where is the record for this board?", heading: "B-014 and its result share one screen.", copy: "The board ID links the two applications you already use. Both have to hold the same ID.",
    action: <Action href="/engineering-integration#board-photo">Find a board photo</Action>, media: <JoinViews /> },
  { id: "feature-support", label: "Get support", theme: "sea", question: "Who helps when an installed system stops?", heading: "Call or email our team.", copy: "Do that first when a line has stopped. Training, a trial or annual servicing can be planned from the same page.",
    action: <Action href="/training-support">Explore support</Action>, media: <SupportScene /> },
];

/** The stage keeps its height before anything loads. The screen inside it is sized from that height, so it always stays
 *  within the stage, with room for its 10px settling movement. */
function HeroStage() {
  const [ready, setReady] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => { if (img.current?.complete) setReady(true); }, []);
  return <div id="station" className="hstage">
    <Pic name="board-lanes" phone="board-lanes-sm" alt="Circuit boards standing in rows between two rails" sizes="max(1113px, min(97vw, 1240px))" phoneSizes="158vw" eager className="hstage-photo" />
    <ImageViewer image={PASS} trigger={<button type="button" className={cn("hstage-screen", ready && "is-ready")}><img ref={img} onLoad={() => setReady(true)} src={PASS.src} alt={PASS.alt} width={PASS.width} height={PASS.height} /><span className="hstage-open"><Expand aria-hidden="true" /><span className="sr-only">Enlarge the screen</span></span></button>} />
    <p className="hstage-says"><strong>Glint AI</strong> marks this board as a pass.</p>
  </div>;
}

export function HomePage() {
  const navigate = useNavigate();
  const hash = useRouterState({ select: s => s.location.hash });
  useEffect(() => {
    const to = MOVED[hash || window.location.hash.slice(1)];
    if (to) void navigate({ to: "/glint", hash: to, replace: true });
  }, [hash, navigate]);

  return <>
    <section id="top" className="open-home bg-glint text-on-dark on-dark-focus"><div className="page-grid">
      <div className="hero-copy text-center">
        <h1 className="hero-title"><span>Connect machines.</span> <span>Inspect boards.</span></h1>
        <p className="hero-description mx-auto mt-4 text-on-dark-muted">We connect production equipment to factory software and help operators spot defects on circuit boards.</p>
      </div>
      <AskBox />
      <div className="hero-buttons"><MagicLink href="/#capabilities">Explore capabilities</MagicLink><Btn href="/glint#challenge" variant="ghost">Try Visual Inspection</Btn></div>
      <p className="hero-help">Has something stopped? <SLink href="/training-support">Get support</SLink></p>
      <HeroStage />
    </div></section>

    <section id="how" className="walk"><div id="capabilities" className="page-grid">
      <h2 className="section-title">What we do on your line</h2>
      <a href="#closer" className="guide-skip">Skip the five capabilities</a>
      <Guide label="Five capabilities" chapters={CHAPTERS} />
    </div></section>

    <Closer />
    <SampleToDecision />

    <PhotoBand id="why-electrotek" label="Why Electrotek" photo="open-machine" alt="Assembly machine with its pneumatics and wiring in view"
      title="Who will support your team?" copy="Our teams in Singapore and Penang help assess the application, connect equipment and support the people using it."
      action={<Btn href="/about-us">Meet Electrotek</Btn>} />
    <PointerReadout />
  </>;
}
