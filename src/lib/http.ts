/**
 * One fetch implementation for the whole app.
 * Knows about transport only - timeouts, JSON, error shape.
 * Knows NOTHING about WordPress. That lives in src/api/.
 */

export class HttpError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly url: string,
    readonly body?: unknown
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** Milliseconds before abort. Default 15000. */
  timeoutMs?: number;
  query?: Record<string, string | number | boolean | undefined | null>;
}

function withQuery(url: string, query?: RequestOptions["query"]): string {
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== "") params.set(k, String(v));
  }
  const qs = params.toString();
  return qs ? `${url}${url.includes("?") ? "&" : "?"}${qs}` : url;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * Returns parsed JSON plus the response headers.
 *
 * Headers matter at your scale: WordPress puts X-WP-Total and
 * X-WP-TotalPages in headers, which is how the 1000+ product
 * catalog gets paginated.
 */
export async function request<T>(
  url: string,
  { body, timeoutMs = 15_000, query, headers, ...init }: RequestOptions = {}
): Promise<{ data: T; headers: Headers }> {
  const finalUrl = withQuery(url, query);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(finalUrl, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const text = await res.text();
    const parsed = text ? safeJson(text) : null;

    if (!res.ok) {
      throw new HttpError(
        `Request failed with ${res.status}`,
        res.status,
        finalUrl,
        parsed
      );
    }

    return { data: parsed as T, headers: res.headers };
  } catch (err) {
    if (err instanceof HttpError) throw err;
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new HttpError("Request timed out", 408, finalUrl);
    }
    throw new HttpError(
      err instanceof Error ? err.message : "Network error",
      0,
      finalUrl
    );
  } finally {
    clearTimeout(timer);
  }
}
