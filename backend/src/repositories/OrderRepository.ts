import { db } from '../config/database';
import { Order, OrderItem, CreateOrderRequest, UpdateOrderStatusRequest } from '../types';

export class OrderRepository {
  static async create(orderData: CreateOrderRequest): Promise<Order> {
    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();

      // Create order
      const [orderResult] = await connection.execute(
        'INSERT INTO orders (user_id, total_amount, status, shipping_address) VALUES (?, ?, ?, ?)',
        [orderData.user_id, orderData.total_amount, 'pending', orderData.shipping_address]
      );
      
      const orderId = (orderResult as { insertId: number }).insertId;

      // Create order items
      for (const item of orderData.items) {
        await connection.execute(
          'INSERT INTO order_items (order_id, book_id, quantity, price) VALUES (?, ?, ?, ?)',
          [orderId, item.book_id, item.quantity, item.price]
        );

        // Update book stock
        await connection.execute(
          'UPDATE books SET stock_quantity = stock_quantity - ? WHERE id = ?',
          [item.quantity, item.book_id]
        );
      }

      await connection.commit();
      
      // Get the created order - this should never be null since we just created it
      const createdOrder = await this.findById(orderId);
      if (!createdOrder) {
        throw new Error('Failed to retrieve created order');
      }
      
      return createdOrder;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async findById(id: number): Promise<Order | null> {
    const [rows] = await db.execute(
      `SELECT o.*, u.username, u.email, u.first_name, u.last_name
       FROM orders o
       JOIN users u ON o.user_id = u.id
       WHERE o.id = ?`,
      [id]
    );
    
    const orders = rows as Order[];
    if (orders.length === 0) return null;

    const order = orders[0];
    order.items = await this.findOrderItems(id);
    
    return order;
  }

  static async findByUserId(userId: number, page: number = 1, limit: number = 10): Promise<Order[]> {
    // Ensure limit and page are valid numbers
    const validLimit = Math.max(1, Math.min(100, limit || 10)); // Limit between 1 and 100
    const validPage = Math.max(1, page || 1);
    const offset = (validPage - 1) * validLimit;
    
    const [rows] = await db.execute(
      `SELECT o.*, u.username, u.email, u.first_name, u.last_name
       FROM orders o
       JOIN users u ON o.user_id = u.id
       WHERE o.user_id = ?
       ORDER BY o.created_at DESC
       LIMIT ? OFFSET ?`,
      [userId, validLimit, offset]
    );
    
    const orders = rows as Order[];
    
    // Get items for each order
    for (const order of orders) {
      if (order.id !== undefined) {
        order.items = await this.findOrderItems(order.id);
      }
    }
    
    return orders;
  }

  static async findAll(page: number = 1, limit: number = 10, status?: string): Promise<Order[]> {
    // Ensure limit and page are valid numbers
    const validLimit = Math.max(1, Math.min(100, limit || 10)); // Limit between 1 and 100
    const validPage = Math.max(1, page || 1);
    const offset = (validPage - 1) * validLimit;
    
    let query = `
      SELECT o.*, u.username, u.email, u.first_name, u.last_name
      FROM orders o
      JOIN users u ON o.user_id = u.id
    `;
    const values: (string | number)[] = [];

    if (status) {
      query += ' WHERE o.status = ?';
      values.push(status);
    }

    query += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
    values.push(validLimit, offset);

    const [rows] = await db.execute(query, values);
    const orders = rows as Order[];
    
    // Get items for each order
    for (const order of orders) {
      if (order.id !== undefined) {
        order.items = await this.findOrderItems(order.id);
      }
    }
    
    return orders;
  }

  static async findOrderItems(orderId: number): Promise<OrderItem[]> {
    const [rows] = await db.execute(
      `SELECT oi.*, b.title, b.cover_image_url
       FROM order_items oi
       JOIN books b ON oi.book_id = b.id
       WHERE oi.order_id = ?`,
      [orderId]
    );
    return rows as OrderItem[];
  }

  static async updateStatus(id: number, statusData: UpdateOrderStatusRequest): Promise<Order | null> {
    await db.execute(
      'UPDATE orders SET status = ? WHERE id = ?',
      [statusData.status, id]
    );

    return this.findById(id);
  }

  static async delete(id: number): Promise<boolean> {
    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();

      // Delete order items first
      await connection.execute('DELETE FROM order_items WHERE order_id = ?', [id]);
      
      // Delete order
      const [result] = await connection.execute('DELETE FROM orders WHERE id = ?', [id]);
      
      await connection.commit();
      return (result as { affectedRows: number }).affectedRows > 0;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async countByUserId(userId: number): Promise<number> {
    const [rows] = await db.execute(
      'SELECT COUNT(*) as count FROM orders WHERE user_id = ?',
      [userId]
    );
    return (rows as { count: number }[])[0].count;
  }

  static async countAll(status?: string): Promise<number> {
    let query = 'SELECT COUNT(*) as count FROM orders';
    const values: string[] = [];

    if (status) {
      query += ' WHERE status = ?';
      values.push(status);
    }

    const [rows] = await db.execute(query, values);
    return (rows as { count: number }[])[0].count;
  }

  static async getOrderStats(): Promise<{ total_orders: number; total_revenue: number; pending_orders: number }> {
    const [rows] = await db.execute(`
      SELECT 
        COUNT(*) as total_orders,
        SUM(total_amount) as total_revenue,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_orders
      FROM orders
    `);
    
    const result = (rows as { total_orders: number; total_revenue: number; pending_orders: number }[])[0];
    return {
      total_orders: result.total_orders || 0,
      total_revenue: result.total_revenue || 0,
      pending_orders: result.pending_orders || 0
    };
  }
}
