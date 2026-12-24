import { asset } from "@/lib/base";
import type { CSSProperties } from "react";
import { PICTURES, type PictureName } from "@/lib/pictures";

export type { PictureName } from "@/lib/pictures";
const set = (name: PictureName, ext: "avif" | "webp") => PICTURES[name].widths.map(w => `${asset(`/images/r/${name}-${w}.${ext}`)} ${w}w`).join(", ");
export const pictureSrc = (name: PictureName) => asset(`/images/r/${name}-${PICTURES[name].jpg}.jpg`);

/**
 * A responsive picture: AVIF, then WebP, then JPEG. `sizes` is the width the picture is drawn at, which for a cover crop
 * can be wider than its frame. `phone` names a separate composition for screens up to `phoneUpTo` pixels wide. An empty `alt` marks decoration.
 */
export function Pic({ name, phone, phoneUpTo = 767, alt, sizes, phoneSizes, pos, eager, className, style }: { name: PictureName; phone?: PictureName | undefined; phoneUpTo?: number | undefined; alt: string; sizes: string; phoneSizes?: string | undefined; pos?: string | undefined; eager?: boolean | undefined; className?: string | undefined; style?: CSSProperties | undefined }) {
  const p = PICTURES[name];
  return <picture className="pic">
    {phone && (["avif", "webp"] as const).map(x => <source key={`p${x}`} media={`(max-width: ${phoneUpTo}px)`} type={`image/${x}`} srcSet={set(phone, x)} sizes={phoneSizes ?? "100vw"} />)}
    <source type="image/avif" srcSet={set(name, "avif")} sizes={sizes} /><source type="image/webp" srcSet={set(name, "webp")} sizes={sizes} />
    <img src={pictureSrc(name)} width={p.w} height={p.h} alt={alt} className={className} style={{ ...(pos ? { objectPosition: pos } : {}), ...style }} {...(eager ? { fetchPriority: "high" as const } : { loading: "lazy" as const })} decoding="async" />
  </picture>;
}
