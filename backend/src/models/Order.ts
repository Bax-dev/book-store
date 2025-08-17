import { Order as OrderType, OrderItem as OrderItemType } from '../types';

export class Order implements OrderType {
  id?: number;
  user_id: number;
  total_amount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  shipping_address: string;
  username?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  items?: OrderItem[];
  created_at?: Date;
  updated_at?: Date;

  constructor(data: OrderType) {
    this.id = data.id;
    this.user_id = data.user_id;
    this.total_amount = data.total_amount;
    this.status = data.status;
    this.shipping_address = data.shipping_address;
    this.username = data.username;
    this.email = data.email;
    this.first_name = data.first_name;
    this.last_name = data.last_name;
    this.items = data.items;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }
}

export class OrderItem implements OrderItemType {
  id?: number;
  order_id: number;
  book_id: number;
  quantity: number;
  price: number;
  title?: string;
  cover_image_url?: string;
  created_at?: Date;

  constructor(data: OrderItemType) {
    this.id = data.id;
    this.order_id = data.order_id;
    this.book_id = data.book_id;
    this.quantity = data.quantity;
    this.price = data.price;
    this.title = data.title;
    this.cover_image_url = data.cover_image_url;
    this.created_at = data.created_at;
  }
}
