/**
 * src/data/courses.js
 *
 * The ONLY place the app touches course data.
 * Components import these functions — never courses.json directly.
 * When this moves to the WordPress CMS, this file is rewritten to hit
 * pts/v1/courses and nothing else in the app changes shape.
 */

import raw from "./courses.json";

export const slugify = (s) =>
  String(s || "")
    .toLowerCase()
    .trim()
    .replace(/['\u2019]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const courses = (Array.isArray(raw) ? raw : []).map((c) => ({
  ...c,
  slug: c.slug || slugify(c.title || c.name),
  name: c.name || c.title || "Untitled course",
}));

const bySlug = new Map(courses.map((c) => [c.slug, c]));
const byName = new Map(courses.map((c) => [slugify(c.name), c]));

/* ── Fuzzy matching ───────────────────────────────────────────────────────
   The training catalog lists ~353 short topic names ("Generative AI") while
   course slugs are full titles ("generative-ai-foundations-and-applications").
   Exact matching sends almost every catalog click to the not-found page, so
   we fall back to token matching.                                          */

const STOP = new Set(["and", "the", "for", "with", "in", "of", "a", "an", "to", "on"]);

const tokens = (slug) => slug.split("-").filter((t) => t && !STOP.has(t));

/* Acronyms the catalog uses that share no tokens with the full title.
   Add to this as you spot more — it is the only manual part. */
const ALIASES = {
  rag: "retrieval-augmented-generation-enterprise-ai",
  nlp: "natural-language-processing-techniques-applications",
  llm: "large-language-models-architecture-applications",
  llms: "large-language-models-architecture-applications",
  genai: "generative-ai-foundations-and-applications",
  "gen-ai": "generative-ai-foundations-and-applications",
  cv: "computer-vision-fundamentals-applications",
  itam: "it-asset-management-itam",
  cmdb: "configuration-management-database-cmdb-fundamentals",
};

const fuzzy = (s) => {
  const qt = tokens(s);
  if (!qt.length) return null;
  const qset = new Set(qt);

  let best = null;
  let bestScore = 0;

  for (const c of courses) {
    const ct = tokens(c.slug);
    const cset = new Set(ct);
    /* Every query token must be present — avoids wild matches. */
    let all = true;
    for (const t of qset) if (!cset.has(t)) { all = false; break; }
    if (!all) continue;

    /* Prefer courses where the query tokens lead the title, and prefer
       tighter titles over sprawling ones. */
    let lead = 0;
    for (let i = 0; i < qt.length; i++) if (ct[i] === qt[i]) lead++;
    const score = qt.length * 10 + lead * 5 - (ct.length - qt.length);

    if (score > bestScore) { best = c; bestScore = score; }
  }
  return best;
};

/** Slugs deleted along with the "Project Management & Agile" category.
 *  Routed explicitly to /catalog so a stale in-app link or browser
 *  history entry redirects instead of hitting the not-found state.
 *  Fresh page loads/search-engine hits are handled server-side by the
 *  matching 301s in public/.htaccess — this is the client-side half. */
export const REMOVED_COURSE_SLUGS = [
  "pmp-certification-preparation",
  "prince2-foundation-practitioner",
  "agile-fundamentals",
  "scrum-master-certification-preparation",
  "product-owner-certification-preparation",
  "safe-scaled-agile-framework-fundamentals",
  "kanban-method-fundamentals",
  "lean-management-principles",
  "jira-project-work-management",
  "confluence-team-collaboration",
  "project-risk-management",
  "program-management",
  "portfolio-management",
  "organizational-change-management",
];

export const listCourses = () => courses;

export const getCourse = (input) => {
  const s = slugify(input);
  if (!s) return null;
  return (
    bySlug.get(s) ||
    byName.get(s) ||
    (ALIASES[s] && bySlug.get(ALIASES[s])) ||
    fuzzy(s) ||
    null
  );
};

/**
 * Accepts whatever navigate("course", extra) callers pass: a slug string, a
 * full course object, or { name } / { title } from the catalog.
 */
export const resolveCourse = (input) => {
  if (!input) return null;
  if (typeof input === "string") return getCourse(input);
  return (
    (input.slug && bySlug.get(input.slug)) ||
    getCourse(input.name || input.title) ||
    null
  );
};

/** Canonical slug to route to. Falls back to a slugified name so the
 *  not-found page can still show what was asked for. */
export const routeSlugFor = (input) => {
  const found = resolveCourse(input);
  if (found) return found.slug;
  if (typeof input === "string") return slugify(input);
  return slugify(input?.name || input?.title || "");
};

export const courseCount = () => courses.length;

export const byDomain = (domain) => courses.filter((c) => c.domain === domain);

export const courseIndex = () =>
  courses.map(({ slug, name, domain, vendor, duration, level, hero_summary }) => ({
    slug, name, domain, vendor, duration, level, summary: hero_summary,
  }));

if (import.meta.env.DEV) {
  if (!courses.length) console.warn("[courses] courses.json is empty or not an array");
  const seen = new Set();
  const dupes = courses.map((c) => c.slug).filter((s) => (seen.has(s) ? true : (seen.add(s), false)));
  if (dupes.length) console.warn("[courses] duplicate slugs — unreachable:", [...new Set(dupes)]);
}

export default courses;