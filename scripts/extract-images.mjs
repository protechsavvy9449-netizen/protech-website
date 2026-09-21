#!/usr/bin/env node
/**
 * Gifting product-image ingestion pipeline.
 *
 *   node scripts/extract-images.mjs [--category <slug>] [--dry-run]
 *
 * For each category in scripts/gifting-sources.config.mjs (or just the one
 * named by --category), fetches every source page, extracts product image
 * URLs, downloads the highest-resolution variant of each, normalises them
 * (slugified filename, resized to a max width, written as WebP alongside
 * the original format), and upserts the result into
 * src/features/gifting/data/scrapedImages.json keyed by product slug --
 * the one file products.ts reads scraped images from (see that file's
 * SCRAPED_IMAGES merge). Never write image data anywhere else; never
 * hardcode a source URL outside gifting-sources.config.mjs.
 *
 * Idempotent: re-running matches on content hash (skips re-downloading an
 * unchanged image) and on product slug (updates that entry's images list
 * in place rather than appending a duplicate).
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";
import sharp from "sharp";
import { GIFTING_SOURCES } from "./gifting-sources.config.mjs";

const ROOT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const IMAGES_ROOT = path.join(ROOT, "public/images/gifting");
const SCRAPED_JSON_PATH = path.join(ROOT, "src/features/gifting/data/scrapedImages.json");
const MAX_WIDTH = 1200;

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const categoryArgIndex = args.indexOf("--category");
const onlyCategory = categoryArgIndex >= 0 ? args[categoryArgIndex + 1] : null;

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

/** Picks the highest-resolution candidate from a srcset attribute, falling
 *  back to `src` when there's no srcset or it fails to parse. */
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

/** Extracts candidate product image URLs from a fetched page's HTML.
 *  Broad by design (any <img> with a plausible product-photo src) --
 *  source sites vary too much for a single CSS selector to cover; tighten
 *  this per-site once real source URLs are supplied. */
function extractImageUrls(html, pageUrl) {
  const dom = new JSDOM(html);
  const { document } = dom.window;
  const urls = new Set();

  for (const img of document.querySelectorAll("img")) {
    const raw = bestSrcFromSrcset(img.getAttribute("srcset"), img.getAttribute("src"));
    if (!raw) continue;
    try {
      const resolved = new URL(raw, pageUrl);
      if (resolved.protocol !== "http:" && resolved.protocol !== "https:") continue;
      urls.add(resolved.href);
    } catch {
      // Not a resolvable URL -- skip.
    }
  }
  return [...urls];
}

function contentHash(buffer) {
  return createHash("sha256").update(buffer).digest("hex").slice(0, 16);
}

async function downloadImage(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  const buffer = Buffer.from(await res.arrayBuffer());
  return buffer;
}

async function processCategory(source, scrapedImages, summary) {
  const { slug: categorySlug, pages } = source;
  const outDir = path.join(IMAGES_ROOT, categorySlug);
  const catSummary = { found: 0, downloaded: 0, skipped: 0, failed: 0 };
  summary[categorySlug] = catSummary;

  if (pages.length === 0) {
    console.log(`[extract-images] ${categorySlug}: no source pages configured -- skipping`);
    return;
  }

  if (!dryRun) mkdirSync(outDir, { recursive: true });

  // Existing content hashes in this category's output dir, so re-runs skip
  // images already downloaded even if scrapedImages.json was hand-edited
  // or deleted.
  const existingHashes = new Set();
  if (existsSync(outDir)) {
    for (const file of readdirSync(outDir)) {
      const match = file.match(/-([a-f0-9]{16})(?:@\d+x)?\.(webp|jpg|png)$/);
      if (match) existingHashes.add(match[1]);
    }
  }

  for (const pageUrl of pages) {
    let html;
    try {
      const res = await fetch(pageUrl);
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      html = await res.text();
    } catch (err) {
      console.warn(`[extract-images] ${categorySlug}: failed to fetch ${pageUrl} -- ${err.message}`);
      catSummary.failed++;
      continue;
    }

    const imageUrls = extractImageUrls(html, pageUrl);
    catSummary.found += imageUrls.length;

    const pageTitle = new JSDOM(html).window.document.title || pageUrl;
    const productSlug = slugifyName(pageTitle);
    const productImages = [];

    for (const imageUrl of imageUrls) {
      let buffer;
      try {
        buffer = await downloadImage(imageUrl);
      } catch (err) {
        console.warn(`[extract-images] ${categorySlug}: failed to download ${imageUrl} -- ${err.message}`);
        catSummary.failed++;
        continue;
      }

      const hash = contentHash(buffer);
      if (existingHashes.has(hash)) {
        catSummary.skipped++;
        continue;
      }

      const ext = path.extname(new URL(imageUrl).pathname).replace(".", "") || "jpg";
      const baseName = `${productSlug}-${hash}`;

      if (dryRun) {
        catSummary.downloaded++;
        existingHashes.add(hash);
        productImages.push(`/images/gifting/${categorySlug}/${baseName}.webp`);
        continue;
      }

      try {
        const image = sharp(buffer);
        const metadata = await image.metadata();
        const resizeWidth = metadata.width && metadata.width > MAX_WIDTH ? MAX_WIDTH : undefined;

        const originalPath = path.join(outDir, `${baseName}.${ext}`);
        await image
          .clone()
          .resize({ width: resizeWidth, withoutEnlargement: true })
          .toFile(originalPath);

        const webpPath = path.join(outDir, `${baseName}.webp`);
        await image
          .clone()
          .resize({ width: resizeWidth, withoutEnlargement: true })
          .webp({ quality: 82 })
          .toFile(webpPath);

        existingHashes.add(hash);
        catSummary.downloaded++;
        productImages.push(`/images/gifting/${categorySlug}/${baseName}.webp`);
      } catch (err) {
        console.warn(`[extract-images] ${categorySlug}: failed to process ${imageUrl} -- ${err.message}`);
        catSummary.failed++;
      }
    }

    if (productImages.length > 0) {
      const existing = scrapedImages[productSlug];
      scrapedImages[productSlug] = {
        images: [...new Set([...(existing?.images ?? []), ...productImages])],
        sourceUrl: pageUrl,
        name: existing?.name ?? pageTitle,
        categorySlug,
        groupName: existing?.groupName ?? "",
      };
    }
  }
}

async function main() {
  const sources = onlyCategory
    ? GIFTING_SOURCES.filter((s) => s.slug === onlyCategory)
    : GIFTING_SOURCES;

  if (sources.length === 0) {
    console.error(`[extract-images] no category "${onlyCategory}" in gifting-sources.config.mjs`);
    process.exit(1);
  }

  const scrapedImages = loadScrapedImages();
  const summary = {};

  for (const source of sources) {
    await processCategory(source, scrapedImages, summary);
  }

  if (!dryRun) saveScrapedImages(scrapedImages);

  console.log("\n[extract-images] summary" + (dryRun ? " (dry run -- nothing written)" : ""));
  for (const [categorySlug, s] of Object.entries(summary)) {
    console.log(
      `  ${categorySlug}: ${s.found} found, ${s.downloaded} downloaded, ${s.skipped} skipped, ${s.failed} failed`
    );
  }
}

main().catch((err) => {
  console.error("[extract-images] failed:", err);
  process.exit(1);
});
