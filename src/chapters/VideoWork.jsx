import { useMemo, useState } from "react";
import Panel from "./Panel";
import Player from "./VideoPlayer";
import WarpGrid from "../components/ui/warp-grid";

/**
 * Every wide edit in one panel: their stills in a WebGL grid that bends with
 * the scroll, each opening the full edit in a player.
 */
const VideoWork = ({ index, title, edits }) => {
  const [open, setOpen] = useState(null);
  const shown = useMemo(() => edits.filter((e) => e.src && e.poster), [edits]);
  // Stable, so the grid's WebGL scene is built once.
  const items = useMemo(
    () =>
      shown.map((e) => ({
        src: e.poster,
        alt: `Still from ${e.title}`,
        title: e.title,
        meta: e.length ? `Play · ${e.length}` : "Play",
        label: `Play ${e.title}${e.length ? `, ${e.length}` : ""}`,
      })),
    [shown],
  );

  return (
    <Panel index={index}>
      <header data-reveal className="mb-[clamp(2.5rem,7vw,5rem)] flex items-stretch gap-[0.12em] font-grotesk font-light leading-[0.85] tracking-[-0.04em] text-[clamp(3.5rem,11vw,10rem)]">
        <h2 className="pb-[0.12em]">{title}</h2>
        {/* The count at its shoulder, an arrow at its foot pointing into the work */}
        <div className="flex flex-col justify-between pb-[0.3em] pt-[0.08em] font-mono text-[0.13em] leading-none tracking-[0.1em] text-muted">
          <span>{String(shown.length).padStart(2, "0")}</span>
          <svg aria-hidden="true" viewBox="0 0 20 20" className="h-[1.4em] w-[1.4em] text-accent">
            <path d="M4 4l12 12M16 6v10H6" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </div>
      </header>
      <WarpGrid items={items} aspect={16 / 9} onSelect={setOpen} />
      <Player items={shown} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
    </Panel>
  );
};

export default VideoWork;
