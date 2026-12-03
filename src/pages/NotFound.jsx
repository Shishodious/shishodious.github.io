import { useEffect, useRef } from "react";
import gsap from "gsap";
import { HiOutlineArrowUpRight } from "react-icons/hi2";
import { visibleServices } from "../services/registry";
import WorldLink from "../shell/WorldLink";

const pad = (n) => String(n).padStart(2, "0");

/**
 * Any path that isn't a page: GitHub Pages serves 404.html (the app shell)
 * with a real 404 status, and the router lands here. It speaks the editor's
 * language: the page was cut, here is what made the final version.
 */
const NotFound = () => {
  const ref = useRef(null);

  useEffect(() => {
    const previous = document.title;
    document.title = "Page not found · Priyanshu Shishodia";
    const robots = document.head.querySelector('meta[name="robots"]');
    const robotsBefore = robots?.getAttribute("content");
    robots?.setAttribute("content", "noindex");

    let ctx;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      ctx = gsap.context(() => {
        gsap.from("[data-rise]", { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.08 });
        gsap.from("[data-row]", { opacity: 0, y: 14, duration: 0.9, ease: "power3.out", stagger: 0.06, delay: 0.35 });
      }, ref);
    }
    return () => {
      ctx?.revert();
      document.title = previous;
      if (robotsBefore) robots?.setAttribute("content", robotsBefore);
    };
  }, []);

  return (
    <main id="main" tabIndex={-1} ref={ref} className="mx-auto min-h-[100svh] max-w-[1440px] px-6 pb-[12svh] pt-32 outline-none md:px-12 md:pt-[20svh]">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">Error 404</p>
      <h1 className="mt-6 font-quicksand font-bold leading-[1.02] tracking-[-0.02em] text-[clamp(2.4rem,6vw,6rem)]">
        <span className="block overflow-hidden pb-[0.06em]">
          <span data-rise className="block">This page didn&apos;t</span>
        </span>
        <span className="block overflow-hidden pb-[0.06em]">
          <span data-rise className="block">make the final cut.</span>
        </span>
      </h1>
      <p className="mt-6 max-w-[34rem] font-quicksand text-base text-muted md:text-lg">
        The link is old or mistyped. Everything that made it in is one click away.
      </p>

      <ol className="mt-12 border-b border-ink/10 md:mt-16">
        <li data-row>
          <WorldLink
            to="/"
            className="group grid grid-cols-[auto_1fr_auto] items-center gap-x-4 border-t border-ink/10 py-5 outline-none focus-visible:bg-ink/[0.03] md:gap-x-10 md:py-7"
          >
            <span aria-hidden="true" className="font-mono text-[11px] tabular-nums tracking-[0.2em] text-muted">00</span>
            <span className="font-quicksand text-2xl font-semibold tracking-[-0.02em] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-3 group-focus-visible:translate-x-3 md:text-4xl">
              Start from the top
            </span>
            <Arrow />
          </WorldLink>
        </li>
        {visibleServices.map((service, i) => (
          <li key={service.slug} data-row>
            <WorldLink
              to={`/${service.slug}`}
              className="group grid grid-cols-[auto_1fr_auto] items-center gap-x-4 border-t border-ink/10 py-5 outline-none focus-visible:bg-ink/[0.03] md:gap-x-10 md:py-7"
            >
              <span aria-hidden="true" className="font-mono text-[11px] tabular-nums tracking-[0.2em] text-muted">{pad(i + 1)}</span>
              <span className="font-quicksand text-2xl font-semibold tracking-[-0.02em] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-3 group-focus-visible:translate-x-3 md:text-4xl">
                {service.name}
              </span>
              <Arrow />
            </WorldLink>
          </li>
        ))}
      </ol>
    </main>
  );
};

const Arrow = () => (
  <span
    aria-hidden="true"
    className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 text-ink/60 transition-all duration-500 ease-[cubic-bezier(0.34,1.36,0.64,1)] group-hover:rotate-45 group-hover:border-ink group-hover:bg-ink group-hover:text-bg group-focus-visible:rotate-45 group-focus-visible:bg-ink group-focus-visible:text-bg md:h-12 md:w-12"
  >
    <HiOutlineArrowUpRight size={16} />
  </span>
);

export default NotFound;
