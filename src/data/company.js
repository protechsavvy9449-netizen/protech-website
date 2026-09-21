/**
 * Company page content. The supplied source ("COMPANY PAGE — TRAINING
 * VERTICAL & Gifting Page.md") has no single unified "company" narrative —
 * it's two separate vertical-specific write-ups (Training, then Gifting,
 * in that document order). Rendered as two sections rather than merged,
 * per the build brief's instruction not to invent content.
 */

export const COMPANY_SECTIONS = [
  {
    id: "training",
    eyebrow: "Training",
    title: "Training That Actually Shows Up On The Job",
    intro: "We don't train for certificates. We train for what happens after.",
    body: [
      "Most corporate training gets forgotten in six weeks. Ours doesn't — because we build it around what your team is actually getting wrong, not what looks good in a brochure.",
      "ProTech Savvy designs and delivers training for IT, ITES, BFSI and manufacturing companies across India, the UAE, Saudi Arabia, Qatar, the UK and Europe. Every program is built from scratch — never off a shelf.",
      "We work with HR and L&D teams tired of Training Partner who arrive with a fixed syllabus and leave with a fixed invoice. Our trainers have worked the jobs they teach. That's the difference you feel in week two, when a real production question gets a real answer instead of a slide.",
    ],
    listTitle: "What we build for you:",
    list: [
      "Programs across cloud, cybersecurity and emerging tech.",
      "Onboarding tracks that get new hires productive faster, not just oriented.",
      "Bench-readiness programs that turn idle billing hours into deployable skill.",
      "Leadership and soft-skills training that holds up outside the training room.",
    ],
    closingLead: "Every engagement starts with a free 60-minute needs assessment — no cost, no obligation. You get a proposal with a delivery plan and clear investment range within 2–3 working days, not a generic PDF.",
    proofQuote: "Training you can put a number against.",
    proofBody: "We measure what we deliver — pre and post assessments, skill-gap reports, and business impact numbers your leadership will actually read. If a program isn't moving the needle, we tell you. We don't just bill you again next quarter.",
    closingLine: "Tell us your team's skill gap. We'll tell you honestly whether we can close it.",
    ctaLabel: "Get a Training Proposal",
    ctaTarget: "training-form",
  },
  {
    id: "gifting",
    eyebrow: "Gifting",
    title: "Corporate Gifts People Actually Keep",
    intro: "Not another pen with your logo on it.",
    body: [
      "Every company sends gifts. Most get binned, regifted, or ignored — chosen off a catalogue nobody looked at twice. We do it differently.",
      "ProTech Savvy runs corporate gifting for companies who want a client or employee to actually notice the gift, and remember who sent it. We work with IT, BFSI, manufacturing and professional services firms across India, and increasingly the UAE and Europe as we grow alongside our clients.",
    ],
    listTitle: "What we handle:",
    list: [
      "Branded merchandise, drinkware and apparel, customised end-to-end with your logo and packaging.",
      "Festive and occasion gifting calendars, planned around your team's real milestones — not just Diwali and Christmas.",
      "Onboarding and welcome kits for new hires, especially useful for distributed and remote teams.",
      "Bulk orders shipped to one address, or drop-shipped individually across cities and countries.",
    ],
    proofQuote: "Gifting is the only marketing line your client actually opens.",
    proofBody: "For companies especially, this matters more than it looks. Your best client relationships often run on video calls and email threads. A gift that's thought through, on time, and genuinely well made does more for that relationship than another status update ever will.",
    extraBody: [
      "We handle sourcing, customisation and logistics as one service — so you're not juggling three Gifting Partner for one gifting cycle. Every order that goes into bulk production gets your sign-off first. Nothing gets made without your approval.",
      "Rescheduling a delivery date needs just 2–3 days' notice. If you need to cancel, we bill only what's actually been spent — not the full order value — unless production has already started.",
    ],
    closingQuote: "Send something that gets remembered, not recycled.",
    closingLine: "Tell us the occasion, the headcount, and the budget. We'll come back with options, not a 40-page catalogue.",
    ctaLabel: "Get a Gifting Proposal",
    ctaTarget: "gifting-form",
  },
];

export default COMPANY_SECTIONS;
