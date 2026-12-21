import { Product } from '../models/index.js';
import { ProductRepository } from '../repositories/ProductRepository.js';
import { NotFoundError } from '../errors/index.js';
import { ProductInput, ProductQuery } from '../validators/ProductValidator.js';

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export class ProductService {
  // The repository is injected, so tests can pass in a different one
  constructor(private readonly repository: ProductRepository) {}

  async list(query: ProductQuery): Promise<PaginatedResult<Product>> {
    let products = await this.repository.findAll();

    if (query.search) {
      const needle = query.search.toLowerCase();
      products = products.filter(
        (p) => p.name.toLowerCase().includes(needle) || p.description.toLowerCase().includes(needle)
      );
    }
    if (query.category) products = products.filter((p) => p.category === query.category);
    if (query.minPrice !== undefined) products = products.filter((p) => p.price >= query.minPrice!);
    if (query.maxPrice !== undefined) products = products.filter((p) => p.price <= query.maxPrice!);

    products = this.sort(products, query.sort);

    const total = products.length;
    const totalPages = Math.max(1, Math.ceil(total / query.limit));
    const start = (query.page - 1) * query.limit;

    return {
      items: products.slice(start, start + query.limit),
      page: query.page,
      limit: query.limit,
      total,
      totalPages,
    };
  }

  async getById(id: string): Promise<Product> {
    const product = await this.repository.findById(id);
    if (!product) throw new NotFoundError('Product');
    return product;
  }

  create(input: ProductInput): Promise<Product> {
    return this.repository.create(input);
  }

  update(id: string, input: Partial<ProductInput>): Promise<Product> {
    return this.repository.update(id, input);
  }

  delete(id: string): Promise<void> {
    return this.repository.delete(id);
  }

  private sort(products: Product[], sort: ProductQuery['sort']): Product[] {
    const copy = [...products]; // never mutate the array we were given
    switch (sort) {
      case 'price_asc':
        return copy.sort((a, b) => a.price - b.price);
      case 'price_desc':
        return copy.sort((a, b) => b.price - a.price);
      case 'name_asc':
        return copy.sort((a, b) => a.name.localeCompare(b.name));
      case 'name_desc':
        return copy.sort((a, b) => b.name.localeCompare(a.name));
      case 'newest':
      default:
        return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
  }
}