// Everything shown on the About Us page (/about).
// Admin edits it at /admin/about; it is saved as JSON in the Setting table
// under ABOUT_CONTENT_KEY. The defaults below are the original page text, so
// the page looks the same until the admin changes something.
// Rule: a field saved empty is hidden on the public page (it does NOT fall
// back to the default). Only fields that were never saved use the default.

export const ABOUT_CONTENT_KEY = "about_page_content";

export interface AboutValueItem {
  num: string;
  tag: string;
  title: string;
  subtitle: string;
  desc: string;
}

export interface AboutContent {
  seo: {
    title: string;
    description: string;
  };
  hero: {
    show: boolean;
    image: string;
    imageAlt: string;
    tagline: string;
    title: string;
    subtitle: string;
  };
  heritage: {
    show: boolean;
    badge: string;
    headingStart: string;
    headingHighlight: string;
    headingEnd: string;
    paragraph: string;
    licence: string;
    location: string;
    card1Label: string;
    card1Value: string;
    card1Caption: string;
    card1Areas: string;
    card1Link: string;
    card2Label: string;
    stat1Value: string;
    stat1Label: string;
    stat2Value: string;
    stat2Label: string;
    card2Footer: string;
  };
  founder: {
    show: boolean;
    watermark: string;
    image: string;
    imageAlt: string;
    eyebrow: string;
    nameLine1: string;
    nameLine2: string;
    quote: string;
    paragraphs: string[];
  };
  values: {
    show: boolean;
    eyebrow: string;
    headingStart: string;
    headingHighlight: string;
    headingEnd: string;
    sideNote: string;
    cardFooterLeft: string;
    cardFooterRight: string;
    items: AboutValueItem[];
  };
}

export const DEFAULT_ABOUT_CONTENT: AboutContent = {
  seo: {
    title: "About Us | Mohd. Alfalasi Private Real Estate Advisory Dubai",
    description:
      "Learn about Mohd. Alfalasi Real Estate — Dubai's premier private advisory firm for sovereign wealth, institutional acquisitions, and luxury residences.",
  },
  hero: {
    show: true,
    image: "/hero_poster.jpg",
    imageAlt: "Dubai Royal Architectural Panorama",
    tagline: "ROYAL REAL ESTATE HERITAGE",
    title: "About Us",
    subtitle:
      "Pioneering private real estate advisory, confidential off-market acquisitions, and architectural curation for ultra-high-net-worth clients across Dubai's most prestigious royal addresses.",
  },
  heritage: {
    show: true,
    badge: "ESTABLISHED 1999 • SOVEREIGN AUTHORITY",
    headingStart: "Architects of Dubai's Ultra-Prime",
    headingHighlight: "Private Legacy",
    headingEnd: ".",
    paragraph:
      "For over twenty-five years, Mohd. Alfalasi Real Estate has operated as Dubai's premier confidential advisory desk for sovereign wealth funds, single-family offices, and ultra-high-net-worth principals worldwide.",
    licence: "RERA LICENSED #1042",
    location: "DUBAI HEADQUARTERS",
    card1Label: "PORTFOLIO LEDGER",
    card1Value: "$4.2B+ AED",
    card1Caption: "Confidential Private Acquisitions",
    card1Areas: "Downtown Dubai • Palm Jumeirah • Creek",
    card1Link: "100% Discrete →",
    card2Label: "SOVEREIGN AUTHORITY",
    stat1Value: "25+ YRS",
    stat1Label: "Unbroken UAE Advisory Experience",
    stat2Value: "TIER-1",
    stat2Label: "Emaar Platinum Master Brokerage",
    card2Footer: "Verified Regulatory Compliance & Escrow Protection",
  },
  founder: {
    show: true,
    watermark: "ALFALASI",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Mohd. Alfalasi - Founder & CEO",
    eyebrow: "The Founder",
    nameLine1: "Mohd.",
    nameLine2: "Alfalasi",
    quote: "\"Where your vision meets our expertise, and luxury finds its truest expression.\"",
    paragraphs: [
      "With deep expertise in the industry, Mohd. Alfalasi envisioned Mohd. Alfalasi Real Estate as more than just a brokerage—it is a highly exclusive gateway to a coveted global lifestyle. Catering specifically to high-net-worth individuals and sovereign principals, we combine aggressive market intelligence with absolute discretion to curate properties that profoundly elevate the standard of living.",
      "We go beyond standard transactions to craft tailored architectural experiences. From securing prime unlisted waterfront investments to advising on private island sanctuaries, our commitment to excellence and confidentiality remains entirely uncompromising.",
    ],
  },
  values: {
    show: true,
    eyebrow: "03 / INSTITUTIONAL HALLMARKS",
    headingStart: "Our Core",
    headingHighlight: "Company Values",
    headingEnd: ".",
    sideNote: "[ FOUR PILLARS OF SOVEREIGN ADVISORY ]",
    cardFooterLeft: "STANDARD",
    cardFooterRight: "VERIFIED ◆",
    items: [
      {
        num: "01",
        tag: "HALLMARK I",
        title: "T R U S T",
        subtitle: "Absolute Transparency",
        desc: "Trust is our cornerstone. We operate with complete transparency, discretion, and flawless follow-through to protect our principals.",
      },
      {
        num: "02",
        tag: "HALLMARK II",
        title: "E X P E R T I S E",
        subtitle: "25+ Years Authority",
        desc: "With over two decades of direct developer relationships, our team simplifies complex acquisitions and guides clients with foresight.",
      },
      {
        num: "03",
        tag: "HALLMARK III",
        title: "L O Y A L T Y",
        subtitle: "Enduring Relationships",
        desc: "We prioritize generational relationships over transactions. Our dedication remains invested in your portfolio's long-term success.",
      },
      {
        num: "04",
        tag: "HALLMARK IV",
        title: "I N T E G R I T Y",
        subtitle: "Uncompromising Governance",
        desc: "Integrity dictates every decision. We uphold strict Dubai Land Department governance and safeguard client capital at every turn.",
      },
    ],
  },
};

