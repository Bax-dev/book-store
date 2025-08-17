import { CartItem as CartItemType } from '../types';

export class CartItem implements CartItemType {
  id?: number;
  user_id: number;
  book_id: number;
  quantity: number;
  title?: string;
  price: number;
  cover_image_url?: string;
  stock_quantity?: number;
  created_at?: Date;
  updated_at?: Date;

  constructor(data: CartItemType) {
    this.id = data.id;
    this.user_id = data.user_id;
    this.book_id = data.book_id;
    this.quantity = data.quantity;
    this.title = data.title;
    this.price = data.price;
    this.cover_image_url = data.cover_image_url;
    this.stock_quantity = data.stock_quantity;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }
}
