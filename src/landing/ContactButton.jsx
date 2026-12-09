import Lean from "../components/effects/Lean";
import SectionLink from "../shell/SectionLink";

/**
 * No page has a navbar: this floats top right instead, scrolling to the page's
 * contact section. It is small on phones, so an invisible edge keeps the tap
 * area at 44px. `besideMenu` (service pages) moves it left of the floating menu
 * button that phones and tablets get there.
 */
const ContactButton = ({ besideMenu = false }) => (
  <Lean className={`fixed top-5 z-50 ${besideMenu ? "right-20 md:right-28 lg:right-12" : "right-6 md:right-12"}`}>
    <SectionLink
      to="contact"
      data-contact-pill
      className="relative flex h-[31px] items-center whitespace-nowrap rounded-full bg-accent px-[13px] font-mono text-[10px] uppercase tracking-[0.05em] text-bg before:absolute before:-inset-2 md:h-11 md:px-5 md:text-[11px] md:tracking-[0.2em] md:before:hidden outline-none transition-colors duration-300 hover:bg-ink focus-visible:ring-2 focus-visible:ring-ink/70"
    >
      Contact us
    </SectionLink>
  </Lean>
);

export default ContactButton;
