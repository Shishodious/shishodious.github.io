import { useEffect, useRef, useState } from "react";
import { HiMiniBars2, HiXMark } from "react-icons/hi2";
import { visibleServices } from "../services/registry";
import SectionLink from "./SectionLink";
import WorldLink from "./WorldLink";

const PAGES = [{ to: "/", name: "Home" }, ...visibleServices.map((s) => ({ to: `/${s.slug}`, name: s.name }))];

/**
 * Service pages have no navbar. On phones and tablets this floating button
 * opens a full-screen menu to switch pages or jump to a section.
 */
const PageMenu = ({ service }) => {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const sections = service.chapters.filter((c) => c.nav);

  useEffect(() => setOpen(false), [service.slug]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    // Turning a tablet can reach the width where the menu is hidden: let go of the scroll lock
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => wide.matches && setOpen(false);
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <nav aria-label="Pages" className="text-ink lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="page-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        className="fixed right-6 top-4 z-[60] grid h-11 w-11 place-items-center rounded-full bg-accent text-bg outline-none focus-visible:ring-2 focus-visible:ring-ink md:right-12"
      >
        {open ? <HiXMark size={22} /> : <HiMiniBars2 size={22} />}
      </button>

      <div
        id="page-menu"
        data-lenis-prevent
        className={`fixed inset-0 z-50 flex h-[100dvh] flex-col overflow-y-auto bg-bg px-8 pb-10 pt-24 transition-all duration-500 ease-in-out ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-full opacity-0"
        }`}
      >
        <ul className="space-y-2">
          {PAGES.map(({ to, name }) => {
            const current = to === `/${service.slug}`;
            return (
              <li key={to} className="border-b border-line">
                <WorldLink
                  to={to}
                  onClick={() => setOpen(false)}
                  aria-current={current ? "page" : undefined}
                  className={`block py-3 font-fraunces text-4xl font-light italic ${current ? "text-accent" : "text-ink"}`}
                >
                  {name}
                </WorldLink>
              </li>
            );
          })}
        </ul>

        <p className="mt-10 font-mono text-[10px] uppercase tracking-[0.3em] text-muted">On this page</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {sections.map((c) => (
            <li key={c.id}>
              <SectionLink
                to={c.id}
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 items-center rounded-full border border-line px-4 font-mono text-[11px] uppercase tracking-[0.15em] text-ink"
              >
                {c.nav}
              </SectionLink>
            </li>
          ))}
        </ul>

        {service.slug === "apps" && (
          <a
            href="/Resume.pdf"
            download="Priyanshu-Shishodia-Resume.pdf"
            className="mt-10 inline-flex w-fit rounded-full border border-ink/20 px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] text-ink"
          >
            Download resume
          </a>
        )}
      </div>
    </nav>
  );
};

export default PageMenu;
