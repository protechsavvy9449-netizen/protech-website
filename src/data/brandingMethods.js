/**
 * Product Branding Methods page content. Sourced from the supplied
 * "ProTech Savvy Product Branding Methods" document. The three top-level
 * groups below match the document's own section headings; each method
 * keeps its number, tagline, description, "Best suited to" line,
 * Advantages list and Production note verbatim from that source.
 *
 * The document's closing "## Reference" section (internal notes on how
 * the document was drafted, citing an external site as a structural
 * reference) is deliberately not represented here — it isn't website
 * content and is never rendered.
 */

export const BRANDING_GROUPS = [
  {
    id: "understand-branding-methods",
    title: "Understand Different Types of Branding Methods",
    methods: [
      {
        num: 1,
        name: "Screen Printing",
        tagline: "Best for bulk and bold logos",
        description: "Screen printing pushes ink through a prepared mesh stencil to create solid, dependable colour. It is a practical choice for larger quantities and simple brand artwork, with an economical per-piece cost for bulk orders.",
        bestSuitedTo: "Tote bags, T-shirts, umbrellas, notebooks, plastic items and flat promotional products.",
        advantages: [
          "Cost-effective for larger quantities",
          "Strong, opaque colours",
          "Suitable for a wide range of promotional products",
          "Good durability when properly cured",
        ],
        productionNote: "Each colour normally requires a separate screen. Fine gradients and photographic artwork are better suited to digital methods.",
      },
      {
        num: 2,
        name: "Laser Engraving",
        tagline: "Permanent and premium",
        description: "Laser engraving removes or alters the top surface of a product to create a precise and permanent mark. It provides an understated premium finish without adding ink and is particularly effective for executive gifts and individual personalisation.",
        bestSuitedTo: "Metal bottles, tumblers, pens, keychains, wooden products, coated metal and selected leather products.",
        advantages: [
          "Permanent branding",
          "Precise and clean detail",
          "No printed ink layer",
          "Excellent for names and individual personalisation",
          "Premium appearance",
        ],
        productionNote: "The final appearance depends on the base material and coating. A sample is recommended for coated drinkware and unfamiliar alloys.",
      },
      {
        num: 3,
        name: "Direct UV Printing",
        tagline: "Full colour on rigid products",
        description: "Direct UV printing places colour, white ink and optional clear varnish directly onto a rigid surface and cures the ink instantly using UV light. It supports detailed artwork, gradients and small batches without traditional printing plates.",
        bestSuitedTo: "Notebooks, power banks, acrylic, coated metal, plastic, wood, gift boxes and flat accessories.",
        advantages: [
          "Full-colour printing",
          "Fine details and gradients",
          "Suitable for short runs",
          "Can add white and clear effects",
          "Fast curing",
        ],
        productionNote: "Ink adhesion varies by coating and plastic type. Adhesion testing and primer may be required.",
      },
      {
        num: 4,
        name: "UV DTF Transfer",
        tagline: "Full colour for difficult shapes",
        description: "UV DTF creates a thin, ready-to-apply transfer containing colour, white and varnish layers. It is useful for curved, uneven or pre-assembled products that cannot easily be positioned inside a flatbed UV printer.",
        bestSuitedTo: "Glass jars, bottles, mugs, plastic accessories, metal items and mixed-material gifts.",
        advantages: [
          "Works well on difficult shapes",
          "Full-colour branding",
          "Suitable for curved hard surfaces",
          "Useful for short and medium runs",
          "Supports detailed artwork",
        ],
        productionNote: "Best suited to hard, smooth surfaces. Hand-wash guidance may be required for drinkware, and transparent products should be checked for edge visibility.",
      },
      {
        num: 5,
        name: "Pad Printing",
        tagline: "Small logos on shaped products",
        description: "Pad printing uses a flexible silicone pad to transfer ink from an etched plate onto a product. Because the pad adapts to curves and recesses, it is ideal for compact logos on small or irregular objects.",
        bestSuitedTo: "Pens, keychains, earbud cases, chargers, plastic gadgets, stress items and compact accessories.",
        advantages: [
          "Suitable for curved and irregular surfaces",
          "Good for small logos",
          "Suitable for spot colours",
          "Useful for promotional gadgets",
        ],
        productionNote: "Usually best for spot colours and modest print areas. Ink chemistry must match the substrate.",
      },
      {
        num: 6,
        name: "Dye Sublimation",
        tagline: "Vibrant and smooth",
        description: "Sublimation turns specialist ink into gas under heat so the colour bonds with a polyester coating or polyester fabric. The result feels smooth because the design becomes part of the surface rather than sitting on top.",
        bestSuitedTo: "Coated ceramic mugs, polyester apparel, mousepads, cushions, photo panels and selected coated drinkware.",
        advantages: [
          "Vibrant full-colour output",
          "Smooth finish",
          "Excellent for photographic artwork",
          "Suitable for polyester products",
          "Branding becomes integrated with the surface",
        ],
        productionNote: "Works best on white or light polyester and specially coated blanks. It is not suitable for ordinary cotton or uncoated metal.",
      },
      {
        num: 7,
        name: "Direct to Film (DTF)",
        tagline: "Flexible full-colour textile branding",
        description: "DTF prints artwork onto specialist film, applies adhesive powder and heat-transfers the design onto fabric. It handles full-colour, detailed artwork across a wide range of garment colours and fabric blends.",
        bestSuitedTo: "T-shirts, hoodies, uniforms, jackets, tote bags and fabric pouches.",
        advantages: [
          "Full-colour designs",
          "Suitable for many fabric blends",
          "Works across light and dark garments",
          "Good for detailed artwork",
          "Suitable for short runs and personalisation",
        ],
        productionNote: "A production sample should confirm hand feel, wash performance and compatibility with coated or heat-sensitive fabrics.",
      },
      {
        num: 8,
        name: "Embroidery",
        tagline: "Textured and long lasting",
        description: "Computerised embroidery builds the logo with thread to create a dimensional and professional finish. It is particularly effective for uniforms and premium apparel when the artwork is simplified for stitching.",
        bestSuitedTo: "Polo shirts, jackets, caps, backpacks, laptop bags, towels and fabric accessories.",
        advantages: [
          "Professional textured appearance",
          "Long-lasting branding",
          "Excellent for uniforms",
          "Suitable for multiple thread colours",
          "Strong premium feel",
        ],
        productionNote: "Small lettering, gradients and very fine detail may require artwork simplification. Cost depends largely on stitch count and placement.",
      },
    ],
  },
  {
    id: "premium-branding-finishing",
    title: "Premium Branding & Finishing",
    methods: [
      {
        num: 9,
        name: "Rotary and Helical UV Printing",
        tagline: "Full-wrap drinkware branding",
        description: "Rotary or helical UV systems print directly around cylindrical, tapered and selected curved objects. They create high-impact, full-colour decoration and can add white ink or gloss effects without a separate label.",
        bestSuitedTo: "Tumblers, bottles, mugs, jars, candles, cosmetic containers and premium drinkware.",
        advantages: [
          "Full-wrap branding",
          "High-impact full colour",
          "Suitable for cylindrical products",
          "Can include white and gloss effects",
          "Premium appearance",
        ],
        productionNote: "Product diameter, taper, coating, seam alignment and dishwasher expectations must be checked before production.",
      },
      {
        num: 10,
        name: "Debossing",
        tagline: "Subtle executive finish",
        description: "Debossing presses a custom die into the surface to create a clean recessed logo. Without printed colour, the finish integrates naturally with the product and provides a refined executive look.",
        bestSuitedTo: "PU and leather notebooks, wallets, folders, luggage tags, gift boxes and leather patches.",
        advantages: [
          "Minimal and premium appearance",
          "Tactile finish",
          "Strong fit for executive gifts",
          "No printed ink required",
          "Works particularly well with leather and PU",
        ],
        productionNote: "Artwork should be bold enough to retain detail. Heat, pressure and dwell time must be matched to the material.",
      },
      {
        num: 11,
        name: "Hot Foil Stamping",
        tagline: "Metallic premium impact",
        description: "Hot foil stamping uses heat, pressure and a custom die to apply metallic or pigment foil. Gold, silver, copper and other foil effects can add a distinctive finish to packaging and executive gifts.",
        bestSuitedTo: "Gift boxes, diary covers, leather accessories, paper packaging, tags and selected plastics.",
        advantages: [
          "Premium metallic appearance",
          "Strong visual contrast",
          "Excellent for packaging",
          "Suitable for executive gifts",
          "Can create distinctive luxury finishes",
        ],
        productionNote: "Foil adhesion and fine-line reproduction vary by coating. A physical sample should be approved for important colours and premium packaging.",
      },
      {
        num: 12,
        name: "Epoxy or Polyurethane Doming",
        tagline: "Raised glossy branding",
        description: "Doming covers a printed label with clear resin to create a glossy, raised and tactile badge. It adds depth and helps protect the printed artwork.",
        bestSuitedTo: "Keychains, badges, laptop stickers, equipment labels, gift-box seals and promotional emblems.",
        advantages: [
          "Raised 3D appearance",
          "Glossy finish",
          "Adds depth to small logos",
          "Helps protect printed artwork",
          "Suitable for badges and labels",
        ],
        productionNote: "Resin type should match the intended indoor or outdoor use. Cure time, dust control, yellowing resistance and edge shape affect quality.",
      },
    ],
  },
  {
    id: "specialist-branding-methods",
    title: "Specialist Branding Methods",
    methods: [
      {
        num: 13,
        name: "Direct to Garment (DTG)",
        tagline: "Soft full colour on cotton",
        description: "DTG prints water-based ink directly onto a garment, making it useful for detailed artwork, photographic designs and smaller personalised runs. When the fabric and pretreatment are suitable, it can provide a softer feel than heavier transfer applications.",
        bestSuitedTo: "Premium cotton T-shirts, sweatshirts, tote bags and personalised apparel.",
        advantages: [
          "Detailed full-colour artwork",
          "Suitable for photographic designs",
          "Good for smaller personalised runs",
          "Can provide a soft print feel",
        ],
        productionNote: "Results depend on cotton content, fabric construction, pretreatment and curing. It may not be the most economical option for simple bulk logos.",
      },
      {
        num: 14,
        name: "Heat Transfer Vinyl (HTV)",
        tagline: "Special colours and personalisation",
        description: "Computer-cut vinyl is heat-applied to fabric and is particularly useful for names, numbers and special finishes such as reflective, metallic, glitter or flock.",
        bestSuitedTo: "Sportswear, uniforms, event apparel, bags and safety-related garments.",
        advantages: [
          "Excellent for names and numbers",
          "Crisp edges",
          "Useful for short runs",
          "Available in special finishes",
          "Practical for personalised apparel",
        ],
        productionNote: "Large solid areas can feel heavier. Each vinyl type has its own temperature, pressure, fabric and wash-care requirements.",
      },
      {
        num: 15,
        name: "Sandblasting and Frosting",
        tagline: "Elegant glass finish",
        description: "Abrasive blasting through a stencil creates a permanent frosted design on glass. It provides a tactile and understated result that suits premium presentation pieces and hospitality gifts.",
        bestSuitedTo: "Glass awards, bottles, jars, decanters and barware.",
        advantages: [
          "Permanent frosted appearance",
          "Premium understated finish",
          "Tactile surface effect",
          "Suitable for glass awards and gifts",
        ],
        productionNote: "Glass thickness, shape and stress points require careful handling. Food-contact and cleaning instructions should be confirmed where relevant.",
      },
      {
        num: 16,
        name: "Mechanical and Diamond Drag Engraving",
        tagline: "Fine detail without ink",
        description: "Mechanical engraving uses a rotating cutter or diamond-drag tool to create precise lines in metal, plastic or glass. It is useful for names, serial details and classic trophy-style personalisation.",
        bestSuitedTo: "Metal pens, plates, medals, trophies, tags, keyrings and selected glass gifts.",
        advantages: [
          "Precise line work",
          "Permanent finish",
          "Suitable for names and serial details",
          "Works without printed ink",
          "Useful for trophies and awards",
        ],
        productionNote: "Tool choice and fixture quality determine the final line finish. Curved items and plated surfaces should be tested before production.",
      },
      {
        num: 17,
        name: "Ceramic Decal Printing",
        tagline: "Durable decoration for ceramics",
        description: "Ceramic decals transfer printed artwork onto glazed ceramic or glass and are then fired in a kiln. This specialist process can achieve an integrated finish for larger or premium production programmes.",
        bestSuitedTo: "Ceramic mugs, plates, bowls, glassware and hospitality gift sets.",
        advantages: [
          "Durable fired decoration",
          "Integrated appearance",
          "Suitable for ceramics and selected glassware",
          "Useful for premium production programmes",
        ],
        productionNote: "Compatible inks, glaze and firing profiles are required. Longer lead times, colour shift and higher minimum quantities may apply.",
      },
    ],
  },
];

