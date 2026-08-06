import { slugify } from "../../../lib/slug";
import { GIFT_CATEGORIES } from "./categories";

/**
 * STUB DATA — product names are real (pulled from the existing GIFT_MEGA
 * mega-menu taxonomy in App.jsx), but description/MOQ/features below
 * are placeholder copy until the real catalog is wired in. Replace this
 * file's contents once real product data (CMS or spreadsheet) is available;
 * the shape (GiftProduct) should not need to change.
 */
export type GiftProduct = {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  groupName: string;
  description: string;
  images: string[];
  moq: number | null;
  customizable: boolean;
  features: string[];
};

type StubSeed = {
  categoryName: string;
  groupName: string;
  name: string;
  moq: number | null;
  customizable: boolean;
  features: string[];
};

const SEEDS: StubSeed[] = [
  // Apparel
  {
    categoryName: "Apparel",
    groupName: "Custom T-Shirts",
    name: "Corporate T-Shirt",
    moq: 50,
    customizable: true,
    features: ["100% cotton, breathable fabric", "Logo embroidery or print", "Available in 6 sizes", "Bulk colour options"],
  },
  {
    categoryName: "Apparel",
    groupName: "Custom T-Shirts",
    name: "Polo T-Shirts",
    moq: 50,
    customizable: true,
    features: ["Pique knit fabric", "Collar and cuff detailing", "Logo embroidery included", "Unisex fit"],
  },
  {
    categoryName: "Apparel",
    groupName: "Custom Uniforms",
    name: "Corporate Uniforms",
    moq: 25,
    customizable: true,
    features: ["Tailored fit options", "Durable workwear fabric", "Name and logo embroidery", "Multiple department colour-coding"],
  },
  {
    categoryName: "Apparel",
    groupName: "Custom Winterwear",
    name: "Jackets & Hoodies",
    moq: 25,
    customizable: true,
    features: ["Fleece-lined for warmth", "Zippered or pullover styles", "Embroidered branding", "Unisex sizing"],
  },
  {
    categoryName: "Apparel",
    groupName: "Apparel Accessories",
    name: "Custom Caps",
    moq: 50,
    customizable: true,
    features: ["Adjustable strap", "Embroidered or printed logo", "Cotton twill construction", "Multiple colourways"],
  },

  // Stationery & Office Accessories
  {
    categoryName: "Stationery & Office Accessories",
    groupName: "Diaries & Notebooks",
    name: "Diaries & Organizers",
    moq: 100,
    customizable: true,
    features: ["Premium cover finishes", "Debossed or foil logo", "Ruled or dotted pages", "Year-round or dateless formats"],
  },
  {
    categoryName: "Stationery & Office Accessories",
    groupName: "Custom Pens",
    name: "Metal Pens",
    moq: 100,
    customizable: true,
    features: ["Laser-engraved branding", "Smooth gel or ballpoint ink", "Gift-box packaging available", "Multiple finishes"],
  },
  {
    categoryName: "Stationery & Office Accessories",
    groupName: "Desk & Table Organizers",
    name: "Desk Lamps",
    moq: 25,
    customizable: true,
    features: ["Adjustable brightness", "USB charging port", "Logo plate on base", "Compact desk footprint"],
  },
  {
    categoryName: "Stationery & Office Accessories",
    groupName: "Office Supplies",
    name: "Keychains",
    moq: 100,
    customizable: true,
    features: ["Metal or acrylic finish", "Laser-engraved or enamel logo", "Compact everyday-carry item", "Bulk pricing available"],
  },

  // Electronics & Gadgets
  {
    categoryName: "Electronics & Gadgets",
    groupName: "Power Accessories",
    name: "Power Bank",
    moq: 50,
    customizable: true,
    features: ["10,000mAh capacity", "Dual USB output", "Logo printed on casing", "Gift-box packaging available"],
  },
  {
    categoryName: "Electronics & Gadgets",
    groupName: "Tech Products",
    name: "Earphones & Earpods",
    moq: 50,
    customizable: true,
    features: ["Wireless / TWS options", "Branded charging case", "Up to 20 hrs playback", "Multiple colourways"],
  },
  {
    categoryName: "Electronics & Gadgets",
    groupName: "Power Accessories",
    name: "Wireless Chargers",
    moq: 50,
    customizable: true,
    features: ["Qi-certified fast charging", "Logo printed on top surface", "Compact travel-friendly design", "Gift-box packaging available"],
  },
  {
    categoryName: "Electronics & Gadgets",
    groupName: "Tech Accessories",
    name: "Mobile Stand & Holders",
    moq: 100,
    customizable: true,
    features: ["Foldable, portable design", "Logo engraving available", "Adjustable viewing angle", "Aluminium or ABS finish"],
  },

  // Drinkware & Utility
  {
    categoryName: "Drinkware & Utility",
    groupName: "Custom Bottles",
    name: "Copper Bottles & Sippers",
    moq: 50,
    customizable: true,
    features: ["Pure copper construction", "Health benefits of copper water", "Laser-engraved branding", "Leak-proof cap"],
  },
  {
    categoryName: "Drinkware & Utility",
    groupName: "Custom Bottles",
    name: "Glass Bottles",
    moq: 50,
    customizable: true,
    features: ["Borosilicate glass body", "Silicone protective sleeve", "Printed or etched logo", "BPA-free"],
  },
  {
    categoryName: "Drinkware & Utility",
    groupName: "Custom Mugs & Cups",
    name: "Ceramic Cups",
    moq: 100,
    customizable: true,
    features: ["Dishwasher-safe ceramic", "Full-colour print or logo", "Standard 300ml capacity", "Gift-box packaging available"],
  },
  {
    categoryName: "Drinkware & Utility",
    groupName: "Lunch Boxes",
    name: "Lunch Box & Sets",
    moq: 50,
    customizable: true,
    features: ["Leak-proof compartments", "Microwave-safe", "Logo printed on lid", "Available with cutlery set"],
  },

  // Bags & More
  {
    categoryName: "Bags & More",
    groupName: "Backpacks & Laptop Bags",
    name: "Backpack",
    moq: 25,
    customizable: true,
    features: ["Padded laptop compartment", "Water-resistant fabric", "Embroidered logo", "Ergonomic straps"],
  },
  {
    categoryName: "Bags & More",
    groupName: "Travel Bags",
    name: "Duffle & Gym Bags",
    moq: 25,
    customizable: true,
    features: ["Spacious main compartment", "Separate shoe pocket", "Adjustable shoulder strap", "Printed or embroidered branding"],
  },
  {
    categoryName: "Bags & More",
    groupName: "Backpacks & Laptop Bags",
    name: "Laptop Sleeve",
    moq: 50,
    customizable: true,
    features: ["Neoprene protective padding", "Fits up to 15.6\" laptops", "Logo printed on front", "Slim, portable design"],
  },
  {
    categoryName: "Bags & More",
    groupName: "Travel Accessories",
    name: "Luggage Tags",
    moq: 100,
    customizable: true,
    features: ["Durable PU leather", "Engraved or printed logo", "Privacy flap for details", "Compact travel accessory"],
  },
];

