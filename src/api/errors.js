/**
 * One error type for every API failure, so callers never have to
 * distinguish between a TypeError from fetch, a DOMException from
 * AbortController, and an HTTP 422 response body.
 */
export class ApiError extends Error {
  constructor(message, opts = {}) {
    super(message);
    this.name = "ApiError";
    this.status = opts.status ?? 0;
    this.code = opts.code ?? "unknown_error";
    this.fields = opts.fields ?? null;
    this.body = opts.body ?? null;
    this.retryable = opts.retryable ?? false;
  }

  get isValidation() {
    return this.status === 422;
  }
  get isRateLimited() {
    return this.status === 429 || this.status === 403;
  }
  get isNetwork() {
    return this.status === 0;
  }
  get isServer() {
    return this.status >= 500;
  }
}

/** Turn any thrown value into an ApiError with a user-safe message. */
export function normalizeError(err) {
  if (err instanceof ApiError) return err;

  if (err?.name === "AbortError") {
    return new ApiError(
      "The request timed out. Please check your connection and try again.",
      { code: "timeout", retryable: true }
    );
  }

  // fetch() rejects with TypeError for offline, DNS failure, AND CORS blocks.
  // The browser deliberately does not distinguish them, so neither can we.
  if (err instanceof TypeError) {
    return new ApiError(
      "Could not reach the server. Please check your connection and try again.",
      { code: "network_error", retryable: true }
    );
  }

  return new ApiError("Something went wrong. Please try again.", {
    code: "unknown_error",
    body: String(err?.message ?? err),
  });
}