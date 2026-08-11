/**
 * Runs after `vite build` (see package.json's "build" script) and writes
 * dist/sitemap.xml. The build output is uploaded by hand to Hostinger via
 * the file manager, with no CI in between, so if this isn't wired into
 * `npm run build` itself the sitemap will silently go stale or missing.
 *
 * Reads the same TECH_CATALOG/courses.json/GIFT_CATEGORIES/GIFT_PRODUCTS
 * data the app itself renders from, rather than a hand-maintained URL
 * list, so removing a course (see courses.json) or adding a gifting
 * category is automatically reflected here on the next build.
 *
 * The two .ts data modules (categories.ts, products.ts) are transformed
 * with Vite's bundled transformWithOxc rather than requiring a separate
 * TS runtime dependency (tsx/ts-node) just for this one script.
 */
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { transformWithOxc } from "vite";

const ROOT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const SITE_ORIGIN = "https://protechsavvy.com";
const OUT_DIR = path.join(ROOT, "dist");
const TMP_DIR = mkdtempSync(path.join(tmpdir(), "pts-sitemap-"));

function xmlEscape(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
  })[c]);
}

function urlEntry(loc, { changefreq = "monthly", priority = "0.5" } = {}) {
  return `  <url>\n    <loc>${xmlEscape(SITE_ORIGIN + loc)}</loc>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

async function main() {
  // categories.ts imports slug.ts; both need to resolve their sibling import
  // by relative path once compiled to the temp dir, so compile slug.ts first
  // and let categories.ts/products.ts re-resolve against the real src tree
  // instead -- simplest fix is compiling in place next to a copy of lib/slug.
  const slugSrc = readFileSync(path.join(ROOT, "src/lib/slug.ts"), "utf8");
  const slugJs = (await transformWithOxc(slugSrc, "slug.ts", { sourcemap: false })).code;
  writeFileSync(path.join(TMP_DIR, "slug.mjs"), slugJs);

  const catSrc = readFileSync(path.join(ROOT, "src/features/gifting/data/categories.ts"), "utf8")
    .replace('from "../../../lib/slug"', 'from "./slug.mjs"');
  const catJs = (await transformWithOxc(catSrc, "categories.ts", { sourcemap: false })).code;
  writeFileSync(path.join(TMP_DIR, "categories.mjs"), catJs);

  const prodSrc = readFileSync(path.join(ROOT, "src/features/gifting/data/products.ts"), "utf8")
    .replace('from "../../../lib/slug"', 'from "./slug.mjs"')
    .replace('from "./categories"', 'from "./categories.mjs"');
  const prodJs = (await transformWithOxc(prodSrc, "products.ts", { sourcemap: false })).code;
  writeFileSync(path.join(TMP_DIR, "products.mjs"), prodJs);

  const { GIFT_CATEGORIES } = await import(pathToFileURL(path.join(TMP_DIR, "categories.mjs")).href);
  const { GIFT_PRODUCTS } = await import(pathToFileURL(path.join(TMP_DIR, "products.mjs")).href);

  const courses = JSON.parse(readFileSync(path.join(ROOT, "src/data/courses.json"), "utf8"));

  const urls = [];

  // Static pages. No /about route exists in the app (App.jsx has no
  // <Route path="/about">) despite routes.ts defining an "about" builder --
  // deliberately excluded rather than emitting a URL that 404s.
  urls.push(urlEntry("/", { changefreq: "weekly", priority: "1.0" }));
  urls.push(urlEntry("/training", { changefreq: "weekly", priority: "0.9" }));
  urls.push(urlEntry("/catalog", { changefreq: "weekly", priority: "0.9" }));
  urls.push(urlEntry("/gifting", { changefreq: "weekly", priority: "0.9" }));
  urls.push(urlEntry("/careers", { priority: "0.4" }));
  urls.push(urlEntry("/testimonials", { priority: "0.4" }));
  urls.push(urlEntry("/skillstream", { priority: "0.5" }));
  urls.push(urlEntry("/printing-methods", { priority: "0.3" }));
  urls.push(urlEntry("/terms", { changefreq: "yearly", priority: "0.2" }));
  urls.push(urlEntry("/privacy", { changefreq: "yearly", priority: "0.2" }));

  // Gifting categories + products.
  for (const cat of GIFT_CATEGORIES) {
    urls.push(urlEntry(`/gifting/c/${cat.slug}`, { priority: "0.7" }));
  }
  for (const prod of GIFT_PRODUCTS) {
    urls.push(urlEntry(`/gifting/c/${prod.categorySlug}/p/${prod.slug}`, { priority: "0.6" }));
  }

  // Course detail pages -- courses.json already has the 14 removed
  // Project Management & Agile courses deleted, so no separate exclusion
  // list is needed here; whatever's in the file is what's live.
  for (const course of courses) {
    urls.push(urlEntry(`/course/${course.slug}`, { priority: "0.6" }));
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;

  writeFileSync(path.join(OUT_DIR, "sitemap.xml"), xml);
  console.log(`[sitemap] wrote dist/sitemap.xml -- ${urls.length} URLs (${GIFT_CATEGORIES.length} gifting categories, ${GIFT_PRODUCTS.length} gifting products, ${courses.length} courses)`);

  rmSync(TMP_DIR, { recursive: true, force: true });
}

main().catch((err) => {
  console.error("[sitemap] failed:", err);
  process.exit(1);
});
