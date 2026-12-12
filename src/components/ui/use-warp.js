// The WebGL engine behind WarpGrid (./warp-grid.jsx), from 21st.dev, as a hook so any layout can use it: every
// [data-picture] element inside `list` becomes a plane drawn on the fixed `canvas`. Per element: data-tilt (degrees,
// matching its CSS rotate), data-radius (corner px), a [data-inset] child (a white paper border around it), and
// [data-card] on whatever takes the hover. Once a plane is drawn, the element gets data-gl and its img/video hide.
import { useEffect, useRef, useState } from "react";

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* Each card is a plane cut into a grid, drawn where its placeholder sits in the page. While the page scrolls, every
   point is pushed out sideways from the centre line of the screen, by its distance from that line and by the square of
   its distance from the screen's vertical middle. So inner edges stay put and outer edges bend: a card near the bottom
   of the screen flares out at its bottom corners, one in the middle curves along its outer edge, one near the top
   flares out at its top corners. Either direction, the same way; at rest it's flat. */
const VERTEX = `#version 300 es
in vec2 a_uv;
uniform vec4 u_rect;   // the card's box in CSS pixels, on screen
uniform vec2 u_view;   // the canvas in CSS pixels
uniform float u_bend;  // 0 at rest, about 1 at a brisk scroll
uniform float u_grow;  // the card's reveal, 0 just arrived to 1 fully in
uniform float u_tilt;  // the card's own turn, in radians, clockwise like CSS rotate
uniform float u_lift;  // the card's own scale, for a hover
out vec2 v_uv;

void main() {
  vec2 size = u_rect.zw;
  vec2 mid = u_rect.xy + size * 0.5;
  float cx = u_view.x * 0.5;
  // The reveal: an arriving card is smaller and turned so its outer bottom corner sits lower; it grows and straightens
  // as it comes in. Both pivot on the card's inner bottom corner, so the inner and bottom edges barely move, the outer
  // and top edges do, and the turn swings the inner top corner away from the middle, opening the gap between columns.
  float g = u_grow * u_grow * (3.0 - 2.0 * u_grow);
  // A single column (a card most of the screen wide) has no inner side: it grows from its bottom middle, straight,
  // and from a gentler size, so one wide card doesn't read as a different layout.
  float solo = step(u_view.x * 0.7, size.x);
  float scale = mix(mix(0.71, 0.82, solo), 1.0, g);
  float side = mid.x < cx ? -1.0 : 1.0;
  float a = (1.0 - g) * 0.055 * side * (1.0 - solo);
  vec2 pivot = vec2(-side * 0.5 * (1.0 - solo), 0.5) * size;
  vec2 local = ((a_uv - 0.5) * size - pivot) * scale;
  local = pivot + vec2(local.x * cos(a) - local.y * sin(a), local.x * sin(a) + local.y * cos(a));
  // The card's own tilt and lift, about its centre.
  local *= u_lift;
  local = vec2(local.x * cos(u_tilt) - local.y * sin(u_tilt), local.x * sin(u_tilt) + local.y * cos(u_tilt));
  vec2 p = mid + local;
  // The flare, over the whole screen while it scrolls.
  float yc = clamp((p.y - u_view.y * 0.5) / (u_view.y * 0.5), -1.4, 1.4);
  p.x = cx + (p.x - cx) * (1.0 + u_bend * 0.05 * yc * yc);
  vec2 clip = p / u_view * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = a_uv;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_image;
uniform vec2 u_image_size;
uniform vec4 u_rect;
uniform float u_radius;
uniform float u_hover;
uniform float u_grow;
uniform vec2 u_view;
uniform vec4 u_inset;  // a print's paper border in CSS pixels: top, right, bottom, left
out vec4 color;

void main() {
  // Rounded corners, in pixels of the card.
  // The frame is drawn smaller while the card is arriving, so its corners are measured at that size.
  float g = u_grow * u_grow * (3.0 - 2.0 * u_grow);
  float solo = step(u_view.x * 0.7, u_rect.z);
  float scale = mix(mix(0.71, 0.82, solo), 1.0, g);
  vec2 size = u_rect.zw * scale;
  vec2 q = abs(v_uv - 0.5) * size - (size * 0.5 - u_radius);
  float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - u_radius;
  float alpha = 1.0 - smoothstep(-0.75, 0.75, dist);
  if (alpha <= 0.0) discard;
  // The picture fills the box inside the border (all of the card when there is none); the border is white paper.
  vec4 ins = u_inset * scale;
  vec2 inner = size - vec2(ins.w + ins.y, ins.x + ins.z);
  vec2 at = (v_uv * size - vec2(ins.w, ins.x)) / inner;
  // Cover that box; a hovered picture eases in a touch.
  float box = inner.x / inner.y;
  float pic = u_image_size.x / u_image_size.y;
  vec2 cover = pic > box ? vec2(box / pic, 1.0) : vec2(1.0, pic / box);
  // The frame is a mask over the picture: while it's small the picture inside is larger, and it settles back as the
  // frame grows, so the card opens onto the picture rather than shrinking it.
  vec2 uv = (at - 0.5) * cover * scale * scale * (1.0 - 0.05 * u_hover) + 0.5;
  vec2 inside = step(vec2(0.0), at) * step(at, vec2(1.0));
  vec3 rgb = mix(vec3(1.0), texture(u_image, uv).rgb, inside.x * inside.y);
  color = vec4(rgb * alpha, alpha);
}`;

