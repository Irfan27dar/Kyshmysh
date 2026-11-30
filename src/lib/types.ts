export type ProductImage = { src: string; width: number; height: number; alt: string };

export type Variant = {
  id: string;
  title: string;
  options: string[];
  price: number;
  compareAtPrice: number | null;
  available: boolean;
};

export type Product = {
  id: string;
  handle: string;
  title: string;
  description: string;
  excerpt: string;
  tags: string[];
  productType: string;
  collections: string[];
  options: { name: string; values: string[] }[];
  variants: Variant[];
  images: ProductImage[];
  price: number;
  available: boolean;
  createdAt: string;
  publishedAt: string;
};

export type Collection = {
  handle: string;
  title: string;
  description: string;
  image: string | null;
  count: number;
};

/** The small shape that client components (cards, grids, search) receive. */
export type ProductSummary = {
  handle: string;
  title: string;
  price: number;
  compareAtPrice: number | null;
  available: boolean;
  image: ProductImage | null;
  hoverImage: ProductImage | null;
  sizes: string[];
  categories: string[];
  publishedAt: string;
  variantCount: number;
  defaultVariantId: string | null;
};

export type Post = {
  slug: string;
  title: string;
  publishedAt: string;
  author: string;
  tags: string[];
  image: string | null;
  excerpt: string;
  body: string;
};

/** Saved in localStorage — enough to render cart/wishlist without the catalogue. */
export type CartLine = {
  variantId: string;
  handle: string;
  title: string;
  variantTitle: string;
  price: number;
  image: string | null;
  quantity: number;
};

export type SavedItem = {
  handle: string;
  title: string;
  price: number;
  image: string | null;
  available: boolean;
  defaultVariantId: string | null;
  variantCount: number;
};

/** Enough to render a quick view with size selection and add-to-bag. */
export type QuickProduct = Pick<Product, "handle" | "title" | "options" | "variants" | "images" | "price" | "available"> & {
  category: string | null;
  isNew: boolean;
  excerpt: string;
};
