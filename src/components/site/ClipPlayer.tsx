import { asset } from "@/lib/base";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Pic } from "@/components/site/Pic";
import { PICTURES } from "@/lib/pictures";

/** The six clips. Each has two sizes, a poster cut from its own first frame, no sound, and an end that dissolves into its start. */
export const CLIPS = {
  "board-pan": { large: 960 }, "machine-cycle": { large: 720 }, "board-close": { large: 720 },
  "developer-desk-clip": { large: 960 }, "planning-notes": { large: 960 }, "app-developer": { large: 960 },
} as const;
export type ClipName = keyof typeof CLIPS;
type Saver = Navigator & { connection?: { saveData?: boolean } };

/**
 * A short silent clip that plays by itself while at least half of it is on screen and rests when it is not. The file is
 * attached only when the clip comes near. A press on Pause is respected until Play is pressed. With reduced motion or
 * data saving it waits on its still for Play; if a browser refuses to start it, or the file is missing, the still stays.
 */
export function ClipPlayer({ clip, alt, name, sizes, first }: { clip: ClipName; alt: string; name: string; sizes: string; first?: boolean }) {
  const [state, setState] = useState<"still" | "playing" | "paused" | "failed">("still");
  const box = useRef<HTMLDivElement>(null), video = useRef<HTMLVideoElement>(null);
  const live = useRef({ share: 0, near: false, stopped: false, asked: false, failed: false });
  const pic = PICTURES[`${clip}-poster`];

  const sync = useCallback(() => {
    const v = video.current, b = box.current, l = live.current; if (!v || !b || l.failed) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches || !!(navigator as Saver).connection?.saveData;
    const may = (!calm || l.asked) && !l.stopped;
    if ((may && l.near || l.asked) && !v.getAttribute("src")) {
      if (!v.canPlayType("video/mp4; codecs=\"avc1.640028\"")) { l.failed = true; setState("failed"); return; }
      v.src = asset(`/media/${clip}-${b.clientWidth * window.devicePixelRatio > CLIPS[clip].large ? "lg" : "sm"}.mp4`);
    }
    if (may && !document.hidden && l.share >= .5) { if (v.paused) v.play().catch(() => { if (!l.failed) setState(s => s === "playing" ? "paused" : s); }); }
    else if (!v.paused && (!may || document.hidden || l.share < .2)) v.pause();
  }, [clip]);

  useEffect(() => {
    const v = video.current, b = box.current; if (!v || !b) return;
    v.defaultMuted = true; v.muted = true;
    const l = live.current;
    const seen = new IntersectionObserver(([e]) => { if (e) { l.share = e.isIntersecting ? e.intersectionRatio : 0; sync(); } }, { threshold: [0, .2, .5, .75, 1] });
    const near = new IntersectionObserver(([e]) => { l.near = !!e?.isIntersecting; sync(); }, { rootMargin: "400px 0px" });
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const calm = () => { l.asked = false; sync(); };
    seen.observe(b); near.observe(b); motion.addEventListener("change", calm);
    document.addEventListener("visibilitychange", sync); window.addEventListener("pageshow", sync);
    return () => { seen.disconnect(); near.disconnect(); motion.removeEventListener("change", calm); document.removeEventListener("visibilitychange", sync); window.removeEventListener("pageshow", sync); v.pause(); v.removeAttribute("src"); v.load(); };
  }, [sync]);

  const press = () => {
    const v = video.current, l = live.current; if (!v) return;
    if (!v.paused) { l.stopped = true; l.asked = false; v.pause(); return; }
    l.stopped = false; l.asked = true; l.share = Math.max(l.share, .5); sync();
  };
  const fail = () => { if (video.current?.getAttribute("src")) { live.current.failed = true; setState("failed"); } };
  const on = state === "playing";
  return <div ref={box} className="clip" data-state={state}>
    <Pic name={`${clip}-poster`} alt={alt} sizes={sizes} eager={first} />
    <video ref={video} className={state === "still" || state === "failed" ? "is-off" : undefined} muted playsInline loop preload="none" width={pic.w} height={pic.h} aria-hidden="true" tabIndex={-1}
      onPlaying={() => setState("playing")} onPause={() => setState(s => s === "failed" ? s : "paused")} onError={fail} />
    {state === "failed" ? <p className="clip-note" role="status">The video is unavailable. This is a still from it.</p>
      : <button type="button" className="clip-btn needs-js" onClick={press}>{on ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}{on ? "Pause" : "Play"}<span className="sr-only"> {name}</span></button>}
  </div>;
}
