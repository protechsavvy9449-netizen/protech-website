/**
 * Pure string helpers. No React, no imports from src/.
 * Replaces both `slugify` and `catSlug` from App.jsx (they were identical).
 */

/** "Custom T-Shirts" -> "custom-t-shirts";  "AI & ML" -> "ai-and-ml" */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** 1 -> "01". Used for catalog section indices. */
export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}
