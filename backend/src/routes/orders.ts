import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { db } from '../config/database';
import { authenticateToken, requireUser, requireAdmin } from '../middleware/auth';
import { Order, OrderItem, OrderWithItems } from '../types';

const router = Router();

// Validation middleware
const validateOrder = [
  body('shipping_address').trim().isLength({ min: 10 }),
  body('billing_address').trim().isLength({ min: 10 })
];

// Get user's orders
router.get('/', authenticateToken, requireUser, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    // Get total count
    const [countResult] = await db.execute(
      'SELECT COUNT(*) as total FROM orders WHERE user_id = ?',
      [userId]
    ) as any;

    const total = countResult[0].total;

    // Get orders
    const [orders] = await db.execute(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [userId, Number(limit), offset]
    ) as any;

    // Get order items for each order
    const ordersWithItems: OrderWithItems[] = [];
    for (const order of orders) {
      const [items] = await db.execute(
        `SELECT oi.*, b.title, b.author, b.image_url
         FROM order_items oi
         JOIN books b ON oi.book_id = b.id
         WHERE oi.order_id = ?`,
        [order.id]
      ) as any;

      ordersWithItems.push({
        ...order,
        items
      });
    }

    const totalPages = Math.ceil(total / Number(limit));

    res.json({
      data: ordersWithItems,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        total_pages: totalPages
      }
    });
  } catch (error) {
    console.error('Orders fetch error:', error);
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
});

// Get order by ID
router.get('/:id', authenticateToken, requireUser, async (req: Request, res: Response) => {
  try {
    const orderId = Number(req.params.id);
    const userId = (req as any).user.id;

    // Get order
    const [orders] = await db.execute(
      'SELECT * FROM orders WHERE id = ? AND user_id = ?',
      [orderId, userId]
    ) as any;

    if (orders.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = orders[0];

    // Get order items
    const [items] = await db.execute(
      `SELECT oi.*, b.title, b.author, b.image_url
       FROM order_items oi
       JOIN books b ON oi.book_id = b.id
       WHERE oi.order_id = ?`,
      [orderId]
    ) as any;

    const orderWithItems: OrderWithItems = {
      ...order,
      items: items.map((item: any) => ({
        id: item.id,
        order_id: item.order_id,
        book_id: item.book_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: item.total_price,
        title: item.title,
        author: item.author,
        image_url: item.image_url
      }))
    };

    return res.json(orderWithItems);
  } catch (error) {
    console.error('Error fetching order:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Create order from cart
router.post('/', authenticateToken, requireUser, validateOrder, async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const userId = (req as any).user.id;
    const { shipping_address, billing_address } = req.body;

    // Get cart items
    const [cartItems] = await db.execute(
      `SELECT c.*, b.price, b.stock_quantity, b.title
       FROM cart c
       JOIN books b ON c.book_id = b.id
       WHERE c.user_id = ?`,
      [userId]
    ) as any;

    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Calculate total
    const total = cartItems.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);

    // Create order
    const [orderResult] = await db.execute(
      'INSERT INTO orders (user_id, total_amount, shipping_address, billing_address) VALUES (?, ?, ?, ?)',
      [userId, total, shipping_address, billing_address]
    ) as any;

    const orderId = (orderResult as any).insertId;

    // Create order items
    for (const item of cartItems) {
      // Create order item
      await db.execute(
        'INSERT INTO order_items (order_id, book_id, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)',
        [orderId, item.book_id, item.quantity, item.price, item.price * item.quantity]
      );

      // Update book stock
      await db.execute(
        'UPDATE books SET stock_quantity = stock_quantity - ? WHERE id = ?',
        [item.quantity, item.book_id]
      );
    }

    // Clear cart
    await db.execute('DELETE FROM cart WHERE user_id = ?', [userId]);

    // Get created order with items
    const [orders] = await db.execute(
      'SELECT * FROM orders WHERE id = ?',
      [orderId]
    ) as any;

    const [items] = await db.execute(
      `SELECT oi.*, b.title, b.author, b.image_url
       FROM order_items oi
       JOIN books b ON oi.book_id = b.id
       WHERE oi.order_id = ?`,
      [orderId]
    ) as any;

    const orderWithItems: OrderWithItems = {
      ...orders[0],
      items: items.map((item: any) => ({
        id: item.id,
        order_id: item.order_id,
        book_id: item.book_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: item.total_price,
        title: item.title,
        author: item.author,
        image_url: item.image_url
      }))
    };

    return res.status(201).json(orderWithItems);
  } catch (error) {
    console.error('Error creating order:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Update order status (admin only)
router.put('/:id/status', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    const orderId = Number(req.params.id);
    const { status } = req.body;

    // Check if order exists
    const [existingOrders] = await db.execute(
      'SELECT id FROM orders WHERE id = ?',
      [orderId]
    ) as any;

    if (existingOrders.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Update status
    await db.execute(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, orderId]
    );

    return res.json({ message: 'Order status updated successfully' });
  } catch (error) {
    console.error('Error updating order status:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all orders (admin only)
router.get('/admin/all', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let whereClause = 'WHERE 1=1';
    const params: (string | number)[] = [];

    if (status) {
      whereClause += ' AND o.status = ?';
      params.push(status as string);
    }

    // Get total count
    const [countResult] = await db.execute(
      `SELECT COUNT(*) as total FROM orders o ${whereClause}`,
      params
    ) as any;

    const total = countResult[0].total;

    // Get orders with user info
    const [orders] = await db.execute(
      `SELECT o.*, u.first_name, u.last_name, u.email
       FROM orders o
       JOIN users u ON o.user_id = u.id
       ${whereClause}
       ORDER BY o.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, Number(limit), offset]
    ) as any;

    const totalPages = Math.ceil(total / Number(limit));

    res.json({
      data: orders,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        total_pages: totalPages
      }
    });
  } catch (error) {
    console.error('Admin orders fetch error:', error);
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
});

export default router;
