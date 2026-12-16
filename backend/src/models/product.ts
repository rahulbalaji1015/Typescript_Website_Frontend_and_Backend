import { BaseEntity } from './base.js';

export type ProductCategory = 'electronics' | 'clothing' | 'books' | 'home' | 'sports';

export interface Product extends BaseEntity {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: ProductCategory;
  imageUrl?: string;
}