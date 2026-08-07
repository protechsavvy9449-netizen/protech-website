/**
 * src/config/contact.js
 *
 * Single source of truth for contact details shown across the site.
 * Originally defined as module-level constants inside App.jsx; moved here
 * so the gifting feature folder (which renders outside App.jsx) can use the
 * same values instead of carrying its own hardcoded copies.
 *
 * Bengaluru landlines have 8 digits after the STD code; CONTACT_PHONE_DISPLAY
 * only has 7, so it's likely missing a digit. Single source so it's a
 * one-line fix once the real number is confirmed. E.164 also drops the
 * trunk "0" after +91.
 */

export const CONTACT_PHONE_DISPLAY = "080-3153534";
export const CONTACT_PHONE_TEL = "+918031535534";

/** Training-side enquiries. */
export const CONTACT_EMAIL = "training@protechsavvy.com";

/** Gifting-side enquiries — kept separate from CONTACT_EMAIL deliberately;
 *  do not unify these into one address. */
export const CONTACT_EMAIL_GIFTING = "info@protechsavvy.com";
