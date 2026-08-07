/**
 * Convention-based image lookup for gifting cards.
 * Drop a correctly named .jpg into public/gifts/categories/ or
 * public/gifts/products/ and it appears — no code change required.
 *
 * .jpg is the documented convention (see gift-image-filenames.txt), but a
 * first real batch of images arrived as a mix of .jpg/.png/.webp/.avif with
 * no conversion tool available to normalise them. Rather than block on that,
 * each resolver also exposes a `*Candidates` list that GiftImage tries in
 * order, falling back to the placeholder only once every extension 404s.
 */

const EXTENSIONS = ["jpg", "png", "webp", "avif"];

export function slugify(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function categoryImage(name) {
  return `${import.meta.env.BASE_URL}gifts/categories/${slugify(name)}.jpg`;
}

export function productImage(name) {
  return `${import.meta.env.BASE_URL}gifts/products/${slugify(name)}.jpg`;
}

export function categoryImageCandidates(name) {
  const slug = slugify(name);
  return EXTENSIONS.map((ext) => `${import.meta.env.BASE_URL}gifts/categories/${slug}.${ext}`);
}

export function productImageCandidates(name) {
  const slug = slugify(name);
  return EXTENSIONS.map((ext) => `${import.meta.env.BASE_URL}gifts/products/${slug}.${ext}`);
}
