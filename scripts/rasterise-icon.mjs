#!/usr/bin/env node
/**
 * Rasterise the SVG logos into the PNG sources that scripts/gen-icons.py
 * consumes. Chromium (via Playwright) is the renderer because it is already
 * a dev dependency here, and unlike Pillow it understands SVG paths.
 *
 * Writes:
 *   public/icon-source.png      512x512, from public/favicon.svg
 *                               (purple arrow on a rounded navy square)
 *   public/wordmark-source.png  wide + transparent, from public/logo.svg
 *                               (the full wordmark, used for og-image.png)
 *
 * Run from the repo root, before gen-icons.py:
 *   node scripts/rasterise-icon.mjs && python scripts/gen-icons.py
 */
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PUBLIC = path.join(ROOT, "public");

/** Render an SVG file to PNG at an exact pixel size, preserving alpha. */
async function render(browser, svgFile, outFile, width, height) {
  const svg = readFileSync(path.join(PUBLIC, svgFile), "utf8");
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });
  // The SVG is inlined rather than loaded over file:// so no server is
  // needed and the viewport maps 1:1 to the output pixels.
  await page.setContent(
    `<html><body style="margin:0;padding:0">${svg.replace(
      "<svg",
      `<svg width="${width}" height="${height}"`,
    )}</body></html>`,
  );
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(PUBLIC, outFile), omitBackground: true });
  await page.close();
  console.log(`wrote ${outFile} ${width}x${height}`);
}

const browser = await chromium.launch();
try {
  // Square icon mark. favicon.svg paints its own navy background.
  await render(browser, "favicon.svg", "icon-source.png", 512, 512);

  // Full wordmark, transparent, sized from logo.svg's own aspect ratio so
  // the raster is never distorted. viewBox = "minX minY width height".
  const logo = readFileSync(path.join(PUBLIC, "logo.svg"), "utf8");
  const vb = logo.match(/viewBox="([^"]+)"/)?.[1]?.trim().split(/[\s,]+/).map(Number);
  if (!vb || vb.length !== 4) throw new Error("logo.svg: could not read viewBox");
  const WORDMARK_W = 1600;
  const height = Math.round((WORDMARK_W * vb[3]) / vb[2]);
  await render(browser, "logo.svg", "wordmark-source.png", WORDMARK_W, height);
} finally {
  await browser.close();
}
