import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import * as D from "@radix-ui/react-dialog";
import { Expand, Minus, Plus, X } from "lucide-react";

export type ViewerImage = { src: string; alt: string; width: number; height: number; title: string; description: string };

/**
 * Full-size image viewer. Opens from its own trigger (focus returns there on close), starts
 * with the whole image visible, and lets people zoom to source resolution and scroll/pan.
 */
/** `start` opens the viewer at a readable zoom on one area (x, y are fractions of the image); Fit stays one press away. */
export function ImageViewer({ image, trigger, className, label, start }: { image: ViewerImage; trigger?: ReactNode; className?: string; label?: string | undefined; start?: { zoom: number; x: number; y: number } | undefined }) {
  const [zoom, setZoom] = useState(0); // 0 = fit, then 1x, 1.5x, 2x of source pixels / devicePixelRatio
  const pane = useRef<HTMLDivElement>(null);
  // The viewer grows out of the picture that was pressed.
  const [from, setFrom] = useState<CSSProperties>({});
  const measure = (el: HTMLElement) => {
    const r = el.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
    setFrom({ "--iv-x": `${r.left + r.width / 2 - W / 2}px`, "--iv-y": `${r.top + r.height / 2 - H / 2}px`, "--iv-s": Math.min(1, Math.max(.12, r.width / W)) } as CSSProperties);
  };
  useEffect(() => { setZoom(0); }, [image.src]);
  const levels = [0, 0.5, 1, 1.5];
  const i = levels.indexOf(zoom);
  const imgStyle = zoom === 0 ? undefined : { width: `${image.width * zoom}px`, maxWidth: "none", maxHeight: "none" };
  const onKey = (e: React.KeyboardEvent) => {
    const p = pane.current; if (!p || zoom === 0) return;
    const step = 60; const map: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const m = map[e.key]; if (m) { e.preventDefault(); p.scrollBy(m[0], m[1]); }
  };
  const onOpen = (o: boolean) => {
    if (!o) { setZoom(0); return; }
    if (!start) return;
    setZoom(start.zoom);
    // After the zoomed image lays out, bring the chosen area to the top-left of the pane.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const p = pane.current; if (!p) return;
      p.scrollTo({ left: image.width * start.zoom * start.x, top: image.height * start.zoom * start.y });
    }));
  };
  return <D.Root onOpenChange={onOpen}>
    <D.Trigger asChild onClick={e => measure(e.currentTarget)}>
      {trigger ?? <button type="button" className={className ?? "et-btn et-btn-outline et-btn-sm"}><Expand aria-hidden="true" />{label ?? `Enlarge ${image.title.toLowerCase()}`}</button>}
    </D.Trigger>
    <D.Portal>
      <D.Overlay className="iv-overlay" />
      <D.Content className="iv" style={from}>
        <div className="iv-head">
          <D.Title className="iv-title">{image.title}</D.Title>
          <D.Close className="iv-close"><X aria-hidden="true" /><span className="sr-only">Close</span></D.Close>
        </div>
        <D.Description className="iv-desc">{image.description}</D.Description>
        <div className="iv-tools">
          <button type="button" onClick={() => setZoom(0)} aria-pressed={zoom === 0}>Fit</button>
          <button type="button" onClick={() => setZoom(levels[Math.max(1, i - 1)] ?? 0.5)} disabled={i <= 1}><Minus aria-hidden="true" /><span className="sr-only">Zoom out</span></button>
          <button type="button" onClick={() => setZoom(levels[Math.min(levels.length - 1, i + 1)] ?? 1)} disabled={i === levels.length - 1}><Plus aria-hidden="true" /><span className="sr-only">Zoom in</span></button>
          <span className="iv-level" aria-live="polite">{zoom === 0 ? "Fit to screen" : `${Math.round(zoom * 100)}%`}</span>
          <a href={image.src} target="_blank" rel="noopener" className="iv-orig">Open original image<span className="sr-only"> (opens in a new tab)</span></a>
        </div>
        <div ref={pane} className={zoom === 0 ? "iv-pane is-fit" : "iv-pane"} tabIndex={0} onKeyDown={onKey} aria-label="Image area. Use arrow keys to pan when zoomed.">
          <img src={image.src} alt={image.alt} width={image.width} height={image.height} style={imgStyle} />
        </div>
      </D.Content>
    </D.Portal>
  </D.Root>;
}
