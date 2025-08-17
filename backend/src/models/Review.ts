import { Review as ReviewType } from '../types';

export class Review implements ReviewType {
  id?: number;
  user_id: number;
  book_id: number;
  rating: number;
  comment?: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  title?: string;
  cover_image_url?: string;
  created_at?: Date;
  updated_at?: Date;

  constructor(data: ReviewType) {
    this.id = data.id;
    this.user_id = data.user_id;
    this.book_id = data.book_id;
    this.rating = data.rating;
    this.comment = data.comment;
    this.username = data.username;
    this.first_name = data.first_name;
    this.last_name = data.last_name;
    this.title = data.title;
    this.cover_image_url = data.cover_image_url;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }
}
