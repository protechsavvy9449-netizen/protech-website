/**
 * Every URL in the app is built here. No route string is written inline.
 * Next.js: these values map 1:1 to app-router file paths.
 */

export const routes = {
  home: () => "/",
  training: () => "/training",
  catalog: () => "/catalog",
  about: () => "/about",
  gifting: () => "/gifting",
  careers: () => "/careers",
  skillstream: () => "/skillstream",

  /** Course detail. Replaces the old stateful "/course" route. */
  course: (slug: string) => `/courses/${slug}`,
  courses: () => "/courses",

  /** Gifting catalog. */
  giftCategory: (slug: string) => `/gifting/c/${slug}`,
  giftProduct: (slug: string) => `/gifting/p/${slug}`,
} as const;

/** Route patterns for <Route path=...>. Keep in sync with the builders above. */
export const routePatterns = {
  home: "/",
  training: "/training",
  catalog: "/catalog",
  about: "/about",
  gifting: "/gifting",
  careers: "/careers",
  skillstream: "/skillstream",
  course: "/courses/:slug",
  giftCategory: "/gifting/c/:slug",
  giftProduct: "/gifting/p/:slug",
} as const;
