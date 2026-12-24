import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { rememberRows } from "./lib/row-return";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
  });

  // The router records a page's position only after it has seen a scroll event. A link pressed in the same frame as the
  // last scroll would be missed and Back would land higher up, so every click counts as one.
  if (typeof document !== "undefined") document.addEventListener("click", () => document.dispatchEvent(new Event("scroll")), true);
  if (typeof document !== "undefined") rememberRows(router);

  return router;
};
