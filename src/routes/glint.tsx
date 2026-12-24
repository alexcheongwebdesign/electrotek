import { createFileRoute } from "@tanstack/react-router";
import { GlintPage } from "@/components/pages/GlintPage";
import { Page } from "@/components/site/Shell";
import { pageMeta } from "@/lib/site";

export const Route = createFileRoute("/glint")({
  head: () => pageMeta("Glint AI | Visual Inspection and Nexus | Electrotek", "Check individual boards with Glint AI – Visual Inspection and track quality across connected workstations with Glint AI – Nexus."),
  component: () => <Page><GlintPage /></Page>,
});
