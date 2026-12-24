import { useRef, useState, type PointerEvent, type KeyboardEvent } from "react";
import { useInView } from "@/hooks/use-in-view";
import { Button } from "@/components/ui/button";
import { Pic } from "@/components/site/Pic";
import { cn } from "@/lib/utils";

/** One close-up, used on both layers with the same size and offset. The ring is drawn in the photo's own coordinates. */
const View = ({ ring }: { ring?: boolean }) => <div className="cmp-view">
  <Pic name="solder-inspection-macro" alt={ring ? "The same contacts with a ring around the two that are joined" : "Close-up of a row of soldered contacts along the edge of a chip"} sizes="(max-width: 767px) 88vw, 640px" />
  {ring && <svg viewBox="0 0 1536 1024" aria-hidden="true"><ellipse cx="730" cy="604" rx="104" ry="88" stroke="#111D33" strokeWidth="26" /><ellipse cx="730" cy="604" rx="104" ry="88" stroke="#FEBD21" strokeWidth="13" /></svg>}
</div>;

/** Divider over two registered views: the original image to its left, the marked inspection area to its right. */
export function CompareSlider() {
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const drag = useRef(false);

  const move = (x: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100)));
  };
  const down = (e: PointerEvent) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e.clientX); };
  const key = (e: KeyboardEvent) => {
    if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) e.preventDefault();
    if (e.key === "Home") setPos(0);
    if (e.key === "End") setPos(100);
    if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
    if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 5));
  };

  return (
    <div ref={ref} className={cn("scan comparison-media mx-auto w-full rounded-media bg-primary", inView && "is-in")}>
      <div
        ref={box}
        className="relative aspect-[1034/613] w-full cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-media"
        onPointerDown={down}
        onPointerMove={(e) => drag.current && move(e.clientX)}
        onPointerUp={() => (drag.current = false)}
        onPointerCancel={() => (drag.current = false)}
      >
        <div className="absolute inset-0">
          <View ring />
        </div>
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <View />
        </div>
        <span className="scan-pass" aria-hidden="true" />
        <div className="absolute inset-y-0 w-0.5 bg-surface" style={{ left: `${pos}%` }}>
          <Button
            type="button"
            variant="secondary"
            role="slider"
            aria-label="Compare the original image with the inspection area" aria-valuetext={`${Math.round(pos)}% original image`}
            aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pos)}
            onKeyDown={key}
            className="absolute top-1/2 left-1/2 grid h-11 w-11 p-0 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-surface text-sm font-bold text-foreground shadow-float hover:bg-surface hover:text-foreground focus-visible:outline-2 focus-visible:outline-teal"
          >
            ⇆
          </Button>
        </div>
      </div>
      {/* Tap or keyboard alternatives to dragging. They sit outside the pointer area so one press acts once. */}
      <div className="compare-tags needs-js">
        <button type="button" aria-pressed={pos === 100} onClick={() => setPos(100)}>Original image</button>
        <button type="button" aria-pressed={pos === 0} onClick={() => setPos(0)}>Inspection area</button>
      </div>
    </div>
  );
}
