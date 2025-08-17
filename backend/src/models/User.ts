import { User as UserType } from '../types';

export class User implements UserType {
  id?: number;
  username: string;
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  role?: 'user' | 'admin';
  created_at?: Date;
  updated_at?: Date;

  constructor(data: UserType) {
    this.id = data.id;
    this.username = data.username;
    this.email = data.email;
    this.password = data.password;
    this.first_name = data.first_name;
    this.last_name = data.last_name;
    this.role = data.role || 'user';
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }
}
