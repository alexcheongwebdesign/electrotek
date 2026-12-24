/** The one real picture of a service, for hub tiles, related cards and the enquiry form. */
import { useEffect, useRef, useState } from "react";
import { Pic } from "@/components/site/Pic";
import { SERVICE_PHOTOS } from "@/lib/service-photos";
import type { ServiceId } from "@/lib/service-copy";
import { cn } from "@/lib/utils";

/** `tall` asks for the portrait composition where the service has one, down to the width (`stackedAt`) where the tile becomes a full-width column. If the file cannot be loaded, the space closes and the words stay. */
export function Art({ id, tall, className, decorative, stackedAt, sizes = "(max-width: 767px) 95vw, 440px" }: { id: string; tall?: boolean; stackedAt?: number; className?: string; decorative?: boolean; sizes?: string }) {
  const p = SERVICE_PHOTOS[id as ServiceId], up = tall ? p.tall : undefined, phone = up ? p.name : p.sm;
  const box = useRef<HTMLSpanElement>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    const img = box.current?.querySelector("img"); if (!img) return;
    const gone = () => setMissing(true);
    if (img.complete && img.currentSrc && !img.naturalWidth) gone(); // it failed before the page became interactive
    img.addEventListener("error", gone); return () => img.removeEventListener("error", gone);
  }, []);
  return <span ref={box} className={cn("art", up && "is-tall", missing && "is-missing", className)} aria-hidden={decorative || undefined}>
    <Pic name={up ?? p.name} phone={phone && phone !== up ? phone : undefined} phoneUpTo={up ? stackedAt : undefined} alt={decorative ? "" : p.alt} sizes={sizes} phoneSizes="max(95vw, 345px)" pos={p.pos} />
  </span>;
}
