export type ProjectImage = {
  src: string;
  alt: string;
  caption: string;
};

export type Project = {
  slug: string;
  number: string;
  title: string;
  category: string;
  summary: string;
  contribution: string;
  url: string;
  technologies: string[];
  techNote: string;
  previewVideo?: string;
  previewPoster?: string;
  images: ProjectImage[];
  overview: string;
  objective: string;
  designApproach: string;
  developmentApproach: string;
  challenges: string;
};

export const projects: Project[] = [
  {
    slug: "neargrow-ads",
    number: "01",
    title: "NearGrow Ads",
    category: "Agency website",
    summary:
      "A digital presence for a New Delhi marketing practice — brand line, services, and a way to start a conversation.",
    contribution: "Designed and developed the website.",
    url: "https://www.neargrowads.com/",
    technologies: ["React", "Vite"],
    techNote:
      "The production page loads a React vendor chunk and is built with Vite. That is the stack listed here.",
    images: [
      {
        src: "/work/neargrow-ads-hero.jpg",
        alt: "NearGrow Ads homepage with a light layout, green accent, and the headline about smarter digital marketing.",
        caption: "Live homepage — opening view.",
      },
      {
        src: "/work/neargrow-ads-detail.jpg",
        alt: "Further down the NearGrow Ads homepage, showing more of the agency page.",
        caption: "Live homepage — further down the page.",
      },
    ],
    overview:
      "NearGrow Ads describes itself as a digital marketing and AI automation agency based in India and working across markets. The brand line published on the site is “People · Ideas · Growth”, with the longer slogan “Building Brands Together”. Services named on the homepage include Google Business Profile, international and multi-location SEO, advertising, social, website development, content, AI automation, and consultation.",
    objective:
      "Build a business website where the brand idea and the list of services feel like one system — not a logo dropped onto a generic services template.",
    designApproach:
      "The live site is bright and structured: near-black type on white, a green accent, Plus Jakarta Sans for reading, and a mono face for small technical labels. The opening screen leads with the offer and a consultation action. Further down, the People / Ideas / Growth triad and a numbered service list carry the same voice. A session theme switch is part of the published interface.",
    developmentApproach:
      "I designed and developed the website. The shipped frontend is React, bundled with Vite. This page is about that website — its structure, its visual system, and the relationship between the brand line and the pages — not about campaign performance. I am not attaching client results or ratings to my contribution.",
    challenges:
      "Agency homepages tend to become a grid of identical service cards. The more interesting problem was letting “People, Ideas, Growth” stay readable while eight services remain findable. Holding those two scales — a short brand idea, then a clear index of work — was the lesson I took from building it.",
  },
  {
    slug: "krishna-tracers",
    number: "02",
    title: "Krishna Tracer",
    category: "Business website",
    summary:
      "A storefront site for a heritage bridal and festive shop in Tilak Nagar, New Delhi, serving since 1955.",
    contribution: "Designed and developed the website.",
    url: "https://krishna-tracers.vercel.app/",
    technologies: ["Vite"],
    techNote:
      "The public site ships as a Vite-built frontend. No other libraries are listed here unless they are visible in that build.",
    images: [
      {
        src: "/work/krishna-tracers-hero.jpg",
        alt: "Krishna Tracer homepage with a cream layout, the shop name, Tilak Nagar, and a wedding thali photograph.",
        caption: "Live homepage — opening view.",
      },
      {
        src: "/work/krishna-tracers-detail.jpg",
        alt: "Lower section of the Krishna Tracer homepage showing store navigation and content below the hero.",
        caption: "Live homepage — further down the page.",
      },
    ],
    overview:
      "Krishna Tracer presents itself as a Tilak Nagar shop for wedding essentials, divine shringaar, designer lace, latkans, festive décor, and art and craft. The site gives the address in Central Market, opening hours, a way to get directions, and WhatsApp as the path for enquiries — including sending a photo of a design.",
    objective:
      "Give the shop a public website that states who they are, what they keep, where they are, and how to ask a question — without turning a neighbourhood store into a generic catalogue.",
    designApproach:
      "The published design is warm and editorial: a cream page, dark brown type, and a serif display face beside a modern sans. Large quiet headlines sit with photographs of the goods. Categories — Wedding Essentials, Bhagwan Ji Shringaar, Laces & Latkans, Festive Décor, Art & Craft — are easy to scan. The year 1955 and Tilak Nagar stay visible so the place stays specific.",
    developmentApproach:
      "I designed and developed the website as a custom Vite frontend: page structure, visual styling, and the flows a visitor actually uses — browse the store, read the story, visit details, or open WhatsApp with a message they can still edit. This case study does not invent a second team or a stack beyond that public build.",
    challenges:
      "The useful tension was hierarchy. A heritage shop has many small categories, and any of them can be the reason someone writes. The page has to introduce the tradition and still make ‘ask the store’ obvious. Working through that — story, categories, then a direct enquiry — was the part I learned the most from.",
  },
  {
    slug: "tapgrow",
    number: "03",
    title: "TapGrow",
    category: "Digital product",
    summary:
      "A local business growth planner: assess a setup, see priorities, and follow a step-by-step marketing plan in the browser.",
    contribution: "Designed and developed the website.",
    url: "https://tap-grow.vercel.app/",
    technologies: ["Vite", "TypeScript"],
    techNote:
      "Vite is confirmed from the shipped build. The product’s own page says recommendations are produced with deterministic TypeScript logic. Nothing else is inferred.",
    images: [
      {
        src: "/work/tapgrow-hero.jpg",
        alt: "TapGrow homepage with the line Make Your Business Growth More Intentional and a sample marketing readiness panel.",
        caption: "Live homepage — product introduction.",
      },
      {
        src: "/work/tapgrow-detail.jpg",
        alt: "TapGrow page section below the hero, continuing the planner interface.",
        caption: "Live homepage — further down the page.",
      },
    ],
    overview:
      "TapGrow is presented as a free local-business growth planner — the line on the site is “Plan • Improve • Grow”. A visitor can start an assessment with no account and no email. The published flow is three steps: assess the business, discover priorities, and follow an action plan. The site says answers stay in the browser’s local storage, and it labels the growth chart on the homepage as sample data.",
    objective:
      "Make a planning product understandable in one screen: what it does, that it is free, that it does not ask for an account, and how to begin.",
    designApproach:
      "The interface is a calm product layout in Plus Jakarta Sans, with a pale ground and a clear primary action. A sample workspace sits beside the introduction so the planner feels concrete, while the page itself marks that preview as illustrative. Light and dark themes are both supported; the choice is remembered in the browser.",
    developmentApproach:
      "I designed and developed the website. The public build is a Vite frontend. On the site, recommendation logic is described as transparent TypeScript rather than an opaque model. I am not claiming rankings, revenue, or other business results — the product page itself says it does not guarantee search positions.",
    challenges:
      "A planner is easy to overdecorate until it looks like a dashboard of made-up success. The work was keeping the first view honest: a promise, a way to start, and a sample that is labeled as a sample. Organising assess → priorities → plan so a busy owner can see the shape of it was the main design problem.",
  },
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function getNeighbors(slug: string) {
  const index = projects.findIndex((project) => project.slug === slug);
  if (index < 0) return { prev: null, next: null };
  return {
    prev: index > 0 ? projects[index - 1] : null,
    next: index < projects.length - 1 ? projects[index + 1] : null,
  };
}
