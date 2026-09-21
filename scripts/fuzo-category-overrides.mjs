/**
 * fuzo.in (Odoo) per-product category assignment, keyed by product slug
 * (the part of /shop/<slug> after the domain -- stable and unique, unlike
 * product names which repeat formatting quirks like "OCD (Organize Cables
 * & Devices)").
 *
 * Why this exists (and why the other sources don't need it): every other
 * configured source's collection URL genuinely represents one product
 * type/category on the source site (a Shopify "backpacks" collection only
 * ever holds backpacks), so extract-products.mjs can assign categorySlug
 * per COLLECTION and rely on cross-listing dedup for the rest. fuzo.in's
 * real category tree doesn't work that way -- e.g. travel-leisure-
 * outdoors-40 alone contains drinkware, bags, stationery, and electronics
 * side by side (confirmed by inspecting all 95 products' descriptions/HSN
 * codes), so "which collection discovered this product" is not a usable
 * category signal here. This table is the per-product ground truth
 * instead, built by inspecting every product's description + features +
 * HSN/SAC code (see the conversation this was derived from -- not
 * re-derivable from the source site alone, since product names are brand/
 * style names like "Brewster" or "Casa" that say nothing about product
 * type).
 *
 * `categorySlug` must match a GIFT_CATEGORIES slug in
 * src/features/gifting/data/categories.ts, same contract as
 * gifting-product-sources.config.mjs.
 *
 * A slug NOT present in either this map or FUZO_SKIPPED_PRODUCTS below is
 * an error -- extract-products.mjs treats an unrecognised fuzo product as
 * a hard failure rather than silently guessing or dropping it, since a
 * new/renamed product on the source site needs a human classification
 * decision, not an automatic one.
 */

