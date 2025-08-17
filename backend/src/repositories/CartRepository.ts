import { db } from '../config/database';
import { CartItem, CreateCartItemRequest, UpdateCartItemRequest } from '../types';

export class CartRepository {
  static async findByUserId(userId: number): Promise<CartItem[]> {
    const [rows] = await db.execute(
      `SELECT ci.*, b.title, b.price, b.cover_image_url, b.stock_quantity
       FROM cart ci
       JOIN books b ON ci.book_id = b.id
       WHERE ci.user_id = ?
       ORDER BY ci.created_at DESC`,
      [userId]
    );
    return rows as CartItem[];
  }

  static async findById(id: number): Promise<CartItem | null> {
    const [rows] = await db.execute(
      `SELECT ci.*, b.title, b.price, b.cover_image_url, b.stock_quantity
       FROM cart ci
       JOIN books b ON ci.book_id = b.id
       WHERE ci.id = ?`,
      [id]
    );
    const items = rows as CartItem[];
    return items.length > 0 ? items[0] : null;
  }

  static async findByUserAndBook(userId: number, bookId: number): Promise<CartItem | null> {
    const [rows] = await db.execute(
      `SELECT ci.*, b.title, b.price, b.cover_image_url, b.stock_quantity
       FROM cart ci
       JOIN books b ON ci.book_id = b.id
       WHERE ci.user_id = ? AND ci.book_id = ?`,
      [userId, bookId]
    );
    const items = rows as CartItem[];
    return items.length > 0 ? items[0] : null;
  }

  static async create(cartItemData: CreateCartItemRequest): Promise<CartItem> {
    const [result] = await db.execute(
      'INSERT INTO cart (user_id, book_id, quantity) VALUES (?, ?, ?)',
      [cartItemData.user_id, cartItemData.book_id, cartItemData.quantity]
    );
    
    const cartItemId = (result as { insertId: number }).insertId;
    const createdItem = await this.findById(cartItemId);
    if (!createdItem) {
      throw new Error('Failed to retrieve created cart item');
    }
    return createdItem;
  }

  static async update(id: number, cartItemData: UpdateCartItemRequest): Promise<CartItem | null> {
    if (cartItemData.quantity !== undefined) {
      await db.execute(
        'UPDATE cart SET quantity = ? WHERE id = ?',
        [cartItemData.quantity, id]
      );
    }

    const updatedItem = await this.findById(id);
    if (!updatedItem) {
      throw new Error('Failed to retrieve updated cart item');
    }
    return updatedItem;
  }

  static async delete(id: number): Promise<boolean> {
    const [result] = await db.execute('DELETE FROM cart WHERE id = ?', [id]);
    return (result as { affectedRows: number }).affectedRows > 0;
  }

  static async deleteByUserId(userId: number): Promise<boolean> {
    const [result] = await db.execute('DELETE FROM cart WHERE user_id = ?', [userId]);
    return (result as { affectedRows: number }).affectedRows > 0;
  }

  static async getCartTotal(userId: number): Promise<{ total: number; item_count: number }> {
    const [rows] = await db.execute(
      `SELECT 
         SUM(ci.quantity * b.price) as total,
         SUM(ci.quantity) as item_count
       FROM cart ci
       JOIN books b ON ci.book_id = b.id
       WHERE ci.user_id = ?`,
      [userId]
    );
    
    const result = (rows as { total: number; item_count: number }[])[0];
    return {
      total: result.total || 0,
      item_count: result.item_count || 0
    };
  }

  static async countByUserId(userId: number): Promise<number> {
    const [rows] = await db.execute(
      'SELECT COUNT(*) as count FROM cart WHERE user_id = ?',
      [userId]
    );
    return (rows as { count: number }[])[0].count;
  }
}
