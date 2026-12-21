import { promises as fs } from 'node:fs';
import path from 'node:path';
import { DATA_DIR } from '../config/paths.js';
import { BaseEntity, Product } from '../models/index.js';
import { ProductRepository } from '../repositories/index.js';

type SeedProduct = Omit<Product, keyof BaseEntity>;

const products: SeedProduct[] = [
  { name: 'Wireless Mouse', description: 'Ergonomic 2.4GHz wireless mouse', price: 1299, stock: 25, category: 'electronics' },
  { name: 'Mechanical Keyboard', description: 'RGB mechanical keyboard with blue switches', price: 3499, stock: 12, category: 'electronics' },
  { name: 'Bluetooth Headphones', description: 'Noise cancelling over-ear headphones', price: 5999, stock: 8, category: 'electronics' },
  { name: 'USB-C Cable', description: 'Braided 1m fast charging cable', price: 399, stock: 100, category: 'electronics' },
  { name: 'Cotton T-Shirt', description: 'Plain crew neck cotton t-shirt', price: 499, stock: 60, category: 'clothing' },
  { name: 'Denim Jacket', description: 'Classic blue denim jacket', price: 2499, stock: 15, category: 'clothing' },
  { name: 'Running Shoes', description: 'Lightweight running shoes with cushioned sole', price: 3299, stock: 0, category: 'sports' },
  { name: 'TypeScript Handbook', description: 'A practical guide to TypeScript', price: 899, stock: 40, category: 'books' },
  { name: 'Clean Code', description: 'A handbook of agile software craftsmanship', price: 1099, stock: 22, category: 'books' },
  { name: 'Playwright in Practice', description: 'End-to-end testing with Playwright', price: 799, stock: 30, category: 'books' },
  { name: 'Desk Lamp', description: 'LED desk lamp with adjustable brightness', price: 1199, stock: 18, category: 'home' },
  { name: 'Coffee Mug', description: 'Ceramic 350ml coffee mug', price: 249, stock: 80, category: 'home' },
  { name: 'Yoga Mat', description: 'Non-slip 6mm yoga mat', price: 999, stock: 35, category: 'sports' },
  { name: 'Dumbbell Set', description: 'Adjustable dumbbell set, 2 x 10kg', price: 2799, stock: 5, category: 'sports' },
  { name: 'Table Fan', description: 'Quiet 3-speed table fan', price: 1599, stock: 14, category: 'home' },
];

async function seed(): Promise<void> {
  const file = path.join(DATA_DIR, 'products.json');
  await fs.rm(file, { force: true }); // start clean so the seed is repeatable

  const repo = new ProductRepository(file);
  for (const product of products) {
    await repo.create(product); // sequential on purpose: keeps createdAt order stable
  }
  console.log(`Seeded ${products.length} products into ${file}`);
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});