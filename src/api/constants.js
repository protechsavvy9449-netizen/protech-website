/**
 * Every URL, path and timing constant in one place.
 * If a value could differ between environments, it belongs here.
 */

import { WP_API_URL } from "../config/env";

/**
 * Base API URL, guaranteed to have no trailing slash. Read through
 * config/env.ts (the only module allowed to touch import.meta.env), which
 * falls back to the production CMS when VITE_WP_API is unset. Throwing here
 * at import time used to blank every route, not just the API-backed ones.
 */
export const API_BASE = WP_API_URL;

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