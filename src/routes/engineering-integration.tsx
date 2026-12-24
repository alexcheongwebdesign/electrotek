import { createFileRoute } from "@tanstack/react-router";
import { EngineeringPage } from "@/components/pages/EngineeringPage";
import { Page } from "@/components/site/Shell";
import { pageMeta } from "@/lib/site";

export const Route = createFileRoute("/engineering-integration")({
  head: () => pageMeta("Equipment Applications, Middleware & Integration | Electrotek", "Discuss equipment application development, custom middleware, hardware and software integration, or a turnkey project."),
  component: () => <Page><EngineeringPage /></Page>,
});
