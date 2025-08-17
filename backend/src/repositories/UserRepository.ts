import { db } from '../config/database';
import { User, CreateUserRequest, UpdateUserRequest } from '../types';

export class UserRepository {
  static async create(userData: CreateUserRequest): Promise<User> {
    const [result] = await db.execute(
      'INSERT INTO users (username, email, password, first_name, last_name, role) VALUES (?, ?, ?, ?, ?, ?)',
      [userData.username, userData.email, userData.password, userData.first_name, userData.last_name, userData.role || 'user']
    );
    
    const userId = (result as { insertId: number }).insertId;
    const createdUser = await this.findById(userId);
    if (!createdUser) {
      throw new Error('Failed to retrieve created user');
    }
    return createdUser;
  }

  static async findById(id: number): Promise<User | null> {
    const [rows] = await db.execute('SELECT * FROM users WHERE id = ?', [id]);
    const users = rows as User[];
    return users.length > 0 ? users[0] : null;
  }

  static async findByEmail(email: string): Promise<User | null> {
    const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    const users = rows as User[];
    return users.length > 0 ? users[0] : null;
  }

  static async findByUsername(username: string): Promise<User | null> {
    const [rows] = await db.execute('SELECT * FROM users WHERE username = ?', [username]);
    const users = rows as User[];
    return users.length > 0 ? users[0] : null;
  }

  static async update(id: number, userData: UpdateUserRequest): Promise<User | null> {
    const updateFields: string[] = [];
    const values: (string | number)[] = [];

    if (userData.first_name !== undefined) {
      updateFields.push('first_name = ?');
      values.push(userData.first_name);
    }
    if (userData.last_name !== undefined) {
      updateFields.push('last_name = ?');
      values.push(userData.last_name);
    }
    if (userData.email !== undefined) {
      updateFields.push('email = ?');
      values.push(userData.email);
    }

    if (updateFields.length === 0) {
      return this.findById(id);
    }

    values.push(id);
    await db.execute(
      `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
      values
    );

    return this.findById(id);
  }

  static async updatePassword(id: number, hashedPassword: string): Promise<boolean> {
    const [result] = await db.execute(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, id]
    );
    return (result as { affectedRows: number }).affectedRows > 0;
  }

  static async delete(id: number): Promise<boolean> {
    const [result] = await db.execute('DELETE FROM users WHERE id = ?', [id]);
    return (result as { affectedRows: number }).affectedRows > 0;
  }

  static async findAll(limit: number = 10, offset: number = 0): Promise<User[]> {
    // Ensure limit and offset are valid numbers
    const validLimit = Math.max(1, Math.min(100, limit || 10)); // Limit between 1 and 100
    const validOffset = Math.max(0, offset || 0);
    
    const [rows] = await db.execute(
      'SELECT * FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [validLimit, validOffset]
    );
    return rows as User[];
  }

  static async count(): Promise<number> {
    const [rows] = await db.execute('SELECT COUNT(*) as count FROM users');
    return (rows as { count: number }[])[0].count;
  }
}
