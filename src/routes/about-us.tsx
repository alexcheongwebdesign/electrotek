import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/about/AboutPage";
import { Page } from "@/components/site/Shell";
import { pageMeta } from "@/lib/site";

export const Route = createFileRoute("/about-us")({
  head: () => pageMeta("About Electrotek | Singapore and Penang", "Meet the equipment software and inspection team, explore its work with Glint AI and find the Singapore and Penang offices."),
  component: () => <Page><AboutPage /></Page>,
});
