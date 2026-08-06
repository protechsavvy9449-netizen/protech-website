import { api } from "./client";
import { ENDPOINTS } from "./constants";

/**
 * Submit a lead to WordPress.
 *
 * Field names below are dictated by protechsavvy-core/includes/leads.php.
 * Anything not in this list is silently discarded by the endpoint.
 *
 * @param {object}  payload
 * @param {string}  payload.name      REQUIRED — server rejects if empty
 * @param {string}  payload.email     REQUIRED — must pass is_email()
 * @param {string} [payload.phone]
 * @param {string} [payload.company]  NOTE: "company", not "organisation"
 * @param {string} [payload.message]
 * @param {string} [payload.source]   'training' | 'gifting' | 'career'
 * @param {string} [payload.item]     Course or product name
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<{ ok: true }>}   Server returns { ok: true } only — no id
 * @throws {import('./errors').ApiError}
 */
export function submitLead(payload, options = {}) {
  return api.post(
    ENDPOINTS.LEADS,
    {
      name: payload.name ?? "",
      email: payload.email ?? "",
      phone: payload.phone ?? "",
      company: payload.company ?? "",
      message: payload.message ?? "",
      source: payload.source ?? "",
      item: payload.item ?? "",
      website: payload.website ?? "", // honeypot — must exist, must be empty
    },
    options
  );
}