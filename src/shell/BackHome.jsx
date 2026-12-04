import { HiOutlineArrowLeft } from "react-icons/hi2";
import Lean from "../components/effects/Lean";
import WorldLink from "./WorldLink";

/** Service pages: a round arrow, floating top left, back to the landing page. */
const BackHome = () => (
  <Lean className="fixed left-6 top-4 z-50 md:left-12 md:top-5">
    <WorldLink
      to="/"
      aria-label="Back to home"
      className="grid h-11 w-11 place-items-center rounded-full bg-bg/70 text-ink ring-1 ring-ink/20 backdrop-blur outline-none transition-colors duration-300 hover:bg-ink hover:text-bg focus-visible:ring-2 focus-visible:ring-accent"
    >
      <HiOutlineArrowLeft size={18} />
    </WorldLink>
  </Lean>
);

export default BackHome;
