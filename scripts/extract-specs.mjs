#!/usr/bin/env node
/**
 * Populates GiftProduct.specs, .description, .descriptionSource for every
 * entry in scrapedImages.json (backfilling existing entries, not just new
 * ones). Two layers, EXCEPT for fuzo (sourceType "odoo"), which bypasses
 * both in favour of its own dedicated parser -- see below:
 *
 *  1. specs: parsed from the source product page's body_html + variant/
 *     option data. Factual attributes only, per-category field list (see
 *     SPEC_EXTRACTORS below) -- prose is discarded. A field not found in
 *     the source text is simply absent from the object; nothing is guessed
 *     or inferred beyond what the source literally states (title-derived
 *     fields like apparel neck/sleeve type are still literal facts the
 *     source states, just in the title rather than the body).
 *
 *  2. description: a short, per-category template filled in from whatever
 *     specs were found (see DESCRIPTION_TEMPLATES). A clause whose spec is
 *     missing is omitted, never filled with a placeholder.
 *
 * fuzo.in (Odoo) entries never touch either of these -- its product pages
 * carry genuinely structured fpd-sk/fpd-sv spec rows and a fpd-features-
 * content bullet list (see extractOdooProduct), which is a strictly
 * better signal than guessing at labels in prose, so the per-category
 * regex extractors are never even attempted on this source. specs there
 * are Colour, Dimensions, Capacity (when present), and Features only --
 * fuzo's own MRP/GST Rate (its retail pricing, not ours) go to a separate
 * `sourcePricing` field that must never render on our product pages, and
 * Product Code/HSN-SAC go to `sourceMetadata` (useful for matching back to
 * the source catalog, not something a shopper needs in a specs table).
 *
 *   node scripts/extract-specs.mjs [--category <slug>] [--dry-run]
 *
 * body_html was never retained on existing entries (they only ever needed
 * images), so this script re-fetches each product's own page --
 * <sourceUrl>.json -- to get it (WooCommerce and fuzo/Odoo entries are the
 * exceptions: extract-products.mjs already cached their raw HTML as
 * wooRaw/odooRaw at ingestion time, since neither platform exposes a
 * separate per-product JSON endpoint the way Shopify does, so there's
 * nothing to refetch there). Images are unaffected: this script never
 * calls the image download/dedupe path, so a backfill run's "downloaded"
 * count should be ~0 (it doesn't touch scripts/extract-products.mjs's
 * image pipeline at all).
 *
 * Never overwrites an entry whose descriptionSource is already "manual" --
 * per-entry, checked before every write.
 *
 * Rate limited to ~1 request/second (same convention as extract-products.mjs).
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const SCRAPED_JSON_PATH = path.join(ROOT, "src/features/gifting/data/scrapedImages.json");
const MIN_REQUEST_GAP_MS = 1000;

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const categoryArgIndex = args.indexOf("--category");
const onlyCategory = categoryArgIndex >= 0 ? args[categoryArgIndex + 1] : null;

let lastRequestAt = 0;
async function throttle() {
  const wait = lastRequestAt + MIN_REQUEST_GAP_MS - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastRequestAt = Date.now();
}
async function throttledFetch(url) {
  await throttle();
  return fetch(url);
}

function loadScrapedImages() {
  return JSON.parse(readFileSync(SCRAPED_JSON_PATH, "utf8"));
}
function saveScrapedImages(data) {
  const sorted = Object.fromEntries(Object.entries(data).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(SCRAPED_JSON_PATH, JSON.stringify(sorted, null, 2) + "\n");
}

/** General fix, not source-specific: a blanket `<[^>]+>` -> " " strip alone
 *  makes every structural boundary -- a table cell, a table row, a list
 *  item, a line break -- collapse into the exact same single space as an
 *  ordinary word gap. That's indistinguishable from prose once collapsed,
 *  which is silently wrong whenever the source encodes real structure this
 *  way -- e.g. xech's "Inflate XL" PSI chart (a <table> of tyre type / PSI
 *  / inflation-time rows) would otherwise flatten into one run-on sentence
 *  with tyre types, sizes, and PSI values all mashed together with no way
 *  to tell which number belongs to which row. Explicit separators are
 *  inserted at these boundaries BEFORE the blanket strip runs, so the
 *  structure survives as text (" | " between cells, " || " between rows/
 *  list items/line breaks) instead of disappearing. Benefits every source,
 *  not just xech -- this was always a latent bug, just not one any
 *  extractor's regex happened to trip over yet. */
