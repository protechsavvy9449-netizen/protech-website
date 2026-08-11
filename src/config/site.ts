/**
 * Company facts. Single source of truth.
 * Marketing copy does NOT belong here - that becomes WordPress content.
 */

export const site = {
  name: "ProtechSavvy",
  /** Rendered as a single unsplit word: ProtechSavvy */
  nameParts: { prefix: "ProtechSavvy", accent: "" },

  tagline: "Unified Learning & Gifting Solutions",

  contact: {
    email: "training@protechsavvy.com",
    giftingEmail: "info@protechsavvy.com",
    /** Verified landline used across the training pages. */
    phone: "080-3153534",
    phoneHref: "tel:+910803153534",
    salesMobile: "080-3153534",
    salesMobileHref: "tel:+910803153534",
  },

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
      `© ${year} ProtechSavvy. All rights reserved.`,
  },
} as const;
