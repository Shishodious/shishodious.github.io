import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa";
import { HiOutlineMail } from "react-icons/hi";
import { HiOutlineDocumentArrowDown } from "react-icons/hi2";
import { useLiquidGlass } from "./effects/liquid-glass/useLiquidGlass";
import "./effects/liquid-glass/liquid-glass.css";

const links = [
  {
    id: 1,
    label: "LinkedIn",
    icon: <FaLinkedin size={16} />,
    href: "https://www.linkedin.com/in/priyanshu-shishodia",
  },
  {
    id: 2,
    label: "GitHub",
    icon: <FaGithub size={16} />,
    href: "https://github.com/Shishodious",
  },
  {
    id: 3,
    label: "Instagram",
    icon: <FaInstagram size={16} />,
    href: "https://www.instagram.com/pryyshuu/",
  },
  {
    id: 4,
    label: "Email",
    icon: <HiOutlineMail size={16} />,
    href: "mailto:priyanshushishodia008@gmail.com",
  },
  {
    id: 5,
    label: "Resume",
    icon: <HiOutlineDocumentArrowDown size={16} />,
    href: "/Resume.pdf",
    download: "Priyanshu-Shishodia-Resume.pdf",
  },
];

const SocialLinks = () => {
  // Narrow vertical pill → gentle refraction, radius matches the CSS below.
  const glassRef = useLiquidGlass({ radius: 20, scale: -80, chroma: 5, blur: 2, border: 0.12 });
  const railRef = useRef(null);

  // The rail shares the left edge with section labels, so it steps aside while
  // the visitor reads down the page and slides back on any scroll up (or at
  // the top). Driven by ScrollTrigger, on the same clock as everything else.
  useEffect(() => {
    const rail = railRef.current;
    const hide = gsap.quickTo(rail, "xPercent", { duration: 0.6, ease: "power3.out" });
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => hide(self.direction === 1 && self.scroll() > 240 ? -160 : 0),
    });
    // Keyboard users tabbing into the rail always get it back.
    const show = () => hide(0);
    rail.addEventListener("focusin", show);
    return () => {
      trigger.kill();
      rail.removeEventListener("focusin", show);
    };
  }, []);

  return (
    <aside ref={railRef} className="fixed hidden lg:flex flex-col items-center gap-4 bottom-8 left-4 z-40">
      <ul
        ref={glassRef}
        className="lg-surface flex flex-col gap-1 rounded-[26px] px-1 py-3"
      >
        {links.map(({ id, label, icon, href, download }) => (
          <li key={id}>
            <a
              href={href}
              download={download}
              target={download || href.startsWith("mailto") ? "_self" : "_blank"}
              rel="noreferrer"
              aria-label={label}
              title={label}
              className="grid h-8 w-8 place-items-center rounded-full text-muted outline-none transition-all duration-300 hover:-translate-y-1 hover:text-accent focus-visible:ring-1 focus-visible:ring-accent"
            >
              {icon}
            </a>
          </li>
        ))}
      </ul>
      {/* Rail */}
      <div className="w-px h-20 bg-ink/15" />
    </aside>
  );
};

export default SocialLinks;
