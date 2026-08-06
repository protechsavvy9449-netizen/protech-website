/**
 * Every URL, path and timing constant in one place.
 * If a value could differ between environments, it belongs here.
 */

const RAW_BASE = import.meta.env.VITE_WP_API;

if (!RAW_BASE) {
  throw new Error(
    "[api] VITE_WP_API is not defined.\n" +
      "Add this line to your .env file (next to package.json):\n" +
      "  VITE_WP_API=https://cms.protechsavvy.com/wp-json\n" +
      "Then STOP and restart `npm run dev` — Vite only reads .env at startup."
  );
}

/** Base API URL, guaranteed to have no trailing slash. */
export const API_BASE = RAW_BASE.replace(/\/+$/, "");

/** Confirmed against protechsavvy-core/includes/leads.php */
export const ENDPOINTS = {
  LEADS: "/pts/v1/leads",
};

/** Abort a request after this many milliseconds. */
export const REQUEST_TIMEOUT_MS = 15000;

/** Retry policy — transient failures only (network, timeout, 5xx). */
export const RETRY = {
  MAX_ATTEMPTS: 2,
  BACKOFF_MS: 800,
};

/**
 * The `source` value your PHP expects. It ends up in the lead's
 * post title and the notification subject line, so keep it readable.
 * leads.php comment says: 'training' or 'gifting'.
 */
export const LEAD_SOURCES = {
  TRAINING: "training",
  GIFTING: "gifting",
  CAREER: "career",
};