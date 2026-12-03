import Lean from "../components/effects/Lean";
import SectionLink from "../shell/SectionLink";

/**
 * The home page has no navbar, only this, floating top right. It is small on
 * phones, so an invisible edge keeps the tap area at 44px.
 */
const ContactButton = () => (
  <Lean className="fixed right-6 top-5 z-50 md:right-12">
    <SectionLink
      to="contact"
      className="relative flex h-[31px] items-center whitespace-nowrap rounded-full bg-accent px-[13px] font-mono text-[10px] uppercase tracking-[0.05em] text-bg before:absolute before:-inset-2 md:h-11 md:px-5 md:text-[11px] md:tracking-[0.2em] md:before:hidden outline-none transition-colors duration-300 hover:bg-ink focus-visible:ring-2 focus-visible:ring-ink/70"
    >
      Contact us
    </SectionLink>
  </Lean>
);

export default ContactButton;
