/**
 * src/config/contact.js
 *
 * Single source of truth for contact details shown across the site.
 * Originally defined as module-level constants inside App.jsx; moved here
 * so the gifting feature folder (which renders outside App.jsx) can use the
 * same values instead of carrying its own hardcoded copies.
 *
 * India phone number was unified site-wide 2026-09 — gifting used to show
 * its own number (+91 84310 39839) but now shares TRAINING_PHONE.india.
 * GIFTING_PHONE is kept as its own export (rather than deleted) so call
 * sites don't need to know it's now an alias — do not reintroduce a
 * separate gifting number without updating this comment.
 *
 * Gifting still shows only an India number — do not add an international
 * number for gifting. Training shows India + international.
 */

export const TRAINING_PHONE = {
  india: { display: "+91 91080 42543", href: "tel:+919108042543" },
  international: { display: "+1 (404) 259-2322", href: "tel:+14042592322" },
};

export const GIFTING_PHONE = {
  india: TRAINING_PHONE.india,
};

/** Training / courses enquiries. */
export const CONTACT_EMAIL = "training@protechsavvy.com";

/** Gifting-side enquiries — kept separate from CONTACT_EMAIL deliberately;
 *  do not unify these into one address. */
export const CONTACT_EMAIL_GIFTING = "info@protechsavvy.com";

/** Corporate gifting enquiries specifically (as opposed to general gifting
 *  browsing) — used by the Contact Us page's enquiry-type routing. */
export const CONTACT_EMAIL_GIFTING_CORPORATE = "gifting@protechsavvy.com";

/** General enquiries — front door for anything that isn't training or
 *  gifting-specific. */
export const CONTACT_EMAIL_GENERAL = "info@protechsavvy.com";

/** Grievances, legal notices, privacy/DPDP requests, support escalations. */
export const CONTACT_EMAIL_SUPPORT = "support@protechsavvy.com";

/** Full company address, used for the Contact Us page and its Google Maps
 *  link. Single source so the map query string always matches what's
 *  printed on the page. */
export const COMPANY_ADDRESS =
  "53, 1st Cross Rd, D Block, Sri Krishna Garden Layout, RVCE Post, Bengaluru, Karnataka 560059";

export const COMPANY_ADDRESS_MAPS_URL =
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(COMPANY_ADDRESS)}`;

/** Back-compat aliases for the training landline that used to be the only
 *  number on the site. Prefer TRAINING_PHONE.india / GIFTING_PHONE.india
 *  in new code — these exist so every call site didn't need updating in
 *  the same pass that split the numbers by business line. */
export const CONTACT_PHONE_DISPLAY = TRAINING_PHONE.india.display;
export const CONTACT_PHONE_TEL = TRAINING_PHONE.india.href;
