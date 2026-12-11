import { useState } from "react";
import { useLeadForm } from "../../../hooks/useLeadForm";
import FormStatus from "../../../components/ui/FormStatus";
import { LockIcon } from "../../../components/ui/icons";

/**
 * Real lead-capture form for a single product, wired to the actual
 * WordPress leads endpoint via useLeadForm — not a setSent(true) stub.
 */
export default function GiftEnquiryForm({ product }) {
  const { error, submit, isSubmitting, isSuccess } = useLeadForm("gifting");
  const [fields, setFields] = useState({ name: "", email: "", phone: "", company: "", message: "" });

  const set = (key) => (e) => setFields((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    submit({ ...fields, item: product.name });
  };

  if (isSuccess) {
    return (
      <FormStatus type="success">
        Thanks — we've received your enquiry for <strong>{product.name}</strong>. Our gifting team will reach out within 24 hours.
      </FormStatus>
    );
  }

  return (
    <form className="enq-card-form" onSubmit={handleSubmit}>
      <div className="enq-field">
        <input type="text" aria-label="Full name" autoComplete="name" placeholder="Full Name *" required value={fields.name} onChange={set("name")} disabled={isSubmitting} />
      </div>
      <div className="enq-field">
        <input type="email" aria-label="Business email" autoComplete="email" placeholder="Business Email *" required value={fields.email} onChange={set("email")} disabled={isSubmitting} />
      </div>
      <div className="enq-field">
        <input type="text" aria-label="Company" autoComplete="organization" placeholder="Company" value={fields.company} onChange={set("company")} disabled={isSubmitting} />
      </div>
      <div className="enq-field">
        <input type="tel" aria-label="Phone" autoComplete="tel" placeholder="Phone" value={fields.phone} onChange={set("phone")} disabled={isSubmitting} />
      </div>
      <div className="enq-field">
        <textarea aria-label="Enquiry details" placeholder={`Quantity, branding details, timeline for ${product.name}...`} value={fields.message} onChange={set("message")} disabled={isSubmitting} />
      </div>
      {/* honeypot — must stay empty; real users never see or fill it */}
      <input type="text" name="website" value="" onChange={() => {}} tabIndex={-1} autoComplete="off" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} aria-hidden="true" />

      {error && <FormStatus type="error">{error.message}</FormStatus>}

      <button type="submit" className="enq-submit" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Enquire Now"}
      </button>
      <p className="enq-note"><LockIcon size={12} /> Response within 24 hours</p>
    </form>
  );
}
