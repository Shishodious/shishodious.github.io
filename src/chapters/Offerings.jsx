import { useEffect, useRef } from "react";
import gsap from "gsap";

const pad = (n) => String(n).padStart(2, "0");

/** What every brand site comes with, as a numbered grid. */
const Offerings = ({ items, index = "02", title }) => {
  const ref = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia(ref.current);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-offer]", {
        opacity: 0,
        y: 24,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: { trigger: ref.current, start: "top 70%", once: true },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={ref} className="px-6 md:px-12 py-28 md:py-40">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex items-center gap-4">
          <span className="font-mono text-xs text-accent tracking-[0.2em]">({index})</span>
          <span className="font-mono text-xs text-muted tracking-[0.3em] uppercase">What you get</span>
          <div className="flex-1 h-px bg-line" />
        </div>
        <h2 className="mt-8 mb-14 md:mb-20 font-grotesk font-light tracking-tight leading-[1.05] text-[clamp(2.25rem,5vw,4.5rem)]">
          {title}
        </h2>

        <ol className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-10 lg:gap-x-16 gap-y-14 md:gap-y-20">
          {items.map((item, i) => (
            <li key={item.title} data-offer className="border-t border-ink/20 pt-6">
              <span className="block font-grotesk font-light tracking-tight leading-none text-[clamp(3.5rem,6vw,5.5rem)] text-accent">
                {pad(i + 1)}
              </span>
              <h3 className="mt-6 font-grotesk font-light uppercase tracking-tight text-2xl md:text-3xl">
                {item.title}
              </h3>
              <p className="mt-3 text-ink/75 leading-relaxed max-w-md">{item.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default Offerings;