export const BRANDING_METHOD_TABLE = [
  { requirement: "Bulk orders with bold logos", methods: "Screen Printing" },
  { requirement: "Permanent premium branding", methods: "Laser Engraving" },
  { requirement: "Full-colour rigid products", methods: "Direct UV Printing" },
  { requirement: "Curved or difficult hard surfaces", methods: "UV DTF" },
  { requirement: "Small logos on shaped products", methods: "Pad Printing" },
  { requirement: "Vibrant polyester or coated products", methods: "Sublimation" },
  { requirement: "Full-colour fabric branding", methods: "DTF" },
  { requirement: "Premium apparel and uniforms", methods: "Embroidery" },
  { requirement: "Full-wrap cylindrical products", methods: "Rotary / Helical UV" },
  { requirement: "Subtle executive branding", methods: "Debossing" },
  { requirement: "Metallic luxury finish", methods: "Hot Foil Stamping" },
  { requirement: "Raised glossy labels", methods: "Epoxy / PU Doming" },
  { requirement: "Photographic cotton apparel", methods: "DTG" },
  { requirement: "Names, numbers and special fabric finishes", methods: "HTV" },
  { requirement: "Frosted glass", methods: "Sandblasting" },
  { requirement: "Precise engraved names and details", methods: "Mechanical Engraving" },
  { requirement: "Premium ceramic decoration", methods: "Ceramic Decals" },
];

