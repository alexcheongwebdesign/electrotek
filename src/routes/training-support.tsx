import { createFileRoute } from "@tanstack/react-router";
import { TrainingPage } from "@/components/pages/TrainingPage";
import { Page } from "@/components/site/Shell";
import { pageMeta } from "@/lib/site";

export const Route = createFileRoute("/training-support")({
  head: () => pageMeta("Training, Technical Support & Servicing | Electrotek", "Plan an evaluation, arrange on-site support, discuss configuration and software maintenance or ask about an annual servicing contract."),
  component: () => <Page><TrainingPage /></Page>,
});
