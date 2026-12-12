// WarpGrid, from 21st.dev, ported to plain JSX for this Vite + React + Tailwind 3 project.
// Changes from the original: no TypeScript or "use client"; a card can also be a
// button (`onSelect`) so it can open a player instead of following a link; a card
// can play a muted looping video on its plane (`video`); `columns={1}` keeps one
// column; the text uses the house fonts; an odd last card spans both columns.
// The WebGL engine is the useWarp hook in ./use-warp.js, so other layouts can use it.
import { useEffect, useRef } from "react";
import { clamp, reducedMotion, useWarp } from "./use-warp";

const EASE = "cubic-bezier(0.19, 1, 0.22, 1)";

/** The title, in letters behind a mask: they roll out upward while the page scrolls and roll back up from below,
 *  one after another, once it settles. */
function Roll({ text, shown }) {
  const ref = useRef(null);
  const first = useRef(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spans = [...el.children];
    // Already set on the first render, and always with reduced motion.
    if (first.current || reducedMotion()) {
      first.current = false;
      spans.forEach((s) => Object.assign(s.style, { transition: "none", transform: shown || reducedMotion() ? "none" : "translateY(-110%)" }));
      return;
    }
    if (!shown) {
      spans.forEach((s, i) => Object.assign(s.style, { transition: `transform 420ms cubic-bezier(0.55, 0, 0.75, 0) ${i * 10}ms`, transform: "translateY(-110%)" }));
      return;
    }
    spans.forEach((s) => Object.assign(s.style, { transition: "none", transform: "translateY(110%)" }));
    void el.offsetWidth;
    const raf = requestAnimationFrame(() =>
      spans.forEach((s, i) => Object.assign(s.style, { transition: `transform 900ms ${EASE} ${i * 24}ms`, transform: "none" })),
    );
    return () => cancelAnimationFrame(raf);
  }, [shown, text]);
  return (
    <span className="relative inline-block overflow-hidden pb-[0.14em] align-top" style={{ marginBottom: "-0.14em" }}>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true">
        {[...text].map((ch, i) => (
          <span key={i} className="inline-block whitespace-pre will-change-transform">
            {ch}
          </span>
        ))}
      </span>
    </span>
  );
}

/** The line under the title: a short run of scrambled characters while the page scrolls, typed back out in full
 *  once it settles. */
function Scramble({ text, shown }) {
  const ref = useRef(null);
  const first = useRef(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (first.current || reducedMotion()) {
      first.current = false;
      el.textContent = text;
      return;
    }
    const glyphs = "ABCDEFGHJKLMNOPRSTUVWXYZ0123456789+*#&/()";
    const noise = (n) => Array.from({ length: n }, () => glyphs[Math.floor(Math.random() * glyphs.length)]).join("");
    const start = performance.now();
    let frame = 0;
    let last = 0;
    const tick = (now) => {
      if (now - last > 50) {
        last = now;
        if (!shown) {
          // Scrolling: a few flickering characters stand in for the line.
          el.textContent = text.slice(0, 2) + noise(Math.min(text.length - 2, 3 + Math.floor(Math.random() * 4)));
        } else {
          // Settled: the real line types in left to right behind a short run of noise.
          const done = clamp(Math.floor((now - start - 60) / 16), 0, text.length);
          el.textContent = text.slice(0, done) + noise(Math.min(4, text.length - done));
          if (done === text.length) return;
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [shown, text]);
  return (
    <span aria-label={text}>
      <span ref={ref} aria-hidden="true">
        {text}
      </span>
    </span>
  );
}

/**
 * A two-column grid of projects drawn in WebGL. Scroll and the cards' outer edges bend with the speed, flaring out
 * near the top and bottom of the screen, then it all settles flat when you stop. While the page moves the titles roll
 * away and the lines under them flicker; once it settles the titles roll back up letter by letter and the lines type
 * in. A hovered card shows an arrow before its title.
 *
 * items: [{ src, alt, title, meta?, href?, label?, video? }]. `src` is the still (shown first, and for good with
 * reduced motion); `video` loops muted on the card while it's on screen. Pass `items` from useMemo: a new array
 * rebuilds the WebGL scene.
 * onSelect(index): makes every card a button instead of a link.
 */
export function WarpGrid({ items, warp = 1, aspect = 3 / 2, columns = 2, onSelect, className = "" }) {
  const { canvas, list, gl, settled } = useWarp(items, warp);

  const cardClass =
    "group block w-full rounded-[16px] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

  return (
    <div className={`relative ${className}`}>
      <canvas ref={canvas} aria-hidden="true" className={`pointer-events-none fixed inset-0 z-0 h-full w-full ${gl ? "" : "hidden"}`} />
      <ul ref={list} className={`relative z-10 grid grid-cols-1 gap-x-[clamp(0.75rem,1.6vw,1.5rem)] gap-y-[clamp(2.5rem,7vw,6rem)] ${columns === 2 ? "sm:grid-cols-2" : ""}`}>
        {items.map((it, i) => {
          // An odd last card spans both columns, at a wider crop so it isn't taller than the screen.
          const span = columns === 2 && items.length % 2 === 1 && i === items.length - 1;
          // Only phrasing content, so a card can be a button as well as a link.
          const body = (
            <>
              <span
                data-picture
                style={{ "--aspect": aspect }}
                className={`relative block w-full aspect-[var(--aspect)] ${span ? "sm:aspect-[12/5]" : ""}`}
              >
                <img
                  src={it.src}
                  alt={it.alt}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full rounded-[16px] object-cover transition-opacity duration-300"
                />
              </span>
              <span className="relative mt-4 block font-grotesk text-[clamp(1.25rem,2vw,1.75rem)] font-light leading-tight tracking-[-0.02em]">
                {/* The arrow slides in before the title on hover and pushes it across. */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  className="absolute left-0 top-1/2 h-[0.8em] w-[0.8em] -translate-x-2 -translate-y-1/2 text-accent opacity-0 transition-[opacity,transform] duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                >
                  <path d="M2 10h15M11 4l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" />
                </svg>
                <span className="inline-block transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[1.15em] group-focus-visible:translate-x-[1.15em]">
                  <Roll text={it.title} shown={settled} />
                </span>
              </span>
              {it.meta && (
                <span className="mt-2 block font-mono text-[11px] uppercase leading-5 tracking-[0.2em] text-muted">
                  <Scramble text={it.meta} shown={settled} />
                </span>
              )}
            </>
          );
          return (
            <li key={it.src + i} className={span ? "sm:col-span-2" : undefined}>
              {onSelect ? (
                <button type="button" data-card aria-label={it.label} onClick={() => onSelect(i)} className={`${cardClass} cursor-pointer`}>
                  {body}
                </button>
              ) : it.href ? (
                <a data-card href={it.href} className={cardClass}>
                  {body}
                </a>
              ) : (
                <div data-card className="group">
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default WarpGrid;
