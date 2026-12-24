import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/components/contact/ContactPage";
import { Page } from "@/components/site/Shell";
import { pageMeta } from "@/lib/site";

export const Route = createFileRoute("/contact-us")({
  head: () => pageMeta("Contact Electrotek | Enquiries & Technical Support", "Talk to Electrotek about inspection, production intelligence, equipment connectivity, software development kits, engineering, evaluations or support."),
  component: () => <Page><ContactPage /></Page>,
});
