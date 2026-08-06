/**
 * Success / error banner.
 *
 * role + aria-live make screen readers announce the result.
 * Without them, a blind user submits the form and receives
 * no indication whatsoever of what happened.
 */
export default function FormStatus({ type = "success", children }) {
  return (
    <div
      className={`form-status form-status--${type}`}
      role={type === "error" ? "alert" : "status"}
      aria-live={type === "error" ? "assertive" : "polite"}
    >
      {children}
    </div>
  );
}