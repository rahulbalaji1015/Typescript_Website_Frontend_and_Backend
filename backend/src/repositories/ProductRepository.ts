import path from 'node:path';
import { Product, ProductCategory } from '../models/index.js';
import { DATA_DIR } from '../config/paths.js';
import { JsonFileRepository } from './JsonFileRepository.js';

export class ProductRepository extends JsonFileRepository<Product> {
  // The file path is injectable, which makes testing easy
  constructor(filePath: string = path.join(DATA_DIR, 'products.json')) {
    super(filePath, 'Product');
  }

  async findByCategory(category: ProductCategory): Promise<Product[]> {
    const products = await this.readAll();
    return products.filter((p) => p.category === category);
  }

  async search(term: string): Promise<Product[]> {
    const needle = term.trim().toLowerCase();
    const products = await this.readAll();
    return products.filter(
      (p) => p.name.toLowerCase().includes(needle) || p.description.toLowerCase().includes(needle)
    );
  }
}