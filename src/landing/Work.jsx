import { useEffect, useRef } from "react";
import { findService } from "../services/registry";
import { hero, work } from "../services/video";
import Viewer from "./Viewer";
import { reducedMotion } from "./motion";

// The hero of the Video page already has small silent loops of most edits.
const previews = Object.fromEntries(
  hero.story.filter((bit) => typeof bit === "object").map((clip) => [clip.id, clip.preview])
);

// How each print lands on the table, repeating if there are more edits.
const SPOTS = [
  { tilt: "-4deg", place: "lg:ml-[2%] lg:w-[40%]" },
  { tilt: "3deg", place: "lg:-mt-[9%] lg:ml-[46%] lg:w-[52%]" },
  { tilt: "-2deg", place: "lg:-mt-[3%] lg:ml-[10%] lg:w-[44%]" },
  { tilt: "4deg", place: "lg:-mt-[10%] lg:ml-[50%] lg:w-[44%]" },
  { tilt: "-3deg", place: "lg:-mt-[6%] lg:ml-[24%] lg:w-[46%]" },
];

const Print = ({ edit, spot, side, onOpen }) => {
  const videoRef = useRef(null);
  const preview = previews[edit.id];

  // Loops only run while on screen, and never under reduced motion.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || reducedMotion()) return;
    const observer = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? video.play().catch(() => {}) : video.pause()),
      { threshold: 0.25 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <li className={`relative w-[86%] ${side ? "self-end" : "self-start"} ${spot.place}`}>
      <button
        type="button"
        onClick={() => onOpen(edit)}
        aria-label={`Play ${edit.title} with sound, ${edit.length}`}
        style={{ "--tilt": spot.tilt }}
        className="print block w-full cursor-pointer bg-white p-2 pb-0 shadow-[0_24px_50px_-24px_rgba(0,0,0,0.45)] outline-none focus-visible:ring-2 focus-visible:ring-ink md:p-3 md:pb-0"
      >
        <span className="relative block overflow-hidden bg-ink" style={{ aspectRatio: edit.ratio }}>
          {preview ? (
            <video
              ref={videoRef}
              src={preview}
              poster={edit.poster}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              tabIndex={-1}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <img src={edit.poster} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          )}
        </span>
        <span className="crayon-note block py-2 text-right font-pencil text-3xl leading-none text-accent md:py-3 md:text-4xl">
          {edit.length}
        </span>
      </button>
    </li>
  );
};

/**
 * Screen 4: the edits, dropped like prints over a title that stays put.
 * Each one opens full size, with sound.
 */
const Work = () => {
  const viewer = useRef(null);
  if (!findService("video")) return null;
  return (
    <section aria-labelledby="work-title" className="relative px-6 pb-[18svh] md:px-12">
      <div className="sticky top-0 flex h-[100svh] items-center justify-center">
        <h2
          id="work-title"
          className="crayon crayon-title pencil-bold text-center font-pencil uppercase text-accent leading-[0.98] text-[clamp(3rem,14vw,14rem)]"
        >
          Straight off
          <br />
          the timeline.
        </h2>
      </div>
      <ul className="relative mx-auto flex max-w-[1400px] flex-col gap-10 lg:block">
        {work.edits.map((edit, i) => (
          <Print key={edit.id} edit={edit} spot={SPOTS[i % SPOTS.length]} side={i % 2} onOpen={(e) => viewer.current.show(e)} />
        ))}
      </ul>
      <Viewer ref={viewer} />
    </section>
  );
};

export default Work;
