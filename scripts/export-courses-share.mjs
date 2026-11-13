#!/usr/bin/env node
/**
 * scripts/export-courses-share.mjs
 *
 * Builds a send-ready, trimmed copy of the course export:
 *   exports/protechsavvy-courses-share.csv   (UTF-8 + BOM, RFC 4180 escaping)
 *   exports/protechsavvy-courses-share.xlsx  (bold frozen header, autofilter, widths)
 *
 * Source of truth is exports/protechsavvy-courses.csv, produced by
 * scripts/export-courses-csv.mjs. That file is parsed (not re-derived from
 * courses.json) so the share copy can never drift from the full export.
 * Run export-courses-csv.mjs first.
 *
 * The .xlsx is written directly as an OOXML package - a ZIP of XML parts,
 * built here with node:zlib - so this script adds no dependency to the project
 * and does not touch package.json or any site code.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deflateRawSync, crc32 } from "node:zlib";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const IN_FILE = path.join(ROOT, "exports/protechsavvy-courses.csv");
const OUT_CSV = path.join(ROOT, "exports/protechsavvy-courses-share.csv");
const OUT_XLSX = path.join(ROOT, "exports/protechsavvy-courses-share.xlsx");

/** Columns to keep, in output order. */
const KEEP = [
  "category",
  "vendor",
  "title",
  "duration",
  "level",
  "short_description",
  "url",
  "prerequisites",
  "key_skills",
];

/** Column widths in Excel character units, by column name. */
const WIDTHS = {
  category: 34,
  vendor: 30,
  title: 52,
  duration: 10,
  level: 14,
  short_description: 70,
  url: 56,
  prerequisites: 70,
  key_skills: 70,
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
const missing = KEEP.filter((c) => !header.includes(c));
if (missing.length) {
  throw new Error(`source CSV is missing expected column(s): ${missing.join(", ")}`);
}

const idx = KEEP.map((c) => header.indexOf(c));
const records = parsed.slice(1).map((r) => idx.map((i) => r[i] ?? ""));

/* -- Sort: category, then vendor, then title ------------------------------- */

const cmp = (a, b) => a.localeCompare(b, "en", { sensitivity: "base", numeric: true });
const C = KEEP.indexOf("category");
const V = KEEP.indexOf("vendor");
const T = KEEP.indexOf("title");
records.sort((a, b) => cmp(a[C], b[C]) || cmp(a[V], b[V]) || cmp(a[T], b[T]));

/* -- CSV out --------------------------------------------------------------- */

const csvCell = (v) => {
  const s = String(v ?? "");
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const csv =
  [KEEP, ...records].map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";

mkdirSync(path.dirname(OUT_CSV), { recursive: true });
writeFileSync(OUT_CSV, "﻿" + csv, "utf8"); // BOM so Excel detects UTF-8

/* -- Minimal ZIP writer (store/deflate, no dependency) --------------------- */

function makeZip(entries) {
  const chunks = [];
  const central = [];
  let offset = 0;

  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, "utf8");
    const deflated = deflateRawSync(data, { level: 9 });
    // Only compress if it actually helps; otherwise store.
    const useDeflate = deflated.length < data.length;
    const body = useDeflate ? deflated : data;
    const method = useDeflate ? 8 : 0;
    const sum = crc32(data) >>> 0;

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4); // version needed
    local.writeUInt16LE(0x0800, 6); // UTF-8 names
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(0, 10); // time
    local.writeUInt16LE(0x2821, 12); // date (fixed, 2020-01-01) for reproducible output
    local.writeUInt32LE(sum, 14);
    local.writeUInt32LE(body.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    chunks.push(local, nameBuf, body);

    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(0x02014b50, 0);
    cd.writeUInt16LE(20, 4); // version made by
    cd.writeUInt16LE(20, 6); // version needed
    cd.writeUInt16LE(0x0800, 8);
    cd.writeUInt16LE(method, 10);
    cd.writeUInt16LE(0, 12);
    cd.writeUInt16LE(0x2821, 14);
    cd.writeUInt32LE(sum, 16);
    cd.writeUInt32LE(body.length, 20);
    cd.writeUInt32LE(data.length, 24);
    cd.writeUInt16LE(nameBuf.length, 28);
    cd.writeUInt16LE(0, 30); // extra
    cd.writeUInt16LE(0, 32); // comment
    cd.writeUInt16LE(0, 34); // disk
    cd.writeUInt16LE(0, 36); // internal attrs
    cd.writeUInt32LE(0, 38); // external attrs
    cd.writeUInt32LE(offset, 42);
    central.push(cd, nameBuf);

    offset += local.length + nameBuf.length + body.length;
  }

  const cdBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cdBuf.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);

  return Buffer.concat([...chunks, cdBuf, end]);
}

