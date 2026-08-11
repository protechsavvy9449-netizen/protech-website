import { site } from "./site";
import { CONTACT_EMAIL, CONTACT_EMAIL_GIFTING, TRAINING_PHONE, GIFTING_PHONE } from "./contact";

export const TRAINING_FOOTER = {
  wordmark: site.name,
  description: "B2B corporate training specialists helping organisations build future-ready, high-performing teams.",
  office: site.office.label,
  phones: [
    { label: "India", display: TRAINING_PHONE.india.display, href: TRAINING_PHONE.india.href },
    { label: "International", display: TRAINING_PHONE.international.display, href: TRAINING_PHONE.international.href },
  ],
  email: CONTACT_EMAIL,
  quickLinks: [
    { label: "Training Catalog", go: "catalog" },
    { label: "Become a Trainer", go: "careers" },
    { label: "Testimonials", go: "testimonials" },
    { label: "Careers", go: "careers" },
  ],
  newsletterNote: `By subscribing you acknowledge that you've read ${site.name}'s Privacy Policy and agree to its terms.`,
  legalLinks: [
    { label: "Privacy Policy", go: "privacy" },
    { label: "Terms of Use", go: "terms" },
  ],
};

const GIFTING_LEGAL_LINKS = [
  { label: "Privacy Policy", go: "privacy" },
  { label: "Terms of Use", go: "terms" },
  { label: "Sitemap" },
];

export const GIFTING_FOOTER = {
  wordmark: site.name,
  description: "A B2B corporate gifting platform bridging brands and trusted suppliers — making it simple to discover, customise, and source premium gifts at scale.",
  office: site.office.label,
  phones: [
    { display: GIFTING_PHONE.india.display, href: GIFTING_PHONE.india.href },
  ],
  email: CONTACT_EMAIL_GIFTING,
  quickLinks: [
    { label: "Shipping & Delivery" },
    { label: "Refunds & Returns" },
    { label: "Printing Methods", go: "printing-methods" },
    { label: "Help Center" },
    { label: "Contact Us", go: "careers" },
    { label: "Blogs" },
  ],
  newsletterNote: `By subscribing you acknowledge that you've read ${site.name}'s Privacy Policy and agree to its terms.`,
  legalLinks: GIFTING_LEGAL_LINKS,
};