export const reducedMotion = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * items: [{ src, video? }], one per [data-picture] element in order. `src` is the still (shown first, and for good
 * with reduced motion); `video` loops muted on the plane while its card is on screen, from the start each time it comes back. Pass `items` from useMemo: a new array
 * rebuilds the scene. Returns the refs to put on the canvas and the list, whether WebGL works, and whether the page
 * has settled (text can give way while it scrolls).
 */
export function useWarp(items, warp = 1) {
  const canvas = useRef(null);
  const list = useRef(null);
  const [gl, setGl] = useState(true);
  // Whether the page has settled: titles and lines show when it has, and give way to the scroll while it moves.
  const [settled, setSettled] = useState(true);
  const settings = useRef({ warp });
  useEffect(() => {
    settings.current = { warp };
  });

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!ctx) {
      setGl(false);
      return;
    }
    const g = ctx;
    const shaders = [];
    const shader = (type, src) => {
      const s = g.createShader(type);
      g.shaderSource(s, src);
      g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.warn("WarpGrid shader:", g.getShaderInfoLog(s));
      shaders.push(s);
      return s;
    };
    const program = g.createProgram();
    g.attachShader(program, shader(g.VERTEX_SHADER, VERTEX));
    g.attachShader(program, shader(g.FRAGMENT_SHADER, FRAGMENT));
    g.linkProgram(program);
    if (!g.getProgramParameter(program, g.LINK_STATUS)) {
      setGl(false);
      return;
    }
    g.useProgram(program);
    const COLS = 24;
    const ROWS = 18;
    const pts = [];
    for (let j = 0; j < ROWS; j++)
      for (let i = 0; i < COLS; i++) {
        const [x0, x1, y0, y1] = [i / COLS, (i + 1) / COLS, j / ROWS, (j + 1) / ROWS];
        pts.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1);
      }
    const buffer = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, buffer);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array(pts), g.STATIC_DRAW);
    const at = g.getAttribLocation(program, "a_uv");
    g.enableVertexAttribArray(at);
    g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);
    const count = pts.length / 2;
    const u = Object.fromEntries(
      ["u_rect", "u_view", "u_bend", "u_image_size", "u_radius", "u_hover", "u_grow", "u_tilt", "u_lift", "u_inset"].map((n) => [n, g.getUniformLocation(program, n)]),
    );
    g.enable(g.BLEND);
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);

    const slots = [...list.current.querySelectorAll("[data-picture]")];
    const links = [...list.current.querySelectorAll("[data-card]")];
    // Pictures still loading when this unmounts (or React mounts it twice in development) must not land in
    // another mount's textures.
    let live = true;
    const loading = [];
    const cards = items.map((it) => {
      const tex = g.createTexture();
      g.bindTexture(g.TEXTURE_2D, tex);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
      const card = { tex, w: 1, h: 1, ready: false, img: null, hover: 0, target: 0, grow: -1, goal: 0 };
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      // A loaded picture waits to go to the GPU until its card comes near the screen (see upload), so a long grid
      // doesn't stall the page uploading pictures nobody can see yet.
      img.onload = async () => {
        await img.decode().catch(() => {});
        if (!live || g.isContextLost()) return;
        card.img = img;
        wake();
      };
      img.src = it.src;
      loading.push(img);
      // A live card: the video replaces the still on the plane once it has a frame, and plays only while on screen.
      if (it.video && !reducedMotion()) {
        const v = document.createElement("video");
        Object.assign(v, { muted: true, loop: true, playsInline: true, crossOrigin: "anonymous", preload: "none" });
        v.setAttribute("muted", "");
        v.setAttribute("playsinline", "");
        v.src = it.video;
        v.addEventListener("loadeddata", () => live && wake());
        card.video = v;
      }
      return card;
    });

    // A hovered card eases its picture in.
    const offs = links.map((el, i) => {
      const enter = () => {
        cards[i].target = 1;
        wake();
      };
      const leave = () => {
        cards[i].target = 0;
        wake();
      };
      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointerleave", leave);
      el.addEventListener("focusin", enter);
      el.addEventListener("focusout", leave);
      return () => {
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("pointerleave", leave);
        el.removeEventListener("focusin", enter);
        el.removeEventListener("focusout", leave);
      };
    });

    // Each placeholder's box, measured on the page (not the screen) once, and again whenever the layout changes, so
    // no frame has to read layout.
    let boxes = [];
    let vw = 0;
    let vh = 0;
    let redraw = true;

    // Once a card's plane is drawn, the media in the page steps aside for it, and data-gl lets the page clear any
    // backgrounds under it (a print's paper, say).
    const swap = (i) => {
      const el = slots[i];
      if (!el) return;
      el.setAttribute("data-gl", "");
      el.querySelectorAll("img, video").forEach((m) => m.style.setProperty("opacity", "0"));
    };

    // At most one picture a frame goes to the GPU, nearest the screen first, and only for cards within a screen of
    // it. Once it's there, the picture in the page steps aside for the plane.
    const upload = (y) => {
      let pick = -1;
      let best = Infinity;
      cards.forEach((c, i) => {
        if (c.ready || c.streaming || !c.img || !boxes[i]) return;
        const top = boxes[i].y - y;
        const d = top + boxes[i].h < 0 ? -(top + boxes[i].h) : Math.max(0, top - vh);
        if (d < vh && d < best) {
          best = d;
          pick = i;
        }
      });
      if (pick < 0) return false;
      const c = cards[pick];
      const img = c.img;
      g.bindTexture(g.TEXTURE_2D, c.tex);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img);
      g.generateMipmap(g.TEXTURE_2D);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      Object.assign(c, { w: img.naturalWidth, h: img.naturalHeight, ready: true, img: null });
      swap(pick);
      redraw = true;
      return true;
    };

    // The video's current frame onto its card's plane. Its first frame swaps the still out for good.
    const stream = (c, i) => {
      const v = c.video;
      if (!v || v.readyState < 2) return false;
      g.bindTexture(g.TEXTURE_2D, c.tex);
      if (!c.streaming) {
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
        Object.assign(c, { w: v.videoWidth, h: v.videoHeight, ready: true, streaming: true, img: null });
        swap(i);
      }
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, v);
      return true;
    };

    const measure = () => {
      const sy = window.scrollY;
      boxes = slots.map((el) => {
        // Its own size, before any CSS rotate or scale; placed on the centre of its (turned) box, which a turn about
        // the centre doesn't move.
        const b = el.getBoundingClientRect();
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        // The paper border: how far the [data-inset] picture sits in from each edge.
        const pic = el.querySelector("[data-inset]");
        let inset = [0, 0, 0, 0];
        if (pic) {
          const left = pic.offsetParent === el ? pic.offsetLeft : pic.offsetLeft - el.offsetLeft;
          const top = pic.offsetParent === el ? pic.offsetTop : pic.offsetTop - el.offsetTop;
          inset = [top, w - left - pic.offsetWidth, h - top - pic.offsetHeight, left];
        }
        return {
          x: b.left + b.width / 2 - w / 2,
          y: b.top + sy + b.height / 2 - h / 2,
          w,
          h,
          inset,
          tilt: ((parseFloat(el.dataset.tilt) || 0) * Math.PI) / 180,
          radius: el.dataset.radius === undefined ? null : Number(el.dataset.radius),
        };
      });
      vw = window.innerWidth;
      vh = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(vw * dpr);
      cv.height = Math.round(vh * dpr);
      g.viewport(0, 0, cv.width, cv.height);
      redraw = true;
    };
    measure();
    const ro = new ResizeObserver(() => {
      measure();
      wake();
    });
    ro.observe(list.current);
    // Lazy sections above can mount and change height without resizing the grid itself: re-measure on body changes.
    ro.observe(document.body);
    addEventListener("resize", measure);

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lastY = window.scrollY;
    let drawnY = NaN;
    let speed = 0;
    let frame = 0;
    let calm = true;
    let calmSince = 0;
    let lastT = performance.now();
    // Runs only while the grid is on screen, and only while something moves: the page scrolling, the bend settling
    // or a hover easing. Scroll, the pointer, a picture arriving or a resize wakes it.
    const watched = list.current;
    let running = false;
    let onScreen = true;
    const wake = () => {
      if (running || !onScreen) return;
      running = true;
      lastY = window.scrollY;
      // A fresh clock, so the first frame after a rest doesn't jump.
      lastT = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const watch = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting;
        // Off screen, every video stops; each starts again from the top when its card comes back (see tick).
        if (!onScreen) {
          for (const c of cards) {
            if (!c.video) continue;
            c.video.pause();
            c.playing = false;
          }
        }
        // Off screen, nothing is drawn: clear what the last frame left on the fixed canvas.
        if (!onScreen) {
          g.clearColor(0, 0, 0, 0);
          g.clear(g.COLOR_BUFFER_BIT);
          drawnY = NaN;
        }
        wake();
      },
      { rootMargin: "100px" },
    );
    watch.observe(watched);
    addEventListener("scroll", wake, { passive: true });

    const tick = () => {
      if (!onScreen) {
        running = false;
        return;
      }
      const y = window.scrollY;
      // Pixels per frame, eased toward; a brisk scroll bends it fully, a flick can't fold it.
      const raw = reduced ? 0 : clamp(Math.abs(y - lastY) / 34, 0, 1.2);
      lastY = y;
      speed += (raw - speed) * 0.12;
      let moving = speed > 0.001;
      // A picture went up this frame: keep going while more near the screen are waiting.
      if (upload(y)) moving = true;
      // The reveal's clock, also used by the hover.
      const dtr = Math.min(0.05, (performance.now() - lastT) / 1000);
      lastT = performance.now();
      // A hovered picture eases in slowly, about 0.8s to settle.
      const ease = 1 - Math.exp(-dtr * 5);
      for (const c of cards) {
        c.hover += (c.target - c.hover) * ease;
        if (Math.abs(c.target - c.hover) > 0.002) moving = true;
      }
      // The reveal. A card off the screen resets small; one on it aims for how far it has come in from the edge it
      // entered by (either, so it works scrolling up too) and never shrinks back while it stays on screen. It follows
      // that aim with a lag, so a fast scroll carries cards past before they finish growing and a slow one lets them.
      const follow = 1 - Math.exp(-dtr * 4.5);
      boxes.forEach((b, i) => {
        const c = cards[i];
        const top = b.y - y;
        const seen = top < vh && top + b.h > 0;
        const reach = reduced ? 1 : clamp(Math.min(vh - top, top + b.h) / (vh * 0.55), 0, 1);
        // Each video plays only while its own card is on screen, from the start every time the card comes back.
        if (c.video && seen !== !!c.playing) {
          c.playing = seen;
          if (seen) {
            c.video.currentTime = 0;
            c.video.play().catch(() => {});
          } else c.video.pause();
        }
        if (!seen) {
          c.goal = 0;
          c.grow = reduced ? 1 : 0;
          return;
        }
        // Cards already on screen when the page opens (even part cut off, as after a reload that restores the scroll)
        // start full size, without growing in.
        if (c.grow < 0) c.goal = c.grow = 1;
        // Once the page has settled, every card on screen finishes growing.
        c.goal = Math.max(c.goal, calm ? 1 : reach);
        c.grow += (c.goal - c.grow) * follow;
        if (Math.abs(c.goal - c.grow) > 0.002) moving = true;
        // A playing video keeps the frames coming.
        if (c.video && !c.video.paused) moving = true;
      });
      // The text gives way once the page is clearly moving, and comes back once it has been calm for a moment.
      if (!reduced) {
        if (speed > 0.12) {
          calmSince = 0;
          if (calm) setSettled((calm = false));
        } else if (!calm && speed < 0.04) {
          calmSince ||= performance.now();
          if (performance.now() - calmSince > 140 || !moving) setSettled((calm = true));
          else moving = true;
        }
      }
      if (moving || redraw || y !== drawnY) {
        redraw = false;
        drawnY = y;
        g.clearColor(0, 0, 0, 0);
        g.clear(g.COLOR_BUFFER_BIT);
        g.uniform2f(u.u_view, vw, vh);
        g.uniform1f(u.u_bend, speed * settings.current.warp);
        boxes.forEach((b, i) => {
          const top = b.y - y;
          if (top + b.h < -200 || top > vh + 200 || !(cards[i].ready || cards[i].video?.readyState >= 2)) return;
          const c = cards[i];
          if (!stream(c, i)) g.bindTexture(g.TEXTURE_2D, c.tex);
          g.uniform4f(u.u_rect, b.x, top, b.w, b.h);
          g.uniform2f(u.u_image_size, c.w, c.h);
          g.uniform1f(u.u_hover, reduced ? 0 : c.hover);
          g.uniform1f(u.u_grow, Math.max(0, c.grow));
          g.uniform1f(u.u_radius, b.radius ?? Math.min(16, b.w * 0.03));
          // A tilted card straightens and lifts a little while hovered, as its CSS does.
          const hover = reduced ? 0 : c.hover;
          g.uniform1f(u.u_tilt, b.tilt * (1 - hover));
          g.uniform1f(u.u_lift, b.tilt ? 1 + 0.025 * hover : 1);
          g.uniform4f(u.u_inset, ...b.inset);
          g.drawArrays(g.TRIANGLES, 0, count);
        });
      }
      if (moving) frame = requestAnimationFrame(tick);
      else running = false;
    };
    wake();
    return () => {
      live = false;
      loading.forEach((img) => (img.onload = null));
      cards.forEach((c) => {
        if (!c.video) return;
        c.video.pause();
        c.video.removeAttribute("src");
        c.video.load();
      });
      cancelAnimationFrame(frame);
      watch.disconnect();
      ro.disconnect();
      removeEventListener("scroll", wake);
      removeEventListener("resize", measure);
      offs.forEach((off) => off());
      cards.forEach((c) => g.deleteTexture(c.tex));
      g.deleteBuffer(buffer);
      g.deleteProgram(program);
      shaders.forEach((s) => g.deleteShader(s));
      slots.forEach((el) => {
        el.removeAttribute("data-gl");
        el.querySelectorAll("img, video").forEach((m) => m.style.removeProperty("opacity"));
      });
    };
  }, [items]);

  return { canvas, list, gl, settled };
}

