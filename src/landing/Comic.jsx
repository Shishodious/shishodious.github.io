import { useEffect, useRef } from "react";
import { home, person } from "../services/catalog";
import Pencil from "./Pencil";
import { reducedMotion } from "./motion";
import avatar from "../assets/avatar.webp";
import avatar720 from "../assets/avatar-720.webp";

/**
 * Screen 1: a storyboard you read by scrolling. Three inked panels on the
 * paper, one spot colour (the pencil's red), one camera. The first panel opens
 * like a page and the camera pulls back off the puppet; close-ups slide in
 * from the sides and the shot notes type themselves as you scroll. The face
 * close-up grows into the second panel while the first tilts away; the third
 * is the footage, framed like a viewfinder; and the camera finally pushes into
 * its red REC dot, which floods the page and becomes the last screen.
 *
 * Page scroll drives it (the section is a tall track with a sticky stage), so
 * Lenis smooths it like the rest of the page.
 */

const CAPTIONS = [
  "Scene 1. Every project starts the same way: a blank timeline and far too much footage.",
  "So I put the kettle on and start cutting.",
  "Then the idea turns up, usually from the side.",
  "I'm Priyanshu. I edit video, design brand sites and build products.",
  "Cut by cut, the work gets made. Mostly at night.",
  "Until one small red dot is all you can see.",
];

// The puppet cut-out, and the points the camera cares about, in image fractions.
const PUPPET = { w: 1228, h: 1049, face: [0.52, 0.3], hand: [0.11, 0.17] };
const SRCSET = `${avatar720} 720w, ${avatar} 1228w`;
// One size for every copy of the puppet, so the browser fetches it once (vite.config.js preloads it).
const SIZES = "(min-width: 1024px) 60vw, 100vw";
// The footage in panel III and the small clip beside it.
const SHOT = { loop: "/media/loops/i-hate-creating-content.mp4", poster: "/media/i-hate-creating-content.jpg" };
const CUT = { loop: "/media/loops/gym-car-wheel.mp4", poster: "/media/gym-car-wheel.jpg" };
// The REC dot, in panel III's frame fractions (r is a fraction of its width).
const REC = { x: 0.86, y: 0.13, r: 0.016 };

// #region timeline
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** 0 before a, 1 after b, linear between. */
const span = (p, a, b) => clamp((p - a) / (b - a));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
/** Frame-rate independent smoothing factor for a time constant tau (s). */
const damp = (dt, tau) => 1 - Math.exp(-dt / tau);

/** Scroll beats, as fractions of the track. Exits finish before the next entrance. */
const BEATS = {
  pullBack: [0, 0.1],
  cap: [[0, 0.05], [0.19, 0.25], [0.42, 0.47], [0.47, 0.53], [0.68, 0.73], [0.75, 0.8]],
  handIn: [0.07, 0.13],
  faceIn: [0.14, 0.2],
  aOut: [0.28, 0.38],
  faceGrow: [0.3, 0.42],
  bOut: [0.55, 0.61],
  cIn: [0.6, 0.68],
  finder: [0.62, 0.72],
  cutIn: [0.71, 0.77],
  ring: [0.76, 0.81],
  push: [0.8, 0.93],
  flood: [0.88, 0.95],
  outro: [0.94, 0.995],
};

/**
 * Where an image of size (iw, ih) sits inside a frame (fw, fh) when it covers
 * the frame at zoom z, with its focal point (fx, fy) as near the frame's centre
 * as the edges allow. Returns its box in frame pixels.
 */
function cover(iw, ih, fw, fh, z, fx, fy) {
  const s = Math.max(fw / iw, fh / ih) * z;
  const w = iw * s;
  const h = ih * s;
  return { x: clamp(fw / 2 - fx * w, fw - w, 0), y: clamp(fh / 2 - fy * h, fh - h, 0), w, h };
}
// #endregion

const px = (n) => `${n.toFixed(1)}px`;
const move = (el, x, y, extra = "") => {
  el.style.transform = `translate3d(${px(x)},${px(y)},0)${extra}`;
};
const timecode = (s) => {
  const f = Math.floor((s % 1) * 25);
  const t = Math.floor(s);
  return [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60, f].map((n) => String(n).padStart(2, "0")).join(":");
};

