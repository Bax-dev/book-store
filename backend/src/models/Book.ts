import { Book as BookType } from '../types';

export class Book implements BookType {
  id?: number;
  title: string;
  author: string;
  isbn?: string;
  description?: string;
  price: number;
  stock_quantity: number;
  cover_image_url?: string;
  category_id: number;
  category_name?: string;
  publication_year?: number;
  created_at?: Date;
  updated_at?: Date;

  constructor(data: BookType) {
    this.id = data.id;
    this.title = data.title;
    this.author = data.author;
    this.isbn = data.isbn;
    this.description = data.description;
    this.price = data.price;
    this.stock_quantity = data.stock_quantity;
    this.cover_image_url = data.cover_image_url;
    this.category_id = data.category_id;
    this.category_name = data.category_name;
    this.publication_year = data.publication_year;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }
}
