import { playClick } from "./clickSound";
import { scrollToSection } from "./sectionScroll";

/** In-page link to a section; a real #anchor so it still works without JS. Links to the contact section click. */
const SectionLink = ({ to, onClick, children, ...props }) => (
  <a
    href={`#${to}`}
    onClick={(e) => {
      onClick?.(e);
      if (to === "contact") playClick();
      e.preventDefault();
      scrollToSection(to);
    }}
    {...props}
  >
    {children}
  </a>
);

export default SectionLink;
