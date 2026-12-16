import { BaseEntity } from './base.js';

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

export interface Order extends BaseEntity {
  userId: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
}