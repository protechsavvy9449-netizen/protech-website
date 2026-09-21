/**
 * Every URL in the app is built here. No route string is written inline.
 * Next.js: these values map 1:1 to app-router file paths.
 */

export const routes = {
  home: () => "/",
  training: () => "/training",
  catalog: () => "/catalog",
  company: () => "/company",
  testimonials: () => "/testimonials",
  gifting: () => "/gifting",
  careers: () => "/careers",
  skillstream: () => "/skillstream",
  faqTraining: () => "/faq/training",
  faqGifting: () => "/faq/gifting",
  terms: () => "/terms",
  privacy: () => "/privacy",
  contact: () => "/contact",
  printingMethods: () => "/printing-methods",

  /** Course detail. */
  course: (slug: string) => `/course/${slug}`,
  courses: () => "/catalog",

  /** Gifting catalog. Products are nested under category so slugs never
   *  collide across categories and breadcrumbs/related-products stay simple. */
  giftCategory: (categorySlug: string) => `/gifting/c/${categorySlug}`,
  giftProduct: (categorySlug: string, productSlug: string) =>
    `/gifting/c/${categorySlug}/p/${productSlug}`,

  /** Blog. Posts are nested under section (WP category slug) for the same
   *  reason gifting products are nested under category: slugs never
   *  collide across sections, and it reads as a real information
   *  architecture rather than a flat dump. */
  blog: () => "/blog",
  blogSection: (section: string) => `/blog/${section}`,
  blogPost: (section: string, postSlug: string) => `/blog/${section}/${postSlug}`,
} as const;

/** Route patterns for <Route path=...>. Keep in sync with the builders above. */
export const routePatterns = {
  home: "/",
  training: "/training",
  catalog: "/catalog",
  company: "/company",
  testimonials: "/testimonials",
  gifting: "/gifting",
  careers: "/careers",
  skillstream: "/skillstream",
  faqTraining: "/faq/training",
  faqGifting: "/faq/gifting",
  terms: "/terms",
  privacy: "/privacy",
  contact: "/contact",
  printingMethods: "/printing-methods",
  course: "/course/:slug",
  giftCategory: "/gifting/c/:categorySlug",
  giftProduct: "/gifting/c/:categorySlug/p/:productSlug",
  blog: "/blog",
  blogSection: "/blog/:section",
  blogPost: "/blog/:section/:postSlug",
} as const;
