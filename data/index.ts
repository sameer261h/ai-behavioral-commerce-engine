import type { Product, Category, Room, CategoryMeta } from "@/types";

// ── Category metadata ─────────────────────────────────────────────────────────

export const categoryMeta: CategoryMeta[] = [
  {
    slug: "living-room",
    name: "Living Room",
    description: "Statement sofas, accent chairs, and the coffee tables they gather around.",
    heroImage: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=80",
  },
  {
    slug: "bedroom",
    name: "Bedroom",
    description: "Beds, dressers, and nightstands crafted for the deepest rest.",
    heroImage: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1600&q=80",
  },
  {
    slug: "dining",
    name: "Dining",
    description: "Tables and chairs built for long meals and lasting memories.",
    heroImage: "https://images.unsplash.com/photo-1617098474202-0d0d7f60c5a8?auto=format&fit=crop&w=1600&q=80",
  },
  {
    slug: "office",
    name: "Home Office",
    description: "Desks, storage, and seating designed for focused, beautiful work.",
    heroImage: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=1600&q=80",
  },
  {
    slug: "lighting",
    name: "Lighting",
    description: "Floor lamps, pendants, and sconces that shape the mood of every room.",
    heroImage: "https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?auto=format&fit=crop&w=1600&q=80",
  },
  {
    slug: "sale",
    name: "Sale",
    description: "Exceptional pieces at reduced prices — for a limited time only.",
    heroImage: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1600&q=80",
  },
];

// ── Product catalog ───────────────────────────────────────────────────────────

