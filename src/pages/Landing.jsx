import { lazy, useEffect } from "react";
import LazySection from "../components/LazySection";
import Faq from "../landing/Faq";
import Hero from "../landing/Hero";
import { PencilFilters } from "../landing/Pencil";
import Services from "../landing/Services";
import Statement from "../landing/Statement";
import Work from "../landing/Work";
import { home } from "../services/catalog";
import { setPageMeta } from "../services/meta";
import { visibleServices } from "../services/registry";
import "../landing/landing.css";

const Contact = lazy(() => import("../components/Contact"));

/** The home page on "/": a poster, the pitch, the services, the work, contact. */
const Landing = () => {
  useEffect(() => {
    setPageMeta({ title: null, description: home.description, path: "/" });
  }, []);

  return (
    <>
      <PencilFilters />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Statement />
        <Services />
        <Work />
        <Faq />
      </main>

      {/* Numbered on from the services */}
      <LazySection anchorId="contact">
        <Contact index={String(visibleServices.length + 1).padStart(2, "0")} service={{ slug: "gate" }} />
      </LazySection>
    </>
  );
};

export default Landing;
