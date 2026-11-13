#!/usr/bin/env node
/**
 * scripts/export-courses-csv.mjs
 *
 * Exports the full training catalogue to exports/protechsavvy-courses.csv.
 *
 * One row per course (src/data/courses.json). The mega-menu taxonomy
 * (src/data/techCatalog.js) is a flat categories -> topic-names structure with
 * no vendor tier, so it cannot supply the row grain; instead each course gets a
 * catalog_categories / catalog_topics pair showing which mega-menu topics route
 * to it. Topic -> course resolution reuses the exact matching rules from
 * src/data/courses.js (exact slug, exact name, ALIASES, then token fuzzy) so
 * this export agrees with what the site actually links.
 *
 * Reads the source files directly. Writes nothing but the CSV. Read-only
 * with respect to all existing site code.
 */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const COURSES_JSON = path.join(ROOT, "src/data/courses.json");
const TECH_CATALOG_JS = path.join(ROOT, "src/data/techCatalog.js");
const COURSES_JS = path.join(ROOT, "src/data/courses.js");
const OUT_FILE = path.join(ROOT, "exports/protechsavvy-courses.csv");

const SITE_ORIGIN = "https://www.protechsavvy.com";
const ARRAY_SEP = " | ";

/* -- Sources --------------------------------------------------------------- */

const courses = JSON.parse(readFileSync(COURSES_JSON, "utf8"));
if (!Array.isArray(courses)) throw new Error("courses.json is not an array");

/* techCatalog.js and courses.js are Vite app modules (courses.js imports
   courses.json and touches import.meta.env), so rather than import them we
   read the literals we need out of the source text. Any change to their shape
   throws here instead of silently exporting wrong data. */

function loadTechCatalog() {
  const src = readFileSync(TECH_CATALOG_JS, "utf8");
  const re =
    /\{\s*id:\s*"([^"]+)",\s*name:\s*"([^"]+)",\s*isNew:\s*(true|false),\s*items:\s*(\[[^\]]*\])\s*,?\s*\}/g;
  const cats = [];
  for (const m of src.matchAll(re)) {
    cats.push({ id: m[1], name: m[2], isNew: m[3] === "true", items: JSON.parse(m[4]) });
  }
  if (!cats.length) throw new Error("could not parse TECH_CATALOG out of techCatalog.js");
  return cats;
}