const isObj = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);

// Copy saved values over the defaults, keeping the shape of the defaults.
// Saved empty strings stay empty (so the field is hidden on the site).
function mergeSection<T extends Record<string, unknown>>(def: T, saved: unknown): T {
  if (!isObj(saved)) return { ...def };
  const out: Record<string, unknown> = { ...def };
  for (const key of Object.keys(def)) {
    const d = def[key];
    const s = saved[key];
    if (s === undefined || s === null) continue;
    if (typeof d === "string" && typeof s === "string") out[key] = s;
    else if (typeof d === "boolean" && typeof s === "boolean") out[key] = s;
    else if (Array.isArray(d) && Array.isArray(s)) out[key] = s;
  }
  return out as T;
}

export function mergeAboutContent(saved: unknown): AboutContent {
  const src = isObj(saved) ? saved : {};
  const values = mergeSection(DEFAULT_ABOUT_CONTENT.values, src.values);
  const founder = mergeSection(DEFAULT_ABOUT_CONTENT.founder, src.founder);
  return {
    seo: mergeSection(DEFAULT_ABOUT_CONTENT.seo, src.seo),
    hero: mergeSection(DEFAULT_ABOUT_CONTENT.hero, src.hero),
    heritage: mergeSection(DEFAULT_ABOUT_CONTENT.heritage, src.heritage),
    founder: {
      ...founder,
      paragraphs: founder.paragraphs.filter((p): p is string => typeof p === "string"),
    },
    values: {
      ...values,
      items: values.items
        .filter(isObj)
        .map((it) => ({
          num: typeof it.num === "string" ? it.num : "",
          tag: typeof it.tag === "string" ? it.tag : "",
          title: typeof it.title === "string" ? it.title : "",
          subtitle: typeof it.subtitle === "string" ? it.subtitle : "",
          desc: typeof it.desc === "string" ? it.desc : "",
        })),
    },
  };
}

export function parseAboutContent(raw: string | null | undefined): AboutContent {
  if (!raw) return mergeAboutContent(null);
  try {
    return mergeAboutContent(JSON.parse(raw));
  } catch {
    return mergeAboutContent(null);
  }
}

// True when the text has something to show.
export const has = (s: string | undefined | null) => !!s && s.trim().length > 0;
