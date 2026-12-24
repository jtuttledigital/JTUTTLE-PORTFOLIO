// lib/projects.ts
// Source of truth for all project tiles + expanded (ProjectExpanded) content.

export type ProjectLinks = {
  demo?: string;
  repo?: string;
  caseStudy?: string;
};

export type ProjectFact = {
  label: string;
  value: string;
};

export type ProjectMedia = {
  /** Path under /public (recommended) */
  src: string;
  alt: string;
  /** Small monospace caption that sits directly under the media */
  caption?: string;
  /** Layout hint for the media grid in ProjectExpanded */
  span?: "full" | "half";
  /** Only affects height (width always fills its column) */
  aspect?: "landscape" | "portrait";
  /** Native capture dimensions; keep portrait screenshots at their intended size. */
  width?: number;
  height?: number;
  displayWidth?: number;
};

export type Project = {
  slug: string;
  category: string;
  title: string;
  subtitle: string;
  tileImage: string;
  /** Preserve fine UI text and lines instead of applying lossy image compression. */
  preserveImageDetail?: boolean;
  /** If set, ProjectGrid renders this named component instead of tileImage/tileVideo */
  tileComponent?: "LogoCube";
  /** If set, ProjectExpanded renders this named component instead of heroImage/heroVideo */
  heroComponent?: "LogoCube";

  // Optional media sources
  heroImage?: string;
  heroWidth?: number;
  heroHeight?: number;
  tileVideoWebm?: string;
  tileVideoMp4?: string;
  heroVideoWebm?: string;
  heroVideoMp4?: string;
  heroMaxWidth?: "md" | "lg" | "xl" | "none";

  /** Intro paragraph shown at top of the right stream */
  description: string;

  /** Primary CTAs (rendered in left rail) */
  links?: ProjectLinks;

  /**
   * Optional “at a glance” facts, typically 4 items (Role / Team / Duration / Tools).
   * Rendered in the right stream as a 2→4 column grid.
   */
  facts?: ProjectFact[];

  /**
   * Media stack for the right stream.
   * - Use span="full" when you want the image to fill columns 2+3 together.
   * - Use aspect="portrait" when you want a taller card (same width, more height).
   */
  supportingMedia?: ProjectMedia[];

  /**
   * Deprecated (kept for backwards compatibility).
   * If provided, ProjectExpanded will treat these as half-width landscape media.
   */
  supportingImages?: string[];

  /** Optional closing text block (sources, reflection, next steps). */
  conclusion?: string;
};

