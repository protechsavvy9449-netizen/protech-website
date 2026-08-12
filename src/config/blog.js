/**
 * Blog section metadata. The two sections map 1:1 to WordPress category
 * slugs that must exist in WP admin (Posts -> Categories) with exactly
 * these slugs -- see src/api/posts.js for why. Nothing else in the app
 * needs to change once those categories exist and have posts; the
 * empty state below is what renders until they do.
 */
export const BLOG_SECTIONS = [
  {
    slug: "training",
    label: "Training",
    description: "Guides, product updates and perspectives on corporate learning and upskilling.",
  },
  {
    slug: "gifting",
    label: "Gifting",
    description: "Ideas, trends and behind-the-scenes stories from corporate gifting.",
  },
];

export const getBlogSection = (slug) => BLOG_SECTIONS.find((s) => s.slug === slug);
