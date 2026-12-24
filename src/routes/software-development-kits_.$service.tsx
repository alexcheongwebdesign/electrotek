import { createFileRoute, notFound } from "@tanstack/react-router";
import { ServiceDetail } from "@/components/service/ServiceDetail";
import { Page } from "@/components/site/Shell";
import { serviceMeta } from "@/lib/service-meta";
import { findService } from "@/lib/services";

export const Route = createFileRoute("/software-development-kits_/$service")({
  beforeLoad: ({ params }) => { if (!findService("sdk", params.service)) throw notFound(); },
  head: ({ params }) => serviceMeta("sdk", params.service),
  component: function ServiceRoute() {
    const s = findService("sdk", Route.useParams().service);
    return <Page>{s && <ServiceDetail key={s.id} s={s} />}</Page>;
  },
});
