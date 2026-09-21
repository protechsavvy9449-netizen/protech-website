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
    { label: "Company", go: "company" },
    { label: "Training FAQs", go: "faq-training" },
    { label: "Testimonials", go: "testimonials" },
    { label: "Careers", go: "careers" },
    { label: "Contact Us", go: "contact" },
    { label: "Blog", go: "blog" },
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
    { label: "Printing Methods", go: "printing-methods" },
    { label: "Company", go: "company" },
    { label: "Gifting FAQs", go: "faq-gifting" },
    { label: "Contact Us", go: "contact" },
    { label: "Blogs", go: "blog" },
  ],
  newsletterNote: `By subscribing you acknowledge that you've read ${site.name}'s Privacy Policy and agree to its terms.`,
  legalLinks: GIFTING_LEGAL_LINKS,
};
