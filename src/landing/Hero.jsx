import { useEffect, useRef } from "react";
import gsap from "gsap";
import { home, person } from "../services/catalog";
import Pencil from "./Pencil";
import { DRAWN, reducedMotion, UNDRAWN } from "./motion";
import avatar from "../assets/avatar.webp";
import avatar720 from "../assets/avatar-720.webp";

const [create, edit, grows, simple] = home.poster;

// A line of the headline with its full stop in red.
const Line = ({ text }) =>
  text.endsWith(".") ? (
    <>
      {text.slice(0, -1)}
      <span className="text-accent">.</span>
    </>
  ) : (
    text
  );

const Block = ({ children, className }) => (
  <span className={`block overflow-hidden ${className}`}>
    <span data-rise className="block px-[0.05em]">
      <Line text={children} />
    </span>
  </span>
);

/** Screen 1: the puppet in the middle of its own poster, marked up in red. */
const Hero = () => {
  const ref = useRef(null);

  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      // The puppet rises rather than fades: an image at opacity 0 holds back LCP.
      gsap.from("[data-puppet]", { yPercent: 12, duration: 0.9, ease: "steps(9)", clearProps: "transform" });
      gsap.from("[data-rise]", { yPercent: 110, duration: 0.8, ease: "power4.out", stagger: 0.09, delay: 0.15 });
      gsap.from("[data-fade]", { opacity: 0, duration: 0.5, stagger: 0.1, delay: 0.8 });
      gsap.fromTo("[data-stroke]", UNDRAWN, { ...DRAWN, duration: 0.45, ease: "power2.inOut", stagger: 0.09, delay: 0.75 });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="relative flex min-h-[100svh] flex-col overflow-hidden px-6 pt-20 md:px-12 lg:block lg:h-[100svh] lg:min-h-[38rem] lg:pt-0">
      <h1 className="pencil-bold font-pencil uppercase leading-[0.95] text-[clamp(2.75rem,min(18.5vw,8.2svh),10rem)] lg:text-[min(12vw,22svh)]">
        <span className="sr-only">{home.headline.join(" ")}</span>
        <span aria-hidden="true">
          <Block className="lg:absolute lg:left-12 lg:top-[13svh]">{create}</Block>
          <Block className="lg:absolute lg:right-12 lg:top-[13svh]">{edit}</Block>
          <Block className="mt-2 text-[0.56em] lg:absolute lg:bottom-[9svh] lg:left-12 lg:mt-0 lg:w-min lg:text-[0.62em]">
            {grows}
          </Block>
          <span className="relative z-20 mt-1 block w-fit lg:absolute lg:bottom-[9svh] lg:right-12 lg:mt-0 lg:text-[0.74em]">
            <Block>{simple}</Block>
            <Pencil mark="underline" className="absolute -bottom-[0.22em] left-0 h-[0.24em] w-full" />
          </span>
        </span>
      </h1>

      <div className="relative z-20 mt-5 font-pencil leading-none text-accent lg:absolute lg:right-12 lg:bottom-[calc(9svh+min(8.4vw,15.5svh)+1rem)] lg:mt-0 lg:text-right">
        <p data-fade className="crayon-note text-[clamp(1.6rem,min(9vw,4.9svh),3.2rem)] lg:text-[clamp(2rem,3.1vw,3.1rem)]">{person.name}</p>
        <p data-fade className="crayon-note mt-1 text-[clamp(1.2rem,min(6.4vw,3.3svh),2.2rem)] lg:text-[clamp(1.45rem,2vw,2.05rem)]">{person.roleShort}</p>
        <p data-fade className="crayon-note mt-0.5 text-[clamp(1.2rem,min(6.4vw,3.3svh),2.2rem)] lg:text-[clamp(1.45rem,2vw,2.05rem)]">Open to work</p>
      </div>

      {/* Centred at the bottom edge, as if held up from below the frame. On phones
          its width comes from the height the text leaves, so all of it shows. */}
      <div className="relative mt-auto w-[min(100%,34rem,max(13rem,calc(66svh-150px)))] shrink-0 self-center pt-9 lg:absolute lg:bottom-0 lg:left-1/2 lg:w-[min(47vw,82svh)] xl:w-[min(52vw,82svh)] lg:-translate-x-1/2 lg:pt-0">
        <div data-puppet className="relative">
          <div className="puppet-sway">
            <img
              src={avatar}
              srcSet={`${avatar720} 720w, ${avatar} 1228w`}
              sizes="(min-width: 1024px) 52vw, min(100vw, 34rem)"
              // React 18 only passes the lowercase attribute through without a warning
              // eslint-disable-next-line react/no-unknown-property
              fetchpriority="high"
              alt="Priyanshu as a felt puppet, waving hello"
              width={1228}
              height={1049}
              draggable={false}
              className="-mb-[2%] h-auto w-full"
            />
          </div>
          <Pencil mark="wave" className="absolute -left-[1%] top-[-2%] w-[11%] lg:-left-[10%]" />
          <Pencil mark="wave" className="absolute right-[1%] top-[26%] w-[10%] -scale-x-100 lg:right-[2%] lg:top-[20%] xl:-right-[9%] xl:top-[26%]" />
          <span
            data-fade
            aria-hidden="true"
            className="crayon-note absolute bottom-full left-[73%] -rotate-6 lg:bottom-auto lg:left-[81%] lg:top-[3%] whitespace-nowrap font-pencil text-2xl leading-none text-accent lg:text-[clamp(1.8rem,2.6vw,2.6rem)]"
          >
            me, in felt
          </span>
          <Pencil mark="arrow" className="absolute left-[76%] top-[4%] w-[8%] -rotate-[38deg] lg:top-[10%]" />
        </div>
      </div>
    </section>
  );
};

export default Hero;
