export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** gsap vars that draw a mark's strokes from nothing. */
export const UNDRAWN = { strokeDasharray: "1 1.1", strokeDashoffset: 1.05 };
export const DRAWN = { strokeDashoffset: 0 };
