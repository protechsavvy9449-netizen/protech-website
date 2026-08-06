import { slugify } from "../../../lib/slug";

/**
 * Gifting category taxonomy. Mirrors GNAV_CATS / GIFT_MEGA in App.jsx —
 * this is the single source of truth once those get migrated over.
 */
export type GiftCategory = {
  slug: string;
  name: string;
  description: string;
};

const RAW_CATEGORIES: Array<{ name: string; description: string }> = [
  {
    name: "Apparel",
    description:
      "Custom-branded T-shirts, uniforms, winterwear and accessories for employees, clients and events.",
  },
  {
    name: "Stationery & Office Accessories",
    description:
      "Diaries, desk organizers, custom pens and office supplies that keep your brand on every desk.",
  },
  {
    name: "Electronics & Gadgets",
    description:
      "Tech products and accessories — from earphones to power banks — customised with your logo.",
  },
  {
    name: "Drinkware & Utility",
    description:
      "Bottles, mugs and lunch boxes built for daily use, branded for daily visibility.",
  },
  {
    name: "Bags & More",
    description:
      "Travel bags, backpacks and travel accessories for onboarding kits, offsites and client gifting.",
  },
];

export const GIFT_CATEGORIES: GiftCategory[] = RAW_CATEGORIES.map((c) => ({
  slug: slugify(c.name),
  name: c.name,
  description: c.description,
}));

export function getCategoryBySlug(slug: string): GiftCategory | undefined {
  return GIFT_CATEGORIES.find((c) => c.slug === slug);
}