export const GIFT_PRODUCTS: GiftProduct[] = SEEDS.map((seed) => {
  const category = GIFT_CATEGORIES.find((c) => c.name === seed.categoryName);
  if (!category) {
    throw new Error(`Unknown gifting category in product seed: ${seed.categoryName}`);
  }
  const slug = slugify(seed.name);
  return {
    id: slug,
    slug,
    name: seed.name,
    categorySlug: category.slug,
    categoryName: category.name,
    groupName: seed.groupName,
    description: `${seed.name} — customised with your company logo and branding, sourced directly from trusted manufacturers for consistent quality at scale.`,
    images: [],
    moq: seed.moq,
    customizable: seed.customizable,
    features: seed.features,
  };
});

export function getProductsByCategory(categorySlug: string): GiftProduct[] {
  return GIFT_PRODUCTS.filter((p) => p.categorySlug === categorySlug);
}

export function getProductBySlug(
  categorySlug: string,
  productSlug: string
): GiftProduct | undefined {
  return GIFT_PRODUCTS.find(
    (p) => p.categorySlug === categorySlug && p.slug === productSlug
  );
}

export function getRelatedProducts(product: GiftProduct, limit = 4): GiftProduct[] {
  const sameGroup = GIFT_PRODUCTS.filter(
    (p) => p.groupName === product.groupName && p.slug !== product.slug
  );
  if (sameGroup.length >= limit) return sameGroup.slice(0, limit);

  const sameCategory = GIFT_PRODUCTS.filter(
    (p) =>
      p.categorySlug === product.categorySlug &&
      p.slug !== product.slug &&
      !sameGroup.includes(p)
  );
  return [...sameGroup, ...sameCategory].slice(0, limit);
}
