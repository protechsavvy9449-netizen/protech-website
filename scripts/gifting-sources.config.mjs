/**
 * Source pages for scripts/extract-images.mjs, one entry per gifting
 * category. Keep this the only place source URLs live -- never hardcode a
 * scraped URL in app code (src/features/gifting/**).
 *
 * `slug` must match a GIFT_CATEGORIES slug in
 * src/features/gifting/data/categories.ts.
 *
 * Empty `pages` arrays are intentional -- fill them in per category when
 * real source URLs are available, then run:
 *   node scripts/extract-images.mjs --category <slug>
 * or omit --category to run every category below.
 */

/** @type {Array<{ slug: string, pages: string[] }>} */
export const GIFTING_SOURCES = [
  { slug: "apparel", pages: [] },
  { slug: "stationery-and-office-accessories", pages: [] },
  { slug: "electronics-and-gadgets", pages: [] },
  { slug: "drinkware-and-utility", pages: [] },
  { slug: "bags-and-more", pages: [] },
];
