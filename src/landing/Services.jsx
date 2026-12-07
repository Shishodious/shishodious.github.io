import { lazy, Suspense, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HiOutlineArrowUpRight } from "react-icons/hi2";
import { visibleServices } from "../services/registry";
import WorldLink from "../shell/WorldLink";
import Pencil from "./Pencil";
import { reducedMotion } from "./motion";

gsap.registerPlugin(ScrollTrigger);

// three.js is heavy: it loads in its own chunk, after the page.
const AsteroidBeltPlanet = lazy(() => import("../components/ui/asteroid-belt-planet"));
// Drawn in the home page's two colours (the "gate" world): paper and ink. Stable, so the scene is built once.
const PLANET = { ink: "#161616", background: "#f5f5f5", center: [0.5, 0.5], size: 0.9, stars: 0.35, grain: 0.6 };

/** Screen 3: the question stays put while the services pull into focus. */
const Services = () => {
  const ref = useRef(null);

  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray("[data-focus]").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0.2, filter: "blur(10px)" },
          {
            opacity: 1,
            filter: "blur(0px)",
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 95%", end: "top 62%", scrub: true },
          }
        );
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={ref}
      aria-labelledby="services-title"
      className="mx-auto grid max-w-[1600px] gap-12 px-6 py-[16svh] md:px-12 lg:grid-cols-12"
    >
      <div className="lg:col-span-5">
        {/* The question and its planet stay put together while the services scroll past */}
        <div className="lg:sticky lg:top-[14svh]">
          <h2
            id="services-title"
            className="crayon pencil-bold max-w-[7em] font-pencil text-5xl uppercase leading-none text-accent md:text-7xl lg:text-8xl"
          >
            What can I do for you?
          </h2>
          <div className="mt-6 h-[min(90vw,30rem)] lg:h-[min(56svh,38rem)]">
            <Suspense fallback={null}>
              <AsteroidBeltPlanet height="100%" params={PLANET} shatter={false} aria-label="A cratered planet with a belt of asteroids; drag to rotate it, or drag a rock to throw it" />
            </Suspense>
          </div>
        </div>
      </div>
      <ul className="flex flex-col gap-14 lg:col-span-7 lg:gap-[16svh] lg:py-[20svh]">
        {visibleServices.map((service) => (
          <li key={service.slug} data-focus>
            <WorldLink to={`/${service.slug}`} draggable={false} className="group block w-fit max-w-full outline-none">
              <span className="relative block pencil-bold w-min font-pencil uppercase leading-[0.98] text-[clamp(4rem,10vw,10rem)]">
                {service.name}
                {/* Sits past the ring, beside the last line of the name */}
                <HiOutlineArrowUpRight
                  aria-hidden="true"
                  className="absolute bottom-[0.22em] left-full ml-[0.12em] h-[0.45em] w-[0.45em] text-accent transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-focus-visible:-translate-y-1 group-focus-visible:translate-x-1 lg:ml-[0.4em]"
                />
                <Pencil mark="circle" className="service-ring absolute -left-[9%] -top-[19%] h-[138%] w-[118%]" />
              </span>
              <span className="mt-4 block max-w-[34rem] font-quicksand text-base font-medium text-muted md:text-xl">
                {service.tagline}
              </span>
            </WorldLink>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Services;