function stripHtml(html) {
  return html
    .replace(/<\/t[dh]>/gi, " | ")
    .replace(/<\/tr>/gi, " || ")
    .replace(/<\/li>/gi, " || ")
    .replace(/<br\s*\/?>/gi, " || ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&ndash;/g, "-")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/* ── WooCommerce-specific body_html shapes ───────────────────────────────
 * Two structured-but-undelimited formats seen across corporate-concepts
 * (and likely other WooCommerce sources): a plain "* phrase<br/>" bullet
 * dump with no label/value delimiter at all, and a "<li><strong>Label
 * </strong>: value</li>" list. Neither survives stripHtml cleanly enough
 * for the label-delimited regexes below to bound correctly (a stripped
 * "<li>" boundary is just a space, indistinguishable from a normal word
 * gap -- see stripHtml's list/table-boundary handling above), so both are
 * matched directly against the raw body_html instead, before any
 * stripping happens. */

/** Splits a "* phrase<br/>* phrase<br/>..." style body into its individual
 *  bullet phrases (e.g. ["Cover material Cork", "A5 size 80 GSM", "196
 *  pages", ...]). Returns [] if the body doesn't look like this format at
 *  all (no "*"-prefixed lines), so callers can tell "this format isn't
 *  present" apart from "present but empty". */
function extractAsteriskBullets(bodyHtml) {
  const normalized = bodyHtml.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, " ");
  const lines = normalized.split(/\n|(?=\*)/).map((s) => s.trim());
  const bullets = lines.filter((s) => s.startsWith("*")).map((s) => stripHtml(s.slice(1)));
  return bullets.filter(Boolean);
}

/** Parses "<li><strong>Label</strong>: value</li>" list items into a
 *  Map(label -> value), label lowercased for lookup. Only <li>s that
 *  actually have this exact strong-label-then-colon shape are captured --
 *  plain <li>Includes Box</li> bullets with no label are intentionally
 *  skipped here (they're prose, not a labelled fact). */
function extractLiLabelValues(bodyHtml) {
  const map = new Map();
  const re = /<li[^>]*>\s*<strong[^>]*>\s*([^<]+?)\s*<\/strong>\s*:?\s*([^<]*?)\s*<\/li>/gi;
  let m;
  while ((m = re.exec(bodyHtml))) {
    const label = stripHtml(m[1]).toLowerCase();
    const value = stripHtml(m[2]);
    if (label && value) map.set(label, value);
  }
  return map;
}

/* ── fuzo.in (Odoo) spec parser ───────────────────────────────────────────
 * Genuinely structured key/value markup (fpd-sk/fpd-sv spec rows, plus a
 * fpd-features-content bullet list), consistent across every product type
 * on the site (lamps, bags, notebooks, chargers, drinkware alike -- see
 * the inspection this was built from). This REPLACES the per-category
 * regex extractors entirely for fuzo entries -- SPEC_EXTRACTORS/
 * DESCRIPTION_TEMPLATES below are never consulted for sourceType "odoo" --
 * since guessing at labels in prose is a strictly worse signal than a
 * label the source already put in its own dedicated markup. See
 * extractOdooProduct's call site in main() for the full bypass. */

/** Extracts one `<span class="fpd-sk">Label:</span><span class="fpd-sv">
 *  ...</span></div>` row's value. Colour's value nests further markup
 *  (a swatch span per color, the name in a `title="..."` attribute, not
 *  as text) -- checked first, since a naive tag-strip on that shape
 *  yields nothing. Every other field is plain text once tags are
 *  stripped. Returns null if the row isn't present on this product (e.g.
 *  Capacity, which only appears on drinkware). */
function extractOdooField(html, label) {
  const re = new RegExp(`<span class="fpd-sk">\\s*${label}\\s*:?\\s*</span>\\s*<span class="fpd-sv">([\\s\\S]*?)</span>\\s*</div>`, "i");
  const m = html.match(re);
  if (!m) return null;

  const swatchTitles = [...m[1].matchAll(/class="fpd-swatch"[^>]*title="([^"]*)"/g)].map((x) => x[1]);
  if (swatchTitles.length > 0) return swatchTitles.join(", ");

  return stripHtml(m[1]) || null;
}

/** The fpd-features-content bullet list (e.g. "Capacity: 530 ML",
 *  "Rechargeable In-Built Battery: 1500 mAh") -- kept as short factual
 *  strings, same spirit as the other sources' feature lists, not split
 *  into further label/value pairs since not every bullet has one (e.g.
 *  "Travel Friendly" is a bare feature, not a "Label: value" fact). A
 *  handful of fuzo's own <li>s have a stray trailing <br> before </li>
 *  (seen on CableVerse: "...Charge Function<br></li>") -- stripHtml's
 *  general <br> -> " || " boundary marker is correct for a real line
 *  break but reads as junk on a one-line bullet, so a trailing " ||" is
 *  trimmed off each bullet here specifically (not a general stripHtml
 *  change, since a real internal " || " inside one bullet's text should
 *  still show through). */
function extractOdooFeatures(html) {
  const m = html.match(/<div class="fpd-features-content"><ul>([\s\S]*?)<\/ul>/);
  if (!m) return [];
  return [...m[1].matchAll(/<li>([\s\S]*?)<\/li>/g)]
    .map((x) => stripHtml(x[1]).replace(/\s*\|\|\s*$/, ""))
    .filter(Boolean);
}

/** Parses one fuzo (Odoo) product page into { specs, sourcePricing,
 *  sourceMetadata }. Deliberately three separate buckets, not one flat
 *  object, per product-owner decision:
 *
 *   - specs: Colour, Dimensions, Capacity (when present) + the features
 *     list -- the only fields shown to our users.
 *   - sourcePricing: MRP + GST Rate -- fuzo's own retail pricing, kept
 *     for reference only. Callers must never render this on our product
 *     pages; it isn't ours to quote.
 *   - sourceMetadata: Product Code + HSN/SAC -- useful internally (e.g.
 *     customs classification, matching back to the source catalog) but
 *     not a "spec" a shopper cares about, so kept out of the specs table.
 */
function extractOdooProduct(html) {
  const specs = {};
  const colour = extractOdooField(html, "Colour");
  if (colour) specs["Colour"] = colour;
  const dims = extractOdooField(html, "Product Dimensions");
  if (dims) specs["Dimensions"] = dims;
  const capacity = extractOdooField(html, "Capacity");
  if (capacity) specs["Capacity"] = capacity;
  const features = extractOdooFeatures(html);
  if (features.length > 0) specs["Features"] = features.join("; ");

  const mrp = extractOdooField(html, "MRP");
  const gst = extractOdooField(html, "GST Rate");
  const sourcePricing = mrp || gst ? { mrp: mrp ?? undefined, gstRate: gst ?? undefined } : undefined;

  const productCode = extractOdooField(html, "Product Code");
  const hsn = extractOdooField(html, "HSN/SAC");
  const sourceMetadata = productCode || hsn ? { productCode: productCode ?? undefined, hsn: hsn ?? undefined } : undefined;

  // fuzo's own <meta name="description"> is already well-written marketing
  // copy (e.g. "Enjoy café-style drinks with FUZO BREWSTER self-stirring
  // mug featuring frother, rechargeable battery, and borosilicate glass
  // design for home or office.") -- used directly rather than
  // reconstructed from specs the way DESCRIPTION_TEMPLATES does for the
  // other sources, since it's simply better prose than a template could
  // produce and needs no per-category clause logic to assemble.
  const metaMatch = html.match(/<meta name="description" content="([^"]*)"/);
  const description = metaMatch ? stripHtml(metaMatch[1]) : "";

  return { specs, description, sourcePricing, sourceMetadata };
}

/* ── Per-category field extractors ───────────────────────────────────────
 * Each extractor receives { text (stripped body_html), title, options
 * (Shopify product.options), attributes (WooCommerce product.attributes) }
 * and returns a partial Record<string,string>. A field is omitted entirely
 * when its pattern doesn't match -- no fallback value, no guessing. */

/** Shopify's product.options ([{name, values: [...strings]}]) and
 *  WooCommerce's product.attributes ([{name, taxonomy, terms: [{name,
 *  slug}]}]) are shaped differently for the same underlying fact (e.g. a
 *  color option/attribute) -- normalise both into the same
 *  [{name, values: [...strings]}] shape once here, so every extractor
 *  below can keep reading `options` the way it always has instead of two
 *  parallel code paths per field (colors, sizes, ...). Only one of the two
 *  is ever passed for a given product. */
function normalizeOptions({ options, attributes }) {
  if (options) return options;
  if (!attributes) return undefined;
  return attributes.map((a) => ({
    name: a.name,
    values: (a.terms ?? []).map((t) => t.name),
  }));
}

function extractColors(options) {
  const colorOption = options?.find((o) => /^colou?r$/i.test(o.name));
  if (!colorOption || colorOption.values.length === 0) return undefined;
  return colorOption.values.join(", ");
}

function extractSizes(options) {
  const sizeOption = options?.find((o) => /^size$/i.test(o.name));
  if (!sizeOption || sizeOption.values.length === 0) return undefined;
  // "Default Title" / single-variant placeholder isn't a real size.
  const real = sizeOption.values.filter((v) => !/^default title$/i.test(v));
  if (real.length === 0) return undefined;
  return real.join(", ");
}

const APPAREL_EXTRACTOR = ({ text, title, options }) => {
  const specs = {};

  let m = text.match(/Composition\s*[-:]\s*([\d]+%\s*[A-Za-z]+(?:\s*&\s*[\d]+%\s*[A-Za-z]+)*)/i);
  if (m) specs["Material"] = m[1].trim();

  m = text.match(/Fabric\s*[-:]\s*([A-Za-z][A-Za-z\s]{2,30}?Fabric)/i);
  if (m) specs["Fabric"] = m[1].trim();

  m = text.match(/GSM\s*[-–:]\s*(\d+)/i);
  if (m) specs["GSM"] = m[1];

  m = title.match(/\b(Slim|Regular|Relaxed|Oversized|Classic)\s+Fit\b/i);
  if (m) specs["Fit"] = m[1];

  m = title.match(/\b(Full Sleeve|Half Sleeve|Sleeveless|Short Sleeve|Long Sleeve)\b/i);
  if (m) specs["Sleeve"] = m[1];

  m = title.match(/\b(Round Neck|V[- ]Neck|Collar|Polo|Crew Neck|Mandarin Collar)\b/i);
  if (m) specs["Neck"] = m[1];

  const colors = extractColors(options);
  if (colors) specs["Colors"] = colors;

  const sizes = extractSizes(options);
  if (sizes) specs["Sizes"] = sizes;

  return specs;
};

const BAGS_EXTRACTOR = ({ text, options }) => {
  const specs = {};

  // Two source styles seen in practice: labelled bullets ("Fabric: 100%
  // Polyester", "Material - ABS") and flowing prose ("made from 1200D
  // polyester", "crafted from durable 1220D twill polyester", "polypropylene
  // trolley"). Try labelled first since it's more precise when present.
  let m =
    text.match(/Fabric\s*[-:]\s*([\d]+%\s*[A-Za-z]+)/i) ??
    text.match(/Material\s*[-:]\s*([A-Za-z][A-Za-z\s]{1,25}?)(?=\s{2,}|\s*(?:Capacity|Measurements|Warranty|Colou?r)|$)/i) ??
    text.match(/(?:made|crafted)\s+from\s+(?:durable\s+)?([\w\s]+?(?:polyester|polypropylene|nylon|leather|canvas|cotton|polycarbonate))/i) ??
    text.match(/\b((?:100%\s*)?(?:Polyester|Polypropylene|Nylon|Leather|Canvas|Cotton|Polycarbonate))\b/i);
  if (m) specs["Material"] = m[1].trim();

  m =
    text.match(/Capacity\s*[-:]\s*([\d.]+\s*(?:Ltr\.?|L\b|litre[s]?))/i) ??
    text.match(/(\d+)(?:-\d+)?\s*L\s+backpack/i);
  if (m) specs["Capacity (L)"] = /^\d+$/.test(m[1]) ? `${m[1]}L` : m[1].replace(/Ltr\.?|litre[s]?/i, "L").trim();

  m = text.match(/Measurements?\s*[-:]\s*([\dLHWlhw*x."'\s]+?)(?=\s{2,}|$)/i);
  if (m) specs["Dimensions"] = m[1].trim();

  m =
    text.match(/(1[3-7](?:\.\d)?)\s*(?:"|inch(?:es)?)\s*laptop/i) ??
    text.match(/laptop\s*(?:sleeve|compartment)?\s*(?:up to)?\s*(1[3-7](?:\.\d)?)\s*(?:"|inch(?:es)?)/i) ??
    text.match(/(1[3-7](?:\.\d)?)-inch\s+laptop/i);
  if (m) specs["Laptop Size"] = `${m[1]}"`;

  m = text.match(/(\d+)\s*compartments?/i);
  if (m) specs["Compartments"] = m[1];

  m = text.match(/\b(Zipper|Zip closure|Drawstring|Magnetic|Buckle|Velcro|Number Lock|Resettable Lock|TSA Lock)\b/i);
  if (m) specs["Closure"] = m[1];

  const colors = extractColors(options);
  if (colors) specs["Colors"] = colors;

  return specs;
};

const DRINKWARE_EXTRACTOR = ({ text, options }) => {
  const specs = {};

  let m = text.match(/Material\s*[-:]\s*([A-Za-z][A-Za-z\s]{1,25}?)(?=\s{2,}|\s*(?:Capacity|Colou?r)|$)/i) ?? text.match(/\b(Stainless Steel|Copper|Glass|Borosilicate|Plastic|Ceramic|Aluminium)\b/i);
  if (m) specs["Material"] = m[1].trim();

  m = text.match(/Capacity\s*[-:]\s*([\d,]+)\s*ml/i) ?? text.match(/([\d,]+)\s*ml\b/i);
  if (m) specs["Capacity (ml)"] = m[1].replace(/,/g, "");

  if (/\bdouble[\s-]?wall(?:ed)?\b|\bvacuum[\s-]?insulated\b|\binsulated\b/i.test(text)) specs["Insulated"] = "Yes";

  m = text.match(/\b(Screw|Flip|Push|Sipper|Straw)\s*(?:Cap|Lid)?\b/i);
  if (m) specs["Lid Type"] = m[1];

  if (/dishwasher[\s-]?safe/i.test(text)) specs["Dishwasher Safe"] = "Yes";
  else if (/not\s+dishwasher[\s-]?safe|hand\s*wash\s*only/i.test(text)) specs["Dishwasher Safe"] = "No";

  const colors = extractColors(options);
  if (colors) specs["Colors"] = colors;

  return specs;
};

const ELECTRONICS_EXTRACTOR = ({ text, options }) => {
  const specs = {};

  let m = text.match(/Capacity[-:\s]*([\d,]+)\s*m[Aa][Hh]/i) ?? text.match(/([\d,]+)\s*mAh/i);
  if (m) specs["Capacity (mAh)"] = m[1].replace(/,/g, "");

  m = text.match(/(?:Power\s*)?Output[-:\s]*([\d.]+\s*W)\b/i) ?? text.match(/([\d.]+)\s*Watt/i);
  if (m) specs["Power Output"] = /W$/i.test(m[1].trim()) ? m[1].trim() : `${m[1]}W`;

  m =
    text.match(/([\d.]+)\s*(?:hrs?|hours?)\s*(?:of\s*)?(?:playback|battery|backup|playtime)/i) ??
    text.match(/battery\s*(?:life|backup)[-:\s]*([\d.]+)\s*(?:hrs?|hours?)/i) ??
    text.match(/(?:up\s*to\s*)?([\d.]+)\s*(?:hrs?|hours?)\s*playtime/i);
  if (m) specs["Battery Life"] = `${m[1]} hrs`;

  const connMatches = text.match(/\b(Bluetooth(?:\s*\d+(?:\.\d+)?)?|Wireless|Type[- ]?C|Micro\s*USB|USB(?:[- ]?A)?|NFC|Wi-?Fi|AUX|TF\s*Card)\b/gi);
  if (connMatches) {
    const unique = [...new Set(connMatches.map((s) => s.trim()))];
    specs["Connectivity"] = unique.join(", ");
  }

  m = text.match(/(\d+)\s*[- ]?in[- ]?1\b/i);
  if (m) specs["Ports"] = `${m[1]}-in-1`;

  m = text.match(/Warranty[-:\s]*(\d+\s*(?:Year|Month)s?)/i) ?? text.match(/(\d+\s*(?:Year|Month)s?)\s*Warranty/i);
  if (m) specs["Warranty"] = m[1].trim();

  const colors = extractColors(options);
  if (colors) {
    specs["Colors"] = colors;
  } else {
    m = text.match(/Available\s*In\s*(\d+)\s*Colou?rs?/i);
    if (m) specs["Colors"] = `${m[1]} colors available`;
  }

  return specs;
};

const STATIONERY_EXTRACTOR = ({ text, options, bodyHtml }) => {
  const specs = {};

  // WooCommerce's "<li><strong>Label</strong>: value</li>" list, matched
  // directly against the raw HTML (see extractLiLabelValues) -- checked
  // first since it's the most precise signal when present.
  const liValues = bodyHtml ? extractLiLabelValues(bodyHtml) : new Map();

  let m = text.match(/Material\s*[-:]\s*([A-Za-z][A-Za-z\s]{1,25}?)(?=\s{2,}|\s*(?:Pages|Size|GSM|Colou?r)|$)/i) ?? text.match(/\b(PU Leather|Leather|Cardboard|Metal|Plastic|Wood)\b/i);
  if (m) specs["Material"] = m[1].trim();
  else if (liValues.has("material")) specs["Material"] = liValues.get("material");

  m = text.match(/(\d+)\s*pages?\b/i);
  if (m) specs["Page Count"] = m[1];
  else if (liValues.has("pages") || liValues.has("page count")) specs["Page Count"] = liValues.get("pages") ?? liValues.get("page count");

  m = text.match(/(\d+)\s*gsm\b/i);
  if (m) specs["Paper GSM"] = m[1];

  m = text.match(/\b(A4|A5|A6|B5)\b/i);
  if (m) specs["Size/Format"] = m[1].toUpperCase();
  else if (liValues.has("size")) specs["Size/Format"] = liValues.get("size");

  m = text.match(/\b(Spiral|Perfect|Case|Wire-O|Stitched)\s*[- ]?bound\b/i) ?? text.match(/\b(Spiral|Perfect|Case)\s*binding\b/i);
  if (m) specs["Binding"] = m[1];
  else if (liValues.has("binding")) specs["Binding"] = liValues.get("binding");

  if (/refillable/i.test(text)) specs["Refillable"] = "Yes";
  else if (/non-refillable/i.test(text)) specs["Refillable"] = "No";

  // WooCommerce's undelimited "* phrase<br/>" bullet dump (see
  // extractAsteriskBullets) -- each bullet is a short standalone phrase
  // rather than a "Label: value" pair, so these are matched by keyword
  // against the whole phrase instead of split on a delimiter that isn't
  // there. Only fills fields not already found above.
  const bullets = bodyHtml ? extractAsteriskBullets(bodyHtml) : [];
  for (const bullet of bullets) {
    if (!specs["Material"]) {
      // Capped to 2 words after the label so a longer descriptive bullet
      // (e.g. "Hard Bound PU Cover Magnetic Flap Closure", which mentions
      // "Cover" but isn't a simple "cover material X" fact) doesn't get
      // its entire tail swallowed as if it were the material name.
      const mat =
        bullet.match(/\bmaterial\s+([A-Za-z]+(?:\s+[A-Za-z]+){0,1})\b/i) ??
        bullet.match(/^Cover\s+material\s+([A-Za-z]+(?:\s+[A-Za-z]+){0,1})\b/i);
      if (mat) specs["Material"] = mat[1].trim();
    }
    if (!specs["Binding"]) {
      const bind = bullet.match(/\b(Soft|Hard|Spiral|Perfect|Case|Wire-O|Stitched)\s*Bound\b/i);
      if (bind) specs["Binding"] = `${bind[1]} Bound`;
    }
    if (!specs["Refillable"] && /\bnon-refillable\b/i.test(bullet)) specs["Refillable"] = "No";
    else if (!specs["Refillable"] && /\brefillable\b/i.test(bullet)) specs["Refillable"] = "Yes";
  }

  const colors = extractColors(options);
  if (colors) specs["Colors"] = colors;
  else if (liValues.has("color") || liValues.has("colour")) {
    const val = liValues.get("color") ?? liValues.get("colour");
    // "Multiple Options Available" (seen verbatim on corporate-concepts) is
    // a placeholder, not an actual color name -- worse than no spec at all.
    if (!/multiple options available/i.test(val)) specs["Colors"] = val;
  }

  return specs;
};

const SPEC_EXTRACTORS = {
  apparel: APPAREL_EXTRACTOR,
  "bags-and-more": BAGS_EXTRACTOR,
  "drinkware-and-utility": DRINKWARE_EXTRACTOR,
  "electronics-and-gadgets": ELECTRONICS_EXTRACTOR,
  "stationery-and-office-accessories": STATIONERY_EXTRACTOR,
};

/* ── Per-category description templates ──────────────────────────────── */

function joinClauses(clauses) {
  const present = clauses.filter(Boolean);
  if (present.length === 0) return "";
  return present.join(" ");
}

const DESCRIPTION_TEMPLATES = {
  apparel: (name, specs) => {
    const material = specs["Material"] ? `made from ${specs["Material"]}` : specs["Fabric"] ? `made from ${specs["Fabric"]}` : "";
    const gsm = specs["GSM"] ? `${specs["GSM"]} GSM` : "";
    const neck = specs["Neck"] ? `${specs["Neck"].toLowerCase()} styling` : "";
    const fit = specs["Fit"] ? `${specs["Fit"].toLowerCase()} fit` : "";

    const openDetails = [material, gsm].filter(Boolean).join(", ");
    const sentence1 = openDetails
      ? `A corporate-gifting ${name.toLowerCase().includes("jacket") ? "jacket" : "apparel piece"}${openDetails ? `, ${openDetails}` : ""}.`
      : `A corporate-gifting apparel piece suited for branded employee or client kits.`;

    const styleBits = [neck, fit].filter(Boolean).join(" and ");
    const sentence2 = styleBits ? `Finished with ${styleBits}, available for bulk ordering with logo placement.` : `Available for bulk ordering with logo placement.`;

    return joinClauses([sentence1, sentence2]);
  },

  "bags-and-more": (name, specs) => {
    const material = specs["Material"] ? `constructed from ${specs["Material"]}` : "";
    const capacity = specs["Capacity (L)"] ? `${specs["Capacity (L)"]} capacity` : "";
    const opening = [material, capacity].filter(Boolean).join(" with ");
    const sentence1 = opening ? `A corporate-gifting bag ${opening}.` : `A corporate-gifting bag suited for branded onboarding or travel kits.`;

    const laptop = specs["Laptop Size"] ? `fits laptops up to ${specs["Laptop Size"]}` : "";
    const closure = specs["Closure"] ? `secured with a ${specs["Closure"].toLowerCase()} closure` : "";
    const bits = [laptop, closure].filter(Boolean).join(", ");
    const sentence2 = bits ? `${bits.charAt(0).toUpperCase() + bits.slice(1)}, available for bulk ordering with logo placement.` : `Available for bulk ordering with logo placement.`;

    return joinClauses([sentence1, sentence2]);
  },

  "drinkware-and-utility": (name, specs) => {
    const material = specs["Material"] ? `${specs["Material"]} drinkware` : "Drinkware";
    const capacity = specs["Capacity (ml)"] ? `with a ${specs["Capacity (ml)"]}ml capacity` : "";
    const sentence1 = `${material} for everyday corporate-gifting use${capacity ? ` ${capacity}` : ""}.`;

    const insulated = specs["Insulated"] === "Yes" ? "insulated for temperature retention" : "";
    const dishwasher = specs["Dishwasher Safe"] === "Yes" ? "dishwasher safe" : specs["Dishwasher Safe"] === "No" ? "hand-wash recommended" : "";
    const bits = [insulated, dishwasher].filter(Boolean).join(" and ");
    const sentence2 = bits ? `${bits.charAt(0).toUpperCase() + bits.slice(1)}, available for bulk ordering with logo placement.` : `Available for bulk ordering with logo placement.`;

    return joinClauses([sentence1, sentence2]);
  },

  "electronics-and-gadgets": (name, specs) => {
    const capacity = specs["Capacity (mAh)"] ? `${specs["Capacity (mAh)"]}mAh` : "";
    const output = specs["Power Output"] ? `${specs["Power Output"]} output` : "";
    const openBits = [capacity, output].filter(Boolean).join(", ");
    const sentence1 = openBits ? `A corporate-gifting electronic accessory with ${openBits}.` : `A corporate-gifting electronic accessory for branded tech kits.`;

    const connectivity = specs["Connectivity"] ? `supports ${specs["Connectivity"]}` : "";
    const warranty = specs["Warranty"] ? `backed by a ${specs["Warranty"]} warranty` : "";
    const bits = [connectivity, warranty].filter(Boolean).join(", ");
    const sentence2 = bits ? `${bits.charAt(0).toUpperCase() + bits.slice(1)}, available for bulk ordering with logo placement.` : `Available for bulk ordering with logo placement.`;

    return joinClauses([sentence1, sentence2]);
  },

  "stationery-and-office-accessories": (name, specs) => {
    const material = specs["Material"] ? `${specs["Material"]} stationery item` : "Stationery item";
    const format = specs["Size/Format"] ? `in ${specs["Size/Format"]} format` : "";
    const sentence1 = `${material} for corporate-gifting use${format ? ` ${format}` : ""}.`;

    const pages = specs["Page Count"] ? `${specs["Page Count"]} pages` : "";
    const binding = specs["Binding"] ? `${specs["Binding"].toLowerCase()} binding` : "";
    const bits = [pages, binding].filter(Boolean).join(", ");
    const sentence2 = bits ? `Featuring ${bits}, available for bulk ordering with logo placement.` : `Available for bulk ordering with logo placement.`;

    return joinClauses([sentence1, sentence2]);
  },
};

/* ── Main ─────────────────────────────────────────────────────────────── */

async function fetchProductJson(sourceUrl) {
  const jsonUrl = sourceUrl.replace(/\/?$/, ".json");
  const res = await throttledFetch(jsonUrl);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  const json = await res.json();
  if (!json.product) throw new Error("no product in response");
  return json.product;
}

/** Resolves { body_html, title, options, attributes } for one scraped
 *  entry, branching on entry.sourceType (set by extract-products.mjs) --
 *  never guessed from the domain. WooCommerce entries never hit the
 *  network here: extract-products.mjs already cached everything this
 *  needs onto `wooRaw` at ingestion time, because WooCommerce has no
 *  `<url>.json` per-product endpoint the way Shopify does (the Store API
 *  listing response is the only structured source available, and it was
 *  already fetched once, in full, then). Older entries predating
 *  `sourceType` (from before this branch existed) fall through to the
 *  Shopify refetch, matching this script's original behavior. */
async function resolveProductFields(entry) {
  if (entry.sourceType === "woocommerce") {
    if (!entry.wooRaw) throw new Error("woocommerce entry missing wooRaw (re-run extract-products.mjs for this category)");
    return {
      bodyHtml: entry.wooRaw.description || entry.wooRaw.short_description || "",
      title: undefined, // entry.name is always present and preferred below
      options: undefined,
      attributes: entry.wooRaw.attributes,
    };
  }

  const product = await fetchProductJson(entry.sourceUrl);
  return {
    bodyHtml: product.body_html || "",
    title: product.title,
    options: product.options,
    attributes: undefined,
  };
}

async function main() {
  const scrapedImages = loadScrapedImages();
  const entries = Object.entries(scrapedImages).filter(
    ([, v]) => !onlyCategory || v.categorySlug === onlyCategory
  );

  const summary = {}; // categorySlug -> { total, described, sparse, manual, failed }

  for (const [slug, entry] of entries) {
    const categorySlug = entry.categorySlug;
    const isOdoo = entry.sourceType === "odoo";
    // Odoo entries bypass SPEC_EXTRACTORS/DESCRIPTION_TEMPLATES entirely --
    // fuzo's fpd-sk/fpd-sv + features markup is a strictly better signal
    // than guessing at labels in prose, regardless of which of our
    // categories the product landed in (see extractOdooProduct's header
    // comment). Every other sourceType still uses the per-category regex
    // extractor as before.
    const extractor = !isOdoo && categorySlug && SPEC_EXTRACTORS[categorySlug];
    const template = !isOdoo && categorySlug && DESCRIPTION_TEMPLATES[categorySlug];
    if (!isOdoo && (!extractor || !template)) continue;

    summary[categorySlug] ??= { total: 0, described: 0, sparse: 0, manual: 0, failed: 0 };
    summary[categorySlug].total++;

    if (entry.descriptionSource === "manual") {
      summary[categorySlug].manual++;
      continue;
    }

    let specs, description, sourcePricing, sourceMetadata;
    if (isOdoo) {
      if (!entry.odooRaw?.html) {
        console.warn(`[extract-specs]   ${slug}: odoo entry missing odooRaw.html (re-run extract-products.mjs for this category)`);
        summary[categorySlug].failed++;
        continue;
      }
      ({ specs, description, sourcePricing, sourceMetadata } = extractOdooProduct(entry.odooRaw.html));
    } else {
      let fields;
      try {
        fields = await resolveProductFields(entry);
      } catch (err) {
        console.warn(`[extract-specs]   ${slug}: failed to fetch source page -- ${err.message}`);
        summary[categorySlug].failed++;
        continue;
      }

      const text = stripHtml(fields.bodyHtml);
      const options = normalizeOptions({ options: fields.options, attributes: fields.attributes });
      specs = extractor({ text, title: entry.name ?? fields.title ?? "", options, bodyHtml: fields.bodyHtml });
      description = template(entry.name ?? fields.title ?? "", specs);
    }

    if (Object.keys(specs).length <= 1) summary[categorySlug].sparse++;
    summary[categorySlug].described++;

    if (!dryRun) {
      scrapedImages[slug] = {
        ...entry,
        specs,
        description,
        descriptionSource: "auto",
        // fuzo's own retail price/GST -- reference only, never rendered on
        // our product pages (see extractOdooProduct's header comment).
        // Omitted (not written as undefined) for non-Odoo entries.
        ...(sourcePricing ? { sourcePricing } : {}),
        ...(sourceMetadata ? { sourceMetadata } : {}),
      };
    }
  }

  if (!dryRun) saveScrapedImages(scrapedImages);

  console.log("\n[extract-specs] summary" + (dryRun ? " (dry run -- nothing written)" : ""));
  for (const [categorySlug, s] of Object.entries(summary)) {
    console.log(
      `  ${categorySlug}: ${s.total} total, ${s.described} described, ${s.sparse} sparse (<=1 spec), ${s.manual} skipped (manual), ${s.failed} failed`
    );
  }
}

main().catch((err) => {
  console.error("[extract-specs] failed:", err);
  process.exit(1);
});
