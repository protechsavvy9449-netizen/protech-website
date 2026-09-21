import { FUZO_CATEGORY_OVERRIDES, FUZO_SKIPPED_PRODUCTS } from "./fuzo-category-overrides.mjs";

/**
 * Source collection pages for scripts/extract-products.mjs, one entry per
 * gifting category. Keep this the only place source URLs live -- never
 * hardcode a scraped URL in app code (src/features/gifting/**).
 *
 * `categorySlug` must match a GIFT_CATEGORIES slug in
 * src/features/gifting/data/categories.ts. Each `collections` entry is a
 * listing/collection page that the script paginates through in full -- not
 * an individual product page. Three shapes are supported (see
 * extract-products.mjs's per-collection probing, which tries each API in
 * turn against the actual URL, never guessing from the domain name):
 *
 *  - Shopify: a /collections/<handle> URL. products.json on it already
 *    carries each product's full gallery.
 *  - WooCommerce: a /product-category/<...>/<slug>/ URL (a real taxonomy
 *    category page, NOT a `?s=<term>&post_type=product` search-results
 *    URL -- confirm a proper category exists via
 *    /wp-json/wc/store/v1/products/categories first). The category id
 *    behind it is resolved at run time from that same categories endpoint
 *    -- never hardcode a WooCommerce category id here, since it isn't
 *    guessable from the slug and isn't stable across sites.
 *  - Odoo (website_sale): a /shop/category/<slug>-<id> URL. No JSON
 *    endpoint exists (checked and confirmed absent on fuzo.in). A source
 *    entry can set `categorySlug: null` plus `categoryOverrides` +
 *    `skippedProducts` instead of a single categorySlug -- see fuzo below
 *    and fuzo-category-overrides.mjs's header comment for why fuzo
 *    specifically needs this (its own category tree mixes product types
 *    too much to use as a signal).
 */

