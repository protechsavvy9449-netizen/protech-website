/**
 * Blog section metadata. The section maps 1:1 to a WordPress category slug
 * that must exist in WP admin (Posts -> Categories) with exactly this
 * slug -- see src/api/posts.js for why. Nothing else in the app needs to
 * change once that category exists and has posts; the empty state below
 * is what renders until it does.
 *
 * Gifting was re-added 2026-09 -- it had previously been removed along
 * with the category-tab UI on /blog (see BlogHub in App.jsx), back when
 * there was only training content. BlogHub's tab UI itself hasn't been
 * restored; both sections currently render as stacked, always-visible
 * CategorySections on /blog, same as training did on its own.
 */
export const BLOG_SECTIONS = [
  {
    slug: "training",
    label: "Training",
    eyebrow: "Training Insights",
    description: "Practical training know-how, from onboarding design to measuring ROI.",
  },
  {
    slug: "gifting",
    label: "Gifting",
    eyebrow: "Gifting Insights",
    description: "Practical guidance on corporate gifting — branding methods, sourcing and production.",
  },
];

export const getBlogSection = (slug) => BLOG_SECTIONS.find((s) => s.slug === slug);
