import { useEffect, useRef } from "react";
import { HiOutlineChevronLeft, HiOutlineChevronRight, HiOutlineXMark } from "react-icons/hi2";

const round =
  "grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full bg-elev/80 text-ink ring-1 ring-ink/15 backdrop-blur transition-colors duration-300 hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/**
 * The full edit, with sound and controls, over a dimmed page. A native modal
 * dialog, so focus stays inside and Escape closes it. Given several edits it
 * steps through them, wrapping round, with the arrows on screen or the left and
 * right keys (which then no longer seek inside the video: the bar does that).
 *
 * items: the edits; index: the one showing, null when closed; onChange: a state
 * setter (it is handed an updater function).
 */
const Player = ({ items, index, onChange, onClose }) => {
  const dialog = useRef(null);
  const open = index !== null && index !== undefined;
  const item = open ? items[index] : null;
  const many = items.length > 1;
  // From the latest index, so two quick presses move two
  const step = (by) => onChange((i) => (i + by + items.length) % items.length);
  // The key handler is added once per opening, so it reads the latest step from here.
  const stepRef = useRef(step);
  stepRef.current = step;

  useEffect(() => {
    const d = dialog.current;
    if (!open) return;
    // Only one thing plays sound: the loops on the page go quiet.
    document.querySelectorAll("video").forEach((v) => {
      if (d.contains(v)) return;
      v.muted = true;
      v.setAttribute("muted", "");
    });
    const root = document.documentElement;
    root.style.overflow = "hidden";
    d.showModal();
    // On the window, before the video sees them: focus can be on the video, its controls or nowhere after a change.
    const onKey = (e) => {
      if (!many || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      e.stopPropagation();
      stepRef.current(e.key === "ArrowLeft" ? -1 : 1);
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      root.style.overflow = "";
      if (d.open) d.close();
    };
  }, [open, many]);

  const ratio = item?.ratio ?? "16 / 9";
  const width = `min(100%, calc((100dvh - 12rem) * (${ratio})))`;
  const prev = many && (
    <button type="button" onClick={() => step(-1)} aria-label="Previous video" className={round}>
      <HiOutlineChevronLeft size={20} />
    </button>
  );
  const next = many && (
    <button type="button" onClick={() => step(1)} aria-label="Next video" className={round}>
      <HiOutlineChevronRight size={20} />
    </button>
  );

  return (
    <dialog
      ref={dialog}
      data-lenis-prevent
      // Always the dark cinema palette, even opened from a light panel
      data-world="video"
      aria-label={item?.title}
      onClose={onClose}
      // A click on the dimmed space around the video closes it.
      onClick={(e) => e.target === e.currentTarget && dialog.current.close()}
      className="m-0 h-[100dvh] max-h-none w-screen max-w-none bg-transparent p-0 text-ink backdrop:bg-black/90 backdrop:backdrop-blur-sm"
    >
      {item && (
        <div
          onClick={(e) => e.target === e.currentTarget && dialog.current.close()}
          className="lightbox-in flex h-full w-full flex-col items-center justify-center gap-4 px-4 py-20 md:px-24"
        >
          {/* A new element per edit, so each starts from its own beginning */}
          <video
            key={item.id}
            src={item.src}
            poster={item.poster}
            aria-label={item.title}
            autoPlay
            controls
            playsInline
            style={{ aspectRatio: ratio, width }}
            className="rounded-xl bg-black shadow-[0_40px_120px_-30px_rgb(var(--accent)/0.45)] ring-1 ring-ink/15 md:rounded-2xl"
          />
          <div className="flex w-full items-center justify-between gap-4" style={{ maxWidth: width }}>
            <p className="flex min-w-0 items-baseline gap-4 font-mono text-[11px] uppercase tracking-[0.2em] text-muted" aria-live="polite">
              <span className="truncate text-ink">{item.title}</span>
              {item.length && <span>{item.length}</span>}
              {many && (
                <span className="tabular-nums">
                  {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                </span>
              )}
            </p>
            {/* Phones: the arrows sit under the video, beside its title */}
            {many && (
              <div className="flex gap-2 md:hidden">
                {prev}
                {next}
              </div>
            )}
          </div>
          {many && (
            <>
              <div className="absolute left-6 top-1/2 hidden -translate-y-1/2 md:block">{prev}</div>
              <div className="absolute right-6 top-1/2 hidden -translate-y-1/2 md:block">{next}</div>
            </>
          )}
          <button type="button" onClick={() => dialog.current.close()} aria-label="Close video" className={`absolute right-4 top-4 md:right-8 md:top-8 ${round}`}>
            <HiOutlineXMark size={20} />
          </button>
        </div>
      )}
    </dialog>
  );
};

export default Player;
