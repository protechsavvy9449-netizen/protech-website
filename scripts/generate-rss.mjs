/**
 * Runs after `vite build` (see package.json's "build" script) and writes
 * dist/rss.xml. Reuses generate-sitemap.mjs's build-time WordPress fetch
 * shape (categories?slug=<section> -> posts?categories=<id>) rather than a
 * second WP client, extended to pull the fields an RSS item needs
 * (title, excerpt, date) on top of slug/modified.
 *
 * Falls back to src/data/mockPosts.ts when the live fetch returns zero
 * posts (today's state -- the training WP category doesn't exist yet,
 * see src/api/posts.js) so the feed has real entries from day one and
 * switches over automatically once WP is populated, with no separate
 * cutover step for this file.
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
const BLOG_SECTIONS = ["training"];

function readWpApiBase() {
  const envPath = path.join(ROOT, ".env");
  if (!existsSync(envPath)) return null;
  const match = readFileSync(envPath, "utf8").match(/^VITE_WP_API=(.+)$/m);
  return match ? match[1].trim().replace(/\/+$/, "") : null;
}

function stripHtml(html) {
  return String(html ?? "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

/** Best-effort, same as fetchBlogPostUrls in generate-sitemap.mjs -- a
 *  failure here must never fail the build. */
async function fetchLivePosts(wpApiBase) {
  if (!wpApiBase) return [];
  const posts = [];
  for (const section of BLOG_SECTIONS) {
    try {
      const catRes = await fetch(`${wpApiBase}/wp/v2/categories?slug=${section}`);
      if (!catRes.ok) throw new Error(`categories?slug=${section} -> ${catRes.status}`);
      const [category] = await catRes.json();
      if (!category) {
        console.warn(`[rss] no WordPress category with slug "${section}" -- skipping`);
        continue;
      }

      let page = 1;
      for (;;) {
        const postsRes = await fetch(
          `${wpApiBase}/wp/v2/posts?categories=${category.id}&per_page=100&page=${page}&_fields=slug,modified,date,title,excerpt`
        );
        if (!postsRes.ok) throw new Error(`posts?categories=${category.id}&page=${page} -> ${postsRes.status}`);
        const batch = await postsRes.json();
        for (const post of batch) {
          posts.push({
            section,
            slug: post.slug,
            title: stripHtml(post.title?.rendered),
            excerpt: stripHtml(post.excerpt?.rendered),
            date: post.date,
          });
        }
        const totalPages = Number(postsRes.headers.get("X-WP-TotalPages") ?? 1);
        if (page >= totalPages || batch.length === 0) break;
        page++;
      }
    } catch (err) {
      console.warn(`[rss] couldn't fetch ${section} posts -- continuing without them:`, err.message);
    }
  }
  return posts;
}

/** mockPosts.ts only imports a type (erased at compile time), so it
 *  transforms standalone with no sibling-import rewiring. */
async function loadMockPosts() {
  const tmpDir = mkdtempSync(path.join(tmpdir(), "pts-rss-"));
  try {
    const src = readFileSync(path.join(ROOT, "src/data/mockPosts.ts"), "utf8");
    const js = (await transformWithOxc(src, "mockPosts.ts", { sourcemap: false })).code;
    const tmpFile = path.join(tmpDir, "mockPosts.mjs");
    writeFileSync(tmpFile, js);
    const { MOCK_POSTS } = await import(pathToFileURL(tmpFile).href);
    return MOCK_POSTS.map((p) => ({
      section: p.category,
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      date: p.date,
    }));
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

function xmlEscape(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
  })[c]);
}

function itemEntry(post) {
  const url = `${SITE_ORIGIN}/blog/${post.section}/${post.slug}`;
  const pubDate = new Date(post.date).toUTCString();
  return `  <item>
    <title>${xmlEscape(post.title)}</title>
    <link>${xmlEscape(url)}</link>
    <guid isPermaLink="true">${xmlEscape(url)}</guid>
    <pubDate>${pubDate}</pubDate>
    <category>${xmlEscape(post.section)}</category>
    <description>${xmlEscape(post.excerpt)}</description>
  </item>`;
}

async function main() {
  const wpApiBase = readWpApiBase();
  let posts = await fetchLivePosts(wpApiBase);
  let source = "live WordPress";

  if (posts.length === 0) {
    posts = await loadMockPosts();
    source = "mock data (no live posts yet)";
  }

  posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>ProTechSavvy Insights</title>
  <link>${SITE_ORIGIN}/blog</link>
  <description>Practical training know-how from the ProTechSavvy team.</description>
  <language>en-in</language>
${posts.map(itemEntry).join("\n")}
</channel>
</rss>
`;

  writeFileSync(path.join(OUT_DIR, "rss.xml"), rss);
  console.log(`[rss] wrote dist/rss.xml -- ${posts.length} items (source: ${source})`);
}

main().catch((err) => {
  console.error("[rss] failed:", err);
  process.exit(1);
});
