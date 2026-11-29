import Panel from "./Panel";
import VideoTile from "./VideoTile";

/**
 * One wide edit, as large as the screen allows at its own aspect ratio, with
 * its running time underneath. `heading` opens a run of panels.
 */
const VideoFeature = ({ index, heading, item }) => {
  const ratio = item.ratio ?? "16 / 9";

  return (
    <Panel index={index} tone={item.tone}>
      {heading && (
        <h2 data-reveal className="mb-10 font-grotesk font-light tracking-tight leading-[1.05] text-[clamp(3rem,6.5vw,6.5rem)]">
          {heading}
        </h2>
      )}
      <div
        style={{ "--ratio": ratio }}
        className={`w-full mx-auto ${
          heading ? "md:max-w-[calc(56svh*(var(--ratio)))]" : "md:max-w-[calc(68svh*(var(--ratio)))]"
        }`}
      >
        <VideoTile data-reveal item={item} ratio={ratio} className="w-full" />
        {/* Running time only: the title stays on the video as its accessible name */}
        {item.length && (
          <p data-reveal className="mt-4 text-right font-mono text-[11px] tracking-[0.2em] uppercase text-muted">
            {item.length}
          </p>
        )}
      </div>
    </Panel>
  );
};

export default VideoFeature;
