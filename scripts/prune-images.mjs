#!/usr/bin/env node
/**
 * Finds (and optionally deletes) files under public/images/gifting/ that
 * scrapedImages.json no longer references -- e.g. left behind by a scraper
 * run that has since re-classified or replaced an image (see the apparel
 * re-run that orphaned every single-image-per-product file from before the
 * gallery/size-chart fix).
 *
 *   node scripts/prune-images.mjs [--category <slug>]   # list only
 *   node scripts/prune-images.mjs --yes                 # actually delete
 *
 * Reads src/features/gifting/data/scrapedImages.json directly (not the
 * full GIFT_PRODUCTS -- this pipeline only ever writes paths there, so
 * that's the authoritative source for what it owns) and treats every
 * `images[]` and `sizeChart` entry as referenced. A referenced .webp's
 * same-hash original-format sibling (the ${slug}-${hash}.<ext> file
 * written alongside it by extract-products.mjs/extract-images.mjs) is
 * also treated as referenced, even though only the .webp path is stored
 * in JSON -- deleting it would silently break the non-WebP fallback the
 * app never actually uses today, but there's no reason to prune a file
 * that was written as an intentional pair.
 *
 * Never deletes without --yes; without it, prints the unreferenced list
 * and exits 0 so it's safe to run in CI or by habit.
 */
import { readFileSync, readdirSync, statSync, unlinkSync, existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const IMAGES_ROOT = path.join(ROOT, "public/images/gifting");
const SCRAPED_JSON_PATH = path.join(ROOT, "src/features/gifting/data/scrapedImages.json");

function loadScrapedImages() {
  if (!existsSync(SCRAPED_JSON_PATH)) return {};
  return JSON.parse(readFileSync(SCRAPED_JSON_PATH, "utf8"));
}

/** All /images/gifting/... paths scrapedImages.json currently points at,
 *  as filesystem paths, plus each one's same-hash sibling (see header
 *  comment) so an intentional WebP+original pair is never split. */
export function collectReferencedPaths(scrapedImages) {
  const referenced = new Set();

  for (const entry of Object.values(scrapedImages)) {
    const publicPaths = [...(entry.images ?? []), entry.sizeChart].filter(Boolean);
    for (const publicPath of publicPaths) {
      const fsPath = path.join(ROOT, "public", publicPath.replace(/^\/+/, ""));
      referenced.add(fsPath);

      const dir = path.dirname(fsPath);
      const base = path.basename(fsPath, path.extname(fsPath)); // "<slug>-<hash>"
      if (existsSync(dir)) {
        for (const file of readdirSync(dir)) {
          if (path.basename(file, path.extname(file)) === base) {
            referenced.add(path.join(dir, file));
          }
        }
      }
    }
  }
  return referenced;
}

export function collectFilesOnDisk(categorySlug) {
  const dirs = categorySlug
    ? [path.join(IMAGES_ROOT, categorySlug)]
    : existsSync(IMAGES_ROOT)
      ? readdirSync(IMAGES_ROOT)
          .map((name) => path.join(IMAGES_ROOT, name))
          .filter((p) => statSync(p).isDirectory())
      : [];

  const files = [];
  for (const dir of dirs) {
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir)) {
      const fsPath = path.join(dir, file);
      if (statSync(fsPath).isFile()) files.push(fsPath);
    }
  }
  return files;
}

/** Core prune operation, shared by this script's CLI and extract-products.mjs's
 *  --prune flag. Lists (and, with confirmDelete, deletes) files under
 *  public/images/gifting/ that scrapedImages.json no longer references.
 *  Returns the list of unreferenced fs paths that were found (regardless
 *  of whether they were actually deleted). */
export function pruneImages({ categorySlug, confirmDelete, log = console.log, warn = console.warn } = {}) {
  const scrapedImages = loadScrapedImages();
  const referenced = collectReferencedPaths(scrapedImages);
  const onDisk = collectFilesOnDisk(categorySlug);

  const unreferenced = onDisk.filter((fsPath) => !referenced.has(fsPath));

  if (unreferenced.length === 0) {
    log(`[prune-images] nothing unreferenced -- public/images/gifting/${categorySlug ? categorySlug + "/" : ""} is clean (${onDisk.length} file(s) checked)`);
    return unreferenced;
  }

  log(`[prune-images] ${unreferenced.length} unreferenced file(s) under public/images/gifting/${categorySlug ? categorySlug + "/" : ""}:`);
  for (const fsPath of unreferenced) {
    log(`  ${path.relative(ROOT, fsPath)}`);
  }

  if (!confirmDelete) {
    log(`\n[prune-images] dry run -- re-run with --yes to delete these ${unreferenced.length} file(s)`);
    return unreferenced;
  }

  let deleted = 0;
  for (const fsPath of unreferenced) {
    try {
      unlinkSync(fsPath);
      deleted++;
    } catch (err) {
      warn(`[prune-images]   failed to delete ${path.relative(ROOT, fsPath)} -- ${err.message}`);
    }
  }
  log(`\n[prune-images] deleted ${deleted}/${unreferenced.length} file(s)`);
  return unreferenced;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const confirmDelete = args.includes("--yes");
  const categoryArgIndex = args.indexOf("--category");
  const onlyCategory = categoryArgIndex >= 0 ? args[categoryArgIndex + 1] : null;
  pruneImages({ categorySlug: onlyCategory, confirmDelete });
}
