import { useState, useCallback, useRef, useEffect } from "react";
import { submitLead } from "../api/leads";
import { normalizeError } from "../api/errors";

/**
 * Owns the lifecycle of one form submission.
 *
 *   idle → submitting → success        (terminal)
 *                    ↘ error → reset → idle
 *
 * NOTE: protechsavvy-core returns 400 with ONE generic message on
 * validation failure — not 422 with per-field errors. So field-level
 * feedback has to come from your own client-side validation.
 *
 * @param {string} source  'training' | 'gifting' | 'career'
 */
export function useLeadForm(source) {
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);

  const abortRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  const submit = useCallback(
    async (values) => {
      setStatus("submitting");
      setError(null);

      abortRef.current = new AbortController();

      try {
        const data = await submitLead(
          { ...values, source },
          { signal: abortRef.current.signal }
        );

        if (!mountedRef.current) return;
        setStatus("success");
        return data;
      } catch (raw) {
        if (!mountedRef.current) return;

        const err = normalizeError(raw);

        // Full diagnostic detail for you; generic message for the user.
        // This is what tells you WHY a rejection happened.
        console.error("[useLeadForm] submission failed", {
          status: err.status,
          code: err.code,
          body: err.body,
        });

        setError(err);
        setStatus("error");
      }
    },
    [source]
  );

  const reset = useCallback(() => {
    setStatus("idle");
    setError(null);
  }, []);

  return {
    status,
    error,
    submit,
    reset,
    isSubmitting: status === "submitting",
    isSuccess: status === "success",
    isError: status === "error",
  };
}