/**
 * src/config/contact.js
 *
 * Single source of truth for contact details shown across the site.
 * Originally defined as module-level constants inside App.jsx; moved here
 * so the gifting feature folder (which renders outside App.jsx) can use the
 * same values instead of carrying its own hardcoded copies.
 *
 * Gifting shows only an India number — do not add an international number
 * for gifting. Training shows India + international.
 */

export const GIFTING_PHONE = {
  india: { display: "+91 84310 39839", href: "tel:+918431039839" },
};

export const TRAINING_PHONE = {
  india: { display: "+91 91080 42543", href: "tel:+919108042543" },
  international: { display: "+1 (404) 259-2322", href: "tel:+14042592322" },
};

/** Training-side enquiries. */
export const CONTACT_EMAIL = "training@protechsavvy.com";

/** Gifting-side enquiries — kept separate from CONTACT_EMAIL deliberately;
 *  do not unify these into one address. */
export const CONTACT_EMAIL_GIFTING = "info@protechsavvy.com";

/** Back-compat aliases for the training landline that used to be the only
 *  number on the site. Prefer TRAINING_PHONE.india / GIFTING_PHONE.india
 *  in new code — these exist so every call site didn't need updating in
 *  the same pass that split the numbers by business line. */
export const CONTACT_PHONE_DISPLAY = TRAINING_PHONE.india.display;
export const CONTACT_PHONE_TEL = TRAINING_PHONE.india.href;