export const projects: Project[] = [
  {
    slug: "field",
    category: "CYBERSECURITY",
    title: "HALO",
    subtitle: "A visual security monitor for investigating suspicious activity with AI agents.",
    tileImage: "/projects/halo/mark.svg",
    description:
      "How do you spot a change on a screen that’s always moving? I designed HALO around a ring of particles. Motion is normal. A change in shape signals risk. An analyst can follow the affected cluster from a department down to a single sign-in.\nIn this prototype, three simulated agents check the device, file activity and source address. They surface evidence for the analyst, who decides whether to block the session or keep monitoring.",
    links: { demo: "/halo.html" },
    facts: [
      { label: "ROLE", value: "Product Design / Visual Design / Interaction Design" },
      { label: "TEAM", value: "Independent, with AI-assisted development" },
      { label: "YEAR", value: "2026" },
      { label: "TOOLS", value: "JavaScript, Canvas 2D, SVG" },
    ],
  },
  {
    slug: "signal",
    category: "AI INTERACTION SYSTEM",
    title: "Signal",
    subtitle:
      "A continuous visual language for AI presence, attention, and response.",
    tileImage: "/projects/signal/current.png",
    heroImage: "/projects/signal/current.png",
    heroWidth: 2880,
    heroHeight: 1800,
    preserveImageDetail: true,
    heroMaxWidth: "none",

    description:
      "Signal explores how an AI assistant can communicate its state through one continuous visual form. The current demo pairs a quiet presence with typed conversation; the earlier captures below show the responding state and the controls used to study motion.",

    links: {
      demo: "https://signal-jet-omega.vercel.app/",
      caseStudy: "https://signal-jet-omega.vercel.app/about",
      repo: "https://github.com/jtuttledigital/signal",
    },

    facts: [
      { label: "ROLE", value: "Visual Design / Interaction Design / Prototyping" },
      { label: "TEAM", value: "Independent, with AI-assisted development" },
      { label: "DURATION", value: "2026" },
      { label: "TOOLS", value: "Next.js, React, TypeScript, Canvas 2D" },
    ],

    supportingMedia: [
      {
        src: "/projects/signal/mobile.png",
        alt: "Signal scripted conversation running in a 375-pixel mobile viewport",
        width: 750,
        height: 1624,
        displayWidth: 375,
        caption:
          "Earlier mobile capture: the responding trace sits above the typed conversation and interruption control, keeping the state visible during an exchange.",
        span: "half",
        aspect: "portrait",
      },
      {
        src: "/projects/signal/system.png",
        width: 2880,
        height: 2014,
        alt: "Signal motion review surface with controls for interaction states",
        caption:
          "Earlier system capture: state controls and oscillator settings put the reasoning trace beside the parameters used to refine it.",
        span: "full",
        aspect: "landscape",
      },
    ],

    conclusion: `
IMPLEMENTATION
The Canvas renderer is separate from the interaction controller, allowing observable events to drive the visual behavior. I directed the visual language and interaction design, using AI-assisted development to build and iterate on the prototype.
`.trim(),
  },

  {
    slug: "jt-cube",
    category: "3D / INTERACTION",
    title: "3D Object Interface Study",
    subtitle: "Exploring object-based UI, motion, and spatial interaction in the browser.",
    tileImage: "/projects/brand-designer/zip_2400x1350.png",
    tileComponent: "LogoCube",
    heroComponent: "LogoCube",

    description:
      "This project explores how simple UI elements can be extended into three-dimensional space. Using Three.js within a Next.js environment, the system focuses on motion, lighting, and spatial behavior as core interaction primitives.\n\nRather than treating 3D as a visual layer, the goal was to explore how object-based interfaces could introduce new forms of interaction, presence, and feedback within modern web applications.",

    facts: [
      { label: "ROLE", value: "Product Design + Prototyping" },
      { label: "TEAM", value: "Solo" },
      { label: "DURATION", value: "2025" },
      { label: "TOOLS", value: "Three.js, React, Next.js, Canvas API" },
    ],

    links: {
      repo: "https://github.com/jtuttledigital/jt-cube",
    },

    conclusion: `
THE BRIEF
The goal was to explore how a simple geometric form could function as an interactive UI element when given depth, motion, and lighting. The focus was on maintaining clarity while introducing a sense of physicality and responsiveness.

—

ITERATION NOTES
Early iterations explored basic geometry and motion behavior before refining lighting and rendering to improve clarity and depth. Moving to Three.js enabled more consistent spatial behavior and interaction control.

—

TECHNICAL DECISIONS
• Use of physically-based rendering to create consistent lighting and material response
• Real-time rotation and motion to explore continuous interaction states
• Lightweight implementation within a React/Next.js environment

—

OUTCOME
The cube now works as a reusable brand interaction pattern in the portfolio: lightweight, legible, and consistent across tile and hero contexts.
`.trim(),
  },

  {
    slug: "dot-grid",
    category: "SPATIAL UI SYSTEM",
    title: "3D Dot Grid Interface System",
    subtitle:
      "A spatial UI system exploring depth, motion, and hierarchy for AI interfaces.",
    tileImage: "/projects/dot-grid/MAI-dots.mp4.png",

    tileVideoMp4: "/projects/dot-grid/MAI-dots.mp4",
    heroVideoMp4: "/projects/dot-grid/MAI-dots.mp4",
    heroImage: "/projects/dot-grid/MAI-dots.mp4.png",

    description:
      "This project explores how a layered 3D dot grid can function as a product-facing interface system. Rather than treating motion as decoration, the system uses depth, perspective, and cursor-driven interaction to create hierarchy, responsiveness, and spatial clarity.\n\nThe goal was to test how subtle motion and layered structure can support modern AI interfaces - adding atmosphere and depth without introducing visual noise or distraction.",

    facts: [
      { label: "ROLE", value: "Product Design + Prototyping" },
      { label: "TEAM", value: "Solo" },
      { label: "DURATION", value: "2025" },
      { label: "TOOLS", value: "Next.js, React, TypeScript, Framer Motion" },
    ],

    links: {
      demo: "https://dot-grid-eight.vercel.app",
      repo: "https://github.com/jtuttledigital/dot-grid",
    },

    conclusion: `
INTERACTION MODEL
Interaction is intentionally restrained. Dots respond to cursor movement as a subtle field, creating a sense of depth and motion that feels ambient rather than reactive.

The system was applied to a concept redesign of Microsoft MAI Playground to explore how this visual language could support AI-focused interfaces.

—

GOALS
• Create spatial depth without visual noise
• Use motion as a structural layer, not decoration
• Keep interactions subtle and product-friendly
• Explore spatial UI as a foundation for AI interfaces
`.trim(),
  },

  {
    slug: "brand-designer",
    category: "AI PRODUCT TOOL",
    title: "Brand Designer",
    subtitle: "A workspace for testing brand identities in context.",
    tileImage: "/projects/brand-designer/space.webp",
    heroImage: "/projects/brand-designer/space.webp",
    heroWidth: 2880,
    heroHeight: 1840,
    preserveImageDetail: true,
    heroMaxWidth: "none",

    description:
      "A color can look great as a swatch and get lost on a button. I designed and built Brand Designer so I could judge type, color, and imagery together on a campaign board as I worked.",

    links: {
      demo: "https://brand-designer-three.vercel.app",
    },

    facts: [
      { label: "ROLE", value: "Designer / Builder" },
      { label: "TEAM", value: "Solo" },
      { label: "DURATION", value: "2024–Present" },
      { label: "TOOLS", value: "Next.js, Tailwind, AI APIs" },
    ],

    supportingMedia: [
      {
        src: "/projects/brand-designer/type.webp",
        alt: "Headland set in Gabarito and Hanken Grotesk at display, headline, and body sizes",
        width: 2880,
        height: 1180,
        caption: "For Headland, a fictional coastal retreat, I tried the name at three sizes. Gabarito carries the name and headlines. Hanken Grotesk handles the smaller copy.",
        span: "full",
      },
      {
        src: "/projects/brand-designer/palette.webp",
        alt: "Applied workspace with a locked peach swatch, warm white, and deep green",
        width: 2880,
        height: 1042,
        caption: "The peach button echoes the morning sky in the photograph. Locking that swatch keeps it in place when the other colors shuffle.",
        span: "full",
      },
      {
        src: "/projects/brand-designer/handoff.webp",
        alt: "Headland PDF board with the headline Stay a little longer beside a misty sea stack, with color and type specifications below",
        width: 2304,
        height: 1483,
        caption: "The exported PDF pairs the finished campaign with the exact colors, typefaces, and weights used to make it.",
        span: "full",
      },
    ],

    conclusion: `
DESIGNING FOR COMPARISON
I wanted to keep the parts of a direction that were working while trying alternatives. Designers can lock a color, preview a new type pairing before applying it, or swap the photograph without rewriting the campaign. I included nine images across Nature, Space, and Urban so the first board is ready to judge. Designers can also upload their own artwork or ask AI to generate a background.

HANDOFF
The same choices drive the preview and the export. One ZIP gives the team a PDF for review, the selected artwork, and the values a developer can use in JSON, CSS, and Tailwind.
`.trim(),
  },

  {
    slug: "alto-moving",
    category: "PRODUCT SYSTEM",
    title: "Alto Moving",
    subtitle: "End-to-end product system including brand, website, estimation tools, and automation.",
    tileImage: "/projects/alto/alto-tile.png",

    // Expanded hero
    heroImage: "/projects/alto/alto-tile.png",

    description:
      "Built the brand identity and digital product ecosystem for a local moving startup — spanning visual identity, a conversion-focused website, an interactive cost estimator, and lightweight automation systems.",

    // NOTE: caseStudy = website, demo = estimator (keeps existing CTA rendering unchanged)
    links: {
      caseStudy: "https://www.altomoving.com",
      demo: "https://alto-estimator.vercel.app",
    },

    facts: [
      { label: "ROLE", value: "Product Designer / Visual Designer / Front-End" },
      { label: "TEAM", value: "Solo" },
      { label: "DURATION", value: "2020–2025" },
      { label: "TOOLS", value: "Figma, Webflow, JS, Automation" },
    ],

    supportingMedia: [
      {
        src: "/projects/alto/logo-mark_2400x1350.png",
        alt: "Alto Moving — logo mark and favicon variants",
        caption:
          "Market-attuned identity optimized for legibility across trucks, hats, decals, and mobile.",
        span: "full",
        aspect: "landscape",
      },
      {
        src: "/projects/alto/home_2400x1350.png",
        alt: "Alto Moving — homepage",
        caption: "Conversion-focused homepage structured around clarity and trust.",
        span: "full",
        aspect: "landscape",
      },
      {
        src: "/projects/alto/mobile_1500x2000.png",
        alt: "Alto Moving — mobile layouts",
        caption: "Mobile-first layout and service hierarchy for fast decision-making.",
        span: "full",
        aspect: "portrait",
      },
      {
        src: "/projects/alto/estimator-input_2400x1350.png",
        alt: "Alto Estimator — input flow",
        caption:
          "Interactive estimator designed to reduce quoting friction and qualify leads.",
        span: "full",
        aspect: "landscape",
      },
      {
        src: "/projects/alto/estimator-result_2400x1350.png",
        alt: "Alto Estimator — results screen",
        caption:
          "Results and next steps: pricing expectations before contact to improve lead quality.",
        span: "full",
        aspect: "landscape",
      },
      {
        src: "/projects/alto/pipeline_2400x1350.png",
        alt: "Alto Moving — content automation pipeline",
        caption: "Modular pipeline: idea → script → voice → video → review → schedule.",
        span: "full",
        aspect: "landscape",
      },
    ],

    conclusion: `
BRAND SYSTEM
Designed a market-attuned identity optimized for clarity, legibility, and small-scale reproduction across trucks, hats, decals, and mobile screens. The identity acted as a credibility multiplier, helping the business feel more established than its size and driving strong internal adoption.

—

WEBSITE
Designed and built a conversion-focused marketing site structured around service clarity and fast decision-making. Emphasis on mobile-first layout, clean hierarchy, and practical trust signals.

—

ESTIMATOR APP
Designed an interactive cost estimator to qualify leads and set pricing expectations before contact. Reduced back-and-forth quoting, improved lead quality, and supported modular pricing logic.

—

AUTOMATION
Built a lightweight content automation pipeline using AI tools with a human review step to support ongoing brand presence:
Idea → Script → Voice → Video → Review → Schedule

—

OUTCOME
• Reached profitability  
• Generated consistent inbound leads  
• Reduced manual operational overhead  

—

WHAT THIS DEMONSTRATES
• End-to-end product ownership  
• Market-driven visual design  
• UI/UX + front-end implementation  
• Systems thinking
`.trim(),
  },

  {
    slug: "bing",
  category: "PRODUCT SYSTEMS",
  title: "Bing Homepage Motion System",
  subtitle: "Motion and media system supporting interactive homepage experiences at Microsoft.",
  tileImage: "/projects/bing/poster.png",

  tileVideoWebm: "/projects/bing/northern-lights-loop.webm",
  tileVideoMp4: "/projects/bing/northern-lights-loop.mp4",

  heroVideoWebm: "/projects/bing/northern-lights-loop.webm",
  heroVideoMp4: "/projects/bing/northern-lights-loop.mp4",

  heroImage: "/projects/bing/poster.png",

  heroMaxWidth: "md",

  description:
    "Prototyped a seamless looping video approach for Bing’s homepage at Microsoft (DIS), establishing a repeatable workflow that balanced premium visual quality with strict web performance constraints.",

  facts: [
    { label: "ROLE", value: "Visual / Motion Designer" },
    { label: "TEAM", value: "Media Acquisitions Digital Studio (DIS)" },
    { label: "DURATION", value: "Early HTML5 era (approx. 2009–2010)" },
    { label: "TOOLS", value: "After Effects, Photoshop" },
  ],

  // supportingMedia: [
  //   {
  //     src: "/projects/bing/tile.jpg",
  //     alt: "Bing — still frame from looping homepage video",
  //     caption:
  //       "Representative homepage loop (Northern Lights). Additional examples will be added as archives are recovered.",
  //     span: "full",
  //     aspect: "landscape",
  //   },
  // ],

  conclusion: `
OVERVIEW
At Microsoft’s Media Acquisitions Digital Studio (DIS), I prototyped and productionized a seamless looping-video approach for Bing’s homepage. The objective was to introduce motion without visible start/stop seams while keeping assets small enough for reliable web delivery.

—

PROBLEM
Bing wanted homepage motion that could be produced repeatedly (across many daily visuals) with consistent quality and predictable performance. Standard video playback created obvious loop seams and inconsistent results.

—

APPROACH
• Chose loop-friendly footage and edit points to hide repetition  
• Used crossfade / blend techniques to return clips into themselves  
• Built After Effects templates + export presets to standardize output  
• Defined delivery specs to keep playback smooth and file sizes controlled  

—

OUTCOME
• The prototype validated the approach and enabled broader adoption  
• DIS became a primary production partner for Bing homepage motion loops  
• Templates and export specs were reused as internal reference standards  
• Example work was featured in a Microsoft company-wide presentation  

—

WHAT THIS DEMONSTRATES
• Systems thinking applied to motion design  
• Shipping under performance and platform constraints  
• Repeatable production workflows (templates, specs, standards)
`.trim(),
  },
];
