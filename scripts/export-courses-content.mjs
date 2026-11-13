#!/usr/bin/env node
/**
 * scripts/export-courses-content.mjs
 *
 * Builds a content-only copy of the course export for migration to a new site:
 *   exports/protechsavvy-courses-content.csv  (UTF-8 + BOM, RFC 4180 escaping)
 *
 * Keeps course content only - no slugs, URLs, SEO/meta fields, taxonomy
 * cross-links, hero badges, regions, delivery mode, source file or count
 * columns. Headers are renamed to plain English for whoever imports it.
 *
 * Source of truth is exports/protechsavvy-courses.csv, produced by
 * scripts/export-courses-csv.mjs, so this copy can never drift from the full
 * export. Run that script first. Touches no site code.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const IN_FILE = path.join(ROOT, "exports/protechsavvy-courses.csv");
const OUT_FILE = path.join(ROOT, "exports/protechsavvy-courses-content.csv");

/** Source column -> plain-English header, in output order. */
const COLUMNS = [
  ["title", "Course Title"],
  ["category", "Category"],
  ["vendor", "Vendor"],
  ["duration", "Duration"],
  ["level", "Level"],
  ["short_description", "Short Description"],
  ["overview", "Overview"],
  ["audience_roles", "Who It's For"],
  ["prerequisites", "Prerequisites"],
  ["key_skills", "Key Skills"],
  ["learning_objectives", "Learning Objectives"],
  ["course_outcomes", "Course Outcomes"],
  ["curriculum_modules", "Curriculum Modules"],
  ["curriculum_topics", "Curriculum Topics"],
  ["lab_exercises", "Lab Exercises"],
  ["included", "What's Included"],
  ["faq_questions", "FAQ Questions"],
  ["faq_answers", "FAQ Answers"],
];

const SOURCE_COLS = COLUMNS.map(([src]) => src);
const OUT_HEADERS = COLUMNS.map(([, label]) => label);

/**
 * Category normalisation for the new site.
 *
 * The source `domain` field carries compound values ("Artificial Intelligence /
 * Security") that would otherwise ship as 34 separate categories. Collapse each
 * to its first part, which is always an existing standalone category, so no new
 * category names are invented.
 *
 * CATEGORY_OVERRIDES handles the cases where the first part is not the right
 * home. Approved exception: the three "Data Science / Business Intelligence"
 * courses belong under Business Intelligence, not Data Science.
 */
const CATEGORY_OVERRIDES = {
  "Data Science / Business Intelligence": "Business Intelligence",
};

const collapseCategory = (value) => {
  const v = String(value ?? "").trim();
  if (CATEGORY_OVERRIDES[v]) return CATEGORY_OVERRIDES[v];
  return v.split("/")[0].trim();
};

/* -- Read + parse the full export ------------------------------------------ */

if (!existsSync(IN_FILE)) {
  console.error(
    `Missing ${path.relative(ROOT, IN_FILE)}\nRun: node scripts/export-courses-csv.mjs`,
  );
  process.exit(1);
}

/** RFC 4180 parser: handles quoted fields, escaped "" and embedded newlines. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else quoted = false;
      } else field += ch;
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(field); field = "";
    } else if (ch === "\r" && text[i + 1] === "\n") {
      row.push(field); field = ""; rows.push(row); row = []; i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(field); field = ""; rows.push(row); row = [];
    } else field += ch;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const raw = readFileSync(IN_FILE, "utf8").replace(/^﻿/, "");
const parsed = parseCsv(raw);
if (parsed.length < 2) throw new Error("source CSV has no data rows");

const header = parsed[0];
const missing = SOURCE_COLS.filter((c) => !header.includes(c));
if (missing.length) {
  throw new Error(`source CSV is missing expected column(s): ${missing.join(", ")}`);
}

const idx = SOURCE_COLS.map((c) => header.indexOf(c));
const records = parsed.slice(1).map((r) => idx.map((i) => r[i] ?? ""));

const C = SOURCE_COLS.indexOf("category");
const T = SOURCE_COLS.indexOf("title");

/* -- Collapse compound categories (before sorting, so order reflects the
      final values the new site will see) ------------------------------------ */

