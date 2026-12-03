// Red grease-pencil marks, the kind an editor leaves on a print.
// `data-stroke` is what the sections animate to draw a mark on; without that
// (reduced motion) a mark is simply there.
const MARKS = {
  wave: { box: "0 0 120 150", width: 6, d: ["M92 14 C62 34 50 62 54 98", "M62 8 C26 36 14 74 22 122", "M112 36 C92 52 86 70 88 92"] },
  underline: { box: "0 0 400 40", width: 7, d: ["M6 20 C110 8 250 8 392 14 C280 18 160 24 70 34"], stretch: true },
  circle: {
    box: "0 0 400 120",
    width: 5,
    d: ["M120 14 C230 -4 384 10 392 56 C398 106 250 118 158 114 C62 110 2 88 8 54 C14 20 130 4 262 10"],
    stretch: true,
  },
  arrow: { box: "0 0 120 90", width: 5, d: ["M114 78 C76 84 34 64 14 16", "M6 42 L13 13 L38 30"] },
};

const Pencil = ({ mark, className = "" }) => {
  const { box, width, d, stretch } = MARKS[mark];
  return (
    <svg
      aria-hidden="true"
      viewBox={box}
      preserveAspectRatio={stretch ? "none" : undefined}
      className={`pencil ${className}`}
    >
      {d.map((path) => (
        <path key={path} data-stroke d={path} pathLength="1" strokeWidth={width} />
      ))}
    </svg>
  );
};

// Red handwriting as rough crayon: noise nibbles the edges, then a second noise
// eats holes where the paper shows through. `wear` is how much gets eaten.
const CRAYONS = [
  { id: "crayon-title", edge: 0.13, ragged: 5, grain: 0.11, wear: 4.3 },
  { id: "crayon", edge: 0.18, ragged: 2.6, grain: 0.2, wear: 4 },
  { id: "crayon-note", edge: 0.25, ragged: 1.3, grain: 0.3, wear: 3.3 },
];

/** The wobble and crayon filters the marks and handwriting refer to. Render once per page. */
export const PencilFilters = () => (
  <svg aria-hidden="true" width="0" height="0" className="absolute">
    {["a", "b", "c"].map((id, i) => (
      <filter key={id} id={`pencil-${id}`} x="-10%" y="-20%" width="120%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed={i * 7 + 2} />
        <feDisplacementMap in="SourceGraphic" scale="5" />
      </filter>
    ))}
    {CRAYONS.map(({ id, edge, ragged, grain, wear }) => (
      <filter key={id} id={id} x="-5%" y="-20%" width="110%" height="140%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency={edge} numOctaves="2" seed="4" result="edge" />
        <feDisplacementMap in="SourceGraphic" in2="edge" scale={ragged} xChannelSelector="R" yChannelSelector="G" result="rough" />
        <feTurbulence type="fractalNoise" baseFrequency={grain} numOctaves="4" seed="11" />
        <feColorMatrix values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -14 0 0 0 ${14 - wear}`} result="ink" />
        <feComposite in="rough" in2="ink" operator="in" />
      </filter>
    ))}
  </svg>
);

export default Pencil;
