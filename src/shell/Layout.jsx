import { useEffect, useLayoutEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ContactButton from "../landing/ContactButton";
import SocialLinks from "../components/SocialLinks";
import BackHome from "./BackHome";
import PageMenu from "./PageMenu";
import WorldTransition from "./WorldTransition";
import { findService } from "../services/registry";

gsap.registerPlugin(ScrollTrigger);

/**
 * Shared shell around every page: grain, page menu, socials and smooth scroll.
 * The current service's slug becomes data-world on <html>, which swaps the
 * colour channels every Tailwind token reads (src/worlds.css).
 */
const Layout = () => {
  const { pathname } = useLocation();
  const service = findService(pathname.split("/")[1]);

  // Lenis on GSAP's ticker so ScrollTrigger and smooth scroll share a frame.
  // Reduced-motion visitors keep native scrolling.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.1 });
    const tick = (time) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);

  // Before paint, so the new page never flashes in the old world's colours.
  useLayoutEffect(() => {
    const world = service?.slug ?? "gate";
    document.documentElement.dataset.world = world;
    const theme = getComputedStyle(document.documentElement)
      .getPropertyValue("--theme")
      .trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme);
    window.__lenis ? window.__lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0);
  }, [pathname, service]);

  return (
    <WorldTransition>
      {/* Film grain over everything */}
      <div className="grain" aria-hidden="true" />

      {/* First tab stop on every page */}
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus({ preventScroll: true });
          window.__lenis ? window.__lenis.scrollTo("#main", { immediate: true }) : document.getElementById("main")?.scrollIntoView();
        }}
        className="fixed left-4 top-4 z-[100] -translate-y-[200%] rounded-full bg-ink px-5 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-bg transition-transform duration-300 focus-visible:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        Skip to content
      </a>
      {pathname === "/" && <ContactButton />}
      {service && <BackHome />}
      {service && <ContactButton besideMenu />}
      {service && <PageMenu service={service} />}
      {/* The social rail: not on the Video page */}
      {service && service.slug !== "video" && <SocialLinks />}
      <Outlet />
    </WorldTransition>
  );
};

export default Layout;
