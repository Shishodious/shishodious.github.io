// Who this is and what's on offer, as plain data with no React in it. The
// registry builds each world from these entries, and the build-time page
// snapshots (src/seo/snapshot.js) read the same copy, so what crawlers and AI
// assistants see always matches the live pages.

export const person = {
  name: "Priyanshu Shishodia",
  role: "Video editor, designer and full-stack developer",
  roleShort: "Editor · Designer · Developer",
  email: "priyanshushishodia008@gmail.com",
  links: {
    linkedin: "https://www.linkedin.com/in/priyanshu-shishodia",
    github: "https://github.com/Shishodious",
    instagram: "https://www.instagram.com/pryyshuu/",
  },
};

// The hero headline, as the blocks it's set in around the puppet.
const poster = ["I create", "and edit.", "Your brand grows.", "Simple."];

// The home page's copy. `marks` are phrases of the statement the red pencil
// goes over; each has to appear in it word for word. A `faq` entry with a
// `service` only shows while that service does.
export const home = {
  title: "Priyanshu Shishodia — Video Editor, Designer & Developer",
  description:
    "Priyanshu Shishodia — video editing, content creation, brand websites and full-stack products, one person start to finish.",
  poster,
  headline: [`${poster[0]} ${poster[1]}`, poster[2], poster[3]],
  statement:
    "I edit videos that hold attention past the first second, build brand sites that feel like the brand, and ship products end to end. One person, start to finish.",
  marks: [
    { text: "past the first second", mark: "underline" },
    { text: "feel like the brand", mark: "circle" },
    { text: "end to end.", mark: "underline" },
  ],
  faq: [
    {
      q: "Are you taking work?",
      a: "Yes. Freelance edits, collabs and full-time roles, on-site or remote.",
    },
    {
      q: "What do you cut in?",
      a: "CapCut, DaVinci Resolve, After Effects and Premiere Pro.",
      service: "video",
    },
    {
      q: "Can my team edit the site after?",
      a: "Yes. It comes wired to a CMS your team can edit, plus a walkthrough at handover.",
      service: "brand",
    },
    {
      q: "Will people find it?",
      a: "SEO and AEO are part of the build, from the first line of code to the reports after launch. I don't promise rankings.",
      service: "brand",
    },
    {
      q: "Have you shipped a real product?",
      a: "Momentum, an AI marketing engine built at Hypeliv. A plain-language brief goes in, finished posts come out and publish themselves.",
      service: "apps",
    },
  ],
};

/**
 * One entry per service, in display order.
 * - slug:     route segment and the data-world key in src/worlds.css
 * - word:     short label for the nav pill and page openers
 * - door:     the option's full label on the home page
 * - tagline:  one-line summary, also the page's meta description
 * - heroTone: optional tone the nav borrows while it floats over the hero
 */
export const catalog = [
  {
    slug: "video",
    name: "Video Editing",
    word: "Video",
    door: "edit and create content?",
    tagline: "Edits and short-form content that hold attention past the first second.",
    heroTone: "paper",
  },
  {
    slug: "brand",
    name: "Brand Websites",
    word: "Brand",
    door: "increase your brand's presence?",
    tagline: "Sites that feel like the brand before anyone reads a word.",
  },
  {
    slug: "apps",
    name: "Apps & Products",
    word: "Products",
    door: "develop a custom product?",
    tagline: "Full-stack products and AI systems, from first commit to production.",
  },
];

export const catalogEntry = (slug) => catalog.find((s) => s.slug === slug);
