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
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { transformWithOxc } from "vite";

// fileURLToPath decodes %20 etc. (paths with spaces) and Windows drive letters.
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SITE_ORIGIN = "https://www.protechsavvy.com";
const OUT_DIR = path.join(ROOT, "dist");
const TMP_DIR = mkdtempSync(path.join(tmpdir(), "pts-sitemap-"));

/** Minimal .env reader -- just need VITE_WP_API's value, not a full
 *  dotenv dependency for one line. This script runs as plain Node
 *  outside Vite, so import.meta.env isn't available here. */
function readWpApiBase() {
  const envPath = path.join(ROOT, ".env");
  if (!existsSync(envPath)) return null;
  const match = readFileSync(envPath, "utf8").match(/^VITE_WP_API=(.+)$/m);
  return match ? match[1].trim().replace(/\/+$/, "") : null;
}

const BLOG_SECTIONS = ["training", "gifting"];

/** Best-effort: build-time blog post enumeration for the sitemap. A
 *  failure here (CORS doesn't apply server-side, but the network could
 *  still be down, or a category may not exist yet in WordPress) must
 *  never fail the whole build -- falls back to zero blog URLs (the
 *  caller then falls back further, to mockPosts.ts) and logs why. */
async function fetchLiveBlogPostUrls(wpApiBase) {
  if (!wpApiBase) return [];
  const urls = [];
  for (const section of BLOG_SECTIONS) {
    try {
      const catRes = await fetch(`${wpApiBase}/wp/v2/categories?slug=${section}`);
      if (!catRes.ok) throw new Error(`categories?slug=${section} -> ${catRes.status}`);
      const [category] = await catRes.json();
      if (!category) {
        console.warn(`[sitemap] no WordPress category with slug "${section}" -- skipping (create it in WP admin to include ${section} posts)`);
        continue;
      }

      let page = 1;
      for (;;) {
        const postsRes = await fetch(`${wpApiBase}/wp/v2/posts?categories=${category.id}&per_page=100&page=${page}&_fields=slug,modified`);
        if (!postsRes.ok) throw new Error(`posts?categories=${category.id}&page=${page} -> ${postsRes.status}`);
        const posts = await postsRes.json();
        for (const post of posts) urls.push({ section, slug: post.slug, modified: post.modified });
        const totalPages = Number(postsRes.headers.get("X-WP-TotalPages") ?? 1);
        if (page >= totalPages || posts.length === 0) break;
        page++;
      }
    } catch (err) {
      console.warn(`[sitemap] couldn't fetch ${section} posts for sitemap -- continuing without them:`, err.message);
    }
  }
  return urls;
}

/**
 * Mirrors generate-rss.mjs's loadMockPosts -- same standalone transform,
 * same reason (mockPosts.ts only has a type-only, compile-time-erased
 * import, so it resolves with no sibling-import rewiring needed). Used
 * as the sitemap's fallback so /blog/<section>/<slug> URLs exist even
 * before any WordPress category is created, same as the RSS feed already
 * does -- previously this script had no such fallback, so every mock
 * post (training and gifting alike) was silently absent from the
 * sitemap regardless of how much mock content existed.
 */
async function loadMockBlogPostUrls() {
  const tmpDir = mkdtempSync(path.join(tmpdir(), "pts-sitemap-mock-"));
  try {
    const src = readFileSync(path.join(ROOT, "src/data/mockPosts.ts"), "utf8");
    const js = (await transformWithOxc(src, "mockPosts.ts", { sourcemap: false })).code;
    const tmpFile = path.join(tmpDir, "mockPosts.mjs");
    writeFileSync(tmpFile, js);
    const { MOCK_POSTS } = await import(pathToFileURL(tmpFile).href);
    return MOCK_POSTS.map((p) => ({ section: p.category, slug: p.slug, modified: p.date }));
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function fetchBlogPostUrls(wpApiBase) {
  const live = await fetchLiveBlogPostUrls(wpApiBase);
  if (live.length > 0) return live;
  return loadMockBlogPostUrls();
}

function xmlEscape(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
  })[c]);
}

