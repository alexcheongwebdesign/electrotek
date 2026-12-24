import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Pic, type PictureName } from "@/components/site/Pic";
import { cn } from "@/lib/utils";
import { Btn2, PhotoCrop, Scene, Seg, useScene } from "../kit";

const SOLDER = "solder-inspection-macro", PADS = "component-inspection-macro", PLUG = "connector-inspection-macro";

/* G1: the outline is tied to real pixels of the board; the mask slides onto it and can be dragged aside again. */
const ZONES = {
  processor: { label: "The processor", pic: "g1-processor", max: 560, part: "one processor", pts: [[868, 297], [1072, 566], [658, 736], [478, 440]], alt: "The processor, larger: a green package with a dark centre", text: "The mask covers the processor. Its outline and position are compared with the known-good image." },
  parts: { label: "The parts beside it", pic: "g1-parts", max: 520, part: "a row of small parts", pts: [[858, 688], [1118, 562], [1352, 690], [1330, 792], [905, 812]], alt: "The parts beside the processor, larger", text: "The mask covers the small parts beside the processor. Each position is compared with the known-good image." },
  left: { label: "The chips on the left", pic: "g1-left", max: 260, part: "one chip and four small parts", pts: [[258, 425], [330, 382], [424, 420], [452, 470], [412, 602], [352, 714], [298, 702], [258, 610], [300, 485]], alt: "The chips on the left, larger", text: "The mask covers one chip and four small parts below it. Anything outside the outline is left out of this check." },
} as const satisfies Record<string, { label: string; pic: PictureName; max: number; part: string; pts: readonly (readonly [number, number])[]; alt: string; text: string }>;
type Zone = keyof typeof ZONES;
export function MaskScene() {
  const [s, set, reset] = useScene<{ zone: Zone; off: number; named: boolean }>("G1", { zone: "processor", off: 100, named: false });
  const [drag, setDrag] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null); const from = useRef(0);
  const z = ZONES[s.zone], on = Math.abs(s.off) < 3, xs = z.pts.map(p => p[0]), ys = z.pts.map(p => p[1]);
  const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
  const down = (e: PointerEvent<HTMLButtonElement>) => { from.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); setDrag(0); };
  const move = (e: PointerEvent) => { if (drag !== null && box.current) setDrag((e.clientX - from.current) / (box.current.clientWidth * w / 1600) * 100); };
  const up = () => { if (drag === null) return; if (Math.abs(drag) < 3) set({ off: on ? 100 : 0 }); else { const to = Math.min(120, Math.max(-60, s.off + drag)); set({ off: Math.abs(to) < 35 ? 0 : to }); } setDrag(null); }; // let go near the outline and it settles onto it
  const key = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); set(p => ({ off: Math.max(0, p.off - 25) })); }
    if (e.key === "ArrowRight") { e.preventDefault(); set(p => ({ off: Math.min(120, p.off + 25) })); }
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); set({ off: on ? 100 : 0 }); }
  };
  const off = Math.min(120, Math.max(-60, s.off + (drag ?? 0)));
  return <Scene title="Choose where the camera should look" hint="Capture a good board, mask an area, then record what belongs there. Drag the mask aside to see the same place again."
    status={on ? s.named ? `Expected here: ${z.part}. The station checks that it is present and in position.` : z.text : "The outline marks the area. The mask is moved aside, and the whole board stays visible."} onReset={reset}
    controls={<><Seg label="Area to inspect" value={s.zone} options={(Object.keys(ZONES) as Zone[]).map(k => [k, ZONES[k].label] as const)} onPick={k => set({ zone: k, off: 0, named: false })} />
      <Btn2 onClick={() => set({ off: on ? 100 : 0 })}>{on ? "Move the mask aside" : "Place the mask"}</Btn2><Btn2 disabled={!on} pressed={on && s.named} onClick={() => set({ named: !s.named })}>Record the part</Btn2></>}>
    <ol className="mask-steps">{([["Capture a good board", true], ["Mask the area to check", on], ["Record the expected part", on && s.named]] as const).map(([t, done], i) => <li key={t} className={cn(done && "is-done")}><i aria-hidden="true">{done ? "✓" : i + 1}</i>{t}<span className="sr-only">{done ? ", done" : ", not done yet"}</span></li>)}</ol>
    <div className="mask">
      <div className="mask-board" ref={box}>
        <Pic name="processor-board" sizes="(max-width: 767px) 93vw, 780px" alt="Circuit board with a green processor in the middle and small parts around it" />
        <svg key={s.zone} viewBox="0 0 1600 1067" aria-hidden="true" className={cn("mask-line", on && "is-on")}><polygon points={z.pts.map(p => p.join()).join(" ")} pathLength={1} /></svg>
        <button type="button" className={cn("mask-pane needs-js", drag !== null && "is-drag")} aria-label={`Inspection mask, ${on ? "in place over" : "moved aside from"} ${z.label.toLowerCase()}. Press to move it, or use the left and right arrow keys.`}
          style={{ left: `${x / 16}%`, top: `${y / 10.67}%`, width: `${w / 16}%`, height: `${h / 10.67}%`, transform: `translateX(${off}%)` }}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)} onKeyDown={key}>
          <svg viewBox={`${x} ${y} ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true"><polygon points={z.pts.map(p => p.join()).join(" ")} /></svg><span aria-hidden="true">⇆</span></button>
      </div>
      <figure className={cn("mask-crop", on && "is-on")}>
        <Pic key={s.zone} name={z.pic} sizes={`${z.max}px`} alt={z.alt} style={{ maxWidth: z.max }} />
        <figcaption><strong>{on ? s.named ? "Expected part recorded" : "Inside the mask" : "The same area, unmasked"}</strong>{z.label}</figcaption>
      </figure>
    </div>
  </Scene>;
}

/* G2: a three-position filmstrip of fixed pictures. The ring and the closer view belong to real positions in each one. */
const FILM = [
  { key: "bridge", label: "Solder bridge", pic: SOLDER, mark: [730, 604, 104, 88], of: [1536, 1024], near: [.35, .42, .26, .34], alt: "Row of soldered contacts, two of them joined by solder",
    should: "A clear gap between neighbouring contacts", here: "Solder joins two of them", text: "Look between neighbouring contacts. The operator checks whether solder joins two that should be separate." },
  { key: "missing", label: "Missing part", pic: PADS, mark: [366, 514, 150, 92], of: [1024, 1024], near: [.2, .36, .32, .28], alt: "A pair of empty pads among placed parts",
    should: "A part across both pads", here: "Two bare pads inside a printed outline", text: "Look for pads with nothing on them. The operator checks the parts list for that position." },
  { key: "connector", label: "Connector", pic: PLUG, mark: [690, 440, 150, 150], of: [1536, 1024], near: [.3, .24, .3, .4], alt: "Cable plug standing apart from its board header",
    should: "The plug fully inside its header", here: "A space between the plug and the header", text: "Look for a gap between the plug and its header. The operator checks whether it should be fully seated." },
] as const;
type Film = (typeof FILM)[number]["key"];
export function FilmScene() {
  const [s, set, reset] = useScene<{ at: Film; zoom: boolean; ring: boolean }>("G2", { at: "bridge", zoom: false, ring: false });
  const i = FILM.findIndex(f => f.key === s.at), f = FILM[i]!;
  return <Scene title="Three differences, three places to look" hint="Choose a picture. Ring the place, then bring it closer." className="ctl-below"
    status={s.zoom || s.ring ? `${f.label}. Expected: ${f.should.toLowerCase()}. Here: ${f.here.toLowerCase()}.` : f.text} onReset={reset}
    controls={<><Seg label="Difference" value={s.at} options={FILM.map(x => [x.key, x.label] as const)} onPick={k => set({ at: k })} />
      <Btn2 pressed={s.ring} onClick={() => set({ ring: !s.ring })}>{s.ring ? "Hide the ring" : "Show the ring"}</Btn2><Btn2 pressed={s.zoom} onClick={() => set({ zoom: !s.zoom })}>{s.zoom ? "Close the detail" : "Look closer"}</Btn2></>}>
    <div className={cn("filmrow", s.zoom && "is-near")}>
      <div className="film"><div className="film-strip" style={{ transform: `translateX(${-i * 100 / 3}%)` }}>
        {FILM.map((x, n) => <div key={x.key} className="film-cell" aria-hidden={n !== i || undefined}>
          <Pic name={x.pic} alt={x.alt} sizes="(max-width: 767px) 105vw, 860px" />
          <svg viewBox={`0 0 ${x.of[0]} ${x.of[1]}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={cn("film-ring", s.ring && n === i && "is-on")}><ellipse cx={x.mark[0]} cy={x.mark[1]} rx={x.mark[2]} ry={x.mark[3]} pathLength={1} /></svg>
        </div>)}
      </div></div>
      <div className="film-side">{s.zoom && <PhotoCrop key={f.key} name={f.pic} area={f.near} ratio={4 / 3} at={["80vw", "300px"]} alt={`${f.label}, closer`} />}
        <dl><div><dt>Expected</dt><dd>{f.should}</dd></div><div className="is-diff"><dt>In this picture</dt><dd>{f.here}</dd></div></dl></div>
    </div>
  </Scene>;
}