/** @type {Array<{ categorySlug: string, collections: string[] } | { categorySlug: null, name: string, collections: string[], categoryOverrides: Record<string,string>, skippedProducts: Record<string,string> }>} */
export const GIFTING_PRODUCT_SOURCES = [
  {
    categorySlug: "apparel",
    collections: [
      "https://www.kasaindia.com/collections/polo-men",
      "https://www.kasaindia.com/collections/polo-women",
      "https://www.kasaindia.com/collections/shirts-women",
      "https://www.kasaindia.com/collections/shirts-men",
      "https://www.kasaindia.com/collections/t-shirt",
      "https://www.kasaindia.com/collections/jacket-men",
      "https://www.kasaindia.com/collections/jacket-women",
    ],
  },
  {
    categorySlug: "stationery-and-office-accessories",
    collections: [
      // WooCommerce (Store API), not Shopify -- 43 products, confirmed via
      // /wp-json/wc/store/v1/products/categories (id 339, parent
      // office-stationery). The site's search URL
      // (?s=notebook&post_type=product) is NOT used here -- it's a fuzzy
      // text search, not this taxonomy category.
      "https://corporate-concepts.com/product-category/office-stationery/notebooks/",
    ],
  },
  {
    categorySlug: "electronics-and-gadgets",
    collections: [
      "https://www.kasaindia.com/collections/electronics",
      // xech.com (Shopify) -- named collections only, never
      // /collections/all-products (that's the whole 125-product storefront
      // across every category, not one gifting category). Two collections
      // that are actually drinkware go to that category below instead;
      // everything else here is electronics.
      //
      // Known gaps, confirmed against the full 125-product catalog: (1)
      // "humidifiers" below currently returns 0 products (empty collection
      // on the source site as of this writing, not a broken URL -- left in
      // since it may get populated later). (2) 17 live (non-Coming-Soon)
      // products in the catalog aren't reachable through ANY of these named
      // collections -- e.g. Beam/Beam Plus (flashlights), X-Board Pro A3 /
      // X-Board A4 (LED drawing boards), Clearpods/Phonobo (earbuds),
      // Double Channel Keyboard, several night-lights (Zen, SENSY, Solar
      // Beam, Brain Lamp). Add more named collections here if those should
      // be imported too.
      "https://xech.com/collections/bluetooth-digital-alarm-clocks",
      "https://xech.com/collections/wireless-speakers",
      "https://xech.com/collections/car-vacuums-cordless-tyre-inflators",
      "https://xech.com/collections/digital-alarm-clock-speakers",
      "https://xech.com/collections/digital-wall-clocks-for-living-room-solaris-led-clocks",
      "https://xech.com/collections/fan-air-circulators-for-home-living-room",
      "https://xech.com/collections/garment-steamers-for-clothes",
      "https://xech.com/collections/handheld-vacuums",
      "https://xech.com/collections/humidifiers",
      "https://xech.com/collections/massagers-for-pain-relief-and-relaxation",
      "https://xech.com/collections/new-age-home-appliances",
      "https://xech.com/collections/table-clocks-with-speaker-solaris-x",
      "https://xech.com/collections/table-lamps",
      "https://xech.com/collections/tyre-inflators-rechargeable-cordless",
      "https://xech.com/collections/fast-wireless-chargers-multifunctional",
    ],
  },
  {
    categorySlug: "drinkware-and-utility",
    collections: [
      "https://xech.com/collections/portable-electric-kettles",
      "https://xech.com/collections/portable-kettles-for-travel-hydroboil",
    ],
  },
  {
    categorySlug: "bags-and-more",
    collections: [
      "https://www.kasaindia.com/collections/duffel-bags",
      "https://www.kasaindia.com/collections/backpack",
      // "slign-bag" is the real collection handle on the source site (not a
      // typo for "sling-bag") -- confirmed 200 + valid products.json before
      // adding it here.
      "https://www.kasaindia.com/collections/slign-bag",
      "https://www.kasaindia.com/collections/luggage-2",
    ],
  },
  {
    // fuzo.in (Odoo) -- multi-category source, `categorySlug: null`.
    // Its own category tree doesn't map cleanly to ours (confirmed:
    // e.g. travel-leisure-outdoors-40 alone mixes drinkware, bags,
    // stationery, and electronics), so each product's real category comes
    // from FUZO_CATEGORY_OVERRIDES (keyed by product slug, built by
    // inspecting every product's description/features/HSN code by hand --
    // not re-derivable from the source site alone) instead of from which
    // collection URL discovered it. `--category fuzo` runs just this
    // source (matched by `name`, since categorySlug is null here).
    //
    // These 17 URLs are fuzo's REAL taxonomy (eco-life, gadgets-*,
    // office-essentials-*, travel-*) -- deliberately NOT the 6
    // "lifestyle-*" category pages (drinkware-49, games-50, health-
    // fitness-51, home-living-52, lamps-lights-53, work-from-home-54).
    // Those are cross-listing merchandising views, not real categories:
    // confirmed by diffing full product-slug sets that the 17 URLs below
    // cover 100% of what the 6 lifestyle URLs would have found (94 of 95
    // products), plus one more (MYC) the lifestyle set never listed at
    // all -- so dropping them loses nothing.
    categorySlug: null,
    name: "fuzo",
    collections: [
      "https://fuzo.in/shop/category/eco-life-38",
      "https://fuzo.in/shop/category/gadgets-computer-accessories-43",
      "https://fuzo.in/shop/category/gadgets-desk-gadgets-44",
      "https://fuzo.in/shop/category/gadgets-mobile-accessories-45",
      "https://fuzo.in/shop/category/gadgets-music-players-46",
      "https://fuzo.in/shop/category/gadgets-tech-accessories-47",
      "https://fuzo.in/shop/category/gadgets-others-48",
      "https://fuzo.in/shop/category/office-essentials-bags-56",
      "https://fuzo.in/shop/category/office-essentials-desktop-utilities-57",
      "https://fuzo.in/shop/category/office-essentials-gift-sets-58",
      "https://fuzo.in/shop/category/office-essentials-promotional-items-59",
      "https://fuzo.in/shop/category/office-essentials-stationery-60",
      "https://fuzo.in/shop/category/office-essentials-other-61",
      "https://fuzo.in/shop/category/travel-bag-zone-39",
      "https://fuzo.in/shop/category/travel-leisure-outdoors-40",
      "https://fuzo.in/shop/category/travel-travel-essentials-41",
      "https://fuzo.in/shop/category/travel-others-42",
    ],
    categoryOverrides: FUZO_CATEGORY_OVERRIDES,
    skippedProducts: FUZO_SKIPPED_PRODUCTS,
  },
];
