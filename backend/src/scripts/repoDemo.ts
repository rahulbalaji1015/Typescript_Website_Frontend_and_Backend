import { promises as fs } from 'node:fs';
import path from 'node:path';
import { DATA_DIR } from '../config/paths.js';
import { ProductRepository } from '../repositories/index.js';
import { NotFoundError } from '../errors/index.js';

async function main(): Promise<void> {
  const file = path.join(DATA_DIR, 'products.demo.json');
  const repo = new ProductRepository(file);

  try {
    const mouse = await repo.create({
      name: 'Wireless Mouse',
      description: 'Ergonomic 2.4GHz mouse',
      price: 1299,
      stock: 10,
      category: 'electronics',
    });
    console.log('Created:', mouse);

    // 5 simultaneous writes: the lock should keep all of them
    await Promise.all(
      Array.from({ length: 5 }, (_, i) =>
        repo.create({
          name: `Item ${i}`,
          description: 'Concurrent test item',
          price: 100 + i,
          stock: 1,
          category: 'home',
        })
      )
    );
    console.log('Total after concurrent creates (expect 6):', (await repo.findAll()).length);

    const updated = await repo.update(mouse.id, { price: 999 });
    console.log('Updated price:', updated.price);

    console.log('Search "mouse":', (await repo.search('mouse')).map((p) => p.name));
    console.log('Category home:', (await repo.findByCategory('home')).length);

    await repo.delete(mouse.id);
    try {
      await repo.delete(mouse.id);
    } catch (err) {
      if (err instanceof NotFoundError) console.log('Expected error:', err.message);
      else throw err;
    }
  } finally {
    await fs.rm(file, { force: true }); // clean up the demo file
  }
}

main().catch((err) => {
  console.error('Demo failed:', err);
  process.exit(1);
});