/** An original label: printed text on one side, a barcode on the other. The beam runs the width of a clear marking and stops at a worn one. */
export function BoardLabel({ bad, other, path, run = 0 }: { bad?: boolean; other?: boolean; path?: "text" | "code" | undefined; run?: number }) {
  const code = [3, 1, 2, 1, 1, 3, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 2, 1, 1, 3, 1, 2, 1], bars = other ? [...code.slice(0, 8), ...code.slice(16), ...code.slice(8, 16)] : code, id = other ? "B-041" : "B-014";
  let x = 0;
  return <svg viewBox="0 0 520 220" className={cn("blabel", bad && "is-bad")} role="img" aria-label={`Board label with the text ${id} and a barcode${bad ? ", partly worn away" : ""}`}>
    <rect x="6" y="6" width="508" height="208" rx="14" fill="#fff" stroke="#c9d4de" strokeWidth="2" />
    <g className={cn("blabel-part", path === "code" && "is-dim")}><text x="34" y="66" fontSize="20" fill="#53657A">Board</text><text x="34" y="140" fontSize="60" fontWeight="700" fill="#111D33" className="blabel-text">{id}</text></g>
    <g className={cn("blabel-part", path === "text" && "is-dim")} transform="translate(284 46)">{bars.map((b, n) => { const r = <rect key={n} x={x} y="0" width={b * 2.6} height="112" fill="#111D33" opacity={n % 2 ? 0 : 1} />; x += b * 2.6 + 1.6; return r; })}</g>
    {bad && <g fill="#fff" stroke="#c9d4de" strokeWidth="1"><path d="M96 78l58 10 22 34-34 40-52-14-10-40z" /><path d="M350 40l46 22 8 60-40 44-26-30 4-60z" /></g>}
    {path && <rect className="blabel-zone" x={path === "text" ? 22 : 268} y="30" width={path === "text" ? 222 : 226} height="146" rx="8" fill="none" stroke={bad ? "#AC2B2B" : "#0A7A70"} strokeWidth="4" />}
    {path && run > 0 && <g key={run} className={cn("blabel-beam", bad && "is-stopped", path === "code" && "is-code")}><rect x={path === "text" ? 22 : 268} y="24" width="5" height="158" fill={bad ? "#AC2B2B" : "#32BEAF"} /></g>}
    {path && bad && <text x={path === "text" ? 104 : 346} y="204" fontSize="17" fontWeight="700" fill="#AC2B2B">Stops here</text>}
  </svg>;
}

