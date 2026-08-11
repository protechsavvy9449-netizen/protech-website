/**
 * Company facts. Single source of truth.
 * Marketing copy does NOT belong here - that becomes WordPress content.
 */

import { CONTACT_EMAIL, CONTACT_EMAIL_GIFTING, TRAINING_PHONE, GIFTING_PHONE } from "./contact";

export const site = {
  name: "ProTechSavvy",
  /** Rendered as a single unsplit word: ProTechSavvy */
  nameParts: { prefix: "ProTechSavvy", accent: "" },

  tagline: "Unified Learning & Gifting Solutions",

  /** Re-exported from ./contact — that file is the actual source of truth
   *  for phone/email so there is exactly one place to update a number. */
  contact: {
    email: CONTACT_EMAIL,
    giftingEmail: CONTACT_EMAIL_GIFTING,
    training: TRAINING_PHONE,
    gifting: GIFTING_PHONE,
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
      `© ${year} ProTechSavvy. All rights reserved.`,
  },
} as const;
