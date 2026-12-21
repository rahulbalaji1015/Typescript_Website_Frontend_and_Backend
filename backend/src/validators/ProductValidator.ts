import { PRODUCT_CATEGORIES, ProductCategory } from '../models/index.js';
import { ValidationError } from '../errors/index.js';

export interface ProductInput {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: ProductCategory;
  imageUrl?: string;
}

export const PRODUCT_SORTS = ['newest', 'price_asc', 'price_desc', 'name_asc', 'name_desc'] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number];

export interface ProductQuery {
  search?: string;
  category?: ProductCategory;
  minPrice?: number;
  maxPrice?: number;
  sort: ProductSort;
  page: number;
  limit: number;
}

type RawBody = Record<string, unknown>;

export class ProductValidator {
  static validateCreate(body: unknown): ProductInput {
    const data = ProductValidator.toObject(body);
    const errors = ProductValidator.collectErrors(data, true);
    if (errors.length > 0) throw new ValidationError(errors.join('; '));
    return ProductValidator.normalize(data) as unknown as ProductInput;
  }

  static validateUpdate(body: unknown): Partial<ProductInput> {
    const data = ProductValidator.toObject(body);
    const errors = ProductValidator.collectErrors(data, false);
    if (errors.length > 0) throw new ValidationError(errors.join('; '));
    const result = ProductValidator.normalize(data);
    if (Object.keys(result).length === 0) throw new ValidationError('No valid fields to update');
    return result as Partial<ProductInput>;
  }

  static parseQuery(query: Record<string, unknown>): ProductQuery {
    const errors: string[] = [];

    const text = (v: unknown): string | undefined =>
      typeof v === 'string' && v.trim() !== '' ? v.trim() : undefined;

    const number = (name: string, v: unknown): number | undefined => {
      const s = text(v);
      if (s === undefined) return undefined;
      const n = Number(s);
      if (!Number.isFinite(n) || n < 0) {
        errors.push(`${name} must be a non-negative number`);
        return undefined;
      }
      return n;
    };

    const category = text(query.category);
    if (category && !(PRODUCT_CATEGORIES as readonly string[]).includes(category)) {
      errors.push(`category must be one of: ${PRODUCT_CATEGORIES.join(', ')}`);
    }

    const sort = text(query.sort) ?? 'newest';
    if (!(PRODUCT_SORTS as readonly string[]).includes(sort)) {
      errors.push(`sort must be one of: ${PRODUCT_SORTS.join(', ')}`);
    }

    const page = number('page', query.page) ?? 1;
    if (!Number.isInteger(page) || page < 1) errors.push('page must be an integer >= 1');

    const limit = number('limit', query.limit) ?? 12;
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      errors.push('limit must be an integer between 1 and 50');
    }

    const minPrice = number('minPrice', query.minPrice);
    const maxPrice = number('maxPrice', query.maxPrice);
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      errors.push('minPrice cannot be greater than maxPrice');
    }

    if (errors.length > 0) throw new ValidationError(errors.join('; '));

    return {
      search: text(query.search),
      category: category as ProductCategory | undefined,
      minPrice,
      maxPrice,
      sort: sort as ProductSort,
      page,
      limit,
    };
  }

  private static toObject(body: unknown): RawBody {
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      throw new ValidationError('Request body must be a JSON object');
    }
    return body as RawBody;
  }

  // requireAll = true for create, false for update (only checks fields that are present)
  private static collectErrors(data: RawBody, requireAll: boolean): string[] {
    const errors: string[] = [];
    const present = (key: string): boolean => data[key] !== undefined;
    const missing = (key: string): boolean => requireAll && !present(key);

    if (missing('name')) errors.push('name is required');
    else if (present('name')) {
      const v = data.name;
      if (typeof v !== 'string' || v.trim().length < 2 || v.trim().length > 100) {
        errors.push('name must be 2-100 characters');
      }
    }

    if (missing('description')) errors.push('description is required');
    else if (present('description')) {
      const v = data.description;
      if (typeof v !== 'string' || v.trim().length === 0 || v.length > 1000) {
        errors.push('description must be 1-1000 characters');
      }
    }

    if (missing('price')) errors.push('price is required');
    else if (present('price')) {
      const v = data.price;
      if (typeof v !== 'number' || !Number.isFinite(v) || v <= 0) {
        errors.push('price must be a number greater than 0');
      }
    }

    if (missing('stock')) errors.push('stock is required');
    else if (present('stock')) {
      const v = data.stock;
      if (typeof v !== 'number' || !Number.isInteger(v) || v < 0) {
        errors.push('stock must be a whole number >= 0');
      }
    }

    if (missing('category')) errors.push('category is required');
    else if (present('category')) {
      if (!(PRODUCT_CATEGORIES as readonly unknown[]).includes(data.category)) {
        errors.push(`category must be one of: ${PRODUCT_CATEGORIES.join(', ')}`);
      }
    }

    if (present('imageUrl') && typeof data.imageUrl !== 'string') {
      errors.push('imageUrl must be a string');
    }

    return errors;
  }

  // Keep only known fields so clients can't sneak in id, createdAt, etc.
  private static normalize(data: RawBody): RawBody {
    const result: RawBody = {};
    for (const key of ['name', 'description', 'imageUrl'] as const) {
      if (typeof data[key] === 'string') result[key] = (data[key] as string).trim();
    }
    for (const key of ['price', 'stock', 'category'] as const) {
      if (data[key] !== undefined) result[key] = data[key];
    }
    return result;
  }
}