/* G3: text and barcode are two separate checks against the expected value. A label can be clear, belong to another board, or be too worn to read. */
const LABELS = { clear: "Clear label", other: "Different ID", worn: "Worn label" } as const;
export function LabelScene() {
  const [s, set, reset] = useScene<{ path: "text" | "code"; label: keyof typeof LABELS; read: boolean }>("G3", { path: "text", label: "clear", read: false });
  const [run, setRun] = useState(0);
  const go = (p: Partial<typeof s>) => { set({ ...p, read: true }); setRun(r => r + 1); };
  const what = s.path === "text" ? "printed text" : "barcode", worn = s.label === "worn", off = s.label === "other";
  return <Scene title="Read the marking, then check it" hint="Text and barcode are separate checks. Try both, then change the label."
    status={!s.read ? "Expected value: B-014. Choose what to read." : worn ? `The ${what} can’t be read in this view. The operator reviews the marking.` : off ? `The ${what} reads B-041. It is readable, but it does not match the expected B-014.` : `The ${what} reads B-014. It matches the expected value.`}
    onReset={() => { reset(); setRun(0); }}
    controls={<><Seg label="What to read" value={s.read ? s.path : null} options={[["text", "Read the text"], ["code", "Read the barcode"]] as const} onPick={k => go({ path: k })} />
      <Seg label="Label" value={s.label} options={(Object.keys(LABELS) as (keyof typeof LABELS)[]).map(k => [k, LABELS[k]] as const)} onPick={k => go({ label: k })} /></>}>
    <div className="label-scene"><BoardLabel bad={worn} other={off} path={s.read ? s.path : undefined} run={run} />
      <div key={run} className={cn("readpair", s.read && "is-read", s.read && s.label !== "clear" && "is-bad")}>
        <p><span>Expected</span><strong>B-014</strong></p><b aria-hidden="true">{!s.read ? "?" : s.label === "clear" ? "=" : "≠"}</b>
        <p><span>Read from the {what}</span><strong>{!s.read ? "Not read yet" : worn ? "No reading" : off ? "B-041" : "B-014"}</strong></p>
        <em>{!s.read ? "Waiting" : worn ? "Review the marking" : off ? "Does not match" : "Match"}</em></div></div>
  </Scene>;
}

