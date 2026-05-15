export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  category: string;          // "Living Room" | "Bedroom" | "Dining" | "Office" | "Lighting"
  image: string;
  badge?: "new" | "sale" | "bestseller";
  rating: number;
  reviewCount: number;
  description: string;
  tags: string[];            // style/material keywords used for intent inference
  premium: boolean;          // true when price >= 1500
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
  productCount: number;
}

export interface Room {
  id: string;
  name: string;
  image: string;
  description: string;
  itemCount: number;
}

/** Extended metadata for category browsing pages. */
export interface CategoryMeta {
  slug: string;
  name: string;
  description: string;
  heroImage: string;
}
