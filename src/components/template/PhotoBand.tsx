import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { Pic, type PictureName } from "@/components/site/Pic";
import { cn } from "@/lib/utils";

/** The original wide band: the photograph drifts slowly beside the copy. It stops off screen, on Pause and with reduced motion. */
export function PhotoBand({ id, photo, alt, title, copy, action, label }: { id: string; photo: PictureName; alt: string; title: string; copy: string; action: ReactNode; label: string }) {
  const [paused, setPaused] = useState(false);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(!!e?.isIntersecting));
    io.observe(el); return () => io.disconnect();
  }, []);
  return <section id={id} className="pan-section"><div className="page-grid">
    <div ref={ref} className={cn("band on-dark-focus", (paused || !seen) && "is-paused")}>
      <div className="band-copy"><p className="pan-label">{label}</p><h2 className="section-title">{title}</h2><p>{copy}</p>{action}</div>
      <div className="band-photo"><Pic name={photo} alt={alt} sizes="(max-width: 767px) 112vw, (max-width: 899px) 112vw, 1040px" pos="60% 45%" />
        <button type="button" className="pan-toggle needs-js" onClick={() => setPaused(p => !p)}>{paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}<span className="sr-only">{paused ? "Play the moving photo" : "Pause the moving photo"}</span></button></div>
    </div>
  </div></section>;
}
