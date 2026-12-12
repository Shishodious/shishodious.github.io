import { useEffect } from "react";
import { useParams } from "react-router-dom";
import NotFound from "./NotFound";
import LazySection from "../components/LazySection";
import { findService, rememberService } from "../services/registry";
import { setPageMeta } from "../services/meta";

/** Renders one service world as its ordered list of chapters. */
const ServicePage = () => {
  const { slug } = useParams();
  const service = findService(slug);

  useEffect(() => {
    if (!service) return;
    rememberService(service.slug);
    setPageMeta({ title: service.name, description: service.tagline, path: `/${service.slug}` });
  }, [service]);

  // An unknown slug, or a service hidden with VITE_SHOW_*, is a missing page.
  if (!service) return <NotFound />;

  return (
    <main id="main" tabIndex={-1} key={service.slug} className="outline-none">
      {service.chapters.map(({ id, eager, component: Chapter, props }) =>
        eager ? (
          <Chapter key={id} service={service} {...props} />
        ) : (
          <LazySection key={id} anchorId={id}>
            <Chapter service={service} {...props} />
          </LazySection>
        )
      )}
    </main>
  );
};

export default ServicePage;