/* G4: one small source picture. A review ticket leaves it for the reviewer you choose, and carries the decision. */
const TO = { station: ["At station", "Line operator", "Beside the machine, during inspection"], offline: ["Offline", "Quality reviewer", "At a bench, after inspection"] } as const;
export function ReviewScene() {
  const [s, set, reset] = useScene<{ where: keyof typeof TO | null; say: "ok" | "rework" | null }>("G4", { where: null, say: null });
  return <Scene title="Send the flag to a reviewer" hint="Choose where the review happens, then make the reviewer’s decision."
    status={!s.where ? "One flagged picture is waiting for a reviewer." : !s.say ? `The ticket is with the ${s.where === "station" ? "line operator, beside the machine" : "quality reviewer, away from the line"}.` : s.say === "ok" ? "The original result was flagged. The reviewer accepted the board and left a note." : "The original result stands. The board follows the agreed rework process."}
    onReset={reset}
    controls={<Seg label="Where the review happens" value={s.where} options={[["station", "At station"], ["offline", "Offline"]] as const} onPick={k => set({ where: k, say: null })} />}>
    <div className="handoff" data-to={s.where ?? "wait"}>
      <figure className="handoff-from"><PhotoCrop name={SOLDER} area={[.36, .44, .24, .3]} ratio={4 / 3} at={["116px", "190px"]} alt="Flagged place: solder joining two contacts"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="48" cy="50" rx="22" ry="28" /></svg></PhotoCrop><figcaption><strong>Board B-014</strong>Station result: flagged</figcaption></figure>
      <span className="handoff-line" aria-hidden="true"><i /></span>
      <div className="handoff-to">{(Object.keys(TO) as (keyof typeof TO)[]).map(k => <div key={k} className={cn("desk", s.where === k && "is-on")}><p><strong>{TO[k][1]}</strong><span>{TO[k][0]}. {TO[k][2]}.</span></p>
        {s.where === k && <dl className="rticket"><div><dt>Station result</dt><dd>Flagged, possible solder bridge</dd></div><div className={cn(s.say && "is-said")}><dt>Reviewer’s decision</dt><dd>{s.say === "ok" ? "Accept the board" : s.say === "rework" ? "Follow agreed rework" : "Waiting"}</dd></div><div><dt>Note</dt><dd>{s.say === "ok" ? "Difference checked, within limits" : s.say === "rework" ? "Solder joins two contacts" : "None yet"}</dd></div></dl>}</div>)}</div>
      <div className={cn("review-say", s.where && "is-on")}>
        <p>The reviewer decides</p><Btn2 disabled={!s.where} pressed={s.say === "ok"} onClick={() => set({ say: "ok" })}>Accept the board</Btn2><Btn2 disabled={!s.where} pressed={s.say === "rework"} onClick={() => set({ say: "rework" })}>Follow rework</Btn2>
      </div>
    </div>
  </Scene>;
}