/** @type {Record<string, string>} */
export const FUZO_CATEGORY_OVERRIDES = {
  // stationery-and-office-accessories (16)
  "calamus-437": "stationery-and-office-accessories",
  "caneta-434": "stationery-and-office-accessories",
  "penna-436": "stationery-and-office-accessories",
  "nimble-296": "stationery-and-office-accessories",
  "tgz-1062-flintstone-83": "stationery-and-office-accessories",
  "tgz-2196-the-custodian-429": "stationery-and-office-accessories",
  "tgz-315-the-abettor-170": "stationery-and-office-accessories",
  "tgz-405-the-assistant-171": "stationery-and-office-accessories",
  "tgz-918-the-aide-162": "stationery-and-office-accessories",
  "the-assignee-430": "stationery-and-office-accessories",
  "the-associate-425": "stationery-and-office-accessories",
  "the-attendant-428": "stationery-and-office-accessories",
  "the-delegate-168": "stationery-and-office-accessories",
  "the-pupil-164": "stationery-and-office-accessories",
  "the-stooge-288": "stationery-and-office-accessories",
  "the-surrogate-431": "stationery-and-office-accessories",

  // drinkware-and-utility (11)
  "bubble-416": "drinkware-and-utility",
  "constance-91": "drinkware-and-utility",
  "ecofrost-213": "drinkware-and-utility",
  "gaze-422": "drinkware-and-utility",
  "infused-139": "drinkware-and-utility",
  "nudge-421": "drinkware-and-utility",
  "tgz-1431-flipsip-222": "drinkware-and-utility",
  "tgz-1494-auburn-266": "drinkware-and-utility",
  "tgz-1647-brewster-410": "drinkware-and-utility",
  "tgz-810-wave-110": "drinkware-and-utility",
  "thanos-261": "drinkware-and-utility",

  // bags-and-more (13)
  "armour-245": "bags-and-more",
  "explorer-116": "bags-and-more",
  "globe-trotter-151": "bags-and-more",
  "staple-243": "bags-and-more",
  "tgz-1260-featherlite-79": "bags-and-more",
  "tgz-1656-cape-281": "bags-and-more",
  "tgz-1665-stash-282": "bags-and-more",
  "tgz-1674-aegis-284": "bags-and-more",
  "tgz-2295-commuter-3-0-440": "bags-and-more",
  "tgz-369-pockate-138": "bags-and-more",
  "tgz-873-ocd-organize-cables-devices-104": "bags-and-more",
  "transit-443": "bags-and-more",
  "vector-388": "bags-and-more",

  // electronics-and-gadgets (45) -- lamps/clocks, chargers/cables, desk
  // organizers/multitools, speakers, fans, computer accessories, plus
  // UV Cleanz (a powered UV-C sanitizing device; its HSN code classifies
  // it as a "bag" for customs purposes only, not by function -- per
  // product-owner decision, HSN is a customs signal, not a category one)
  "brik-87": "electronics-and-gadgets",
  "cableverse-217": "electronics-and-gadgets",
  "casa-534": "electronics-and-gadgets",
  "casper-2-0-532": "electronics-and-gadgets",
  "dock-528": "electronics-and-gadgets",
  "e-id-146": "electronics-and-gadgets",
  "elevate-562": "electronics-and-gadgets",
  "elevate-pro-563": "electronics-and-gadgets",
  "groot-231": "electronics-and-gadgets",
  "power-play-144": "electronics-and-gadgets",
  "pyd-power-your-desk-115": "electronics-and-gadgets",
  "spool-268": "electronics-and-gadgets",
  "tap-n-sway-148": "electronics-and-gadgets",
  "tgz-1206-atb-across-the-board-78": "electronics-and-gadgets",
  "tgz-1422-beam-204": "electronics-and-gadgets",
  "tgz-1449-travelease-225": "electronics-and-gadgets",
  "tgz-1503-allure-2-0-271": "electronics-and-gadgets",
  "tgz-1548-strand-418": "electronics-and-gadgets",
  "tgz-1557-polaris-417": "electronics-and-gadgets",
  "tgz-1584-slumber-2-0-267": "electronics-and-gadgets",
  "tgz-1611-arch-264": "electronics-and-gadgets",
  "tgz-1620-illuminati-310": "electronics-and-gadgets",
  "tgz-1755-gale-308": "electronics-and-gadgets",
  "tgz-1764-ray-403": "electronics-and-gadgets",
  "tgz-1773-gleam-402": "electronics-and-gadgets",
  "tgz-1845-halo-707": "electronics-and-gadgets",
  "tgz-1854-nyx-708": "electronics-and-gadgets",
  "tgz-1872-nook-712": "electronics-and-gadgets",
  "tgz-1890-nexus-716": "electronics-and-gadgets",
  "tgz-1899-whisper-718": "electronics-and-gadgets",
  "tgz-1926-crate-413": "electronics-and-gadgets",
  "tgz-1944-trinity-535": "electronics-and-gadgets",
  "tgz-1971-drift-709": "electronics-and-gadgets",
  "tgz-1998-flux-710": "electronics-and-gadgets",
  "tgz-2007-mu6-412": "electronics-and-gadgets",
  "tgz-2016-thump-711": "electronics-and-gadgets",
  "tgz-2079-grid-405": "electronics-and-gadgets",
  "tgz-2115-ecobundle-411": "electronics-and-gadgets",
  "tgz-927-desk-collective-dc-102": "electronics-and-gadgets",
  "tgz-854-the-mnc-multi-national-converter-154": "electronics-and-gadgets",
  "tgz-891-quad-98": "electronics-and-gadgets",
  "tgz-990-uv-cleanz-108": "electronics-and-gadgets",
  "vivid-277": "electronics-and-gadgets",
  "zapp-415": "electronics-and-gadgets",
  "zenith-564": "electronics-and-gadgets",
};

/**
 * Products deliberately NOT imported -- no clean fit in any of our 5
 * categories, and not force-fit into one. Reasons are kept here (not just
 * in chat history) so a human revisiting this later doesn't have to
 * re-derive why each one was excluded. extract-products.mjs writes these
 * out to src/features/gifting/data/skipped.json verbatim (slug -> name +
 * reason) on every run, so the list travels with the repo.
 *
 * @type {Record<string, string>}
 */
export const FUZO_SKIPPED_PRODUCTS = {
  "ripple-77": "portable blender -- small kitchen appliance, not stationery/drinkware/bags/electronics",
  "tgz-1863-zest-713": "portable blender/juicer -- small kitchen appliance",
  "tgz-2160-rover-408": "portable electric kettle -- small kitchen appliance",
  "tgz-1989-trail-715": "portable electric travel mug/kettle -- small kitchen appliance",
  "tgz-1980-serv-717": "heat-controlled food serving mat -- small kitchen appliance",
  "tgz-1782-grease-423": "rechargeable screwdriver kit -- a tool, not a gadget",
  "tgz-1440-kollar-414": "memory foam neck pillow -- travel comfort item, not a bag",
  "tgz-2070-toto-404": "luggage scale -- travel accessory, no clean fit",
  "tgz-1881-aura-714": "aroma diffuser -- wellness/home fragrance, no clean fit",
  "myc-make-your-combo-box-85": "combo gift box (bottle slot + notebook organizer + pen holder) -- hybrid multi-category product, no single fit",
};
