import { useRouterState } from "@tanstack/react-router";

/** Review switch for the side-by-side versions, such as /glint?try=steps. It changes the treatment only, never the content. */
export function useTry(name: string) {
  return useRouterState({ select: s => String((s.location.search as { try?: unknown }).try ?? "").split(",").includes(name) });
}