/** Second section on inspection pages: the same crop in an accepted and a review condition. */
type Side = { pic: ReactNode; title: string; text: string };
const Crop = ({ name, area, alt }: { name: PictureName; area: readonly [number, number, number, number]; alt: string }) => <PhotoCrop name={name} area={area} ratio={4 / 3} alt={alt} />;
export const ACCEPT: Record<string, { title: string; copy: string; ok: Side; review: Side }> = {
  G1: { title: "What counts as different?", copy: "Agree both sides before setup, so normal variation is not mistaken for a fault.",
    ok: { pic: <Crop name={PADS} area={[.127, .06, .44, .33]} alt="Small parts soldered in their places" />, title: "Accepted", text: "Each part sits in its place, within the limits you agree." },
    review: { pic: <Crop name={PADS} area={[.146, .33, .44, .33]} alt="A printed outline with two bare pads and no part" />, title: "Review", text: "The position is empty. The operator checks the board." } },
  G2: { title: "Where is the line between accepted and review?", copy: "Bring one of each. The smallest difference that matters decides the view and lighting to test.",
    ok: { pic: <Crop name={SOLDER} area={[.586, .42, .293, .332]} alt="Row of soldered contacts with clear gaps between them" />, title: "Accepted", text: "Each contact has its own solder and a clear gap beside it." },
    review: { pic: <Crop name={SOLDER} area={[.365, .42, .293, .332]} alt="Row of contacts with solder joining two of them" />, title: "Review", text: "Solder closes the gap between two contacts." } },
  G3: { title: "Is the marking readable in the picture?", copy: "Print quality, angle and glare all matter. Seeing the marking itself tells us more than a description.",
    ok: { pic: <Crop name="marked-part" area={[.29, .39, .37, .41]} alt="Chip with sharp, readable printing" />, title: "Accepted", text: "The printing is sharp, so each character can be compared." },
    review: { pic: <Crop name="soft-marking" area={[0, .16, .8, .84]} alt="Printed code at the edge of a board, blurred and out of focus" />, title: "Review", text: "The code is out of focus in this view, so there is no reliable value to compare." } },
  G4: { title: "What helps the reviewer decide?", copy: "Show the reviewer the flagged place and the reference together.",
    ok: { pic: <Crop name={SOLDER} area={[.68, .36, .3, .34]} alt="Contacts with a clear gap on each side" />, title: "Accept", text: "The contacts have clear gaps. The flag can be cleared with a note." },
    review: { pic: <Crop name={PLUG} area={[.286, .234, .339, .39]} alt="Cable plug standing apart from its board header" />, title: "Rework", text: "The plug stands apart from its header. The board follows the process your team has agreed." } },
};
export function AcceptReview({ id }: { id: string }) {
  const a = ACCEPT[id]!;
  return <div className="accept"><div className="accept-copy"><h2 className="section-title">{a.title}</h2><p className="tpl-body">{a.copy}</p></div>
    {[a.ok, a.review].map((x, i) => <figure key={x.title} className={cn("accept-side", i === 1 && "is-review")}><div>{x.pic}</div><figcaption><strong>{x.title}</strong>{x.text}</figcaption></figure>)}
  </div>;
}
