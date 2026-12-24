import { createFileRoute, notFound } from "@tanstack/react-router";
import { ServiceDetail } from "@/components/service/ServiceDetail";
import { Page } from "@/components/site/Shell";
import { serviceMeta } from "@/lib/service-meta";
import { findService } from "@/lib/services";

export const Route = createFileRoute("/engineering-integration_/$service")({
  beforeLoad: ({ params }) => { if (!findService("engineering", params.service)) throw notFound(); },
  head: ({ params }) => serviceMeta("engineering", params.service),
  component: function ServiceRoute() {
    const s = findService("engineering", Route.useParams().service);
    return <Page>{s && <ServiceDetail key={s.id} s={s} />}</Page>;
  },
});
