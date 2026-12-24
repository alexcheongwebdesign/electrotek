import { useLayoutEffect, useRef, useState } from "react";
import { ScanLine } from "lucide-react";
import { Btn2, PhotoCrop, useScene } from "@/components/service/kit";
import { Btn, Disclosure } from "@/components/site/Shell";
import { SLink } from "@/components/site/SLink";
import { carryNote } from "@/lib/enquiry-note";
import { detailHref } from "@/lib/services";
import { contactHref } from "@/lib/site";
import { reducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const ENQUIRY = contactHref("engineering");
/** Added to the enquiry only when the visitor asks for it. It names the task, never the sample ID. */
const EXAMPLE = "I’d like to discuss finding board images by barcode.";
const NO_MATCH = "No image linked to this ID. Check the barcode and whether a photo was saved.";
const NO_READ = "The scanner did not read an ID, so there is no photo to show. Clean or replace the label, then scan again.";
type At = "idle" | "found" | "unknown" | "unread";
/** What the operator screen example hands over: whether an ID was read, and where it stood on the page. */
export type Carried = { read: boolean; box: DOMRect | undefined };

const Board = ({ alt }: { alt: string }) => <PhotoCrop name="processor-board" area={[.12, .1, .76, .82]} alt={alt} ratio={4 / 3} at={["88vw", "560px"]} className="bph-photo" />;
const Code = ({ id, run }: { id: string; run: number }) => <span key={run} className={cn("bph-id", run > 0 && "is-read")}><ScanLine aria-hidden="true" />{id}</span>;

/**
 * One photo saved against one barcode before the oven, and the lookup after it. The reading order is question, photo and
 * ID, action, result, next step; wide screens set the two stops side by side above the controls. Reset comes last, so on a phone the result sits right under the buttons. An unknown barcode
 * clears the photo at once. The choice belongs to this history entry, so Back from the enquiry finds it as it was.
 */
export function BoardPhoto({ from, shown }: { from: Carried | null; shown: boolean }) {
  const [s, set] = useScene<{ at: At; include: boolean }>("board-photo", { at: "idle", include: false });
  const [run, setRun] = useState(0); // counts presses, so each one plays its short cue once and a restored state plays none
  const go = (at: At) => { set({ at }); setRun(n => n + 1); };
  const found = s.at === "found", unread = s.at === "unread", unknown = s.at === "unknown", empty = unknown || unread;
  const chip = useRef<HTMLParagraphElement>(null), taken = useRef<Carried | null>(null);
  // Arriving from the operator screen: a known ID travels to the saved photo, a missing one starts with the empty slot.
  useLayoutEffect(() => {
    if (!from || !shown || taken.current === from) return;
    taken.current = from;
    set({ at: from.read ? "idle" : "unread" }); setRun(0);
    const el = chip.current?.querySelector<HTMLElement>(".bph-id"), a = from.box, b = el?.getBoundingClientRect();
    if (!from.read || !el || !a || !b?.width || reducedMotion() || typeof el.animate !== "function") return;
    el.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${Math.min(2.4, a.height / b.height)})`, transformOrigin: "0 0" }, { transform: "none", transformOrigin: "0 0" }], { duration: 380, easing: "cubic-bezier(.3, .1, .2, 1)" });
  }, [from, shown, set]);
  return <div className="bph">
    <noscript dangerouslySetInnerHTML={{ __html: "<style>.bph-slot{display:none!important}.bph-static{display:block!important}</style>" }} />
    <div className="bph-ask"><p className="bph-kicker">Board photo lookup</p><h2 id="board-photo-title" tabIndex={-1}>Can you find the image for this board?</h2>
      <p>A board is already through the oven. Someone needs to check how it looked going in. Can they find the right photo using the barcode alone?</p></div>
    <div className={cn("bph-map", empty ? "is-unknown" : `is-${s.at}`)}>
      <figure className="bph-stop bph-from"><figcaption><strong>Before the oven</strong><span>The photo is saved with the barcode</span></figcaption>
        <Board alt="Dark circuit board with a processor at its centre, photographed before the oven" /><p ref={chip} className="bph-tag"><span>Board</span><Code id="B-014" run={found ? run : 0} /></p></figure>
      <span className="bph-link" aria-hidden="true"><i /></span>
      <div className="bph-do needs-js" role="group" aria-label="Look up a board">
        <Btn2 onClick={() => go("found")} pressed={found}>Find the image</Btn2><Btn2 onClick={() => go("unknown")} pressed={unknown}>Try an unknown barcode</Btn2></div>
      <p className="bph-result" role="status">{found ? <><strong>B-014 · Image found</strong> The barcode identifies the photo. An operator still decides what it shows.</> : unknown ? <><strong>B-099 · No image found</strong> The earlier photo is not shown for another board.</> : unread ? <><strong>No ID read</strong> Without a barcode, any photo could belong to another board.</> : <>One photo, one barcode. Find it, then try a barcode nobody saved.</>}</p>
      <div className="bph-stop bph-to"><p className="bph-cap"><strong>After the oven</strong><span>{unknown ? "Look up another barcode" : "Look up the same barcode"}</span></p>
        <div className={cn("bph-slot", run > 0 && "is-live")}>{found ? <Board key={run} alt="The same photo of board B-014, found by its barcode" /> : <div key={run} className="bph-none">{unknown ? NO_MATCH : unread ? NO_READ : "The photo appears here once the barcode is read."}{empty && <button type="button" className="et-textbtn needs-js" onClick={() => go("found")}>Scan B-014 again</button>}</div>}</div>
        <div className="bph-static"><Board alt="The same photo of board B-014, found by its barcode" /></div>
        <p className="bph-tag"><span>{empty ? "Scanned" : "Look up"}</span><Code id={unread ? "No ID" : unknown ? "B-099" : "B-014"} run={s.at === "idle" ? 0 : run} /></p></div>
      <button type="button" className="scene-reset bph-reset needs-js" onClick={() => { set({ at: "idle" }); setRun(0); }}>Reset</button>
    </div>
    <div className="bph-next"><div><h3>Would this work on your line?</h3>
        <p>Electrotek can help connect the scanner, image storage and operator screen. Start by telling us where your board ID is read and where the image is saved.</p>
        <Disclosure summary="What would we check?"><ul className="et-checks"><li>The board ID stays readable and stays the same at both stops</li><li>The image is saved somewhere the operator screen can reach</li><li>Everyone agrees what the screen shows when a barcode has no photo</li></ul>
          <p>If the ID and the image sit in two systems, <SLink href={detailHref("E2")}>custom middleware</SLink> can match them.</p></Disclosure></div>
      <div className="bph-go"><p>A useful trial would be to scan a known board, retrieve its photo, then check what happens with an unknown ID.</p>
        <Btn href={ENQUIRY} onClick={() => carryNote(ENQUIRY, s.include ? EXAMPLE : "")}>Discuss my workflow</Btn>
        <div className="needs-js" role="status">{s.include ? <p className="bph-added"><span>Goes with your enquiry: “{EXAMPLE}”</span> <button type="button" className="et-textbtn" onClick={() => set({ include: false })}>Remove</button></p>
          : <button type="button" className="et-textbtn" onClick={() => set({ include: true })}>Add this to my enquiry</button>}</div></div></div>
  </div>;
}
