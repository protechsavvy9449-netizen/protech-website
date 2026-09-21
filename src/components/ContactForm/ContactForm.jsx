import { useId, useState } from "react";
import { useLeadForm } from "../../hooks/useLeadForm";
import FormStatus from "../ui/FormStatus";
import { LockIcon } from "../ui/icons";
import {
  CONTACT_EMAIL,
  CONTACT_EMAIL_GIFTING_CORPORATE,
  CONTACT_EMAIL_GENERAL,
  CONTACT_EMAIL_SUPPORT,
} from "../../config/contact";

/**
 * Enquiry type -> the mailbox that actually owns it, and the lead `source`
 * to submit under.
 *
 * The WordPress leads endpoint (protechsavvy-core/includes/leads.php) only
 * recognises source: 'training' | 'gifting' | 'career' — anything else is
 * silently discarded. "General" and "Support" have no matching source, so
 * both submit as 'training' (the catch-all inbox everyone already checks)
 * with the real routing spelled out at the top of the message body, e.g.
 * "[General Enquiry -> info@protechsavvy.com]", so whoever triages leads
 * can forward it on. This is a deliberate stopgap, not a guess — see the
 * Contact Us build notes for why 'general'/'support' aren't real source
 * values yet.
 */
const ENQUIRY_TYPES = [
  { value: "training", label: "Training", source: "training", email: CONTACT_EMAIL },
  { value: "gifting", label: "Corporate Gifting", source: "gifting", email: CONTACT_EMAIL_GIFTING_CORPORATE },
  { value: "general", label: "General", source: "training", email: CONTACT_EMAIL_GENERAL },
  { value: "support", label: "Support", source: "training", email: CONTACT_EMAIL_SUPPORT },
];

const enquiryMeta = (value) => ENQUIRY_TYPES.find((t) => t.value === value);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+()\d\s-]{7,20}$/;

const initialFields = { name: "", email: "", phone: "", company: "", enquiryType: "", message: "" };

function validate(fields) {
  const errors = {};
  if (!fields.name.trim()) errors.name = "Enter your name.";
  if (!fields.email.trim()) errors.email = "Enter your email address.";
  else if (!EMAIL_RE.test(fields.email.trim())) errors.email = "Enter a valid email address.";
  if (fields.phone.trim() && !PHONE_RE.test(fields.phone.trim())) errors.phone = "Enter a valid phone number.";
  if (!fields.enquiryType) errors.enquiryType = "Choose an enquiry type.";
  if (!fields.message.trim()) errors.message = "Tell us a little about your enquiry.";
  return errors;
}

/**
 * Contact Us form. Wired to the same useLeadForm/submitLead pipeline as
 * ProposalForm and GiftEnquiryForm — not a second submission mechanism.
 */
