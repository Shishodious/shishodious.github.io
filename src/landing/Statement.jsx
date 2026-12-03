import { home } from "../services/catalog";
import Pencil from "./Pencil";

// The statement cut into plain strings and the marked phrases between them.
const PARTS = home.marks.reduce(
  (parts, mark) => {
    const rest = parts.pop();
    const at = rest.indexOf(mark.text);
    if (at < 0) return [...parts, rest];
    return [...parts, rest.slice(0, at), mark, rest.slice(at + mark.text.length)];
  },
  [home.statement]
);

const leadingPunctuation = (part) => (typeof part === "string" ? part.match(/^[.,]*/)[0] : "");

const MARK_BOX = {
  underline: "-bottom-[0.12em] left-0 h-[0.26em] w-full",
  circle: "-left-[6%] -top-[6%] h-[112%] w-[112%]",
};

/** Screen 2: the pitch, already marked up in red. */
const Statement = () => (
  <section aria-label="About" className="flex min-h-[100svh] items-center px-6 md:px-12">
    <p className="pencil-bold mx-auto max-w-[80rem] [text-wrap:balance] font-pencil uppercase leading-[1.3] text-[clamp(2.1rem,min(5.2vw,9.5svh),6.2rem)]">
      {PARTS.map((part, i) =>
        typeof part === "string" ? (
          // A mark keeps the punctuation after it, so a comma never starts a line
          part.slice(i && leadingPunctuation(part).length)
        ) : (
          <span key={part.text} className="whitespace-nowrap">
            <span className="relative inline-block">
              {part.text}
              <Pencil mark={part.mark} className={`absolute ${MARK_BOX[part.mark]}`} />
            </span>
            {leadingPunctuation(PARTS[i + 1])}
          </span>
        )
      )}
    </p>
  </section>
);

export default Statement;
