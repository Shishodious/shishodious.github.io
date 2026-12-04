import { useMemo, useRef } from "react";
import { useWarp } from "../components/ui/use-warp";
import { findService } from "../services/registry";
import { hero, work } from "../services/video";
import Viewer from "./Viewer";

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

const Print = ({ edit, spot, side, onOpen, settled }) => (
  <li className={`relative w-[86%] ${side ? "self-end" : "self-start"} ${spot.place}`}>
    {/* The whole print is a plane in the warp (paper and picture; data-tilt matches --tilt), so it bends with the
        scroll. Its running time is page text: it fades while the page moves and comes back once it settles. */}
    <button
      type="button"
      data-card
      data-picture
      data-tilt={parseFloat(spot.tilt)}
      data-radius="0"
      onClick={() => onOpen(edit)}
      aria-label={`Play ${edit.title} with sound, ${edit.length}`}
      style={{ "--tilt": spot.tilt }}
      className="print group relative block w-full cursor-pointer bg-white p-2 pb-0 shadow-[0_24px_50px_-24px_rgba(0,0,0,0.45)] outline-none focus-visible:ring-2 focus-visible:ring-ink data-[gl]:bg-transparent md:p-3 md:pb-0"
    >
      <span data-inset className="relative block overflow-hidden bg-ink group-data-[gl]:bg-transparent" style={{ aspectRatio: edit.ratio }}>
        <img src={edit.poster} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      </span>
      <span
        className={`crayon-note block py-2 text-right font-pencil text-3xl leading-none text-accent transition-opacity duration-500 md:py-3 md:text-4xl ${
          settled ? "opacity-100" : "opacity-0"
        }`}
      >
        {edit.length}
      </span>
    </button>
  </li>
);

/**
 * Screen 4: the edits, dropped like prints over a title that stays put. They
 * are drawn in WebGL (the Video page's warp): they bend with the scroll and
 * grow in as they arrive, the ones with a short loop playing it. Each one opens
 * full size, with sound.
 */
const Prints = () => {
  const viewer = useRef(null);
  // Stable, so the WebGL scene is built once.
  const items = useMemo(() => work.edits.map((edit) => ({ src: edit.poster, video: previews[edit.id] })), []);
  const { canvas, list, gl, settled } = useWarp(items);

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
      {/* Over the title, under the prints' page text */}
      <canvas ref={canvas} aria-hidden="true" className={`pointer-events-none fixed inset-0 z-0 h-full w-full ${gl ? "" : "hidden"}`} />
      <ul ref={list} className="relative z-10 mx-auto flex max-w-[1400px] flex-col gap-10 lg:block">
        {work.edits.map((edit, i) => (
          <Print
            key={edit.id}
            edit={edit}
            spot={SPOTS[i % SPOTS.length]}
            side={i % 2}
            settled={settled}
            onOpen={(e) => viewer.current.show(e)}
          />
        ))}
      </ul>
      <Viewer ref={viewer} />
    </section>
  );
};

const Work = () => (findService("video") ? <Prints /> : null);

export default Work;