export default function ContactForm() {
  const { submit, isSubmitting, isSuccess, isError, error, reset } = useLeadForm("training");
  const [fields, setFields] = useState(initialFields);
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const idPrefix = useId();
  const fieldId = (key) => `${idPrefix}-${key}`;
  const errorId = (key) => `${idPrefix}-${key}-error`;

  const errors = validate(fields);
  const showError = (key) => (touched[key] || submitAttempted) && errors[key];

  const set = (key) => (e) => setFields((f) => ({ ...f, [key]: e.target.value }));
  const markTouched = (key) => () => setTouched((t) => ({ ...t, [key]: true }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitAttempted(true);

    const currentErrors = validate(fields);
    if (Object.keys(currentErrors).length > 0) return;

    const meta = enquiryMeta(fields.enquiryType);
    const messageParts = [
      `[${meta.label} Enquiry -> ${meta.email}]`,
      fields.message.trim(),
    ];

    submit({
      name: fields.name.trim(),
      email: fields.email.trim(),
      phone: fields.phone.trim(),
      company: fields.company.trim(),
      message: messageParts.join("\n\n"),
      item: `Contact Us — ${meta.label}`,
    });
  };

  if (isSuccess) {
    return (
      <FormStatus type="success">
        <strong>Thanks — your message is in.</strong> We reply within 24 business hours.
        {fields.enquiryType && (
          <>
            {" "}In the meantime, reach us directly at{" "}
            <a href={`mailto:${enquiryMeta(fields.enquiryType).email}`}>{enquiryMeta(fields.enquiryType).email}</a>.
          </>
        )}
        <div style={{ marginTop: 14 }}>
          <button
            type="button"
            className="cf-again-btn"
            onClick={() => {
              setFields(initialFields);
              setTouched({});
              setSubmitAttempted(false);
              reset();
            }}
          >
            Send another message
          </button>
        </div>
      </FormStatus>
    );
  }

  return (
    <form className="cf-form" noValidate onSubmit={handleSubmit}>
      <div className="form-row-2">
        <div className="form-group">
          <label htmlFor={fieldId("name")}>Name <span className="req">*</span></label>
          <input
            id={fieldId("name")}
            type="text"
            value={fields.name}
            onChange={set("name")}
            onBlur={markTouched("name")}
            disabled={isSubmitting}
            aria-required="true"
            aria-invalid={showError("name") ? "true" : "false"}
            aria-describedby={showError("name") ? errorId("name") : undefined}
          />
          {showError("name") && <p className="field-error" id={errorId("name")} role="alert">{errors.name}</p>}
        </div>

        <div className="form-group">
          <label htmlFor={fieldId("email")}>Email <span className="req">*</span></label>
          <input
            id={fieldId("email")}
            type="email"
            value={fields.email}
            onChange={set("email")}
            onBlur={markTouched("email")}
            disabled={isSubmitting}
            aria-required="true"
            aria-invalid={showError("email") ? "true" : "false"}
            aria-describedby={showError("email") ? errorId("email") : undefined}
          />
          {showError("email") && <p className="field-error" id={errorId("email")} role="alert">{errors.email}</p>}
        </div>
      </div>

      <div className="form-row-2">
        <div className="form-group">
          <label htmlFor={fieldId("phone")}>Phone</label>
          <input
            id={fieldId("phone")}
            type="tel"
            value={fields.phone}
            onChange={set("phone")}
            onBlur={markTouched("phone")}
            disabled={isSubmitting}
            placeholder="+91 XXXXX XXXXX"
            aria-invalid={showError("phone") ? "true" : "false"}
            aria-describedby={showError("phone") ? errorId("phone") : undefined}
          />
          {showError("phone") && <p className="field-error" id={errorId("phone")} role="alert">{errors.phone}</p>}
        </div>

        <div className="form-group">
          <label htmlFor={fieldId("company")}>Company</label>
          <input
            id={fieldId("company")}
            type="text"
            value={fields.company}
            onChange={set("company")}
            disabled={isSubmitting}
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor={fieldId("enquiryType")}>Enquiry Type <span className="req">*</span></label>
        <select
          id={fieldId("enquiryType")}
          value={fields.enquiryType}
          onChange={set("enquiryType")}
          onBlur={markTouched("enquiryType")}
          disabled={isSubmitting}
          aria-required="true"
          aria-invalid={showError("enquiryType") ? "true" : "false"}
          aria-describedby={showError("enquiryType") ? errorId("enquiryType") : undefined}
        >
          <option value="">Select an enquiry type</option>
          {ENQUIRY_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
        {showError("enquiryType") && <p className="field-error" id={errorId("enquiryType")} role="alert">{errors.enquiryType}</p>}
      </div>

      <div className="form-group">
        <label htmlFor={fieldId("message")}>Message <span className="req">*</span></label>
        <textarea
          id={fieldId("message")}
          value={fields.message}
          onChange={set("message")}
          onBlur={markTouched("message")}
          disabled={isSubmitting}
          placeholder="Tell us what you need — timelines, team size, quantities, or anything else that helps us respond usefully."
          aria-required="true"
          aria-invalid={showError("message") ? "true" : "false"}
          aria-describedby={showError("message") ? errorId("message") : undefined}
        />
        {showError("message") && <p className="field-error" id={errorId("message")} role="alert">{errors.message}</p>}
      </div>

      {/* honeypot — must stay empty; real users never see or fill it */}
      <input
        type="text"
        name="website"
        value=""
        onChange={() => {}}
        tabIndex={-1}
        autoComplete="off"
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
        aria-hidden="true"
      />

      {isError && <FormStatus type="error">{error?.message}</FormStatus>}

      <button type="submit" className="form-submit" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send Message"}
      </button>
      <p className="form-note"><LockIcon size={13} /> We respect your privacy. Never shared with third parties.</p>
    </form>
  );
}