export const products: Product[] = [

  // ── Living Room ─────────────────────────────────────────────────────────────
  {
    id: "lr-1",
    name: "Nordic Linen Sofa",
    price: 2495,
    category: "Living Room",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80",
    badge: "bestseller",
    rating: 4.8,
    reviewCount: 214,
    description: "Handcrafted solid oak frame with premium Belgian linen upholstery. Removable seat cushion covers, adjustable feet. Ships fully assembled.",
    tags: ["nordic", "oak", "linen", "minimal", "scandinavian"],
    premium: true,
  },
  {
    id: "lr-2",
    name: "Wishbone Lounge Chair",
    price: 895,
    originalPrice: 1095,
    category: "Living Room",
    image: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=800&q=80",
    badge: "sale",
    rating: 4.7,
    reviewCount: 98,
    description: "Mid-century inspired silhouette with a hand-woven paper cord seat and solid walnut legs. Pairs perfectly with any sofa.",
    tags: ["mid-century", "walnut", "woven", "wishbone", "minimal"],
    premium: false,
  },
  {
    id: "lr-3",
    name: "Marble & Brass Coffee Table",
    price: 1250,
    category: "Living Room",
    image: "https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?auto=format&fit=crop&w=800&q=80",
    badge: "new",
    rating: 4.9,
    reviewCount: 57,
    description: "Honed Carrara marble top resting on brushed brass legs. Limited production run — each slab is unique. 120 × 60 cm.",
    tags: ["marble", "brass", "minimal", "luxury", "statement"],
    premium: false,
  },
  {
    id: "lr-4",
    name: "Velvet Accent Chair",
    price: 745,
    category: "Living Room",
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
    badge: "new",
    rating: 4.7,
    reviewCount: 63,
    description: "Deep forest green velvet stretched over a solid beech frame. Tight back and seat for a refined silhouette.",
    tags: ["velvet", "beech", "green", "statement", "minimal"],
    premium: false,
  },
  {
    id: "lr-5",
    name: "Linen Sectional Sofa",
    price: 4200,
    category: "Living Room",
    image: "https://images.unsplash.com/photo-1583845112203-29329902332e?auto=format&fit=crop&w=800&q=80",
    rating: 4.9,
    reviewCount: 41,
    description: "Modular three-piece sectional in stone-washed linen. Solid ash legs. Each module sold separately or as a set.",
    tags: ["linen", "modular", "ash", "nordic", "sectional"],
    premium: true,
  },
  {
    id: "lr-6",
    name: "Arc Travertine Side Table",
    price: 580,
    category: "Living Room",
    image: "https://images.unsplash.com/photo-1549294413-26f195200c16?auto=format&fit=crop&w=800&q=80",
    rating: 4.6,
    reviewCount: 44,
    description: "Thick travertine disc on an arched powder-coated steel base. A grounding anchor beside any sofa or chair.",
    tags: ["travertine", "steel", "arc", "minimal", "stone"],
    premium: false,
  },
  {
    id: "lr-7",
    name: "Open Oak Shelving System",
    price: 980,
    category: "Living Room",
    image: "https://images.unsplash.com/photo-1594620302200-9a762244a156?auto=format&fit=crop&w=800&q=80",
    rating: 4.5,
    reviewCount: 76,
    description: "Modular powder-coated steel frame with solid oak shelves. Wall-mounted or freestanding. Five widths available.",
    tags: ["oak", "steel", "modular", "minimal", "storage"],
    premium: false,
  },

  // ── Bedroom ─────────────────────────────────────────────────────────────────
  {
    id: "bd-1",
    name: "Platform Bed — Walnut",
    price: 3200,
    category: "Bedroom",
    image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80",
    badge: "new",
    rating: 4.9,
    reviewCount: 41,
    description: "Low-profile solid walnut frame with a floating headboard. Available in Queen and King. No box spring needed.",
    tags: ["walnut", "platform", "minimal", "nordic", "solid-wood"],
    premium: true,
  },
  {
    id: "bd-2",
    name: "Linen Nightstand",
    price: 480,
    category: "Bedroom",
    image: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80",
    rating: 4.6,
    reviewCount: 88,
    description: "Solid oak body with a single drawer and open shelf. Soft-close drawer with brass pull. 50 × 40 × 55 cm.",
    tags: ["oak", "brass", "minimal", "nordic", "storage"],
    premium: false,
  },
  {
    id: "bd-3",
    name: "Minimal Dresser — Six Drawer",
    price: 1650,
    originalPrice: 1950,
    category: "Bedroom",
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80",
    badge: "sale",
    rating: 4.7,
    reviewCount: 55,
    description: "Solid white oak with dovetail-jointed drawers and recessed pulls. Sits low for an airy, Japanese-inspired feel.",
    tags: ["oak", "minimal", "japanese", "nordic", "storage", "solid-wood"],
    premium: true,
  },
  {
    id: "bd-4",
    name: "Rattan Oval Mirror",
    price: 380,
    category: "Bedroom",
    image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80",
    rating: 4.5,
    reviewCount: 102,
    description: "Hand-woven rattan frame around a full-length oval mirror. Wall-mounted with adjustable tilt. 160 × 70 cm.",
    tags: ["rattan", "natural", "woven", "statement", "bohemian"],
    premium: false,
  },
  {
    id: "bd-5",
    name: "Upholstered Storage Bench",
    price: 560,
    originalPrice: 720,
    category: "Bedroom",
    image: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfad?auto=format&fit=crop&w=800&q=80",
    badge: "sale",
    rating: 4.6,
    reviewCount: 37,
    description: "Hidden storage beneath a buttoned-boucle seat. Solid oak legs. Perfect at the foot of the bed.",
    tags: ["boucle", "oak", "storage", "minimal", "upholstered"],
    premium: false,
  },
  {
    id: "bd-6",
    name: "Ceramic Bedside Lamp",
    price: 195,
    category: "Bedroom",
    image: "https://images.unsplash.com/photo-1513506003901-1e6a58c1c460?auto=format&fit=crop&w=800&q=80",
    badge: "new",
    rating: 4.8,
    reviewCount: 74,
    description: "Wheel-thrown stoneware base in matte sand glaze with a pleated linen shade. Each piece is slightly unique.",
    tags: ["ceramic", "linen", "minimal", "artisan", "handmade"],
    premium: false,
  },

  // ── Dining ──────────────────────────────────────────────────────────────────
  {
    id: "dn-1",
    name: "Extendable Oak Dining Table",
    price: 2800,
    originalPrice: 3400,
    category: "Dining",
    image: "https://images.unsplash.com/photo-1617098474202-0d0d7f60c5a8?auto=format&fit=crop&w=800&q=80",
    badge: "sale",
    rating: 4.6,
    reviewCount: 133,
    description: "Seats 6–10 guests with a self-storing butterfly leaf extension. Solid white oak top with tapered ash legs.",
    tags: ["oak", "ash", "extendable", "minimal", "solid-wood"],
    premium: true,
  },
  {
    id: "dn-2",
    name: "Wishbone Dining Chair",
    price: 340,
    category: "Dining",
    image: "https://images.unsplash.com/photo-1566195992011-5f6b21e539aa?auto=format&fit=crop&w=800&q=80",
    badge: "bestseller",
    rating: 4.8,
    reviewCount: 201,
    description: "Classic Y-chair silhouette in solid steam-bent beech with hand-woven natural cord seat. A lifetime piece.",
    tags: ["wishbone", "beech", "woven", "mid-century", "classic"],
    premium: false,
  },
  {
    id: "dn-3",
    name: "Walnut Dining Bench",
    price: 590,
    category: "Dining",
    image: "https://images.unsplash.com/photo-1560440021-33f9b867899d?auto=format&fit=crop&w=800&q=80",
    rating: 4.5,
    reviewCount: 48,
    description: "Solid walnut seat on angled steel legs. Seats two comfortably. Use at the table or as a hallway accent.",
    tags: ["walnut", "steel", "minimal", "solid-wood", "bench"],
    premium: false,
  },
  {
    id: "dn-4",
    name: "Brass & Marble Bar Cart",
    price: 620,
    category: "Dining",
    image: "https://images.unsplash.com/photo-1618219944342-824e40a13285?auto=format&fit=crop&w=800&q=80",
    badge: "new",
    rating: 4.7,
    reviewCount: 59,
    description: "Two-tier bar cart with a honed marble shelf and brushed brass frame. Lockable castors. H 90 × W 65 cm.",
    tags: ["brass", "marble", "luxury", "statement", "bar"],
    premium: false,
  },
  {
    id: "dn-5",
    name: "Travertine Dining Sideboard",
    price: 2100,
    category: "Dining",
    image: "https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?auto=format&fit=crop&w=800&q=80",
    rating: 4.8,
    reviewCount: 29,
    description: "Honed travertine doors over two deep storage compartments with solid brass hardware. 160 cm wide.",
    tags: ["travertine", "brass", "stone", "luxury", "storage", "minimal"],
    premium: true,
  },
  {
    id: "dn-6",
    name: "Woven Rattan Pendant",
    price: 490,
    category: "Dining",
    image: "https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?auto=format&fit=crop&w=800&q=80",
    rating: 4.6,
    reviewCount: 83,
    description: "Hand-woven rattan shade over a brass canopy. Ideal over dining tables. Cord length adjustable up to 200 cm.",
    tags: ["rattan", "brass", "woven", "natural", "pendant"],
    premium: false,
  },

  // ── Office ──────────────────────────────────────────────────────────────────
  {
    id: "of-1",
    name: "Adjustable Standing Desk",
    price: 2100,
    category: "Office",
    image: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80",
    badge: "new",
    rating: 4.8,
    reviewCount: 94,
    description: "Electric height-adjustable desk with a solid white oak top and matte black steel frame. Memory presets for 4 positions.",
    tags: ["oak", "steel", "adjustable", "minimal", "ergonomic"],
    premium: true,
  },
  {
    id: "of-2",
    name: "Ergonomic Mesh Chair",
    price: 1350,
    category: "Office",
    image: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80",
    rating: 4.7,
    reviewCount: 142,
    description: "Breathable high-back mesh with lumbar support, adjustable armrests, and a 4D headrest. 10-year warranty.",
    tags: ["ergonomic", "mesh", "minimal", "adjustable"],
    premium: false,
  },
  {
    id: "of-3",
    name: "Minimal Bookshelf — Tall",
    price: 780,
    category: "Office",
    image: "https://images.unsplash.com/photo-1541123437800-1bb1317badc2?auto=format&fit=crop&w=800&q=80",
    rating: 4.6,
    reviewCount: 67,
    description: "Five shelves in solid ash with a powder-coated steel back panel. 200 × 80 × 30 cm. Freestanding or wall-anchored.",
    tags: ["ash", "steel", "minimal", "storage", "nordic"],
    premium: false,
  },
  {
    id: "of-4",
    name: "Brass Swing-Arm Desk Lamp",
    price: 245,
    category: "Office",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
    badge: "bestseller",
    rating: 4.9,
    reviewCount: 188,
    description: "Articulating brass arm with an adjustable cone shade and dimmer. Clamp or base mount. Warm 2700K LED included.",
    tags: ["brass", "minimal", "arc", "adjustable", "warm"],
    premium: false,
  },
  {
    id: "of-5",
    name: "Leather Desk Pad — Full Grain",
    price: 185,
    category: "Office",
    image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=800&q=80",
    rating: 4.7,
    reviewCount: 211,
    description: "Full-grain vegetable-tanned leather desk pad. 90 × 45 cm. Develops a rich patina over time.",
    tags: ["leather", "minimal", "luxury", "artisan", "desk"],
    premium: false,
  },

  // ── Lighting ────────────────────────────────────────────────────────────────
  {
    id: "lg-1",
    name: "Arc Floor Lamp",
    price: 420,
    category: "Lighting",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
    badge: "bestseller",
    rating: 4.8,
    reviewCount: 189,
    description: "Matte black powder-coated steel with a linen drum shade. 190 cm arc. Dimmable with foot switch.",
    tags: ["arc", "steel", "linen", "minimal", "floor-lamp"],
    premium: false,
  },
  {
    id: "lg-2",
    name: "Brass Pendant Cluster",
    price: 1100,
    category: "Lighting",
    image: "https://images.unsplash.com/photo-1577140917170-285929fb55b7?auto=format&fit=crop&w=800&q=80",
    badge: "new",
    rating: 4.7,
    reviewCount: 44,
    description: "Three smoked-glass globes on an adjustable brushed brass canopy. Perfect over dining tables or kitchen islands.",
    tags: ["brass", "glass", "pendant", "statement", "minimal"],
    premium: false,
  },
  {
    id: "lg-3",
    name: "Linen Table Lamp — Set of Two",
    price: 320,
    category: "Lighting",
    image: "https://images.unsplash.com/photo-1513506003901-1e6a58c1c460?auto=format&fit=crop&w=800&q=80",
    rating: 4.6,
    reviewCount: 97,
    description: "Turned beech base with a natural linen drum shade. Sold as a coordinated pair. E27 socket, up to 60W.",
    tags: ["beech", "linen", "minimal", "nordic", "table-lamp"],
    premium: false,
  },
  {
    id: "lg-4",
    name: "Geometric Wall Sconce — Pair",
    price: 480,
    category: "Lighting",
    image: "https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?auto=format&fit=crop&w=800&q=80",
    rating: 4.5,
    reviewCount: 62,
    description: "Brushed brass hexagonal sconces with frosted glass panels. Sold as a matching pair with shared canopy.",
    tags: ["brass", "geometric", "statement", "minimal", "sconce"],
    premium: false,
  },
  {
    id: "lg-5",
    name: "Alabaster Statement Chandelier",
    price: 2400,
    category: "Lighting",
    image: "https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?auto=format&fit=crop&w=800&q=80",
    badge: "new",
    rating: 4.9,
    reviewCount: 18,
    description: "Genuine alabaster shades hand-fitted on a raw brass frame. Each piece takes 3–4 weeks to make. Truly one of a kind.",
    tags: ["alabaster", "brass", "luxury", "statement", "handmade", "chandelier"],
    premium: true,
  },
  {
    id: "lg-6",
    name: "Minimalist Task Lamp",
    price: 165,
    originalPrice: 210,
    category: "Lighting",
    image: "https://images.unsplash.com/photo-1579403124614-197f69d8187b?auto=format&fit=crop&w=800&q=80",
    badge: "sale",
    rating: 4.6,
    reviewCount: 134,
    description: "Adjustable matte black steel arm with touch dimmer and USB-A charging port. Perfect for desks and bedside tables.",
    tags: ["steel", "minimal", "adjustable", "task-lamp", "arc"],
    premium: false,
  },
];