function loadCoursesJsLiterals() {
  const src = readFileSync(COURSES_JS, "utf8");

  const aliasBlock = src.match(/const ALIASES = \{([\s\S]*?)\n\};/);
  if (!aliasBlock) throw new Error("could not parse ALIASES out of courses.js");
  const aliases = {};
  for (const m of aliasBlock[1].matchAll(/"?([a-z0-9-]+)"?\s*:\s*"([^"]+)"/g)) aliases[m[1]] = m[2];

  const stopBlock = src.match(/const STOP = new Set\((\[[^\]]*\])\)/);
  if (!stopBlock) throw new Error("could not parse STOP out of courses.js");
  const stop = new Set(JSON.parse(stopBlock[1].replace(/'/g, '"')));

  const removedBlock = src.match(/export const REMOVED_COURSE_SLUGS = \[([\s\S]*?)\n\];/);
  const removed = removedBlock
    ? [...removedBlock[1].matchAll(/"([^"]+)"/g)].map((m) => m[1])
    : [];

  return { aliases, stop, removed };
}

const TECH_CATALOG = loadTechCatalog();
const { aliases: ALIASES, stop: STOP, removed: REMOVED_COURSE_SLUGS } = loadCoursesJsLiterals();

/* -- Topic -> course resolution (mirrors src/data/courses.js) -------------- */

const slugify = (s) =>
  String(s || "")
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const normalized = courses.map((c) => ({
  ...c,
  slug: c.slug || slugify(c.title || c.name),
  name: c.name || c.title || "Untitled course",
}));

const bySlug = new Map(normalized.map((c) => [c.slug, c]));
const byName = new Map(normalized.map((c) => [slugify(c.name), c]));
const tokens = (slug) => slug.split("-").filter((t) => t && !STOP.has(t));

const fuzzy = (s) => {
  const qt = tokens(s);
  if (!qt.length) return null;
  let best = null;
  let bestScore = 0;
  for (const c of normalized) {
    const ct = tokens(c.slug);
    const cset = new Set(ct);
    let all = true;
    for (const t of new Set(qt)) {
      if (!cset.has(t)) { all = false; break; }
    }
    if (!all) continue;
    let lead = 0;
    for (let i = 0; i < qt.length; i++) if (ct[i] === qt[i]) lead++;
    const score = qt.length * 10 + lead * 5 - (ct.length - qt.length);
    if (score > bestScore) { best = c; bestScore = score; }
  }
  return best;
};

const resolveTopic = (topic) => {
  const s = slugify(topic);
  if (!s) return null;
  return bySlug.get(s) || byName.get(s) || (ALIASES[s] && bySlug.get(ALIASES[s])) || fuzzy(s) || null;
};

/* Build course-slug -> { categories, topics } from the taxonomy. */
const catalogLinks = new Map();
const unmatchedTopics = [];
let topicTotal = 0;

for (const cat of TECH_CATALOG) {
  for (const topic of cat.items) {
    topicTotal++;
    const hit = resolveTopic(topic);
    if (!hit) { unmatchedTopics.push({ category: cat.name, topic }); continue; }
    if (!catalogLinks.has(hit.slug)) {
      catalogLinks.set(hit.slug, { categories: new Set(), topics: new Set() });
    }
    const entry = catalogLinks.get(hit.slug);
    entry.categories.add(cat.name);
    entry.topics.add(topic);
  }
}

/* -- Row construction ------------------------------------------------------ */

/** curriculum: [{module,title,topics[]}] -> flattened text cells */
const curriculumModules = (cur) =>
  (cur || []).map((m) => [m.module, m.title].filter(Boolean).join(": ")).join(ARRAY_SEP);
const curriculumTopics = (cur) => (cur || []).flatMap((m) => m.topics || []).join(ARRAY_SEP);
const faqCell = (faqs, key) => (faqs || []).map((f) => f[key]).filter(Boolean).join(ARRAY_SEP);

const rows = normalized.map((c) => {
  const link = catalogLinks.get(c.slug);
  return {
    category: c.domain,
    vendor: c.vendor,
    title: c.title,
    name: c.name !== c.title ? c.name : "",
    slug: c.slug,
    url_path: `/course/${c.slug}`,
    url: `${SITE_ORIGIN}/course/${c.slug}`,
    duration: c.duration,
    level: c.level,
    delivery_mode: c.delivery_mode,
    regions: (c.regions || []).join(ARRAY_SEP),
    short_description: c.hero_summary,
    overview: c.overview_body,
    catalog_categories: link ? [...link.categories].join(ARRAY_SEP) : "",
    catalog_topics: link ? [...link.topics].join(ARRAY_SEP) : "",
    curriculum_module_count: (c.curriculum || []).length || "",
    curriculum_modules: curriculumModules(c.curriculum),
    curriculum_topics: curriculumTopics(c.curriculum),
    learning_objectives: (c.learning_objectives || []).join(ARRAY_SEP),
    course_outcomes: (c.course_outcomes || []).join(ARRAY_SEP),
    key_skills: (c.key_skills || []).join(ARRAY_SEP),
    audience_roles: (c.audience_roles || []).join(ARRAY_SEP),
    prerequisites: (c.prerequisites || []).join(ARRAY_SEP),
    lab_exercises: (c.lab_exercises || []).join(ARRAY_SEP),
    included: (c.included || []).join(ARRAY_SEP),
    hero_badges: (c.hero_badges || []).join(ARRAY_SEP),
    faq_questions: faqCell(c.faqs, "q"),
    faq_answers: faqCell(c.faqs, "a"),
    faq_count: (c.faqs || []).length || "",
    meta_title: c.meta_title,
    meta_description: c.meta_description,
    seo_keywords: (c.seo_keywords || []).join(ARRAY_SEP),
    source_file: c.source_file,
  };
});

/* Drop any column no record fills, so we never ship an empty column. */
const allColumns = Object.keys(rows[0] ?? {});
const columns = allColumns.filter((col) =>
  rows.some((r) => r[col] !== undefined && r[col] !== null && String(r[col]).trim() !== ""),
);
const droppedColumns = allColumns.filter((c) => !columns.includes(c));

/* -- CSV writing ----------------------------------------------------------- */

const csvCell = (value) => {
  if (value === undefined || value === null) return "";
  const s = String(value);
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const csvRow = (cells) => cells.map(csvCell).join(",");

const csv =
  [csvRow(columns), ...rows.map((r) => csvRow(columns.map((c) => r[c])))].join("\r\n") + "\r\n";

mkdirSync(path.dirname(OUT_FILE), { recursive: true });
writeFileSync(OUT_FILE, "﻿" + csv, "utf8"); // BOM so Excel detects UTF-8

/* -- Report ---------------------------------------------------------------- */

const count = (fn) => {
  const m = new Map();
  for (const r of rows) m.set(fn(r), (m.get(fn(r)) || 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
};

const KEY_FIELDS = ["title", "vendor", "category"];
const missingKey = rows
  .map((r) => ({ slug: r.slug, missing: KEY_FIELDS.filter((f) => !String(r[f] ?? "").trim()) }))
  .filter((x) => x.missing.length);

const dupes = [
  ...rows.reduce((m, r) => {
    const k = `${r.title} || ${r.vendor}`;
    m.set(k, [...(m.get(k) || []), r.slug]);
    return m;
  }, new Map()),
].filter(([, v]) => v.length > 1);

const dupeSlugs = [
  ...rows.reduce((m, r) => m.set(r.slug, (m.get(r.slug) || 0) + 1), new Map()),
].filter(([, n]) => n > 1);

const L = console.log;
L(`\nWrote ${path.relative(ROOT, OUT_FILE)}`);
L(`  rows: ${rows.length}   columns: ${columns.length}   bytes: ${Buffer.byteLength("﻿" + csv)}`);
if (droppedColumns.length) L(`  columns dropped (no record had a value): ${droppedColumns.join(", ")}`);

const byCategory = count((r) => r.category);
L(`\nRows per category (course 'domain' field) - ${byCategory.length} distinct:`);
for (const [k, n] of byCategory) L(`  ${String(n).padStart(4)}  ${k}`);

L(`\nRows per mega-menu catalog category - ${TECH_CATALOG.length} in taxonomy:`);
for (const cat of TECH_CATALOG) {
  const n = rows.filter((r) => r.catalog_categories.split(ARRAY_SEP).includes(cat.name)).length;
  L(`  ${String(n).padStart(4)} courses / ${String(cat.items.length).padStart(3)} topics  ${cat.name}`);
}

L(`\nDistinct vendors: ${new Set(rows.map((r) => r.vendor)).size}`);
L(`Distinct levels: ${count((r) => r.level).map(([k, n]) => `${k} (${n})`).join(", ")}`);
L(`Distinct durations: ${count((r) => r.duration).map(([k, n]) => `${k} (${n})`).join(", ")}`);

L(`\nRecords missing a key field (${KEY_FIELDS.join(", ")}): ${missingKey.length}`);
for (const m of missingKey) L(`  ${m.slug || "(no slug)"} - missing ${m.missing.join(", ")}`);

L(`\nDuplicates (same title + vendor): ${dupes.length}`);
for (const [k, slugs] of dupes) L(`  ${k} -> ${slugs.join(", ")}`);
L(`Duplicate slugs: ${dupeSlugs.length}`);

L(`\nTaxonomy reconciliation:`);
L(`  taxonomy categories            : ${TECH_CATALOG.length}`);
L(`  taxonomy topics                : ${topicTotal}`);
L(`  topics resolving to a course    : ${topicTotal - unmatchedTopics.length}`);
L(`  topics with NO course           : ${unmatchedTopics.length}`);
L(`  courses in courses.json         : ${rows.length}`);
L(`  courses reachable from mega-menu: ${catalogLinks.size}`);
L(`  courses NOT linked by any topic : ${rows.length - catalogLinks.size}`);
L(`  distinct 'vendor' values        : ${new Set(rows.map((r) => r.vendor)).size}  (taxonomy has no vendor tier)`);
L(`  REMOVED_COURSE_SLUGS still in courses.json: ${REMOVED_COURSE_SLUGS.filter((s) => bySlug.has(s)).length} of ${REMOVED_COURSE_SLUGS.length}`);

if (unmatchedTopics.length) {
  L(`\n  Unmatched topics by category:`);
  const byCat = new Map();
  for (const u of unmatchedTopics) byCat.set(u.category, [...(byCat.get(u.category) || []), u.topic]);
  for (const [cat, tps] of byCat) L(`    ${cat} (${tps.length}): ${tps.join(", ")}`);
}
L("");
