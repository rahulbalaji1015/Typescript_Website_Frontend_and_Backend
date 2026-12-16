import path from 'node:path';
import { Order } from '../models/index.js';
import { DATA_DIR } from '../config/paths.js';
import { JsonFileRepository } from './JsonFileRepository.js';

export class OrderRepository extends JsonFileRepository<Order> {
  constructor(filePath: string = path.join(DATA_DIR, 'orders.json')) {
    super(filePath, 'Order');
  }

  async findByUserId(userId: string): Promise<Order[]> {
    const orders = await this.readAll();
    return orders.filter((o) => o.userId === userId);
  }
}