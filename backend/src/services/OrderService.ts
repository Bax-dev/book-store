import { OrderRepository } from '../repositories/OrderRepository';
import { CartService } from './CartService';
import { CreateOrderRequest, UpdateOrderStatusRequest, Order } from '../types';

export class OrderService {
  static async createOrder(userId: number, shippingAddress: string): Promise<Order> {
    // Validate cart items
    const cartValidation = await CartService.validateCartItems(userId);
    if (!cartValidation.valid) {
      throw new Error(`Cart validation failed: ${cartValidation.errors.join(', ')}`);
    }

    // Get cart total
    const cartTotal = await CartService.getCartTotal(userId);
    if (cartTotal.item_count === 0) {
      throw new Error('Cannot create order with empty cart');
    }

    // Get cart items for order creation
    const cartItems = await CartService.getUserCart(userId);
    
    // Prepare order data
    const orderData: CreateOrderRequest = {
      user_id: userId,
      total_amount: cartTotal.total,
      shipping_address: shippingAddress,
      items: cartItems.map(item => {
        if (item.price === undefined) {
          throw new Error(`Price not available for book ${item.book_id}`);
        }
        return {
          book_id: item.book_id,
          quantity: item.quantity,
          price: item.price
        };
      })
    };

    // Create order
    const order = await OrderRepository.create(orderData);
    
    // Clear cart after successful order creation
    await CartService.clearCart(userId);

    return order;
  }

  static async getOrderById(userId: number, orderId: number): Promise<Order> {
    const order = await OrderRepository.findById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    // Verify ownership (unless admin)
    if (order.user_id !== userId) {
      throw new Error('Unauthorized access to order');
    }

    return order;
  }

  static async getUserOrders(userId: number, page: number = 1, limit: number = 10): Promise<{ orders: Order[]; total: number }> {
    const orders = await OrderRepository.findByUserId(userId, page, limit);
    const total = await OrderRepository.countByUserId(userId);
    
    return { orders, total };
  }

  static async getAllOrders(page: number = 1, limit: number = 10, status?: string): Promise<{ orders: Order[]; total: number }> {
    const orders = await OrderRepository.findAll(page, limit, status);
    const total = await OrderRepository.countAll(status);
    
    return { orders, total };
  }

  static async updateOrderStatus(orderId: number, status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'): Promise<Order> {
    // Validate status
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];
    if (!validStatuses.includes(status)) {
      throw new Error('Invalid order status');
    }

    const order = await OrderRepository.updateStatus(orderId, { status });
    if (!order) {
      throw new Error('Order not found');
    }

    return order;
  }

  static async cancelOrder(userId: number, orderId: number): Promise<Order> {
    const order = await OrderRepository.findById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    // Verify ownership
    if (order.user_id !== userId) {
      throw new Error('Unauthorized access to order');
    }

    // Check if order can be cancelled
    if (order.status !== 'pending' && order.status !== 'processing') {
      throw new Error('Order cannot be cancelled in current status');
    }

    const cancelledOrder = await OrderRepository.updateStatus(orderId, { status: 'cancelled' as const });
    if (!cancelledOrder) {
      throw new Error('Failed to cancel order');
    }

    return cancelledOrder;
  }

  static async getOrderStats(): Promise<{ total_orders: number; total_revenue: number; pending_orders: number }> {
    return await OrderRepository.getOrderStats();
  }

  static async getUserOrderStats(userId: number): Promise<{ total_orders: number; total_spent: number }> {
    const { orders } = await this.getUserOrders(userId, 1, 1000); // Get all orders for stats
    
    const totalOrders = orders.length;
    const totalSpent = orders
      .filter(order => order.status !== 'cancelled')
      .reduce((sum, order) => sum + order.total_amount, 0);

    return {
      total_orders: totalOrders,
      total_spent: totalSpent
    };
  }

  static async deleteOrder(orderId: number): Promise<boolean> {
    return await OrderRepository.delete(orderId);
  }
}
