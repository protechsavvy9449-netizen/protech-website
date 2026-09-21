#!/usr/bin/env node
/**
 * Gifting product ingestion pipeline -- discovers individual products from
 * source collection/listing pages (as opposed to extract-images.mjs, which
 * downloads images for products that already exist in GIFT_PRODUCTS). A
 * Shopify product tagged "Coming Soon" is never imported (see
 * isComingSoon) -- unreleased listings shouldn't show up as if they were
 * orderable. Counted separately in the summary (skippedComingSoon), not
 * folded into skippedError, since it isn't a failure.
 *
 *   node scripts/extract-products.mjs [--category <slug>] [--dry-run] [--prune [--yes]]
 *
 * --prune runs scripts/prune-images.mjs after this run completes, against
 * the same --category scope (or every category if omitted), listing files
 * under public/images/gifting/ that scrapedImages.json no longer
 * references. Add --yes to actually delete them; without it, --prune only
 * lists. Never runs (even to list) during --dry-run, since a dry run's
 * scrapedImages.json is never written to disk and would make everything
 * downloaded in a real prior run look unreferenced.
 *
 * For each category in scripts/gifting-product-sources.config.mjs (or just
 * the one named by --category), paginates through every configured
 * collection page to discover product URLs, then scrapes each PRODUCT PAGE
 * individually -- one product page = one scrapedImages.json entry with its
 * full photo gallery in `images`, not one entry per gallery image. Gallery
 * images that look like size charts (see classifyGalleryImage) are routed
 * to a separate `sizeChart` field instead of `images`, never discarded.
 * Downloads + normalises every kept image, and upserts a draft entry into
 * src/features/gifting/data/scrapedImages.json -- the same file
 * extract-images.mjs writes, which products.ts already merges into
 * GIFT_PRODUCTS (see that file's DISCOVERED_PRODUCTS). Never write product
 * data anywhere else; never hardcode a source URL outside
 * gifting-product-sources.config.mjs.
 *
 * Each configured collection URL is probed against known platform APIs, in
 * order, never guessed from the domain name (a store can move platforms):
 *
 *   1. Shopify /products.json on the collection (and /products/<handle>.json
 *      on each product) -- explicit width/height per image, full gallery
 *      already included in the collection response, no lazy-load markup.
 *   2. WooCommerce Store API (/wp-json/wc/store/v1/products, filtered by a
 *      category id resolved from /wp-json/wc/store/v1/products/categories --
 *      never hardcoded). Also returns each product's full gallery in the
 *      listing response, so -- like Shopify -- no per-product refetch is
 *      needed; the raw description/attributes fields extract-specs.mjs
 *      needs are cached onto the entry as `wooRaw` right here instead
 *      (WooCommerce has no `<url>.json` per-product endpoint the way
 *      Shopify does, so there's nothing for that script to refetch from).
 *   3. Generic HTML fallback for stores that expose neither -- collection
 *      HTML for product URL discovery (handling data-src/data-srcset lazy
 *      images and rel=next / ?page=N pagination), then each product page's
 *      own HTML for its gallery.
 *
 * Idempotent, and deduped by sourceUrl (the product page's true identity),
 * not by title: the same product cross-listed in two configured collections
 * upserts into one entry instead of two, while two DIFFERENT products that
 * happen to share a title (e.g. across shirts-men and shirts-women) get
 * disambiguated keys (-2, -3, ...) rather than colliding and overwriting
 * each other (see findSlugBySourceUrl / uniqueSlugFor). The entry's slug
 * itself prefers the source's own SKU over a title-derived slug where one
 * is available (currently WooCommerce entries only), since a SKU can't
 * collide the way two titles can coincidentally match. Also skips
 * re-downloading images whose content hash already exists on disk. Only
 * fields owned by this pipeline (images, sizeChart, sourceUrl, name,
 * categorySlug, draft, sourceType, wooRaw) are ever overwritten --
 * description/MOQ/features are filled in by hand in products.ts and this
 * script never touches them.
 *
 * Rate limited to ~1 request/second across all outbound fetches (collection
 * pages, product pages, pagination, and image downloads share one
 * throttle) to be a reasonable citizen of the source sites.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";
import sharp from "sharp";
import { GIFTING_PRODUCT_SOURCES } from "./gifting-product-sources.config.mjs";
import { pruneImages } from "./prune-images.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const IMAGES_ROOT = path.join(ROOT, "public/images/gifting");
const SCRAPED_JSON_PATH = path.join(ROOT, "src/features/gifting/data/scrapedImages.json");
const SKIPPED_JSON_PATH = path.join(ROOT, "src/features/gifting/data/skipped.json");
const MAX_WIDTH = 1200;
const MIN_REQUEST_GAP_MS = 1000;

const args = process.argv.slice(2);
const shouldPrune = args.includes("--prune");
const pruneConfirmDelete = args.includes("--yes");
const dryRun = args.includes("--dry-run");
const categoryArgIndex = args.indexOf("--category");
const onlyCategory = categoryArgIndex >= 0 ? args[categoryArgIndex + 1] : null;

/** WooCommerce's Store API returns `name`/`short_description` with HTML
 *  entities encoded (e.g. "FLAP &#8211; Premium Notebook") -- Shopify's
 *  `title` never needs this. Only the handful of entities actually seen in
 *  practice are handled; anything else passes through unchanged rather
 *  than pulling in a full HTML-entity-decoding dependency for one field. */
