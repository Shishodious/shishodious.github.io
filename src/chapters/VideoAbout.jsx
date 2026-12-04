import { useMemo, useState } from "react";
import Panel from "./Panel";
import Player from "./VideoPlayer";
import WarpGrid from "../components/ui/warp-grid";

/**
 * Who's cutting: heading and a short bio beside a wide reel. The reel loops
 * muted on a WebGL card that bends with the scroll, like the Work grid, and
 * opens in the player with sound.
 */
const VideoAbout = ({ index, title, body, reel }) => {
  const [open, setOpen] = useState(null);
  // Stable, so the card's WebGL scene is built once.
  const items = useMemo(
    () => [
      {
        src: reel.poster,
        video: reel.src,
        alt: `Still from ${reel.title}`,
        title: reel.title,
        meta: reel.length ? `Play with sound · ${reel.length}` : "Play with sound",
        label: `Play ${reel.title} with sound${reel.length ? `, ${reel.length}` : ""}`,
      },
    ],
    [reel],
  );

  return (
    <Panel index={index} tone="bone">
      <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        <div className="lg:col-span-5">
          <h2 data-reveal className="font-grotesk font-light tracking-tight leading-[1.05] text-[clamp(3rem,6.5vw,6.5rem)]">
            {title.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h2>
          <p data-reveal className="mt-8 max-w-md text-lg leading-relaxed">
            {body}
          </p>
        </div>
        {/* Not data-reveal: a transformed parent would pin the grid's fixed canvas to it */}
        <div className="lg:col-span-7">
          <WarpGrid items={items} columns={1} aspect={16 / 9} onSelect={setOpen} />
        </div>
      </div>
      <Player items={[reel]} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
    </Panel>
  );
};

export default VideoAbout;
