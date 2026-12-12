// Content for the Brand Websites world — styled after a film's press kit:
// a credits block, work shown as framed artefacts, and what's on offer.
// Draft copy: edit freely, the chapters only render what's here.

import crewUp from "../assets/sites/crew-up.jpg";
import momentum from "../assets/sites/momentum-site.jpg";
import glamcy from "../assets/sites/glamcy.jpg";
import investorsHome from "../assets/sites/investors-home.jpg";
import applauseReality from "../assets/sites/applause-reality.jpg";
import skillUpBootcamp from "../assets/sites/skill-up-bootcamp.jpg";
import kikiLaserSpa from "../assets/sites/kiki-laser-spa.jpg";
import lathamGateway from "../assets/sites/latham-gateway.jpg";
import lathamSenior from "../assets/sites/latham-senior.jpg";
import hashes from "../assets/sites/hashes.json";

export const credits = {
  title: "Brand Sites",
  rows: [
    { label: "Directed by", value: ["Priyanshu Shishodia"] },
    { label: "Format", value: ["Strategy · Design · Build"] },
    { label: "Starring", value: ["Your brand", "Your story", "Your customers"] },
  ],
};

export const headline = {
  before: "A site that feels like",
  circled: "the brand",
  after: "before anyone reads a word.",
};

// Press-kit style pull quotes. These are principles, not reviews.
export const pulls = [
  { source: "The brief", quote: "Unmistakably yours, not a template" },
  { source: "The build", quote: "Fast, accessible, easy to edit" },
];

export const offerings = [
  {
    title: "Standout landing pages",
    body: "Advanced hero sections and landing pages, with motion and 3D where they help tell your story.",
  },
  {
    title: "Up to 5 pages",
    body: "Every page designed to match, so the whole site looks and feels like one brand.",
  },
  {
    title: "SEO & AEO",
    body: "Set up so people can find you on Google, and AI assistants can understand and quote you.",
  },
  {
    title: "Easy-to-edit CMS",
    body: "Change text, images and posts yourself, whenever you like. No developer needed.",
  },
  {
    title: "Domain support",
    body: "Help choosing your domain name, connecting it and getting the site live on it.",
  },
  {
    title: "One month of support",
    body: "Fixes, small changes and answers to your questions for a full month after handover.",
  },
];

// SEO and AEO. Tools and techniques only: no promises about rankings.
export const seo = {
  title: ["Found on Google.", "Cited by AI."],
  intro:
    "SEO and AEO are handled end to end, from the first line of code to the reports after launch. Nothing to bolt on later, and no extra agency to brief.",
  groups: [
    {
      title: "Technical SEO",
      body: "A site search engines can crawl, understand and load fast, on every device.",
      items: ["XML sitemap", "Robots.txt", "Canonical tags", "Redirects", "Core Web Vitals", "Mobile-first", "Image optimisation"],
    },
    {
      title: "On-page SEO",
      body: "Every page built around a real search, in the words your customers actually use.",
      items: ["Keyword research", "Titles & meta", "Heading structure", "Internal linking", "Alt text", "Open Graph images"],
    },
    {
      title: "AEO",
      body: "Answer engine optimisation: making your brand easy for ChatGPT, Perplexity and Google's AI Overviews to understand and quote.",
      items: ["JSON-LD schema", "FAQ content", "llms.txt", "AI crawler access", "Answer-first copy", "Brand & entity signals"],
    },
    {
      title: "Analytics & tracking",
      body: "Search Console shows how people find you, GA4 what they do next, a Meta Pixel which ads pay off, and Clarity's heatmaps and session recordings where they get stuck.",
      items: ["Google Search Console", "Google Analytics 4", "Google Tag Manager", "Meta Pixel", "Microsoft Clarity", "Bing Webmaster Tools", "Conversion events"],
    },
  ],
};

/**
 * Brand work, shown as framed artefacts. `src` is a screenshot; entries
 * without one (client work under NDA) render as a sealed card instead.
 * Add new builds here: { id, title, client, year, role, stack, src, hash, link }.
 * `hash` is the blur shown while `src` loads: run `npm run blurhash` after
 * adding or replacing a screenshot.
 */
export const work = [
  {
    id: "crew-up",
    title: "Crew Up",
    client: "Event crew app",
    year: "2026",
    role: "Design + build",
    stack: ["Next.js", "GSAP", "Lenis"],
    src: crewUp,
    hash: hashes["crew-up"],
    link: "https://crewup.live/",
  },
  {
    id: "momentum",
    title: "Momentum",
    client: "AI content engine",
    year: "2026",
    role: "Design + build",
    stack: ["Next.js", "Three.js", "Sanity"],
    src: momentum,
    hash: hashes["momentum-site"],
    link: "https://momentum.hypeliv.com/",
  },
  {
    id: "glamcy",
    title: "Glamcy",
    client: "D2C brand",
    year: "2026",
    role: "3D web + build",
    stack: ["Next.js", "Three.js", "GSAP"],
    src: glamcy,
    hash: hashes["glamcy"],
    link: "https://glamcy.in/",
  },
  {
    id: "latham-senior-community",
    title: "Latham Senior Community",
    client: "Senior care",
    year: "2026",
    role: "Design + build",
    stack: ["Next.js", "Tailwind"],
    src: lathamSenior,
    hash: hashes["latham-senior"],
    link: "https://latham-senior-community-senior-community-center.up.railway.app/",
  },
  {
    id: "investors-home-realtors",
    title: "Investors Home Realtors",
    client: "Real estate",
    year: "2026",
    role: "Design + build",
    stack: ["Next.js", "Three.js", "Resend"],
    src: investorsHome,
    hash: hashes["investors-home"],
    link: "https://investorshomerealtors.in/",
  },
  {
    id: "applause-reality",
    title: "Applause Reality",
    client: "Real estate",
    year: "2026",
    role: "Rebuild off Wix + CMS",
    stack: ["Next.js", "Sanity", "Lenis"],
    src: applauseReality,
    hash: hashes["applause-reality"],
    link: "https://www.applausereality.com/",
  },
  {
    id: "skill-up-bootcamp",
    title: "Skill-Up Bootcamp",
    client: "Education",
    year: "2026",
    role: "Design + build",
    stack: ["Next.js", "Resend"],
    src: skillUpBootcamp,
    hash: hashes["skill-up-bootcamp"],
    link: "https://bootcamp.hypeliv.com/",
  },
  {
    id: "kikis-laser-spa",
    title: "Kiki's Laser Spa",
    client: "Beauty & wellness",
    year: "2025",
    role: "Design + build",
    stack: ["React", "Vite"],
    src: kikiLaserSpa,
    hash: hashes["kiki-laser-spa"],
    link: "https://kiki-lazer.vercel.app/",
  },
  {
    id: "latham-gateway",
    title: "Latham Gateway",
    client: "Healthcare",
    year: "2026",
    role: "Design + build + CMS",
    stack: ["React", "Three.js", "Sanity"],
    src: lathamGateway,
    hash: hashes["latham-gateway"],
    link: "https://latham-gateway.vercel.app/",
  },
];