/* -- XLSX part builders ---------------------------------------------------- */

const xmlEscape = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    // strip control chars XML 1.0 forbids, keeping tab/LF/CR
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");

/** 0-based column index -> A, B, ... AA */
const colName = (n) => {
  let s = "";
  for (n += 1; n > 0; n = Math.floor((n - 1) / 26)) {
    s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  }
  return s;
};

const URL_COL = KEEP.indexOf("url");
const lastCol = colName(KEEP.length - 1);
const lastRow = records.length + 1;

/* Shared strings table - keeps the sheet small and is what Excel expects. */
const sst = [];
const sstIndex = new Map();
const str = (v) => {
  const s = String(v ?? "");
  if (!sstIndex.has(s)) { sstIndex.set(s, sst.length); sst.push(s); }
  return sstIndex.get(s);
};

const rowsXml = [];

// Header row: style s="1" (bold + fill)
rowsXml.push(
  `<row r="1" ht="20" customHeight="1" s="1" customFormat="1">` +
    KEEP.map((h, c) => `<c r="${colName(c)}1" s="1" t="s"><v>${str(h)}</v></c>`).join("") +
    `</row>`,
);

records.forEach((rec, i) => {
  const r = i + 2;
  const cells = rec
    .map((val, c) => {
      const v = String(val ?? "");
      if (v === "") return "";
      // s="3" = hyperlink style for the url column, s="2" = wrapped body text
      const s = c === URL_COL ? 3 : 2;
      return `<c r="${colName(c)}${r}" s="${s}" t="s"><v>${str(v)}</v></c>`;
    })
    .join("");
  rowsXml.push(`<row r="${r}" s="2" customFormat="1">${cells}</row>`);
});

const colsXml = KEEP.map(
  (h, c) => `<col min="${c + 1}" max="${c + 1}" width="${WIDTHS[h] ?? 20}" customWidth="1"/>`,
).join("");

