/** Display formatting helpers. Pure functions. */

export function pluralize(
  count: number,
  singular: string,
  plural?: string
): string {
  return count === 1 ? singular : plural ?? `${singular}s`;
}

/** "3 results" / "1 result" */
export function countLabel(count: number, noun: string): string {
  return `${count} ${pluralize(count, noun)}`;
}

/** Strips WordPress rendered HTML down to plain text. */
export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

/** Decodes &amp; &#8217; etc. that WordPress returns in rendered fields. */
export function decodeEntities(text: string): string {
  const map: Record<string, string> = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&#039;": "'",
    "&#8217;": "'",
    "&#8216;": "'",
    "&#8211;": "-",
    "&#8212;": "--",
    "&nbsp;": " ",
  };
  return text.replace(
    /&(amp|lt|gt|quot|#039|#8217|#8216|#8211|#8212|nbsp);/g,
    (m) => map[m] ?? m
  );
}
