import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { HiXMark } from "react-icons/hi2";

const holdPage = (held) => {
  document.body.style.overflow = held ? "hidden" : "";
  window.__lenis?.[held ? "stop" : "start"]();
};

/**
 * Plays one edit full size, with sound. Call `ref.current.show(edit)` straight
 * from the click: browsers only allow sound while handling the visitor's tap.
 */
const Viewer = forwardRef(function Viewer(_, ref) {
  const dialogRef = useRef(null);
  const videoRef = useRef(null);
  const [edit, setEdit] = useState(null);

  useImperativeHandle(ref, () => ({
    show(next) {
      flushSync(() => setEdit(next));
      dialogRef.current.showModal();
      holdPage(true);
      // If it's refused anyway, the controls are there to start it
      videoRef.current.play().catch(() => {});
    },
  }), []);

  // Leaving the page with the viewer open must not leave the next one stuck
  useEffect(() => () => holdPage(false), []);

  const close = () => dialogRef.current.close();
  const [w, h] = (edit?.ratio ?? "16 / 9").split(" / ");

  return (
    <dialog
      ref={dialogRef}
      aria-label={edit ? `${edit.title}, video` : "Video"}
      onClick={(e) => e.target === e.currentTarget && close()}
      onClose={() => {
        videoRef.current?.pause();
        holdPage(false);
        setEdit(null);
      }}
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none place-items-center overflow-hidden border-0 bg-black/90 p-0 backdrop:bg-transparent open:grid"
    >
      <button
        type="button"
        onClick={close}
        aria-label="Close video"
        className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-accent text-bg outline-none focus-visible:ring-2 focus-visible:ring-white md:right-6"
      >
        <HiXMark size={22} />
      </button>
      {edit && (
        <video
          key={edit.id}
          ref={videoRef}
          src={edit.src}
          poster={edit.poster}
          controls
          playsInline
          style={{ aspectRatio: edit.ratio, width: `min(100vw, ${(82 * w) / h}dvh)` }}
          className="block bg-black"
        />
      )}
    </dialog>
  );
});

export default Viewer;
