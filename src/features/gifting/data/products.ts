import { slugify } from "../../../lib/slug";
import { GIFT_CATEGORIES } from "./categories";
import scrapedImages from "./scrapedImages.json" with { type: "json" };

/**
 * Written and updated only by scripts/extract-images.mjs -- keyed by
 * product slug. Never edit by hand; re-running the script upserts entries
 * in place rather than duplicating them.
 */
type ScrapedEntry = {
  images: string[];
  /** Size chart / measurement-guide image, kept separate from the photo
   *  gallery in `images` -- see extract-products.mjs's classifyGalleryImage. */
  sizeChart?: string;
  sourceUrl: string;
  /** Only needed when this slug has no matching SEEDS entry -- used to
   *  build a brand-new GiftProduct below. Ignored for seeded products. */
  name?: string;
  categorySlug?: string;
  groupName?: string;
  /** True for entries written by scripts/extract-products.ts that haven't
   *  had description/MOQ/features filled in by hand yet. */
  draft?: boolean;
  /** Written by scripts/extract-specs.mjs. See GiftProduct for the same
   *  fields' meaning -- description/specs/descriptionSource are mirrored
   *  through unchanged. */
  description?: string;
  specs?: Record<string, string>;
  descriptionSource?: "auto" | "manual";
  /** Written by scripts/extract-products.mjs -- which platform this entry
   *  came from ("shopify" | "woocommerce" | "odoo" | "html"), consulted by
   *  extract-specs.mjs to pick the right spec-parsing path. Not otherwise
   *  used by the app. */
  sourceType?: string;
  /** WooCommerce-only: raw fields extract-specs.mjs needs, cached at
   *  ingestion time (see extract-products.mjs). Not used by the app UI. */
  wooRaw?: unknown;
  /** fuzo.in (Odoo)-only: raw product page HTML, cached at ingestion time
   *  for extract-specs.mjs's fpd-sk/fpd-sv parser. Not used by the app UI. */
  odooRaw?: unknown;
  /** fuzo.in (Odoo)-only: the source's own retail price/GST, reference
   *  only -- NEVER rendered on our product pages (it isn't our pricing).
   *  See extract-specs.mjs's extractOdooProduct. */
  sourcePricing?: { mrp?: string; gstRate?: string };
  /** fuzo.in (Odoo)-only: Product Code / HSN-SAC, kept for matching back
   *  to the source catalog -- not a shopper-facing spec, so kept out of
   *  `specs`. See extract-specs.mjs's extractOdooProduct. */
  sourceMetadata?: { productCode?: string; hsn?: string };
};
// JSON imports widen string unions (descriptionSource) to plain string.
const SCRAPED_IMAGES = scrapedImages as Record<string, ScrapedEntry>;

/**
 * STUB DATA — product names are real (pulled from the existing GIFT_MEGA
 * mega-menu taxonomy in App.jsx), but description/MOQ/features below
 * are placeholder copy until the real catalog is wired in. Replace this
 * file's contents once real product data (CMS or spreadsheet) is available;
 * the shape (GiftProduct) should not need to change.
 */
export type GiftProduct = {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  groupName: string;
  description: string;
  /** Factual attributes only (material, capacity, etc.), parsed from the
   *  source page -- see scripts/extract-specs.mjs. Keys are display labels;
   *  a missing attribute is simply absent, never a placeholder value. */
  specs: Record<string, string>;
  /** 'auto' = description was template-generated from `specs` and may be
   *  regenerated on a future backfill. 'manual' = hand-written; the backfill
   *  script must never overwrite it. */
  descriptionSource: "auto" | "manual";
  images: string[];
  /** Size chart / measurement-guide image for this product, if the scraper
   *  found one in its gallery. Not part of `images` -- see ScrapedEntry. */
  sizeChart?: string;
  moq: number | null;
  customizable: boolean;
  features: string[];
  /** Page this product's images were extracted from (scripts/extract-images.mjs
   *  or scripts/extract-products.ts). Absent for hand-authored entries that
   *  predate the ingestion pipeline. */
  sourceUrl?: string;
  /** True for scraper-sourced entries pending manual review (description/
   *  MOQ/features not yet filled in). Absent/false for reviewed entries. */
  draft?: boolean;
};

