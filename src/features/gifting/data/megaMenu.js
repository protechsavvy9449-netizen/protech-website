import { GIFT_CATEGORIES } from "./categories";

/** Top nav category labels — mirrors the 5 GIFT_CATEGORIES. */
export const GNAV_CATS = GIFT_CATEGORIES.map((c) => ({ label: c.name }));

/**
 * Mega-dropdown contents. Each top category maps to column groups.
 * Group headings and items link into the real category page — items
 * don't have their own dedicated pages yet, so they land on the
 * category listing (closest real destination) rather than a dead link.
 */
export const GIFT_MEGA = {
  "Apparel": [
    { group: "Custom T-Shirts", items: ["Corporate T-Shirt", "Cotton T-Shirts", "Dry Fit T-Shirts", "Full Sleeves T-Shirts", "Polo T-Shirts", "Round Neck T-Shirts"] },
    { group: "Custom Uniforms", items: ["Aprons", "Corporate Uniforms", "Pants", "Shirts"] },
    { group: "Custom Winterwear", items: ["Jackets & Hoodies", "Tracksuit"] },
    { group: "Apparel Accessories", items: ["Custom Caps", "Raincoat", "Ties & Belts"] },
  ],
  "Stationery & Office Accessories": [
    { group: "Diaries & Notebooks", items: ["Conference Pads", "Diaries & Organizers", "Diary with Powerbank", "Notebooks", "Work Folder", "Writing Pads"] },
    { group: "Desk & Table Organizers", items: ["Desk Alarm & Clocks", "Desk Lamps", "Desk Mat", "Stationary & Pen Holder", "Table Calendar"] },
    { group: "Custom Pens", items: ["Branded Pens", "Metal Pens", "Plastic Pens", "Promotional Pens"] },
    { group: "Office Supplies", items: ["Badges", "Card Holders", "Coasters", "Keychains", "Lanyard", "Paper Weight"] },
  ],
  "Electronics & Gadgets": [
    { group: "Tech Products", items: ["Digital Clock", "Earphones & Earpods", "Headphones & Headsets", "Smart Watches"] },
    { group: "Tech Accessories", items: ["Laptop Stand", "Mobile & Laptop Accessories", "Mobile Stand & Holders", "Mouse Pad", "Pen Drive"] },
    { group: "Power Accessories", items: ["Cables & Chargers", "Power Bank", "Wireless Chargers"] },
  ],
  "Drinkware & Utility": [
    { group: "Custom Bottles", items: ["Aluminium Bottles & Sippers", "Copper Bottles & Sippers", "Glass Bottles", "Gym Shaker", "No Spill Bottles", "Plastic Bottles & Sippers"] },
    { group: "Custom Mugs & Cups", items: ["Ceramic Cups", "Glass Mugs"] },
    { group: "Lunch Boxes", items: ["Electric Lunch Box", "Lunch Box & Sets"] },
  ],
  "Bags & More": [
    { group: "Travel Bags", items: ["Duffle & Gym Bags", "Jute & Canvas Bags", "Overnighters", "Sling Bags", "Tote Bags", "Trolley Bags & Suitcases"] },
    { group: "Backpacks & Laptop Bags", items: ["Backpack", "Laptop Sleeve", "Shoulder Laptop Bags"] },
    { group: "Travel Accessories", items: ["Eye Mask", "Fridge Magnets", "Helmet", "Luggage Tags", "Neck Pillow", "Organizers & Travel Organizers", "Passport Case & Wallets", "Pouches", "Torches", "Umbrella"] },
  ],
};
