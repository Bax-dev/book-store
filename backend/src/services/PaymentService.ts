import axios from 'axios';
import { OrderService } from './OrderService';
import { PaymentIntentResponse, PaymentStatus } from '../types';

export interface PaystackTransaction {
  id: string;
  amount: number;
  currency: string;
  status: string;
  reference: string;
  metadata: {
    order_id: string;
    user_id: string;
  };
  created_at: string;
}

export interface PaystackInitializeResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

export interface PaystackVerifyResponse {
  status: boolean;
  message: string;
  data: PaystackTransaction;
}

export class PaymentService {
  private static readonly PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
  private static readonly PAYSTACK_PUBLIC_KEY = process.env.PAYSTACK_PUBLIC_KEY;
  private static readonly PAYSTACK_BASE_URL = 'https://api.paystack.co';

  static initialize(): void {
    if (!this.PAYSTACK_SECRET_KEY) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('⚠️  PAYSTACK_SECRET_KEY not set - payment features will be disabled');
        console.warn('   Create a .env file with your Paystack credentials to enable payments');
        return;
      }
      throw new Error('PAYSTACK_SECRET_KEY is required');
    }
    if (!this.PAYSTACK_PUBLIC_KEY) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('⚠️  PAYSTACK_PUBLIC_KEY not set - payment features will be disabled');
        console.warn('   Create a .env file with your Paystack credentials to enable payments');
        return;
      }
      throw new Error('PAYSTACK_PUBLIC_KEY is required');
    }
    console.log('✅ Paystack payment service initialized');
  }

  private static isConfigured(): boolean {
    return !!(this.PAYSTACK_SECRET_KEY && this.PAYSTACK_PUBLIC_KEY);
  }

  static async createPaymentIntent(orderId: number, userId: number, email: string): Promise<PaymentIntentResponse> {
    if (!this.isConfigured()) {
      throw new Error('Payment service is not configured. Please set Paystack credentials in environment variables.');
    }

    // Verify order exists and belongs to user
    const order = await OrderService.getOrderById(userId, orderId);
    
    if (order.status !== 'pending') {
      throw new Error('Order is not in pending status');
    }

    // Generate unique reference
    const reference = `ORDER_${orderId}_${Date.now()}`;

    try {
      // Initialize Paystack transaction
      const response = await axios.post(
        `${this.PAYSTACK_BASE_URL}/transaction/initialize`,
        {
          amount: Math.round(order.total_amount * 100), // Convert to kobo (smallest currency unit)
          email: email,
          reference: reference,
          callback_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/verify`,
                     metadata: {
             order_id: orderId.toString(),
             user_id: userId.toString(),
             order_reference: order.id?.toString() || orderId.toString()
           }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.PAYSTACK_SECRET_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const paystackResponse = response.data as PaystackInitializeResponse;

      if (!paystackResponse.status) {
        throw new Error(paystackResponse.message || 'Failed to initialize payment');
      }

      return {
        client_secret: paystackResponse.data.access_code,
        payment_intent_id: paystackResponse.data.reference,
        amount: order.total_amount,
        authorization_url: paystackResponse.data.authorization_url
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Payment initialization failed: ${error.response?.data?.message || error.message}`);
      }
      throw new Error(`Payment initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async verifyPayment(reference: string): Promise<boolean> {
    if (!this.isConfigured()) {
      throw new Error('Payment service is not configured. Please set Paystack credentials in environment variables.');
    }

    try {
      const response = await axios.get(
        `${this.PAYSTACK_BASE_URL}/transaction/verify/${reference}`,
        {
          headers: {
            'Authorization': `Bearer ${this.PAYSTACK_SECRET_KEY}`
          }
        }
      );

      const paystackResponse = response.data as PaystackVerifyResponse;

      if (!paystackResponse.status) {
        throw new Error(paystackResponse.message || 'Payment verification failed');
      }

      const transaction = paystackResponse.data;
      const orderId = parseInt(transaction.metadata.order_id);

      if (transaction.status === 'success') {
        // Update order status to processing
        await OrderService.updateOrderStatus(orderId, 'processing');
        console.log(`Payment succeeded for order ${orderId}`);
        return true;
      } else if (transaction.status === 'failed') {
        // Update order status to cancelled
        await OrderService.updateOrderStatus(orderId, 'cancelled');
        console.log(`Payment failed for order ${orderId}`);
        return false;
      } else {
        console.log(`Payment pending for order ${orderId} with status: ${transaction.status}`);
        return false;
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Payment verification failed: ${error.response?.data?.message || error.message}`);
      }
      throw new Error(`Payment verification failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async getPaymentStatus(orderId: number): Promise<PaymentStatus> {
    // Get order to check its status
    const order = await OrderService.getOrderById(orderId, orderId);
    
    return {
      order_id: orderId,
      status: order.status,
      amount: order.total_amount,
      created_at: order.created_at?.toISOString() || new Date().toISOString()
    };
  }

  static async processWebhook(event: any): Promise<void> {
    if (!this.isConfigured()) {
      throw new Error('Payment service is not configured. Please set Paystack credentials in environment variables.');
    }

    try {
      // Verify webhook signature (you should implement this for security)
      // const signature = req.headers['x-paystack-signature'];
      // if (!this.verifyWebhookSignature(signature, req.body)) {
      //   throw new Error('Invalid webhook signature');
      // }

      const { event: eventType, data } = event;

      switch (eventType) {
        case 'charge.success':
          await this.handlePaymentSuccess(data);
          break;
        
        case 'charge.failed':
          await this.handlePaymentFailure(data);
          break;
        
        default:
          console.log(`Unhandled Paystack event: ${eventType}`);
      }
    } catch (error) {
      console.error('Webhook processing error:', error);
      throw error;
    }
  }

  private static async handlePaymentSuccess(transaction: PaystackTransaction): Promise<void> {
    const orderId = parseInt(transaction.metadata.order_id);
    
    try {
      await OrderService.updateOrderStatus(orderId, 'processing');
      console.log(`Payment succeeded for order ${orderId} via webhook`);
    } catch (error) {
      console.error(`Failed to update order ${orderId} status:`, error);
    }
  }

  private static async handlePaymentFailure(transaction: PaystackTransaction): Promise<void> {
    const orderId = parseInt(transaction.metadata.order_id);
    
    try {
      await OrderService.updateOrderStatus(orderId, 'cancelled');
      console.log(`Payment failed for order ${orderId} via webhook`);
    } catch (error) {
      console.error(`Failed to update order ${orderId} status:`, error);
    }
  }

  static async refundPayment(orderId: number, amount?: number): Promise<boolean> {
    if (!this.isConfigured()) {
      throw new Error('Payment service is not configured. Please set Paystack credentials in environment variables.');
    }

    try {
      // Get order details
      const order = await OrderService.getOrderById(orderId, orderId);
      
      // For Paystack, you would need to implement refund logic
      // This might involve creating a refund transaction or using Paystack's refund API
      // For now, we'll just update the order status
      
      await OrderService.updateOrderStatus(orderId, 'refunded');
      console.log(`Order ${orderId} marked as refunded`);
      return true;
    } catch (error) {
      throw new Error(`Refund failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async getPaymentHistory(userId: number): Promise<PaymentStatus[]> {
    const { orders } = await OrderService.getUserOrders(userId, 1, 100);
    
    return orders.map(order => ({
      order_id: order.id || 0,
      status: order.status,
      amount: order.total_amount,
      created_at: order.created_at?.toISOString() || new Date().toISOString()
    }));
  }

  // Helper method to verify webhook signature (implement for security)
  private static verifyWebhookSignature(signature: string, body: any): boolean {
    // Implement webhook signature verification using Paystack's secret
    // This is important for security in production
    // For now, return true (implement proper verification)
    return true;
  }

  // Get Paystack public key for frontend
  static getPublicKey(): string {
    return this.PAYSTACK_PUBLIC_KEY || '';
  }
}
