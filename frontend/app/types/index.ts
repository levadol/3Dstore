export interface Category {
  id: number;
  name: string;
  slug: string;
  _count?: {
    products: number;
  };
}

export interface ProductImage {
  id: number;
  url: string;
}

export interface Product {
  id: number;
  title: string;
  slug: string;
  description: string;
  priceILS: number;
  categoryId: number;
  category: Category;
  images: ProductImage[];
  modelUrl?: string | null;
  createdAt: string;
}

export type SortOption = "newest" | "price-low" | "price-high" | "name";
