/**
 * Renders a <script type="application/ld+json"> block from a plain object.
 * Organization/WebSite are injected statically into index.html at build
 * time (see vite.config.js) since crawlers see raw HTML before any JS
 * runs; this component is for schema that's necessarily per-route and
 * React-rendered (Course, BreadcrumbList).
 */
export const JsonLd = ({ data }) => (
  <script type="application/ld+json">{JSON.stringify(data)}</script>
);

export default JsonLd;
