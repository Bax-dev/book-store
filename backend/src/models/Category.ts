import { Category as CategoryType } from '../types';

export class Category implements CategoryType {
  id?: number;
  name: string;
  description?: string;
  created_at?: Date;
  updated_at?: Date;

  constructor(data: CategoryType) {
    this.id = data.id;
    this.name = data.name;
    this.description = data.description;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }
}
