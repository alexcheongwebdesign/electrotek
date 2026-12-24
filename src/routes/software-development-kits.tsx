import { createFileRoute, redirect } from "@tanstack/react-router";
import { SdkPage } from "@/components/pages/SdkPage";
import { Page } from "@/components/site/Shell";
import { pageMeta } from "@/lib/site";
import { SDK_REQUIREMENTS } from "@/lib/catalogue";

const CHOICES = SDK_REQUIREMENTS.map(r => r.key as string);

export const Route = createFileRoute("/software-development-kits")({
  // A deliberate choice lives in the address so Back, Forward and shared links restore it. Anything else is dropped.
  validateSearch: (s: Record<string, unknown>): { standard?: string } =>
    typeof s["standard"] === "string" && CHOICES.includes(s["standard"]) ? { standard: s["standard"] } : {},
  // An unknown requirement in the address is dropped (one replace, no extra history entry).
  beforeLoad: ({ location }) => {
    const raw = new URLSearchParams(location.searchStr).get("standard");
    if (raw !== null && !CHOICES.includes(raw))
      throw redirect({ to: "/software-development-kits", search: {}, hash: location.hash, replace: true });
  },
  head: () => pageMeta("Cimetrix SDKs for Equipment Software | Electrotek", "Compare CIMConnect, CIM300, CIMPortal Plus and CIM Control Framework for your equipment application and factory requirements."),
  component: () => <Page><SdkPage /></Page>,
});
