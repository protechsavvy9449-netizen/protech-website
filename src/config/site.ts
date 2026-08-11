/**
 * Company facts. Single source of truth.
 * Marketing copy does NOT belong here - that becomes WordPress content.
 *
 * Phone numbers and email addresses are NOT defined here — they live in
 * ./contact, the only file in the codebase where those literals appear.
 * Import from there directly rather than re-exporting through this file.
 */

export const site = {
  name: "ProTechSavvy",
  /** Rendered as a single unsplit word: ProTechSavvy */
  nameParts: { prefix: "ProTechSavvy", accent: "" },

  tagline: "Unified Learning & Gifting Solutions",

  office: {
    city: "Bengaluru",
    region: "Karnataka",
    country: "India",
    label: "Corporate Office — Bengaluru, Karnataka, India",
  },

  markets: ["India", "Middle East", "Europe"],
  marketsLabel: "India · Middle East · Europe",

  legal: {
    copyright: (year: number = new Date().getFullYear()): string =>
      `© ${year} ProTechSavvy. All rights reserved.`,
  },
} as const;