/* Real clickable hyperlinks for the url column. */
const hyperlinks = records
  .map((rec, i) => ({ r: i + 2, url: rec[URL_COL] }))
  .filter((x) => /^https?:\/\//i.test(x.url));

const relIdFor = (n) => `rId${n + 1}`;
const hyperlinksXml = hyperlinks.length
  ? `<hyperlinks>` +
    hyperlinks
      .map((h, n) => `<hyperlink ref="${colName(URL_COL)}${h.r}" r:id="${relIdFor(n)}"/>`)
      .join("") +
    `</hyperlinks>`
  : "";

const sheetXml =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ` +
  `xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
  `<sheetPr><outlinePr summaryBelow="1" summaryRight="1"/></sheetPr>` +
  `<dimension ref="A1:${lastCol}${lastRow}"/>` +
  `<sheetViews><sheetView showGridLines="1" workbookViewId="0">` +
  // freeze the header row
  `<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>` +
  `<selection pane="bottomLeft" activeCell="A2" sqref="A2"/>` +
  `</sheetView></sheetViews>` +
  `<sheetFormatPr defaultRowHeight="15"/>` +
  `<cols>${colsXml}</cols>` +
  `<sheetData>${rowsXml.join("")}</sheetData>` +
  // autofilter across the header
  `<autoFilter ref="A1:${lastCol}${lastRow}"/>` +
  hyperlinksXml +
  `<pageMargins left="0.5" right="0.5" top="0.5" bottom="0.5" header="0.3" footer="0.3"/>` +
  `</worksheet>`;

const sheetRels =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  hyperlinks
    .map(
      (h, n) =>
        `<Relationship Id="${relIdFor(n)}" ` +
        `Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" ` +
        `Target="${xmlEscape(h.url)}" TargetMode="External"/>`,
    )
    .join("") +
  `</Relationships>`;

const sharedStrings =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ` +
  `count="${sst.length}" uniqueCount="${sst.length}">` +
  sst.map((s) => `<si><t xml:space="preserve">${xmlEscape(s)}</t></si>`).join("") +
  `</sst>`;

/* Styles: 0 = default, 1 = bold header on fill, 2 = wrapped top-aligned body,
   3 = blue underlined hyperlink. */
const styles =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
  `<fonts count="3">` +
  `<font><sz val="11"/><name val="Calibri"/><family val="2"/></font>` +
  `<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font>` +
  `<font><u/><sz val="11"/><color rgb="FF0563C1"/><name val="Calibri"/><family val="2"/></font>` +
  `</fonts>` +
  `<fills count="3">` +
  `<fill><patternFill patternType="none"/></fill>` +
  `<fill><patternFill patternType="gray125"/></fill>` +
  `<fill><patternFill patternType="solid"><fgColor rgb="FF1F3864"/><bgColor indexed="64"/></patternFill></fill>` +
  `</fills>` +
  `<borders count="2">` +
  `<border><left/><right/><top/><bottom/><diagonal/></border>` +
  `<border><left/><right/><top/>` +
  `<bottom style="thin"><color rgb="FFBFBFBF"/></bottom><diagonal/></border>` +
  `</borders>` +
  `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
  `<cellXfs count="4">` +
  `<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>` +
  `<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1">` +
  `<alignment horizontal="left" vertical="center" wrapText="0"/></xf>` +
  `<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1">` +
  `<alignment vertical="top" wrapText="1"/></xf>` +
  `<xf numFmtId="0" fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1">` +
  `<alignment vertical="top" wrapText="1"/></xf>` +
  `</cellXfs>` +
  `<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>` +
  `</styleSheet>`;

const workbook =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ` +
  `xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
  `<workbookPr/><bookViews><workbookView xWindow="0" yWindow="0" ` +
  `windowWidth="25600" windowHeight="16000"/></bookViews>` +
  `<sheets><sheet name="Courses" sheetId="1" r:id="rId1"/></sheets>` +
  // named range so the filter/print area reads nicely
  `<definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">` +
  `Courses!$A$1:$${lastCol}$${lastRow}</definedName></definedNames>` +
  `</workbook>`;

const workbookRels =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
  `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
  `<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>` +
  `</Relationships>`;

const contentTypes =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
  `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
  `<Default Extension="xml" ContentType="application/xml"/>` +
  `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
  `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
  `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
  `<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>` +
  `<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>` +
  `<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>` +
  `</Types>`;

const rootRels =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
  `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
  `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>` +
  `<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>` +
  `</Relationships>`;

const stamp = new Date().toISOString().replace(/\.\d+Z$/, "Z");
const coreXml =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" ` +
  `xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" ` +
  `xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">` +
  `<dc:title>ProTechSavvy Training Courses</dc:title>` +
  `<dcterms:created xsi:type="dcterms:W3CDTF">${stamp}</dcterms:created>` +
  `<dcterms:modified xsi:type="dcterms:W3CDTF">${stamp}</dcterms:modified>` +
  `</cp:coreProperties>`;

const appXml =
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
  `<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" ` +
  `xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">` +
  `<Application>Microsoft Excel</Application></Properties>`;

const B = (s) => Buffer.from(s, "utf8");
const xlsx = makeZip([
  { name: "[Content_Types].xml", data: B(contentTypes) },
  { name: "_rels/.rels", data: B(rootRels) },
  { name: "docProps/core.xml", data: B(coreXml) },
  { name: "docProps/app.xml", data: B(appXml) },
  { name: "xl/workbook.xml", data: B(workbook) },
  { name: "xl/_rels/workbook.xml.rels", data: B(workbookRels) },
  { name: "xl/styles.xml", data: B(styles) },
  { name: "xl/sharedStrings.xml", data: B(sharedStrings) },
  { name: "xl/worksheets/sheet1.xml", data: B(sheetXml) },
  { name: "xl/worksheets/_rels/sheet1.xml.rels", data: B(sheetRels) },
]);
writeFileSync(OUT_XLSX, xlsx);

/* -- Report ---------------------------------------------------------------- */

const L = console.log;
L(`\nSource: ${path.relative(ROOT, IN_FILE)} (${parsed.length - 1} rows, ${header.length} cols)`);
L(`\nWrote ${path.relative(ROOT, OUT_CSV)}`);
L(`  rows: ${records.length}   columns: ${KEEP.length}   bytes: ${Buffer.byteLength("﻿" + csv)}`);
L(`Wrote ${path.relative(ROOT, OUT_XLSX)}`);
L(`  bytes: ${xlsx.length}   shared strings: ${sst.length}   hyperlinks: ${hyperlinks.length}`);

L(`\nColumns kept: ${KEEP.join(", ")}`);
L(`Columns dropped: ${header.filter((h) => !KEEP.includes(h)).join(", ")}`);

const cats = new Map();
for (const r of records) cats.set(r[C], (cats.get(r[C]) || 0) + 1);
L(`\nSorted by category -> vendor -> title. ${cats.size} categories:`);
for (const [k, n] of cats) L(`  ${String(n).padStart(4)}  ${k}`);

const blanks = KEEP.map((h, c) => [h, records.filter((r) => !String(r[c]).trim()).length])
  .filter(([, n]) => n);
L(`\nBlank cells by column: ${blanks.length ? blanks.map(([h, n]) => `${h} (${n})`).join(", ") : "none"}`);
L("");
