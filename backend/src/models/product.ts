import { BaseEntity } from './base.js';

export const PRODUCT_CATEGORIES = ['electronics', 'clothing', 'books', 'home', 'sports'] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export interface Product extends BaseEntity {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: ProductCategory;
  imageUrl?: string;
}