type StubSeed = {
  categoryName: string;
  groupName: string;
  name: string;
  moq: number | null;
  customizable: boolean;
  features: string[];
};

const SEEDS: StubSeed[] = [
  // Stationery & Office Accessories
  {
    categoryName: "Stationery & Office Accessories",
    groupName: "Diaries & Notebooks",
    name: "Diaries & Organizers",
    moq: 100,
    customizable: true,
    features: ["Premium cover finishes", "Debossed or foil logo", "Ruled or dotted pages", "Year-round or dateless formats"],
  },
  {
    categoryName: "Stationery & Office Accessories",
    groupName: "Custom Pens",
    name: "Metal Pens",
    moq: 100,
    customizable: true,
    features: ["Laser-engraved branding", "Smooth gel or ballpoint ink", "Gift-box packaging available", "Multiple finishes"],
  },
  {
    categoryName: "Stationery & Office Accessories",
    groupName: "Desk & Table Organizers",
    name: "Desk Lamps",
    moq: 25,
    customizable: true,
    features: ["Adjustable brightness", "USB charging port", "Logo plate on base", "Compact desk footprint"],
  },
  {
    categoryName: "Stationery & Office Accessories",
    groupName: "Office Supplies",
    name: "Keychains",
    moq: 100,
    customizable: true,
    features: ["Metal or acrylic finish", "Laser-engraved or enamel logo", "Compact everyday-carry item", "Bulk pricing available"],
  },

  // Electronics & Gadgets
  {
    categoryName: "Electronics & Gadgets",
    groupName: "Power Accessories",
    name: "Power Bank",
    moq: 50,
    customizable: true,
    features: ["10,000mAh capacity", "Dual USB output", "Logo printed on casing", "Gift-box packaging available"],
  },
  {
    categoryName: "Electronics & Gadgets",
    groupName: "Tech Products",
    name: "Earphones & Earpods",
    moq: 50,
    customizable: true,
    features: ["Wireless / TWS options", "Branded charging case", "Up to 20 hrs playback", "Multiple colourways"],
  },
  {
    categoryName: "Electronics & Gadgets",
    groupName: "Power Accessories",
    name: "Wireless Chargers",
    moq: 50,
    customizable: true,
    features: ["Qi-certified fast charging", "Logo printed on top surface", "Compact travel-friendly design", "Gift-box packaging available"],
  },
  {
    categoryName: "Electronics & Gadgets",
    groupName: "Tech Accessories",
    name: "Mobile Stand & Holders",
    moq: 100,
    customizable: true,
    features: ["Foldable, portable design", "Logo engraving available", "Adjustable viewing angle", "Aluminium or ABS finish"],
  },

  // Drinkware & Utility
  {
    categoryName: "Drinkware & Utility",
    groupName: "Custom Bottles",
    name: "Copper Bottles & Sippers",
    moq: 50,
    customizable: true,
    features: ["Pure copper construction", "Health benefits of copper water", "Laser-engraved branding", "Leak-proof cap"],
  },
  {
    categoryName: "Drinkware & Utility",
    groupName: "Custom Bottles",
    name: "Glass Bottles",
    moq: 50,
    customizable: true,
    features: ["Borosilicate glass body", "Silicone protective sleeve", "Printed or etched logo", "BPA-free"],
  },
  {
    categoryName: "Drinkware & Utility",
    groupName: "Custom Mugs & Cups",
    name: "Ceramic Cups",
    moq: 100,
    customizable: true,
    features: ["Dishwasher-safe ceramic", "Full-colour print or logo", "Standard 300ml capacity", "Gift-box packaging available"],
  },
  {
    categoryName: "Drinkware & Utility",
    groupName: "Lunch Boxes",
    name: "Lunch Box & Sets",
    moq: 50,
    customizable: true,
    features: ["Leak-proof compartments", "Microwave-safe", "Logo printed on lid", "Available with cutlery set"],
  },

  // Bags & More
  {
    categoryName: "Bags & More",
    groupName: "Backpacks & Laptop Bags",
    name: "Backpack",
    moq: 25,
    customizable: true,
    features: ["Padded laptop compartment", "Water-resistant fabric", "Embroidered logo", "Ergonomic straps"],
  },
  {
    categoryName: "Bags & More",
    groupName: "Travel Bags",
    name: "Duffle & Gym Bags",
    moq: 25,
    customizable: true,
    features: ["Spacious main compartment", "Separate shoe pocket", "Adjustable shoulder strap", "Printed or embroidered branding"],
  },
  {
    categoryName: "Bags & More",
    groupName: "Backpacks & Laptop Bags",
    name: "Laptop Sleeve",
    moq: 50,
    customizable: true,
    features: ["Neoprene protective padding", "Fits up to 15.6\" laptops", "Logo printed on front", "Slim, portable design"],
  },
  {
    categoryName: "Bags & More",
    groupName: "Travel Accessories",
    name: "Luggage Tags",
    moq: 100,
    customizable: true,
    features: ["Durable PU leather", "Engraved or printed logo", "Privacy flap for details", "Compact travel accessory"],
  },
];