const categoryMap = new Map(); // old -> new, for the report
for (const rec of records) {
  const before = rec[C];
  const after = collapseCategory(before);
  if (!categoryMap.has(before)) categoryMap.set(before, after);
  rec[C] = after;
}

/* -- Sort: category, then title -------------------------------------------- */

const cmp = (a, b) => a.localeCompare(b, "en", { sensitivity: "base", numeric: true });
records.sort((a, b) => cmp(a[C], b[C]) || cmp(a[T], b[T]));

/* -- Write ----------------------------------------------------------------- */

const csvCell = (v) => {
  const s = String(v ?? "");
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const csv =
  [OUT_HEADERS, ...records].map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";

mkdirSync(path.dirname(OUT_FILE), { recursive: true });
writeFileSync(OUT_FILE, "﻿" + csv, "utf8"); // BOM so Excel detects UTF-8

/* -- Report ---------------------------------------------------------------- */

const L = console.log;
L(`\nSource: ${path.relative(ROOT, IN_FILE)} (${parsed.length - 1} rows, ${header.length} cols)`);
L(`\nWrote ${path.relative(ROOT, OUT_FILE)}`);
L(`  rows (data) : ${records.length}`);
L(`  rows (+hdr) : ${records.length + 1}`);
L(`  columns     : ${OUT_HEADERS.length}`);
L(`  bytes       : ${Buffer.byteLength("﻿" + csv)}`);

L(`\nColumns kept (source -> header):`);
for (const [src, label] of COLUMNS) L(`  ${src.padEnd(22)} -> ${label}`);
L(`\nColumns dropped (${header.filter((h) => !SOURCE_COLS.includes(h)).length}): ` +
  header.filter((h) => !SOURCE_COLS.includes(h)).join(", "));

/* Blank-cell audit: empty, whitespace-only, or a stray separator. */
const blanksByCol = OUT_HEADERS.map((label, c) => {
  const bad = records
    .map((r, i) => ({ row: i + 2, title: r[T], v: String(r[c] ?? "") }))
    .filter((x) => x.v.trim() === "" || x.v.trim() === "|");
  return { label, bad };
}).filter((x) => x.bad.length);

const totalCells = records.length * OUT_HEADERS.length;
L(`\nBlank-cell check across ${totalCells} cells:`);
if (!blanksByCol.length) {
  L(`  CONFIRMED - no blank cells. Every column is populated in all ${records.length} rows.`);
} else {
  for (const { label, bad } of blanksByCol) {
    L(`  ${label}: ${bad.length} blank`);
    for (const b of bad.slice(0, 5)) L(`      row ${b.row}: ${b.title}`);
    if (bad.length > 5) L(`      ... and ${bad.length - 5} more`);
  }
}

/* Category collapse report */
const collapsed = [...categoryMap].filter(([a, b]) => a !== b);
L(`\nCategory collapse: ${categoryMap.size} source values -> ${new Set(categoryMap.values()).size} categories`);
L(`  ${collapsed.length} values collapsed, ${categoryMap.size - collapsed.length} unchanged`);
if (collapsed.length) {
  for (const [a, b] of collapsed.sort((x, y) => x[0].localeCompare(y[0]))) {
    const note = CATEGORY_OVERRIDES[a] ? "   (override)" : "";
    L(`    ${a}  ->  ${b}${note}`);
  }
}

const cats = new Map();
for (const r of records) cats.set(r[C], (cats.get(r[C]) || 0) + 1);
L(`\nSorted by category -> title. Final category list (${cats.size}):`);
for (const [k, n] of [...cats].sort((a, b) => a[0].localeCompare(b[0]))) {
  L(`  ${String(n).padStart(4)}  ${k}`);
}
L(`  ${String([...cats.values()].reduce((a, b) => a + b, 0)).padStart(4)}  TOTAL`);
L("");