// ── Static homepage data ──────────────────────────────────────────────────────

export const categories: Category[] = [
  {
    id: "1",
    name: "Living Room",
    slug: "living-room",
    image: "https://images.unsplash.com/photo-1583845112203-29329902332e?auto=format&fit=crop&w=800&q=80",
    productCount: 124,
  },
  {
    id: "2",
    name: "Bedroom",
    slug: "bedroom",
    image: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80",
    productCount: 86,
  },
  {
    id: "3",
    name: "Dining",
    slug: "dining",
    image: "https://images.unsplash.com/photo-1617098474202-0d0d7f60c5a8?auto=format&fit=crop&w=800&q=80",
    productCount: 63,
  },
  {
    id: "4",
    name: "Home Office",
    slug: "office",
    image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=800&q=80",
    productCount: 48,
  },
];

export const rooms: Room[] = [
  {
    id: "1",
    name: "The Living Room",
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80",
    description: "Create a space that invites conversation and quiet reflection. From statement sofas to refined accent pieces.",
    itemCount: 124,
  },
  {
    id: "2",
    name: "The Bedroom",
    image: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80",
    description: "Your sanctuary deserves the finest. Discover beds, nightstands, and dressers crafted for deep rest.",
    itemCount: 86,
  },
  {
    id: "3",
    name: "The Dining Room",
    image: "https://images.unsplash.com/photo-1617098474202-0d0d7f60c5a8?auto=format&fit=crop&w=1200&q=80",
    description: "Tables and chairs built for long meals and lasting memories. Solid wood, honest craft.",
    itemCount: 63,
  },
  {
    id: "4",
    name: "The Home Office",
    image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=1200&q=80",
    description: "Work with intention. Desks, storage, and seating designed to help you do your best thinking.",
    itemCount: 48,
  },
];

