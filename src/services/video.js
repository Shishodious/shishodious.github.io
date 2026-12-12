// Content for the Video Editing world: a deck of numbered full-screen panels.
// Draft copy: edit freely, the chapters only render what's here.
//
// Adding your videos: put the file in public/media/ and fill in the entry, e.g.
//   { id: "reel-01", title: "Client — Campaign", src: "/media/reel-01.mp4", poster: "/media/reel-01.jpg" }
// `poster` is optional. An entry with `src: null` shows a film-leader placeholder.
// Compress first (H.264 .mp4, 1080p, a few MB per 10 s): they all ship with the
// site, though each only downloads when its panel comes on screen.

// One of the edits in public/video, by file name. `preview` is the small silent
// loop the hero plays inline (8 s, 480px wide, in public/media/previews).
const clip = (id, title) => ({
  id,
  title,
  src: `/media/${id}.mp4`,
  poster: `/media/${id}.jpg`,
  preview: `/media/previews/${id}.mp4`,
});

// The opening panel: a hello with a playing reel, then a short story with a
// clip of the work tucked in after each phrase. Strings are text, `clip`s sit inline.
export const hero = {
  greeting: "Hi, nice to meet you. I'm Priyanshu",
  reel: { ...clip("i-hate-creating-content", "I Hate Creating Content"), ratio: "16 / 9" },
  story: [
    "I got into editing through my own projects",
    clip("game-to-bike", "Game to Bike"),
    "and ended up falling in love with making things move.",
    clip("office-thorfinn", "Office × Thorfinn"),
    "These days I cut life crossovers,",
    clip("almighty-push", "Gym × Akatsuki"),
    "gym edits",
    clip("gym-car-wheel", "Gym × Car Wheel"),
    "and everything in between.",
    clip("office-clones", "Office Clones"),
  ],
};

export const about = {
  title: ["A little", "about me"],
  body: "Hi, I'm Priyanshu. I edit video that holds attention past the first second: clean cuts, considered colour, and pacing built around the story you're telling.",
  reel: { ...clip("i-hate-creating-content", "I Hate Creating Content"), ratio: "16 / 9", length: "0:39" },
};

export const skills = {
  title: ["Skills &", "expertise"],
  tools: ["CapCut", "DaVinci Resolve", "After Effects", "Premiere Pro"],
  styles: [
    "Short-form & social",
    "Content creation",
    "Ads & promos",
    "Podcasts & talking heads",
    "Corporate & brand films",
    "Documentary",
    "Music videos",
  ],
};

// Rows of three vertical (9:16) videos, shown before the wide edits. Empty for
// now; add rows like
//   { title: "Shorts", tone: "ash", reels: [{ id, title, src }, { ... }, { ... }] }
// and the panel numbering on the page follows.
export const reelPanels = [];

// Landscape edits, together in the Work grid in this order (each opens in a
// player). `ratio` is the file's width / height, so the player crops nothing.
export const work = {
  title: "My work",
  edits: [
    {
      id: "carve-edit",
      title: "Carve Edit",
      length: "0:25",
      ratio: "16 / 9",
      src: "/media/carve-edit.mp4",
      poster: "/media/carve-edit.jpg",
    },
    {
      id: "bike-labyrinth",
      title: "Bike Labyrinth",
      length: "0:17",
      ratio: "1080 / 516",
      src: "/media/bike-labyrinth.mp4",
      poster: "/media/bike-labyrinth.jpg",
    },
    {
      id: "carve-reel",
      title: "Carve",
      length: "0:13",
      ratio: "16 / 9",
      src: "/media/carve-reel.mp4",
      poster: "/media/carve-reel.jpg",
    },
    {
      id: "i-hate-creating-content",
      title: "I Hate Creating Content",
      length: "0:39",
      ratio: "16 / 9",
      src: "/media/i-hate-creating-content.mp4",
      poster: "/media/i-hate-creating-content.jpg",
    },
    {
      id: "akgec",
      title: "FC AKGEC",
      length: "0:46",
      ratio: "4 / 3",
      tone: "bone",
      src: "/media/akgec.mp4",
      poster: "/media/akgec.jpg",
    },
    {
      id: "office-thorfinn",
      title: "Office × Thorfinn",
      length: "0:33",
      ratio: "1920 / 824",
      src: "/media/office-thorfinn.mp4",
      poster: "/media/office-thorfinn.jpg",
    },
    {
      id: "almighty-push",
      title: "Gym × Akatsuki",
      length: "0:15",
      ratio: "16 / 9",
      src: "/media/almighty-push.mp4",
      poster: "/media/almighty-push.jpg",
    },
    {
      id: "office-clones",
      title: "Office Clones",
      length: "0:21",
      ratio: "16 / 9",
      src: "/media/office-clones.mp4",
      poster: "/media/office-clones.jpg",
    },
    {
      id: "game-to-bike",
      title: "Game to Bike",
      length: "0:17",
      ratio: "16 / 9",
      tone: "bone",
      src: "/media/game-to-bike.mp4",
      poster: "/media/game-to-bike.jpg",
    },
    {
      id: "gym-car-wheel",
      title: "Gym × Car Wheel",
      length: "0:08",
      ratio: "16 / 9",
      tone: "bone",
      src: "/media/gym-car-wheel.mp4",
      poster: "/media/gym-car-wheel.jpg",
    },
  ],
};
