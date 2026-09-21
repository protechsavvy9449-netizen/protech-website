/**
 * Blog section metadata. The section maps 1:1 to a WordPress category slug
 * that must exist in WP admin (Posts -> Categories) with exactly this
 * slug -- see src/api/posts.js for why. Nothing else in the app needs to
 * change once that category exists and has posts; the empty state below
 * is what renders until it does.
 */
export const BLOG_SECTIONS = [
  {
    slug: "training",
    label: "Training",
    eyebrow: "Training Insights",
    description: "Practical training know-how, from onboarding design to measuring ROI.",
  },
];

export const getBlogSection = (slug) => BLOG_SECTIONS.find((s) => s.slug === slug);
