import { API_BASE, REQUEST_TIMEOUT_MS, RETRY } from "./constants";
import { ApiError, normalizeError } from "./errors";

/**
 * Perform one HTTP request against the WordPress API.
 * Throws ApiError on any failure — including HTTP error statuses,
 * which plain fetch() does NOT throw on.
 */
async function request(path, { method = "GET", body, signal } = {}) {
  const url = `${API_BASE}${path}`;

  // fetch() has no built-in timeout. Without this, a hung request
  // leaves the submit button spinning forever.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  // Honour a caller-supplied signal too (e.g. component unmount).
  if (signal) {
    signal.addEventListener("abort", () => controller.abort(), { once: true });
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    clearTimeout(timer);
    throw normalizeError(err);
  }
  clearTimeout(timer);

  // Parse defensively — a PHP fatal returns HTML, not JSON, and
  // response.json() would throw an opaque SyntaxError.
  const text = await response.text();
  let parsed = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      if (!response.ok) {
        throw new ApiError("The server returned an unexpected response.", {
          status: response.status,
          code: "invalid_response",
          body: text.slice(0, 500), // first 500 chars of the HTML — read this
          retryable: response.status >= 500,
        });
      }
    }
  }

  // fetch() resolves normally on 4xx/5xx. This is the check everyone forgets.
  if (!response.ok) {
    throw new ApiError(
      parsed?.message || `Request failed (${response.status}).`,
      {
        status: response.status,
        code: parsed?.code ?? "http_error",
        fields: parsed?.data?.fields ?? null,
        body: parsed,
        retryable: response.status >= 500 || response.status === 408,
      }
    );
  }

  return parsed;
}

/**
 * Retry only genuinely transient failures.
 * Never retries 422 (same data fails identically) or 429 (makes it worse).
 */
async function requestWithRetry(path, options) {
  let lastError;
  for (let attempt = 1; attempt <= RETRY.MAX_ATTEMPTS; attempt++) {
    try {
      return await request(path, options);
    } catch (err) {
      lastError = err;
      const isLast = attempt === RETRY.MAX_ATTEMPTS;
      if (!err.retryable || isLast) throw err;
      await new Promise((r) => setTimeout(r, RETRY.BACKOFF_MS * attempt));
    }
  }
  throw lastError;
}

export const api = {
  get: (path, options) => requestWithRetry(path, { ...options, method: "GET" }),
  post: (path, body, options) =>
    requestWithRetry(path, { ...options, method: "POST", body }),
};