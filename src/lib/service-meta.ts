import { pageMeta } from "@/lib/site";
import { FAMILIES, findService, type Family } from "@/lib/services";

export function serviceMeta(family: Family, slug: string) {
  const s = findService(family, slug);
  return s ? pageMeta(`${s.name} | ${FAMILIES[family].label} | Electrotek`, s.meta) : pageMeta("Page not found | Electrotek", "This page doesn’t exist.");
}
