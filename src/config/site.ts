/**
 * Company facts. Single source of truth.
 * Marketing copy does NOT belong here - that becomes WordPress content.
 */

export const site = {
  name: "ProtechSavvy",
  /** Rendered as Protech<span>Savvy</span> */
  nameParts: { prefix: "Protech", accent: "Savvy" },

  tagline: "Unified Learning & Gifting Solutions",

  contact: {
    email: "info@protech-savvy.com",
    /** Verified landline used across the training pages. */
    phone: "080-31535341",
    phoneHref: "tel:+918031535341",
    /** TODO: gifting pages currently show "+91 XXXXX XXXXX". Confirm the real number. */
    salesMobile: "+91 XXXXX XXXXX",
    salesMobileHref: "tel:+910000000000",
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
