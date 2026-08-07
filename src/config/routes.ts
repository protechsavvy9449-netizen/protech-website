/**
 * Every URL in the app is built here. No route string is written inline.
 * Next.js: these values map 1:1 to app-router file paths.
 */

export const routes = {
  home: () => "/",
  training: () => "/training",
  catalog: () => "/catalog",
  about: () => "/about",
  testimonials: () => "/testimonials",
  gifting: () => "/gifting",
  careers: () => "/careers",
  skillstream: () => "/skillstream",

  /** Course detail. */
  course: (slug: string) => `/course/${slug}`,
  courses: () => "/catalog",

  /** Gifting catalog. Products are nested under category so slugs never
   *  collide across categories and breadcrumbs/related-products stay simple. */
  giftCategory: (categorySlug: string) => `/gifting/c/${categorySlug}`,
  giftProduct: (categorySlug: string, productSlug: string) =>
    `/gifting/c/${categorySlug}/p/${productSlug}`,
} as const;

/** Route patterns for <Route path=...>. Keep in sync with the builders above. */
export const routePatterns = {
  home: "/",
  training: "/training",
  catalog: "/catalog",
  about: "/about",
  testimonials: "/testimonials",
  gifting: "/gifting",
  careers: "/careers",
  skillstream: "/skillstream",
  course: "/course/:slug",
  giftCategory: "/gifting/c/:categorySlug",
  giftProduct: "/gifting/c/:categorySlug/p/:productSlug",
} as const;