const Puppet = ({ className = "", style, priority = false, ...rest }) => (
  <img
    src={avatar}
    srcSet={SRCSET}
    sizes={SIZES}
    // React 18 only passes the lowercase attribute through without a warning
    // eslint-disable-next-line react/no-unknown-property
    fetchpriority={priority ? "high" : undefined}
    alt=""
    width={PUPPET.w}
    height={PUPPET.h}
    draggable={false}
    className={`comic-img ${className}`}
    style={style}
    {...rest}
  />
);

const Comic = () => {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const aRef = useRef(null);
  const bRef = useRef(null);
  const cRef = useRef(null);
  const capRefs = useRef([]);
  const typedRefs = useRef([]);
  const discRef = useRef(null);
  const outroRef = useRef(null);
  const sceneRef = useRef(null);
  const hintRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const A = aRef.current;
    const Bp = bRef.current;
    const C = cRef.current;
    const disc = discRef.current;
    const outro = outroRef.current;
    const still = reducedMotion();
    const q = (el, s) => el.querySelector(s);
    const qa = (el, s) => Array.from(el.querySelectorAll(s));

    const aCam = q(A, "[data-cam]");
    const aPuppet = q(A, "[data-puppet]");
    const title = q(A, "[data-title]");
    const titleChars = qa(title, "[data-ch]");
    const felt = q(A, "[data-felt]");
    const feltStrokes = qa(felt, "[data-stroke]");
    const hand = q(A, "[data-hand]");
    const handImg = q(hand, "img");
    const bCam = q(Bp, "[data-cam]");
    const cCam = q(C, "[data-cam]");
    const shot = q(C, "[data-shot]");
    const finder = qa(C, "[data-finder]");
    const corners = qa(C, "[data-corner]");
    const dot = q(C, "[data-rec]");
    const tc = q(C, "[data-tc]");
    const ring = q(C, "[data-ring]");
    const ringStrokes = qa(ring, "[data-stroke]");
    const cut = q(C, "[data-cut]");
    const cutVideo = q(cut, "video");
    const videos = [shot, cutVideo];
    videos.forEach((v) => (v.muted = true));
    const B = BEATS;

    let W = 0;
    let H = 0;
    let G = 32;
    let portrait = false;
    let wide = { x: 0, y: 0, w: 0, h: 0 };
    let tall = { x: 0, y: 0, w: 0, h: 0 };
    let insetW = 0;
    let face = [0, 0];
    let rec = [0, 0, 0];

    /* captions: panel, left/top/right/bottom as fractions of it, max width fraction */
    const capPlace = () => {
      const narrowB = W < tall.w + 2 * 280 + G * 2;
      return [
        { p: A, l: null, t: 0.06, r: 0.04, b: null, mw: portrait ? 0.6 : 0.34 },
        { p: A, l: portrait ? 0.06 : 0.04, t: null, r: null, b: 0.06, mw: portrait ? 0.62 : 0.3 },
        narrowB ? { p: Bp, l: 0.05, t: 0.05, r: null, b: null, mw: 0.7 } : { p: Bp, l: -0.04, t: 0.22, r: null, b: null, mw: 0.5, outside: "left" },
        narrowB ? { p: Bp, l: null, t: null, r: 0.05, b: 0.05, mw: 0.8 } : { p: Bp, l: null, t: null, r: -0.04, b: 0.16, mw: 0.62, outside: "right" },
        { p: C, l: 0.04, t: 0.06, r: null, b: null, mw: portrait ? 0.5 : 0.28 },
        { p: C, l: 0.04, t: null, r: null, b: 0.06, mw: portrait ? 0.5 : 0.3 },
      ];
    };

    const placeCaps = () => {
      const pl = capPlace();
      capRefs.current.forEach((el, i) => {
        const c = pl[i];
        if (!el || !c) return;
        const pw = c.p === Bp ? tall.w : wide.w;
        const ph = c.p === Bp ? tall.h : wide.h;
        const mw = c.outside ? Math.min(300, (W - tall.w) / 2 - G - 12) : pw * c.mw;
        el.style.maxWidth = `${Math.max(150, mw)}px`;
        el.style.width = "max-content";
        const bw = el.offsetWidth;
        const bh = el.offsetHeight;
        let x;
        if (c.outside === "left") x = -bw - 22;
        else if (c.outside === "right") x = pw + 22;
        else x = c.l !== null ? c.l * pw : pw - (c.r || 0) * pw - bw;
        let y = c.t !== null ? c.t * ph : ph - (c.b || 0) * ph - bh;
        // Phones: the first note sits under the title instead of beside it
        if (i === 0 && portrait) {
          const fs = parseFloat(title.style.fontSize) || 60;
          x = pw * 0.05;
          y = ph * 0.05 + fs * 0.95 + 10;
        }
        move(el, x, y);
      });
    };

    const layout = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      G = W < 640 ? 16 : 32;
      portrait = W < H * 0.9;
      stage.style.setProperty("--comic-g", `${G}px`);
      // Clear of the contact pill above, and of the hint below
      const top = W < 768 ? 64 : 88;
      const bottom = W < 640 ? 44 : 40;
      const aw = W - G * 2;
      const ah = H - top - bottom;
      // Wide panels: 3:2 where it fits, taller crops on phones
      let fw = Math.min(aw, ah * 1.5);
      let fh = fw / 1.5;
      if (portrait) {
        fw = aw;
        fh = Math.min(ah, fw * 1.3);
      }
      wide = { x: (W - fw) / 2, y: top + (ah - fh) / 2, w: fw, h: fh };
      // The portrait panel
      let tw = Math.min(aw, ah * 0.72);
      let th = tw / 0.72;
      if (portrait) {
        tw = aw;
        th = Math.min(ah, tw * 1.35);
      }
      tall = { x: (W - tw) / 2, y: top + (ah - th) / 2, w: tw, h: th };
      insetW = Math.max(92, Math.min(wide.w * (portrait ? 0.3 : 0.2), 230));
      stage.style.setProperty("--comic-cap", `${W < 640 ? 11 : W < 1100 ? 12 : 13}px`);

      for (const P of [A, C]) {
        P.style.width = `${wide.w}px`;
        P.style.height = `${wide.h}px`;
      }

      // Panel I: the puppet stands on the bottom edge, right of centre
      const ph = wide.h * (portrait ? 0.62 : 0.8);
      const pw = (ph * PUPPET.w) / PUPPET.h;
      const pl = Math.min(wide.w * (portrait ? 0.5 : 0.62) - pw / 2, wide.w - pw * 0.92);
      Object.assign(aPuppet.style, { width: `${pw}px`, height: `${ph}px`, left: `${pl}px`, top: `${wide.h - ph}px` });
      face = [pl + PUPPET.face[0] * pw, wide.h - ph + PUPPET.face[1] * ph];
      aCam.style.transformOrigin = `${px(face[0])} ${px(face[1])}`;
      // "me, in felt", up and to the right of the head; phones have no room beside it
      felt.style.display = portrait ? "none" : "";
      move(felt, Math.min(pl + pw * 0.8, wide.w - 190), Math.max(wide.h - ph * 0.86, wide.h * 0.34));

      // The close-ups: the waving hand, and the clip beside panel III
      for (const el of [hand, cut]) {
        el.style.width = `${insetW}px`;
        el.style.height = `${insetW * 1.035}px`;
      }
      const hw = insetW * 3.4;
      const hh = (hw * PUPPET.h) / PUPPET.w;
      Object.assign(handImg.style, {
        width: `${hw}px`,
        height: `${hh}px`,
        left: `${insetW / 2 - PUPPET.hand[0] * hw}px`,
        top: `${insetW * 0.52 - PUPPET.hand[1] * hh}px`,
      });

      // Panel III: the REC dot, and everything the push scales around it
      rec = [REC.x * wide.w, REC.y * wide.h, Math.max(7, REC.r * wide.w)];
      Object.assign(dot.style, { width: `${rec[2] * 2}px`, height: `${rec[2] * 2}px`, left: `${rec[0] - rec[2]}px`, top: `${rec[1] - rec[2]}px` });
      Object.assign(ring.style, { width: `${rec[2] * 9}px`, height: `${rec[2] * 5.4}px`, left: `${rec[0] - rec[2] * 5.6}px`, top: `${rec[1] - rec[2] * 2.7}px` });
      cCam.style.transformOrigin = `${px(rec[0])} ${px(rec[1])}`;

      // The name fills most of the first panel's sky
      title.style.fontSize = "100px";
      const tw0 = title.getBoundingClientRect().width || 300;
      const fs = Math.min((wide.w * (portrait ? 0.86 : 0.46) * 100) / tw0, wide.h * (portrait ? 0.2 : 0.32));
      title.style.fontSize = `${fs}px`;
      move(title, wide.w * 0.04, wide.h * 0.04);

      outro.style.top = `${H * 0.3}px`;
      placeCaps();
    };

    const ro = new ResizeObserver(() => {
      layout();
      kick();
    });
    ro.observe(stage);
    layout();
    document.fonts?.ready.then(layout);

    const t0 = performance.now();
    let last = t0;
    let p = 0;
    let raf = 0;
    let red = false;
    const playing = new Set();

    // Only run while the comic is on screen
    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
      if (!visible) {
        videos.forEach((v) => v.pause());
        playing.clear();
      }
    });
    io.observe(track);

    const kick = () => {
      if (!raf && visible) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const play = (v, on) => {
      if (on === playing.has(v)) return;
      if (on) {
        playing.add(v);
        v.play().catch(() => {});
      } else {
        playing.delete(v);
        v.pause();
      }
    };

    const frame = (now) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const r = track.getBoundingClientRect();
      const target = r.height > H ? clamp(-r.top / (r.height - H)) : 0;
      p = still ? target : p + (target - p) * damp(dt, 0.12);
      const intro = still ? 1 : clamp((now - t0) / 2200);

      // ---- panel I: opens like a page, the camera pulls back off the puppet ----
      const open = easeOut(span(intro, 0.02, 0.4));
      const aOut = easeInOut(span(p, B.aOut[0], B.aOut[1]));
      A.style.clipPath = open < 1 ? `inset(0 0 ${((1 - open) * 100).toFixed(2)}% 0)` : "";
      move(A, wide.x, wide.y - aOut * (wide.y + wide.h + 40), ` rotateX(${(aOut * 32).toFixed(2)}deg)`);
      A.style.visibility = aOut >= 1 ? "hidden" : "visible";
      const zA =
        lerp(1.32, 1.12, easeOut(span(intro, 0.05, 0.9))) -
        0.12 * easeInOut(span(p, B.pullBack[0], B.pullBack[1])) +
        0.06 * span(p, B.pullBack[1], B.aOut[1]);
      aCam.style.transform = `scale(${zA.toFixed(4)})`;
      titleChars.forEach((ch, i) => {
        const k = easeOut(span(intro, 0.3 + i * 0.04, 0.6 + i * 0.04));
        ch.style.opacity = String(k);
        ch.style.transform = `translate3d(0,${((1 - k) * 0.25).toFixed(3)}em,0)`;
      });
      const feltK = span(intro, 0.75, 1) * (1 - span(p, 0.05, 0.1));
      felt.style.opacity = String(Math.min(1, feltK * 3));
      feltStrokes.forEach((s) => (s.style.strokeDashoffset = String(1.05 * (1 - feltK))));
      const handK = easeOut(span(p, B.handIn[0], B.handIn[1]));
      move(
        hand,
        -Math.min(insetW * 0.22, wide.x - 8) - (1 - handK) * (wide.x + insetW * 1.2),
        wide.h * 0.42,
        ` rotate(${((1 - handK) * -10 - 2).toFixed(2)}deg)`
      );
      hand.style.visibility = handK > 0 ? "visible" : "hidden";

      // ---- the face close-up, which grows into panel II ----
      const faceK = easeOut(span(p, B.faceIn[0], B.faceIn[1]));
      const grow = easeInOut(span(p, B.faceGrow[0], B.faceGrow[1]));
      const bOut = easeInOut(span(p, B.bOut[0], B.bOut[1]));
      const iw = insetW * 1.05;
      const ih = iw * 1.25;
      const ix = wide.x + wide.w - iw + Math.min(iw * 0.22, W - wide.x - wide.w - 8) + (1 - faceK) * (W - wide.x - wide.w + iw * 1.2);
      const iy = wide.y + wide.h * 0.3;
      const bx = lerp(ix, tall.x, grow);
      const by = lerp(iy, tall.y, grow) - bOut * (tall.y + tall.h + 40);
      const bw = lerp(iw, tall.w, grow);
      const bh = lerp(ih, tall.h, grow);
      Bp.style.width = `${bw}px`;
      Bp.style.height = `${bh}px`;
      move(Bp, bx, by, ` rotate(${((1 - grow) * 3).toFixed(2)}deg) rotateX(${(bOut * 28).toFixed(2)}deg)`);
      Bp.style.visibility = faceK > 0 && bOut < 1 ? "visible" : "hidden";
      const zB = lerp(2.3, 1.0, grow) + 0.05 * span(p, B.faceGrow[1], B.bOut[0]);
      const cb = cover(PUPPET.w, PUPPET.h, bw, bh, zB, PUPPET.face[0], lerp(PUPPET.face[1], 0.5, grow));
      bCam.style.width = `${cb.w}px`;
      bCam.style.height = `${cb.h}px`;
      move(bCam, cb.x, cb.y);

      // ---- panel III: rises in, the viewfinder draws itself over the footage ----
      const cIn = easeOut(span(p, B.cIn[0], B.cIn[1]));
      // A dolly-in that keeps accelerating, so it reads as falling into the dot
      const pushT = span(p, B.push[0], B.push[1]);
      const push = pushT * pushT;
      const aim = easeInOut(pushT);
      move(C, wide.x, wide.y + (1 - cIn) * (H - wide.y + 40), ` rotateX(${((1 - cIn) * -18).toFixed(2)}deg)`);
      C.style.visibility = cIn > 0 ? "visible" : "hidden";
      const zC = 1 + 1.8 * push;
      const dx = aim * (wide.w / 2 - rec[0]);
      const dy = aim * (wide.h / 2 - rec[1]);
      cCam.style.transform = `translate3d(${px(dx)},${px(dy)},0) scale(${zC.toFixed(4)})`;
      // Motion blur grows with the push and hides the footage going soft
      const blur = span(pushT, 0.25, 1) * 9;
      shot.style.filter = `grayscale(1) contrast(1.15)${blur > 0.05 ? ` blur(${blur.toFixed(2)}px)` : ""}`;
      const fk = easeOut(span(p, B.finder[0], B.finder[1]));
      finder.forEach((el) => (el.style.opacity = String(fk)));
      const inset = (1 - fk) * -28;
      corners.forEach((el) => (el.style.translate = `${el.dataset.corner.includes("l") ? inset : -inset}px ${el.dataset.corner.includes("t") ? inset : -inset}px`));
      if (pushT > 0) dot.setAttribute("data-steady", "");
      else dot.removeAttribute("data-steady");
      const code = timecode(Math.max(0, p - B.cIn[0]) * 160);
      if (tc.textContent !== code) tc.textContent = code;
      const ringK = span(p, B.ring[0], B.ring[1]);
      ring.style.opacity = ringK > 0 ? "1" : "0";
      ringStrokes.forEach((s) => (s.style.strokeDashoffset = String(1.05 * (1 - ringK))));
      const cutK = easeOut(span(p, B.cutIn[0], B.cutIn[1])) * (1 - span(pushT, 0, 0.3));
      move(
        cut,
        wide.w - insetW + Math.min(insetW * 0.22, W - wide.x - wide.w - 8) + (1 - cutK) * (W - wide.x - wide.w + insetW * 1.3),
        wide.h * 0.5,
        ` rotate(${((1 - cutK) * 10 + 2).toFixed(2)}deg)`
      );
      cut.style.visibility = cutK > 0 ? "visible" : "hidden";
      play(shot, cIn > 0 && pushT < 1);
      play(cutVideo, cutK > 0);

      // ---- the REC dot: a disc laid over the drawn one, then it floods the page ----
      const flood = easeInOut(span(p, B.flood[0], B.flood[1]));
      if (cIn >= 1 && p >= B.flood[0]) {
        const cx = wide.x + rec[0] + dx;
        const cy = wide.y + rec[1] + dy;
        const far = Math.max(Math.hypot(cx, cy), Math.hypot(W - cx, cy), Math.hypot(cx, H - cy), Math.hypot(W - cx, H - cy)) + 4;
        const rr = lerp(rec[2] * zC, far, flood);
        disc.style.width = `${rr * 2}px`;
        disc.style.height = `${rr * 2}px`;
        move(disc, cx - rr, cy - rr);
        disc.style.visibility = "visible";
      } else disc.style.visibility = "hidden";
      const oi = easeOut(span(p, B.outro[0], B.outro[1]));
      outro.style.opacity = String(oi);
      outro.style.transform = `translate3d(0,${((1 - oi) * 24).toFixed(1)}px,0)`;
      outro.style.visibility = oi > 0 ? "visible" : "hidden";
      // While the red is under the contact pill, the pill turns ink so it still shows
      const isRed = flood >= 0.6 && r.bottom > 70;
      if (isRed !== red) {
        red = isRed;
        if (red) document.documentElement.setAttribute("data-comic-red", "");
        else document.documentElement.removeAttribute("data-comic-red");
      }
      stage.dataset.red = flood >= 1 ? "true" : "false";

      // ---- the notes type themselves ----
      capRefs.current.forEach((el, i) => {
        const typed = typedRefs.current[i];
        if (!el || !typed) return;
        const [a, b] = B.cap[i];
        let t = span(p, a, b);
        if (i === 0) t = Math.max(t, span(intro, 0.55, 1));
        if ((i === 2 || i === 3) && grow < 1) t = 0;
        const text = CAPTIONS[i];
        const n = Math.round(text.length * t);
        if (typed.dataset.n !== String(n)) {
          typed.dataset.n = String(n);
          typed.textContent = text.slice(0, n);
        }
        typed.nextElementSibling.style.display = t > 0 && t < 1 ? "inline-block" : "none";
        el.style.visibility = t > 0 ? "visible" : "hidden";
      });

      const scene = p < B.aOut[1] ? "1" : p < B.cIn[0] ? "2" : "3";
      if (sceneRef.current.dataset.scene !== scene) {
        sceneRef.current.dataset.scene = scene;
        sceneRef.current.textContent = `Sc. 0${scene} / 03`;
      }
      hintRef.current.style.opacity = String(0.6 * span(intro, 0.8, 1) * (1 - span(p, 0.01, 0.05)));

      // Keep going while anything still moves; scroll and resize start it again
      if (intro < 1 || Math.abs(target - p) > 0.0002) raf = requestAnimationFrame(frame);
    };

    window.addEventListener("scroll", kick, { passive: true });
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", kick);
      document.documentElement.removeAttribute("data-comic-red");
    };
  }, []);

  const cap = (i) => (
    <p key={i} ref={(el) => (capRefs.current[i] = el)} className="comic-cap" style={{ visibility: "hidden" }}>
      <span className="sr-only">{CAPTIONS[i]}</span>
      <span className="comic-ghost" aria-hidden="true">
        {CAPTIONS[i]}
      </span>
      <span aria-hidden="true">
        <span ref={(el) => (typedRefs.current[i] = el)} />
        <i className="comic-caret" />
      </span>
    </p>
  );

  return (
    <section ref={trackRef} aria-label="Introduction" className="comic-track">
      <div ref={stageRef} className="comic-stage" data-red="false">
        {/* Panel I: the puppet, and the name in its sky */}
        <div ref={aRef} className="comic-panel" role="img" aria-label="Panel one: Priyanshu, as a felt puppet, waves hello">
          <div className="comic-frame comic-newsprint">
            <div data-cam className="absolute inset-0">
              <Puppet priority className="absolute" data-puppet="" />
            </div>
            <h1 data-title className="comic-title">
              <span className="sr-only">
                {person.name}: {home.headline.join(" ")}
              </span>
              <span aria-hidden="true">
                {Array.from(person.name.split(" ")[0]).map((c, i) => (
                  <span key={i} data-ch className="inline-block" style={{ opacity: 0 }}>
                    {c}
                  </span>
                ))}
              </span>
            </h1>
            <div data-felt className="comic-felt" aria-hidden="true" style={{ opacity: 0 }}>
              <Pencil mark="arrow" className="comic-draw absolute -left-[1.5em] top-[0.6em] w-[1.3em] -rotate-[40deg]" />
              <span className="crayon-note -rotate-6">me, in felt</span>
            </div>
          </div>
          <div data-hand className="comic-inset comic-newsprint" style={{ visibility: "hidden" }}>
            <Puppet className="absolute max-w-none" />
            <span className="crayon-note comic-note right-2 top-1">hi!</span>
          </div>
          {cap(0)}
          {cap(1)}
        </div>

        {/* Panel II: the face (starts life as a close-up beside panel I) */}
        <div ref={bRef} className="comic-panel z-[8]" role="img" aria-label="Panel two: a close-up of the puppet as the idea arrives" style={{ visibility: "hidden" }}>
          <div className="comic-frame comic-speed">
            <div data-cam className="absolute left-0 top-0">
              <Puppet className="h-full w-full" />
            </div>
          </div>
          {cap(2)}
          {cap(3)}
        </div>

        {/* Panel III: the footage through a viewfinder, with its REC dot */}
        <div ref={cRef} className="comic-panel z-[9]" role="img" aria-label="Panel three: an edit playing in a camera viewfinder, a red record dot in its corner" style={{ visibility: "hidden" }}>
          <div className="comic-frame">
            <div data-cam className="absolute inset-0">
              <video data-shot src={SHOT.loop} poster={SHOT.poster} muted loop playsInline preload="none" className="comic-img h-full w-full object-cover" />
              {["tl", "tr", "bl", "br"].map((c) => (
                <span key={c} data-finder data-corner={c} className={`comic-corner comic-corner-${c}`} style={{ opacity: 0 }} />
              ))}
              <span data-finder className="comic-finder-text" style={{ opacity: 0, right: `${(1 - REC.x) * 100 + 3.4}%`, top: `${REC.y * 100}%` }}>
                REC
              </span>
              <span data-finder data-tc className="comic-finder-text comic-tc" style={{ opacity: 0 }}>
                00:00:00:00
              </span>
              <span data-rec className="comic-rec" />
              <span data-ring className="absolute" style={{ opacity: 0 }}>
                <Pencil mark="circle" className="comic-draw absolute inset-0 h-full w-full" />
              </span>
            </div>
          </div>
          <div data-cut className="comic-inset" style={{ visibility: "hidden" }}>
            <video src={CUT.loop} poster={CUT.poster} muted loop playsInline preload="none" className="comic-img h-full w-full object-cover grayscale" />
            <span className="crayon-note comic-note bottom-1 left-2">cut.</span>
          </div>
          {cap(4)}
          {cap(5)}
        </div>

        <div ref={discRef} className="comic-disc" style={{ visibility: "hidden" }} />
        <div ref={outroRef} className="comic-outro" style={{ visibility: "hidden" }}>
          <p className="pencil-bold font-pencil uppercase leading-[0.95] text-[min(12vw,15svh)]">
            {home.poster[2]}
            <br />
            {home.poster[3]}
          </p>
          <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.2em] opacity-80 md:text-xs">
            {person.name} · {person.roleShort}
          </p>
        </div>

        <span ref={sceneRef} className="comic-scene" aria-hidden="true">
          Sc. 01 / 03
        </span>
        <span ref={hintRef} className="comic-hint" aria-hidden="true" style={{ opacity: 0 }}>
          scroll to play
        </span>
      </div>
    </section>
  );
};

export default Comic;