const SEEDED_PRODUCTS: GiftProduct[] = SEEDS.map((seed) => {
  const category = GIFT_CATEGORIES.find((c) => c.name === seed.categoryName);
  if (!category) {
    throw new Error(`Unknown gifting category in product seed: ${seed.categoryName}`);
  }
  const slug = slugify(seed.name);
  const scraped = SCRAPED_IMAGES[slug];
  return {
    id: slug,
    slug,
    name: seed.name,
    categorySlug: category.slug,
    categoryName: category.name,
    groupName: seed.groupName,
    description: scraped?.description ?? "",
    specs: scraped?.specs ?? {},
    descriptionSource: scraped?.descriptionSource ?? "auto",
    images: scraped?.images ?? [],
    sizeChart: scraped?.sizeChart,
    moq: seed.moq,
    customizable: seed.customizable,
    features: seed.features,
    sourceUrl: scraped?.sourceUrl,
  };
});

/**
 * Products the scraper discovered that don't match any hand-authored SEEDS
 * entry (matched by slugify(name)) become their own minimal GiftProduct --
 * moq/customizable/features are left as safe defaults for manual follow-up,
 * matching the SEEDED_PRODUCTS description convention above.
 */
const DISCOVERED_PRODUCTS: GiftProduct[] = Object.entries(SCRAPED_IMAGES)
  .filter(([slug]) => !SEEDED_PRODUCTS.some((p) => p.slug === slug))
  .map(([slug, scraped]): GiftProduct | null => {
    if (!scraped.name || !scraped.categorySlug) return null;
    const category = GIFT_CATEGORIES.find((c) => c.slug === scraped.categorySlug);
    if (!category) return null;
    return {
      id: slug,
      slug,
      name: scraped.name,
      categorySlug: category.slug,
      categoryName: category.name,
      groupName: scraped.groupName ?? "",
      description: scraped.description ?? "",
      specs: scraped.specs ?? {},
      descriptionSource: scraped.descriptionSource ?? "auto",
      images: scraped.images,
      sizeChart: scraped.sizeChart,
      moq: null,
      customizable: true,
      features: [],
      sourceUrl: scraped.sourceUrl,
      draft: scraped.draft,
    };
  })
  .filter((p): p is GiftProduct => p !== null);

export const GIFT_PRODUCTS: GiftProduct[] = [...SEEDED_PRODUCTS, ...DISCOVERED_PRODUCTS];

export function getProductsByCategory(categorySlug: string): GiftProduct[] {
  return GIFT_PRODUCTS.filter((p) => p.categorySlug === categorySlug);
}

export function getProductBySlug(
  categorySlug: string,
  productSlug: string
): GiftProduct | undefined {
  return GIFT_PRODUCTS.find(
    (p) => p.categorySlug === categorySlug && p.slug === productSlug
  );
}

export function getRelatedProducts(product: GiftProduct, limit = 4): GiftProduct[] {
  const sameGroup = GIFT_PRODUCTS.filter(
    (p) => p.groupName === product.groupName && p.slug !== product.slug
  );
  if (sameGroup.length >= limit) return sameGroup.slice(0, limit);

  const sameCategory = GIFT_PRODUCTS.filter(
    (p) =>
      p.categorySlug === product.categorySlug &&
      p.slug !== product.slug &&
      !sameGroup.includes(p)
  );
  return [...sameGroup, ...sameCategory].slice(0, limit);
}
