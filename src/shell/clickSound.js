// The click a Contact button makes (the same short sound hypeliv.com plays).
// One shared element, made on first use, rewound on each press so quick presses all sound.
let audio = null;

export const playClick = () => {
  if (typeof Audio === "undefined") return;
  if (!audio) {
    audio = new Audio("/sounds/click.mp3");
    audio.preload = "auto";
    audio.volume = 0.6;
  }
  audio.currentTime = 0;
  // Blocked autoplay or a missing file shouldn't stop the scroll.
  audio.play().catch(() => {});
};
