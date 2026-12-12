import { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import { decode } from "blurhash";

const W = 32;
const H = 20;

/**
 * An image that shows its blurhash until it has loaded, then fades in over it.
 * Fills its nearest positioned ancestor; the ref points at the <img>.
 */
const BlurImage = forwardRef(function BlurImage({ hash, alt, className = "", ...img }, ref) {
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!hash) return;
    const ctx = canvasRef.current.getContext("2d");
    ctx.putImageData(new ImageData(decode(hash, W, H), W, H), 0, 0);
  }, [hash]);

  // An image already in the cache can finish before React attaches onLoad.
  const setImg = useCallback(
    (node) => {
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
      if (node?.complete) setReady(true);
    },
    [ref]
  );

  const fill = "absolute inset-0 w-full h-full object-cover object-top";
  return (
    <>
      {hash && <canvas ref={canvasRef} width={W} height={H} aria-hidden="true" className={fill} />}
      <img
        {...img}
        ref={setImg}
        alt={alt}
        onLoad={() => setReady(true)}
        onError={() => setReady(true)}
        className={`${fill} transition-opacity duration-700 motion-reduce:transition-none ${ready ? "opacity-100" : "opacity-0"} ${className}`}
      />
    </>
  );
});

export default BlurImage;
