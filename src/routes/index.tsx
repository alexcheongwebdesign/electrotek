import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/pages/HomePage";
import { Page } from "@/components/site/Shell";
import { pageMeta } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => pageMeta("Electrotek | Equipment Connectivity and AI PCB Inspection", "Explore Glint AI for PCB inspection and production quality, equipment connectivity, Cimetrix SDKs, engineering and technical support from Singapore and Penang."),
  component: () => <Page><HomePage /></Page>,
});
