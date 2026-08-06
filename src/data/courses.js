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

if (import.meta.env.DEV) {
  const seen = new Set();
  const dupes = courses.map((c) => c.slug).filter((s) => (seen.has(s) ? true : (seen.add(s), false)));
  if (dupes.length) console.warn("[courses] duplicate slugs — unreachable:", [...new Set(dupes)]);
  if (!courses.length) console.warn("[courses] courses.json is empty or not an array");
}

const bySlug = new Map(courses.map((c) => [c.slug, c]));
const byName = new Map(courses.map((c) => [slugify(c.name), c]));

export const listCourses = () => courses;

export const getCourse = (slug) =>
  bySlug.get(slug) ?? byName.get(slugify(slug)) ?? null;

/**
 * Accepts whatever the old navigate("course", extra) callers pass:
 * a slug string, a full course object, or { name } / { title } from the
 * catalog. Returns the matching course or null.
 */
export const resolveCourse = (input) => {
  if (!input) return null;
  if (typeof input === "string") return getCourse(input);
  return (
    (input.slug && bySlug.get(input.slug)) ||
    byName.get(slugify(input.name || input.title)) ||
    null
  );
};

/** Slug to route to, even when the course has no content yet — so the
 *  not-found page can still show the requested name. */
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

export default courses;