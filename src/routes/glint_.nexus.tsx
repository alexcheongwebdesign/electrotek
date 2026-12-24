import { createFileRoute, redirect } from "@tanstack/react-router";

/** Nexus has no separate overview: its five pages start from the section on /glint. */
export const Route = createFileRoute("/glint_/nexus")({
  beforeLoad: () => { throw redirect({ to: "/glint", hash: "nexus", replace: true }); },
});