function decodeWpEntities(input) {
  return String(input)
    .replace(/&#8211;/g, "-")
    .replace(/&#8217;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ");
}

function slugifyName(input) {
  return String(input)
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function loadScrapedImages() {
  if (!existsSync(SCRAPED_JSON_PATH)) return {};
  return JSON.parse(readFileSync(SCRAPED_JSON_PATH, "utf8"));
}

function saveScrapedImages(data) {
  const sorted = Object.fromEntries(Object.entries(data).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(SCRAPED_JSON_PATH, JSON.stringify(sorted, null, 2) + "\n");
}

/** Writes every source-declared skip (currently only fuzo's
 *  FUZO_SKIPPED_PRODUCTS -- see that file's header) to skipped.json,
 *  keyed by slug, so the reason travels with the repo rather than living
 *  only in chat history or a source-config comment nobody reads later.
 *  Full overwrite each run (not an upsert) -- this file is a report of
 *  the CURRENT config's skip list, not an accumulating log; a slug
 *  reclassified out of FUZO_SKIPPED_PRODUCTS should disappear from here
 *  on the next run, not linger as stale. */
function saveSkippedProducts(skippedLog) {
  const bySlug = Object.fromEntries(
    skippedLog.map(({ slug, sourceUrl, reason }) => [slug, { sourceUrl, reason }])
  );
  const sorted = Object.fromEntries(Object.entries(bySlug).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(SKIPPED_JSON_PATH, JSON.stringify(sorted, null, 2) + "\n");
}

function contentHash(buffer) {
  return createHash("sha256").update(buffer).digest("hex").slice(0, 16);
}

/* ── Rate limiting ────────────────────────────────────────────────────── */

let lastRequestAt = 0;
async function throttle() {
  const wait = lastRequestAt + MIN_REQUEST_GAP_MS - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastRequestAt = Date.now();
}

async function throttledFetch(url, options) {
  await throttle();
  return fetch(url, options);
}

/* ── Shopify products.json fast path ─────────────────────────────────── */

/** Strips a trailing /products.json, query string, or handle suffix so we
 *  always start from the bare /collections/<handle> URL. */
function collectionBaseUrl(collectionUrl) {
  const u = new URL(collectionUrl);
  u.search = "";
  u.pathname = u.pathname.replace(/\/products\.json$/, "").replace(/\/+$/, "");
  return u;
}

/** A Shopify product tagged "Coming Soon" is an unreleased/unlaunched
 *  listing (seen on xech.com) -- never imported, regardless of its
 *  `variants[].available` flag, which is an inventory/stock signal, not a
 *  release signal, and doesn't reliably track the tag (some Coming Soon
 *  products still report available: true). Case-sensitive match against
 *  Shopify's tag string as-is; this only ever applies to Shopify sources,
 *  since `tags` is a Shopify products.json field. */
function isComingSoon(shopifyProduct) {
  return (shopifyProduct.tags ?? []).includes("Coming Soon");
}

/** Tries the Shopify /products.json endpoint, paginating with limit=250
 *  until an empty page. Each collection entry already carries its full
 *  `images[]` gallery (explicit width/height, sorted by position) -- no
 *  separate per-product request needed for Shopify stores. Returns null
 *  (not []) if the endpoint doesn't exist or doesn't return valid product
 *  JSON, signalling the HTML fallback should run instead -- an empty
 *  *valid* response is a real zero-product result and returns [].
 *  `comingSoonCounter`, when passed, is incremented once per Shopify
 *  product skipped for being tagged "Coming Soon" -- purely for the
 *  caller's summary reporting, no effect on what's returned. */
async function tryShopifyJson(base, comingSoonCounter) {
  const products = [];
  for (let page = 1; ; page++) {
    const url = new URL(base.pathname + "/products.json", base.origin);
    url.searchParams.set("limit", "250");
    url.searchParams.set("page", String(page));

    let res;
    try {
      res = await throttledFetch(url.href);
    } catch {
      return page === 1 ? null : products;
    }
    if (!res.ok) return page === 1 ? null : products;

    let json;
    try {
      json = await res.json();
    } catch {
      return page === 1 ? null : products;
    }
    if (!Array.isArray(json.products)) return page === 1 ? null : products;
    if (json.products.length === 0) break;

    for (const p of json.products) {
      if (!p.images || p.images.length === 0) continue;
      if (isComingSoon(p)) {
        if (comingSoonCounter) comingSoonCounter.count++;
        continue;
      }
      products.push({
        title: p.title,
        productUrl: new URL(`/products/${p.handle}`, base.origin).href,
        // Position order (Shopify's own ordering), not resolution order --
        // position 1 is the merchant-chosen primary/card image.
        galleryUrls: [...p.images].sort((a, b) => (a.position ?? 0) - (b.position ?? 0)).map((img) => img.src),
      });
    }
  }
  return products;
}

/* ── WooCommerce Store API fast path ─────────────────────────────────── */

/** Resolves a WooCommerce product-category taxonomy id for `collectionUrl`
 *  by matching the URL's last path segment against the site's own
 *  /wp-json/wc/store/v1/products/categories listing -- category ids are
 *  never guessable from the slug and aren't stable across sites, so they
 *  must always be looked up, never hardcoded. Returns null if the site
 *  doesn't expose that endpoint (signalling this isn't a WooCommerce
 *  source) or if no category matches the slug. Results are cached per
 *  origin for the life of the run -- one categories fetch per site, not
 *  per collection entry. */
const wooCategoryCache = new Map(); // origin -> Map(slug -> id) | null (null = endpoint absent)
async function resolveWooCategoryId(base) {
  if (!wooCategoryCache.has(base.origin)) {
    const url = new URL("/wp-json/wc/store/v1/products/categories", base.origin);
    url.searchParams.set("per_page", "100");
    let bySlug = null;
    try {
      const res = await throttledFetch(url.href);
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json)) {
          bySlug = new Map(json.map((c) => [c.slug, c.id]));
        }
      }
    } catch {
      // leave bySlug null -- not a WooCommerce site (or endpoint disabled)
    }
    wooCategoryCache.set(base.origin, bySlug);
  }

  const bySlug = wooCategoryCache.get(base.origin);
  if (!bySlug) return null;

  const slug = base.pathname.replace(/\/+$/, "").split("/").pop();
  return bySlug.get(slug) ?? null;
}

/** Tries the WooCommerce Store API product listing for the category behind
 *  `collectionUrl`, paginating with per_page=100 until a short page. Each
 *  entry already carries its full `images[]` gallery, description HTML,
 *  and `attributes[]` (color/etc. taxonomy terms) -- this is a listing-only
 *  fetch, deliberately never followed by a per-product refetch, since the
 *  Store API's listing response already has everything extract-specs.mjs
 *  needs (unlike Shopify, there's no `<url>.json` suffix to hit here).
 *  Returns null (not []) if this site isn't WooCommerce or the category
 *  can't be resolved, signalling the caller should try another source
 *  type instead. */
async function tryWooCommerceStoreApi(base) {
  const categoryId = await resolveWooCategoryId(base);
  if (categoryId == null) return null;

  const products = [];
  for (let page = 1; ; page++) {
    const url = new URL("/wp-json/wc/store/v1/products", base.origin);
    url.searchParams.set("category", String(categoryId));
    url.searchParams.set("per_page", "100");
    url.searchParams.set("page", String(page));

    let res;
    try {
      res = await throttledFetch(url.href);
    } catch {
      return page === 1 ? null : products;
    }
    if (!res.ok) return page === 1 ? null : products;

    let json;
    try {
      json = await res.json();
    } catch {
      return page === 1 ? null : products;
    }
    if (!Array.isArray(json)) return page === 1 ? null : products;
    if (json.length === 0) break;

    for (const p of json) {
      if (!p.images || p.images.length === 0) continue;
      products.push({
        title: decodeWpEntities(p.name),
        productUrl: p.permalink,
        // Array order is display order -- the Store API doesn't expose a
        // separate position field the way Shopify's images[].position does.
        galleryUrls: p.images.map((img) => img.src),
        sku: p.sku || null,
        wooProduct: p,
      });
    }
    if (json.length < 100) break;
  }
  return products;
}

/* ── Odoo (website_sale) fast path ───────────────────────────────────── */

/** Odoo exposes no products.json-equivalent (checked: /shop/products/search,
 *  /website_sale/products, /web/dataset/search_read all 404 on fuzo.in),
 *  so this is a two-phase HTML scrape like the generic fallback below --
 *  it's kept as its own named source type (not folded into "html") because
 *  Odoo's markup is consistent enough across categories/products to parse
 *  with dedicated patterns rather than the generic guess-a-selector
 *  approach, and because its product detail page carries structured specs
 *  (see extractOdooSpecFields in extract-specs.mjs) that the generic HTML
 *  path has no equivalent for.
 *
 *  Tries the category page for a `/shop/product/<slug>` link list. Returns
 *  null if none are found (page doesn't look like an Odoo category page at
 *  all -- e.g. probing a URL that isn't actually Odoo), so the caller can
 *  fall through to the generic HTML fallback instead of reporting a false
 *  zero-product category. */
async function tryOdooCategoryHtml(base) {
  let html;
  try {
    const res = await throttledFetch(base.href);
    if (!res.ok) return null;
    html = await res.text();
  } catch {
    return null;
  }

  // Odoo's website_sale template class -- confirms this really is an Odoo
  // storefront page before trusting the product-link scrape below (a
  // non-Odoo site could coincidentally have a /shop/product/<slug> link
  // somewhere on an unrelated page).
  if (!html.includes("o_wsale_products_page")) return null;

  const slugs = [...new Set([...html.matchAll(/\/shop\/product\/([a-z0-9-]+)/g)].map((m) => m[1]))];
  if (slugs.length === 0) return null;

  return slugs.map((slug) => ({ slug, productUrl: new URL(`/shop/${slug}`, base.origin).href }));
}

/** Odoo's product-detail page canonicalizes /shop/product/<slug> to the
 *  bare /shop/<slug> (301 redirect) -- always use the bare form as
 *  sourceUrl/fetch target so re-runs match the same canonical URL instead
 *  of accumulating a redirect on every request. */
async function fetchOdooProductPage(productUrl) {
  const res = await throttledFetch(productUrl);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.text();
}

/** Odoo's product gallery is `.fpd-thumb[data-src]` (desktop) -- a video
 *  thumb (YouTube) uses `.fpd-thumb-video` with `data-video-url` instead
 *  of `data-src`, so this pattern naturally excludes it without a separate
 *  video-detection step: nothing here ever matches a `data-video-url`-only
 *  div. Dedupes since the template/product.image ids can repeat between
 *  the desktop `.fpd-thumb` and mobile `.fpd-mob-thumb` blocks (same
 *  underlying images, listed twice in the page). */
function extractOdooGallery(html, productUrl) {
  const seen = new Set();
  const urls = [];
  for (const m of html.matchAll(/class="fpd-thumb(?: fpd-thumb-active)?"\s+data-src="([^"]*)"/g)) {
    const resolved = new URL(m[1], productUrl).href;
    if (seen.has(resolved)) continue;
    seen.add(resolved);
    urls.push(resolved);
  }
  return urls;
}

function extractOdooName(html) {
  const m = html.match(/<h1 class="fpd-product-name">([^<]*)<\/h1>/);
  return m ? m[1].trim() : null;
}

/* ── Generic HTML fallback ───────────────────────────────────────────── */

function bestSrcFromSrcset(srcset, fallbackSrc) {
  if (!srcset) return fallbackSrc;
  const candidates = srcset
    .split(",")
    .map((entry) => entry.trim().split(/\s+/))
    .map(([url, descriptor]) => ({
      url,
      width: descriptor && descriptor.endsWith("w") ? parseInt(descriptor, 10) : 0,
    }))
    .filter((c) => c.url);
  if (candidates.length === 0) return fallbackSrc;
  candidates.sort((a, b) => b.width - a.width);
  return candidates[0].url;
}

/** Resolves an <img>'s effective src, preferring lazy-load attributes
 *  (data-srcset/data-src) over the real ones -- sites that lazy-load
 *  usually leave `src` as a tiny placeholder or blank. */
function effectiveImgSrc(img) {
  const srcset = img.getAttribute("data-srcset") || img.getAttribute("srcset");
  const src = img.getAttribute("data-src") || img.getAttribute("src");
  return bestSrcFromSrcset(srcset, src);
}

/** Discovery only: which product URLs + titles exist on this collection
 *  page. Deliberately ignores the tile's own thumbnail -- a collection
 *  tile only ever shows one image, never the full gallery, so the actual
 *  gallery is fetched per product page in scrapeProductGallery. Broad by
 *  design: any <a> wrapping an <img> is treated as a product tile. Source
 *  sites vary too much for one selector to cover every storefront theme --
 *  tighten per-site once real non-Shopify URLs need it. */
function extractProductLinks(html, pageUrl) {
  const dom = new JSDOM(html);
  const { document } = dom.window;
  const links = [];
  const seenUrls = new Set();

  for (const link of document.querySelectorAll("a")) {
    const img = link.querySelector("img");
    if (!img) continue;
    const href = link.getAttribute("href");
    if (!href) continue;

    let productUrl;
    try {
      productUrl = new URL(href, pageUrl).href;
    } catch {
      continue;
    }
    if (seenUrls.has(productUrl)) continue;
    seenUrls.add(productUrl);

    const title =
      img.getAttribute("alt")?.trim() ||
      link.getAttribute("title")?.trim() ||
      link.textContent?.trim() ||
      "";
    if (!title) continue;

    links.push({ title, productUrl });
  }
  return links;
}

/** Follows <link rel="next">, then falls back to a plain ?page=N walk
 *  (stopping once a page repeats the previous page's product URLs).
 *  Returns { title, productUrl } pairs only -- galleries are fetched
 *  per-product afterwards. */
async function discoverProductLinksFromHtml(base) {
  const products = [];
  const seenProductUrls = new Set();
  let pageUrl = base.href;
  let page = 1;

  for (;;) {
    let res, html;
    try {
      res = await throttledFetch(pageUrl);
      if (!res.ok) break;
      html = await res.text();
    } catch (err) {
      console.warn(`[extract-products]   failed to fetch ${pageUrl} -- ${err.message}`);
      break;
    }

    const links = extractProductLinks(html, pageUrl);
    const newLinks = links.filter((l) => !seenProductUrls.has(l.productUrl));
    if (newLinks.length === 0) break;
    for (const l of newLinks) seenProductUrls.add(l.productUrl);
    products.push(...newLinks);

    const dom = new JSDOM(html);
    const nextLink = dom.window.document.querySelector('link[rel="next"], a[rel="next"]');
    if (nextLink?.getAttribute("href")) {
      pageUrl = new URL(nextLink.getAttribute("href"), pageUrl).href;
    } else {
      page++;
      const next = new URL(base.href);
      next.searchParams.set("page", String(page));
      pageUrl = next.href;
    }
  }
  return products;
}

/** Fetches a single product page's full photo gallery. Tries
 *  <productUrl>.json (Shopify's per-product JSON endpoint) first, then
 *  falls back to scanning the page's own HTML for gallery <img> tags
 *  (handling lazy-load data-src/data-srcset). Returns [] if neither
 *  yields images -- the caller decides what an empty gallery means. */
async function scrapeProductGallery(productUrl) {
  const jsonUrl = productUrl.replace(/\/?$/, ".json");
  try {
    const res = await throttledFetch(jsonUrl);
    if (res.ok) {
      const json = await res.json();
      if (json.product?.images?.length) {
        return [...json.product.images]
          .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
          .map((img) => img.src);
      }
    }
  } catch {
    // Not a Shopify product page (or .json isn't a valid suffix here) --
    // fall through to HTML.
  }

  let html;
  try {
    const res = await throttledFetch(productUrl);
    if (!res.ok) return [];
    html = await res.text();
  } catch (err) {
    console.warn(`[extract-products]   failed to fetch product page ${productUrl} -- ${err.message}`);
    return [];
  }

  const dom = new JSDOM(html);
  const { document } = dom.window;
  const urls = new Set();
  // Product-gallery images are usually inside a element carrying
  // "gallery"/"product" in its class/id, but themes vary enough that we
  // scan every <img> on the page and rely on classifyGalleryImage plus
  // dedupe to keep results sane rather than guessing a container selector.
  for (const img of document.querySelectorAll("img")) {
    const raw = effectiveImgSrc(img);
    if (!raw) continue;
    try {
      const resolved = new URL(raw, productUrl);
      if (resolved.protocol !== "http:" && resolved.protocol !== "https:") continue;
      urls.add(resolved.href);
    } catch {
      // skip
    }
  }
  return [...urls];
}

/* ── Shared: download + process + upsert ─────────────────────────────── */

async function downloadImage(url) {
  const res = await throttledFetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return Buffer.from(await res.arrayBuffer());
}

const SIZE_CHART_FILENAME_PATTERN = /size[-_]?chart|measurement|size[-_]?guide/i;
const WIDE_ASPECT_RATIO_THRESHOLD = 1.6; // width/height above this counts as "very wide"
const LOW_VARIANCE_STDDEV_THRESHOLD = 35; // sharp's per-channel stdev is 0-255; charts are mostly flat/white

/** Decides whether a gallery image is a size chart / measurement guide
 *  rather than a product photo, so it can be routed to `sizeChart` instead
 *  of discarded or mixed into `images`. Two independent signals, either
 *  one is enough: (1) the filename mentions size/chart/measurement, or
 *  (2) the image is very wide AND has low colour variance (flat
 *  background + thin text/lines, unlike an actual product photo). */
async function classifyGalleryImage(imageUrl, buffer) {
  if (SIZE_CHART_FILENAME_PATTERN.test(imageUrl)) return "sizeChart";

  try {
    const image = sharp(buffer);
    const [stats, { width, height }] = await Promise.all([image.stats(), image.metadata()]);
    if (!width || !height) return "photo";
    const aspectRatio = width / height;
    const avgStdDev = stats.channels.reduce((sum, c) => sum + c.stdev, 0) / stats.channels.length;
    if (aspectRatio >= WIDE_ASPECT_RATIO_THRESHOLD && avgStdDev <= LOW_VARIANCE_STDDEV_THRESHOLD) {
      return "sizeChart";
    }
  } catch {
    // Unreadable as an image (shouldn't happen post-download) -- treat as
    // a normal photo rather than silently dropping it.
  }
  return "photo";
}

/** Downloads one gallery image, dedupes by content hash against what's
 *  already on disk, classifies it (photo vs. size chart), and -- unless
 *  --dry-run -- resizes + writes it (original format + WebP) into outDir.
 *  Returns { publicPath, kind } on success, or null on any failure (the
 *  caller counts that as `skippedError` and moves on to the next image).
 *  `dryRunPaths` (hash -> publicPath, scoped to one processCategory call)
 *  is dry-run's in-memory stand-in for the real disk lookup below -- see
 *  the dryRun branch's comment for why it's needed at all. */
async function downloadClassifyAndStore(imageUrl, { productSlug, categorySlug, outDir, existingHashes, dryRunPaths, catSummary }) {
  let buffer;
  try {
    buffer = await downloadImage(imageUrl);
  } catch (err) {
    console.warn(`[extract-products]   failed to download ${imageUrl} -- ${err.message}`);
    catSummary.skippedError++;
    return null;
  }

  const hash = contentHash(buffer);
  const kind = await classifyGalleryImage(imageUrl, buffer);

  if (existingHashes.has(hash)) {
    catSummary.skippedDuplicate++;

    // During --dry-run, existingHashes accumulates hashes purely in memory
    // (nothing is ever actually written to outDir -- see the dryRun branch
    // below), so a hash seen earlier in THIS SAME dry run legitimately has
    // no file on disk yet. Looking one up there would be checking the
    // wrong thing entirely, not confirming a real problem -- e.g. two
    // products in one dry-run collection sharing an image (seen in
    // practice: xech's "Hydroboil Lite" and "Portable Mini Kettle" use
    // identical photos) would otherwise get their second occurrence
    // wrongly reclassified from a duplicate into an error on every run,
    // repeatably, since the disk lookup can never succeed in dry-run mode.
    // dryRunPaths is the in-memory equivalent of that disk lookup instead,
    // reporting the path under whichever product actually "claimed" this
    // hash first, rather than fabricating one under the current (wrong)
    // product's slug. Only outside dry-run does "hash known but no
    // matching file on disk" indicate a real inconsistency worth
    // downgrading to an error.
    if (dryRun) {
      return { publicPath: dryRunPaths.get(hash), kind };
    }

    const existingFile = findExistingFile(outDir, hash);
    if (!existingFile) {
      // Hash was seen earlier this run but its file is missing on disk
      // (shouldn't happen -- existingHashes is only ever populated from a
      // real write or a real readdirSync hit). Not a duplicate after all;
      // reclassify as an error so it isn't silently uncounted.
      catSummary.skippedDuplicate--;
      catSummary.skippedError++;
      return null;
    }
    return { publicPath: `/images/gifting/${categorySlug}/${existingFile}`, kind };
  }

  const baseName = `${productSlug}-${hash}`;

  if (dryRun) {
    catSummary.downloaded++;
    existingHashes.add(hash);
    const publicPath = `/images/gifting/${categorySlug}/${baseName}.webp`;
    dryRunPaths.set(hash, publicPath);
    return { publicPath, kind };
  }

  try {
    const ext = path.extname(new URL(imageUrl).pathname).replace(".", "").split("?")[0] || "jpg";
    const image = sharp(buffer);
    const metadata = await image.metadata();
    const resizeWidth = metadata.width && metadata.width > MAX_WIDTH ? MAX_WIDTH : undefined;

    await image
      .clone()
      .resize({ width: resizeWidth, withoutEnlargement: true })
      .toFile(path.join(outDir, `${baseName}.${ext}`));

    const webpPath = path.join(outDir, `${baseName}.webp`);
    await image
      .clone()
      .resize({ width: resizeWidth, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(webpPath);

    existingHashes.add(hash);
    catSummary.downloaded++;
    return { publicPath: `/images/gifting/${categorySlug}/${baseName}.webp`, kind };
  } catch (err) {
    console.warn(`[extract-products]   failed to process ${imageUrl} -- ${err.message}`);
    catSummary.skippedError++;
    return null;
  }
}

async function processCategory(source, scrapedImages, summary) {
  const { categorySlug, collections, categoryOverrides, skippedProducts, skippedLog } = source;
  const catSummary = { found: 0, downloaded: 0, skippedDuplicate: 0, skippedError: 0, skippedComingSoon: 0, skippedNotClassified: 0 };
  summary[categorySlug ?? "(multi-category)"] = catSummary;

  if (collections.length === 0) {
    console.log(`[extract-products] ${categorySlug}: no collection URLs configured -- skipping`);
    return;
  }

  // Per-category outDir/existingHashes/dryRunPaths would all be wrong for
  // a multi-category source (categoryOverrides set, categorySlug null) --
  // which category a product's images belong under isn't known until
  // AFTER that product is identified, unlike every other source here
  // where one collection URL always means one category. Lazily created
  // per resolved category instead, memoized so repeated products in the
  // same category reuse the same Set/Map/mkdir rather than re-scanning
  // disk every time.
  const perCategoryState = new Map(); // categorySlug -> { outDir, existingHashes, dryRunPaths }

  // A skip-listed (or genuinely unclassified) product is never written to
  // scrapedImages, so findSlugBySourceUrl below -- which only recognises
  // products that WERE imported -- can't dedupe it across collections the
  // way a normal product's dedupe works. fuzo's own products cross-list
  // into several of its 17 source collections (confirmed: 685 raw
  // listings for 95 unique products), so without this, each of the 10
  // skip-listed products would get logged and counted once PER collection
  // it appears in, not once per product -- inflating skippedNotClassified
  // roughly 7x and duplicating skipped.json's entries. Tracked here,
  // scoped to this one run, and checked before the skip/fatal branch acts.
  const seenNotClassifiedSlugs = new Set();
  function stateFor(catSlug) {
    let state = perCategoryState.get(catSlug);
    if (state) return state;

    const outDir = path.join(IMAGES_ROOT, catSlug);
    if (!dryRun) mkdirSync(outDir, { recursive: true });

    const existingHashes = new Set();
    if (existsSync(outDir)) {
      for (const file of readdirSync(outDir)) {
        const match = file.match(/-([a-f0-9]{16})(?:@\d+x)?\.(webp|jpg|jpeg|png)$/);
        if (match) existingHashes.add(match[1]);
      }
    }
    state = { outDir, existingHashes, dryRunPaths: new Map() };
    perCategoryState.set(catSlug, state);
    return state;
  }

  for (const collectionUrl of collections) {
    const base = collectionBaseUrl(collectionUrl);

    // Source type is always determined by actually probing the URL against
    // each API in turn, never by guessing from the domain name -- a store
    // can move between platforms, and there's no reliable way to tell from
    // the URL shape alone. Whichever API responds with valid product JSON
    // first wins; Shopify's, WooCommerce's, AND Odoo's listing/detail
    // pages (once fetched) all carry each product's full gallery, so only
    // the generic HTML fallback needs a separate per-product fetch for
    // discovery vs. gallery.
    const comingSoonCounter = { count: 0 };
    let shopifyProducts = await tryShopifyJson(base, comingSoonCounter);
    let wooProducts = shopifyProducts === null ? await tryWooCommerceStoreApi(base) : null;
    let odooProducts = shopifyProducts === null && wooProducts === null ? await tryOdooCategoryHtml(base) : null;
    const sourceType = shopifyProducts !== null ? "shopify" : wooProducts !== null ? "woocommerce" : odooProducts !== null ? "odoo" : "html";
    catSummary.skippedComingSoon += comingSoonCounter.count;

    const productEntries =
      sourceType === "shopify"
        ? shopifyProducts.map((p) => ({ title: p.title, productUrl: p.productUrl, galleryUrls: p.galleryUrls, sku: null }))
        : sourceType === "woocommerce"
          ? wooProducts.map((p) => ({ title: p.title, productUrl: p.productUrl, galleryUrls: p.galleryUrls, sku: p.sku, wooProduct: p.wooProduct }))
          : sourceType === "odoo"
            ? odooProducts.map((p) => ({ title: null, productUrl: p.productUrl, galleryUrls: null, sku: null, odooSlug: p.slug }))
            : (await discoverProductLinksFromHtml(base)).map((l) => ({ title: l.title, productUrl: l.productUrl, galleryUrls: null, sku: null }));

    const sourceLabel = sourceType === "shopify" ? "products.json" : sourceType === "woocommerce" ? "wc-store-api" : sourceType === "odoo" ? "odoo-html" : "html";
    console.log(`[extract-products] ${categorySlug ?? "(multi-category)"}: ${collectionUrl} -> ${productEntries.length} product(s) via ${sourceLabel}`);
    catSummary.found += productEntries.length;

    for (const entry of productEntries) {
      // Dedupe by sourceUrl, not title -- the same product can legitimately
      // appear in two collections (e.g. a polo cross-listed under both
      // polo-women and shirts-women, or a fuzo product tagged into several
      // of its 17 source categories), and two DIFFERENT products can
      // coincidentally share a title across collections. Neither case
      // should collide on the title-derived slug: a sourceUrl match here
      // means "already have this exact product," full stop, and re-fetching
      // its gallery would just re-download the same images under the same
      // hash for no benefit. First collection in config order to see a
      // given sourceUrl wins -- deterministic, since `collections` is
      // walked in the fixed order it's written in.
      const existingSlug = findSlugBySourceUrl(scrapedImages, entry.productUrl);
      if (existingSlug) {
        catSummary.skippedDuplicate++;
        continue;
      }

      // Odoo entries carry no category of their own -- resolve it from the
      // slug-keyed override table instead of the collection's categorySlug
      // (which is null for a multi-category source; the source's own
      // category tree mixes product types too much to use as a signal --
      // see fuzo-category-overrides.mjs's header comment). A skip-listed
      // slug is logged with its reason and never imported; a slug in
      // NEITHER table is a hard failure -- a new/renamed source product
      // needs a human classification decision, not a guess.
      let entryCategorySlug = categorySlug;
      if (sourceType === "odoo") {
        if (skippedProducts?.[entry.odooSlug]) {
          if (!seenNotClassifiedSlugs.has(entry.odooSlug)) {
            seenNotClassifiedSlugs.add(entry.odooSlug);
            skippedLog.push({ slug: entry.odooSlug, sourceUrl: entry.productUrl, reason: skippedProducts[entry.odooSlug] });
            catSummary.skippedNotClassified++;
          } else {
            catSummary.skippedDuplicate++;
          }
          continue;
        }
        entryCategorySlug = categoryOverrides?.[entry.odooSlug];
        if (!entryCategorySlug) {
          if (!seenNotClassifiedSlugs.has(entry.odooSlug)) {
            seenNotClassifiedSlugs.add(entry.odooSlug);
            console.error(`[extract-products]   FATAL: fuzo product "${entry.odooSlug}" is in neither FUZO_CATEGORY_OVERRIDES nor FUZO_SKIPPED_PRODUCTS -- classify it in scripts/fuzo-category-overrides.mjs before re-running.`);
            process.exitCode = 1;
            catSummary.skippedNotClassified++;
          } else {
            catSummary.skippedDuplicate++;
          }
          continue;
        }
      }

      const { outDir, existingHashes, dryRunPaths } = stateFor(entryCategorySlug);

      // Odoo's product detail page has to be fetched regardless (it's the
      // only place the gallery, name, and specs live -- the category page
      // never carries them), unlike Shopify/WooCommerce which sometimes
      // avoid a second request. Fetched once, reused for name + gallery +
      // (in extract-specs.mjs) specs.
      let odooHtml, odooName;
      if (sourceType === "odoo") {
        try {
          odooHtml = await fetchOdooProductPage(entry.productUrl);
        } catch (err) {
          console.warn(`[extract-products]   ${entry.odooSlug}: failed to fetch product page -- ${err.message}`);
          catSummary.skippedError++;
          continue;
        }
        odooName = extractOdooName(odooHtml);
        if (!odooName) {
          console.warn(`[extract-products]   ${entry.odooSlug}: could not find product name on its page -- skipping`);
          catSummary.skippedError++;
          continue;
        }
        entry.title = odooName;
        entry.galleryUrls = extractOdooGallery(odooHtml, entry.productUrl);
      }

      // Prefer the source's own SKU as the slug basis where present
      // (WooCommerce, or Odoo's own slug which already IS a stable
      // source-assigned identifier) -- it's a stabler unique key than a
      // title-derived slug, since two differently-titled products never
      // share a SKU the way two titles can coincidentally match. Falls
      // back to the title slug when no SKU is available (2/43 WooCommerce
      // notebooks have none, and Shopify exposes none at all here).
      const productSlug = entry.odooSlug ? slugifyName(entry.odooSlug) : entry.sku ? slugifyName(entry.sku) : slugifyName(entry.title);
      const galleryUrls = entry.galleryUrls ?? (await scrapeProductGallery(entry.productUrl));
      if (galleryUrls.length === 0) {
        console.warn(`[extract-products]   ${entry.title}: no gallery images found -- skipping`);
        catSummary.skippedError++;
        continue;
      }

      const images = [];
      const seenImagePaths = new Set();
      let sizeChart;
      for (const imageUrl of galleryUrls) {
        const result = await downloadClassifyAndStore(imageUrl, { productSlug, categorySlug: entryCategorySlug, outDir, existingHashes, dryRunPaths, catSummary });
        if (!result) continue;
        if (result.kind === "sizeChart") {
          // Keep only the first size chart found -- extra size-chart-like
          // images (rare, but some listings have two) are dropped rather
          // than overwriting; the photo gallery is what matters most.
          sizeChart ??= result.publicPath;
        } else if (!seenImagePaths.has(result.publicPath)) {
          // Dedupe within this product's own gallery by content hash --
          // publicPath is `${productSlug}-${hash}.webp`, so an equal path
          // here means an equal hash. Some source listings repeat the same
          // photo across variant groupings; first occurrence wins so
          // images[0] stays whatever was actually first in the gallery.
          seenImagePaths.add(result.publicPath);
          images.push(result.publicPath);
        }
      }

      if (images.length === 0 && !sizeChart) continue; // every image in this gallery failed

      // A title-slug collision against a DIFFERENT sourceUrl (two distinct
      // products that happen to slugify the same, e.g. from shirts-men vs.
      // shirts-women) must not silently overwrite the earlier one --
      // disambiguate with a short numeric suffix instead.
      const finalSlug = uniqueSlugFor(scrapedImages, productSlug, entry.productUrl);

      upsertScrapedEntry(scrapedImages, finalSlug, {
        images,
        sizeChart,
        sourceUrl: entry.productUrl,
        name: entry.title,
        categorySlug: entryCategorySlug,
        sourceType,
        // WooCommerce has no `<url>.json` per-product endpoint the way
        // Shopify does, and the Store API listing response above already
        // contains everything extract-specs.mjs needs -- so that script
        // reads specs straight off this instead of ever re-fetching a
        // WooCommerce product page. Only the handful of fields specs
        // parsing actually uses are kept (not the full listing payload,
        // which is mostly srcset/thumbnail noise). Left undefined for
        // Shopify/HTML entries, where extract-specs.mjs's existing
        // `<sourceUrl>.json` refetch still applies.
        wooRaw:
          sourceType === "woocommerce"
            ? {
                description: entry.wooProduct.description,
                short_description: entry.wooProduct.short_description,
                attributes: entry.wooProduct.attributes,
                sku: entry.wooProduct.sku,
              }
            : undefined,
        // Odoo's product page is likewise the only place its specs live,
        // and it's already fetched above -- cached the same way wooRaw is,
        // so extract-specs.mjs never refetches an Odoo page either. Raw
        // HTML kept (not pre-parsed) since the fpd-sk/fpd-sv parser lives
        // in extract-specs.mjs, matching where every other source's spec
        // parsing lives.
        odooRaw: sourceType === "odoo" ? { html: odooHtml } : undefined,
      });
    }
  }
}

function findExistingFile(outDir, hash) {
  if (!existsSync(outDir)) return null;
  return readdirSync(outDir).find((f) => f.includes(`-${hash}`) && f.endsWith(".webp"));
}

/** True identity of a scraped product is its sourceUrl, not its title-slug
 *  key -- returns the existing entry's key if any entry already has this
 *  exact sourceUrl, regardless of what it's keyed under. */
function findSlugBySourceUrl(scrapedImages, sourceUrl) {
  for (const [slug, entry] of Object.entries(scrapedImages)) {
    if (entry.sourceUrl === sourceUrl) return slug;
  }
  return null;
}

/** Returns `baseSlug` unchanged if it's free, or already belongs to an
 *  entry with this same sourceUrl (the upsert-in-place case). Otherwise
 *  two DIFFERENT products collided on their title-slug -- append -2, -3,
 *  etc. until a free key is found, so the earlier product is never
 *  silently overwritten. */
function uniqueSlugFor(scrapedImages, baseSlug, sourceUrl) {
  const existing = scrapedImages[baseSlug];
  if (!existing || existing.sourceUrl === sourceUrl) return baseSlug;

  for (let n = 2; ; n++) {
    const candidate = `${baseSlug}-${n}`;
    const candidateEntry = scrapedImages[candidate];
    if (!candidateEntry || candidateEntry.sourceUrl === sourceUrl) return candidate;
  }
}

/** Upserts by product slug. Only the fields this pipeline owns (images,
 *  sourceUrl, name, categorySlug, draft, sourceType, wooRaw) are written --
 *  the human-facing GiftProduct fields (description/moq/customizable/
 *  features) live entirely in products.ts SEEDS and are never touched
 *  here, matching extract-images.mjs's contract. `wooRaw` is a WooCommerce-
 *  only cache of raw source fields (see the call site) that extract-
 *  specs.mjs reads instead of refetching -- also never written by hand.
 *  `draft` is only set to true on first discovery; once a human flips it
 *  to false in scrapedImages.json (after reviewing the product), re-
 *  running this script must not silently draft it again. */
function upsertScrapedEntry(scrapedImages, slug, fields) {
  const existing = scrapedImages[slug];
  // Object spread would otherwise let an explicit `undefined` in `fields`
  // (e.g. sizeChart when this run found none) clobber a previously stored
  // value -- drop undefined keys so only fields this run actually has
  // data for are written.
  const definedFields = Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined));
  scrapedImages[slug] = {
    ...existing,
    ...definedFields,
    draft: existing?.draft ?? true,
  };
}

async function main() {
  // A multi-category source (categorySlug: null, e.g. fuzo) is matched by
  // its `name` instead, since --category filters against a single
  // GIFT_CATEGORIES slug and this source deliberately isn't one.
  const sources = onlyCategory
    ? GIFTING_PRODUCT_SOURCES.filter((s) => s.categorySlug === onlyCategory || s.name === onlyCategory)
    : GIFTING_PRODUCT_SOURCES;

  if (sources.length === 0) {
    console.error(`[extract-products] no category "${onlyCategory}" in gifting-product-sources.config.mjs`);
    process.exit(1);
  }

  const scrapedImages = loadScrapedImages();
  const summary = {};
  const skippedLog = []; // { slug, sourceUrl, reason } -- written to skipped.json below, multi-category sources only

  for (const source of sources) {
    await processCategory({ ...source, skippedLog }, scrapedImages, summary);
  }

  if (!dryRun) {
    saveScrapedImages(scrapedImages);
    if (skippedLog.length > 0) saveSkippedProducts(skippedLog);
  }

  console.log("\n[extract-products] summary" + (dryRun ? " (dry run -- nothing written)" : ""));
  for (const [categorySlug, s] of Object.entries(summary)) {
    console.log(
      `  ${categorySlug}: ${s.found} found, ${s.downloaded} downloaded, ${s.skippedDuplicate} skipped (duplicate), ${s.skippedError} skipped (error), ${s.skippedComingSoon} skipped (Coming Soon), ${s.skippedNotClassified} skipped (not classified)`
    );
  }

  if (shouldPrune) {
    if (dryRun) {
      console.log("\n[extract-products] --prune skipped -- has no effect during --dry-run (scrapedImages.json wasn't written, so everything would look unreferenced)");
    } else {
      console.log();
      pruneImages({ categorySlug: onlyCategory, confirmDelete: pruneConfirmDelete });
    }
  }
}

main().catch((err) => {
  console.error("[extract-products] failed:", err);
  process.exit(1);
});