export const heroData = {
  headline: "Elevate Your\nLiving Space",
  subheadline: "Timeless furniture, thoughtfully crafted from the finest materials.",
  image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=80",
  ctaPrimary: "Shop Now",
  ctaSecondary: "Explore Collection",
};

// ── Lookup helpers ────────────────────────────────────────────────────────────

/** Category name as stored on products, keyed by URL slug. */
const SLUG_TO_CATEGORY: Record<string, string> = {
  "living-room": "Living Room",
  bedroom:       "Bedroom",
  dining:        "Dining",
  office:        "Office",
  lighting:      "Lighting",
};

export function getCategoryMeta(slug: string): CategoryMeta | undefined {
  return categoryMeta.find((c) => c.slug === slug);
}

export function getProductsByCategory(slug: string): Product[] {
  if (slug === "sale") return products.filter((p) => p.originalPrice !== undefined);
  const name = SLUG_TO_CATEGORY[slug];
  if (!name) return [];
  return products.filter((p) => p.category === name);
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, limit);
}

/** Returns the 8 featured products shown on the homepage. */
export function getFeaturedProducts(): Product[] {
  return products.filter((p) =>
    ["lr-1", "lr-2", "lr-3", "lr-4", "bd-1", "dn-1", "lg-1", "of-1"].includes(p.id)
  );
}
