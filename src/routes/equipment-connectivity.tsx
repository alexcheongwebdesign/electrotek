import { createFileRoute } from "@tanstack/react-router";
import { ConnectivityPage } from "@/components/pages/ConnectivityPage";
import { Page } from "@/components/site/Shell";
import { pageMeta } from "@/lib/site";

export const Route = createFileRoute("/equipment-connectivity")({
  head: () => pageMeta("Equipment Connectivity · SECS/GEM, GEM300 & EDA | Electrotek", "Discuss factory interfaces, PLC and PC equipment, legacy connections and customised connectivity solutions for your machine."),
  component: () => <Page><ConnectivityPage /></Page>,
});
