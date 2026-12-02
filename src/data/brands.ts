export interface BrandLogo {
  id: string;
  name: string;
  /**
   * To use an actual client logo file:
   * 1. Place the logo in `public/brands/` (e.g. `public/brands/nexa.svg` or `.png`)
   * 2. Set `logoUrl: "/brands/nexa.svg"` below.
   */
  logoUrl?: string;
  /** Temporary placeholder colors & badge mark (revealed on hover) */
  accentColor: string;
  secondaryColor: string;
  category: string;
}

/**
 * Easy-to-manage list of client brands for the "Brands I've Worked With" marquee.
 * Add, remove, or reorder entries here — the marquee updates automatically.
 */
export const BRAND_LOGOS: BrandLogo[] = [
  {
    id: "nexa-motors",
    name: "NEXA MOTORS",
    accentColor: "#2563EB",
    secondaryColor: "#0EA5E9",
    category: "Automotive",
  },
  {
    id: "saregama",
    name: "SAREGAMA",
    accentColor: "#E11D48",
    secondaryColor: "#F97316",
    category: "Music & Media",
  },
  {
    id: "yps-restroo",
    name: "YP'S RESTROO",
    accentColor: "#D97706",
    secondaryColor: "#EF4444",
    category: "Hospitality",
  },
  {
    id: "mango-county",
    name: "MANGO COUNTY",
    accentColor: "#EA580C",
    secondaryColor: "#F59E0B",
    category: "Restaurant",
  },
  {
    id: "seven-overseas",
    name: "SEVEN OVERSEAS",
    accentColor: "#0284C7",
    secondaryColor: "#2563EB",
    category: "Global Education",
  },
  {
    id: "nexus-mall",
    name: "NEXUS MALL",
    accentColor: "#7C3AED",
    secondaryColor: "#EC4899",
    category: "Retail & Lifestyle",
  },
  {
    id: "vrundavan-navratri",
    name: "VRUNDAVAN NAVRATRI",
    accentColor: "#E11D48",
    secondaryColor: "#F97316",
    category: "Events & Culture",
  },
  {
    id: "newyork-hair-salon",
    name: "NEWYORK HAIR SALON",
    accentColor: "#3B82F6",
    secondaryColor: "#60A5FA",
    category: "Beauty & Grooming",
  },
  {
    id: "keshar-banquet",
    name: "KESHAR BANQUET",
    accentColor: "#D97706",
    secondaryColor: "#F59E0B",
    category: "Hospitality & Events",
  },
  {
    id: "creatikar",
    name: "CREATIKAR",
    accentColor: "#059669",
    secondaryColor: "#10B981",
    category: "Creative Studio",
  },
  {
    id: "obsidian-lab",
    name: "OBSIDIAN LAB",
    accentColor: "#0284C7",
    secondaryColor: "#38BDF8",
    category: "3D & CGI",
  },
];