export const BRANDING_RECOMMEND_STEPS = [
  { title: "Product material", detail: "Metal, plastic, fabric, leather, wood, glass, ceramic or another substrate." },
  { title: "Product shape", detail: "Flat, cylindrical, tapered, curved or irregular." },
  { title: "Artwork", detail: "Logo complexity, colours, gradients, text size and required detail." },
  { title: "Quantity", detail: "The most suitable process can change depending on order volume." },
  { title: "Print area", detail: "Available branding space and product geometry." },
  { title: "Finish", detail: "Printed, engraved, recessed, raised, textured, metallic or frosted." },
  { title: "Usage", detail: "Everyday handling, washing, outdoor exposure, scratching or dishwasher requirements." },
  { title: "Sample approval", detail: "Recommended for unfamiliar products, coatings, tapered drinkware and premium gift sets." },
];

export const BRANDING_ARTWORK_GUIDELINES = [
  "Provide vector artwork in AI, EPS, PDF or CDR format wherever possible.",
  "High-resolution PNG files may be accepted for full-colour digital work.",
  "Confirm the required Pantone, CMYK or RGB colour reference where applicable.",
  "Colour appearance can vary across ink, thread, foil, engraved metal and product coatings.",
  "Approve logo size, location, orientation and safe area before bulk production.",
  "Use a physical sample or first-off production approval for unfamiliar products and premium gift sets.",
  "Confirm wash, scratch, outdoor-use and dishwasher expectations in advance.",
  "Decoration durability depends on both the branding method and the product substrate.",
  "Food-contact suitability should not be promised unless the ink, coating and print location have been specifically cleared for that use.",
];

export const BRANDING_CTA_CHECKLIST = [
  "Logo or artwork",
  "Preferred product",
  "Quantity",
  "Budget range",
  "Branding requirement",
  "Delivery location",
  "Required delivery date",
];

export const BRANDING_COMMERCIAL_NOTES = [
  "Product material and surface condition",
  "Surface coating",
  "Artwork quality",
  "Quantity",
  "Print or branding area",
  "Production feasibility",
  "Sample approval where required",
  "Availability through the selected production partner",
];