function urlEntry(loc, { changefreq = "monthly", priority = "0.5", lastmod } = {}) {
  const lastmodTag = lastmod ? `\n    <lastmod>${xmlEscape(lastmod.slice(0, 10))}</lastmod>` : "";
  return `  <url>\n    <loc>${xmlEscape(SITE_ORIGIN + loc)}</loc>${lastmodTag}\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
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

  const scrapedImagesSrc = readFileSync(path.join(ROOT, "src/features/gifting/data/scrapedImages.json"), "utf8");
  writeFileSync(path.join(TMP_DIR, "scrapedImages.json"), scrapedImagesSrc);

  const prodSrc = readFileSync(path.join(ROOT, "src/features/gifting/data/products.ts"), "utf8")
    .replace('from "../../../lib/slug"', 'from "./slug.mjs"')
    .replace('from "./categories"', 'from "./categories.mjs"');
  const prodJs = (await transformWithOxc(prodSrc, "products.ts", { sourcemap: false })).code;
  writeFileSync(path.join(TMP_DIR, "products.mjs"), prodJs);

  const { GIFT_CATEGORIES } = await import(pathToFileURL(path.join(TMP_DIR, "categories.mjs")).href);
  const { GIFT_PRODUCTS } = await import(pathToFileURL(path.join(TMP_DIR, "products.mjs")).href);

  const courses = JSON.parse(readFileSync(path.join(ROOT, "src/data/courses.json"), "utf8"));

  const urls = [];

  // Static pages.
  urls.push(urlEntry("/", { changefreq: "weekly", priority: "1.0" }));
  urls.push(urlEntry("/training", { changefreq: "weekly", priority: "0.9" }));
  urls.push(urlEntry("/catalog", { changefreq: "weekly", priority: "0.9" }));
  urls.push(urlEntry("/gifting", { changefreq: "weekly", priority: "0.9" }));
  urls.push(urlEntry("/company", { priority: "0.5" }));
  urls.push(urlEntry("/careers", { priority: "0.4" }));
  urls.push(urlEntry("/testimonials", { priority: "0.4" }));
  urls.push(urlEntry("/skillstream", { priority: "0.5" }));
  urls.push(urlEntry("/printing-methods", { priority: "0.3" }));
  urls.push(urlEntry("/faq/training", { priority: "0.4" }));
  urls.push(urlEntry("/faq/gifting", { priority: "0.4" }));
  urls.push(urlEntry("/terms", { changefreq: "yearly", priority: "0.2" }));
  urls.push(urlEntry("/privacy", { changefreq: "yearly", priority: "0.2" }));
  urls.push(urlEntry("/blog", { changefreq: "weekly", priority: "0.6" }));

  // Blog posts -- fetched live from WordPress at build time, since posts
  // are published there directly with no rebuild trigger; falls back to
  // src/data/mockPosts.ts (same as generate-rss.mjs) when no WP category
  // exists yet or the live fetch returns nothing. See fetchBlogPostUrls.
  const wpApiBase = readWpApiBase();
  const blogPosts = await fetchBlogPostUrls(wpApiBase);
  for (const post of blogPosts) {
    urls.push(urlEntry(`/blog/${post.section}/${post.slug}`, { priority: "0.5", lastmod: post.modified }));
  }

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
  console.log(`[sitemap] wrote dist/sitemap.xml -- ${urls.length} URLs (${GIFT_CATEGORIES.length} gifting categories, ${GIFT_PRODUCTS.length} gifting products, ${courses.length} courses, ${blogPosts.length} blog posts)`);

  rmSync(TMP_DIR, { recursive: true, force: true });
}

main().catch((err) => {
  console.error("[sitemap] failed:", err);
  process.exit(1);
});
