import { Request, Response } from 'express';
import { PaymentService } from '../services/PaymentService';
import { validationResult } from 'express-validator';

export class PaymentController {
  static async createPaymentIntent(req: Request, res: Response): Promise<void> {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
        return;
      }

      const userId = (req as any).user.userId;
      const { order_id, email } = req.body;

      if (!email) {
        res.status(400).json({
          success: false,
          message: 'Email is required for payment'
        });
        return;
      }

      const paymentIntent = await PaymentService.createPaymentIntent(order_id, userId, email);

      res.status(200).json({
        success: true,
        message: 'Payment intent created successfully',
        data: paymentIntent
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create payment intent'
      });
    }
  }

  static async verifyPayment(req: Request, res: Response): Promise<void> {
    try {
      const { reference } = req.params;

      if (!reference) {
        res.status(400).json({
          success: false,
          message: 'Payment reference is required'
        });
        return;
      }

      const isSuccessful = await PaymentService.verifyPayment(reference);

      if (isSuccessful) {
        res.status(200).json({
          success: true,
          message: 'Payment verified successfully'
        });
      } else {
        res.status(400).json({
          success: false,
          message: 'Payment verification failed or payment is pending'
        });
      }
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Payment verification failed'
      });
    }
  }

  static async getPaymentStatus(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId;
      const orderId = parseInt(req.params.orderId);

      if (isNaN(orderId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid order ID'
        });
        return;
      }

      const paymentStatus = await PaymentService.getPaymentStatus(orderId);

      res.status(200).json({
        success: true,
        data: { payment_status: paymentStatus }
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to get payment status'
      });
    }
  }

  static async processWebhook(req: Request, res: Response): Promise<void> {
    try {
      const webhookData = req.body;

      // Process the webhook
      await PaymentService.processWebhook(webhookData);

      // Return success to Paystack
      res.status(200).json({ status: 'success' });
    } catch (error) {
      console.error('Webhook processing error:', error);
      res.status(400).json({ 
        status: 'error',
        message: error instanceof Error ? error.message : 'Webhook processing failed'
      });
    }
  }

  static async getPaymentHistory(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId;
      const paymentHistory = await PaymentService.getPaymentHistory(userId);

      res.status(200).json({
        success: true,
        data: { payment_history: paymentHistory }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to get payment history'
      });
    }
  }

  static async refundPayment(req: Request, res: Response): Promise<void> {
    try {
      const { order_id, amount } = req.body;

      if (!order_id) {
        res.status(400).json({
          success: false,
          message: 'Order ID is required'
        });
        return;
      }

      const isRefunded = await PaymentService.refundPayment(order_id, amount);

      if (isRefunded) {
        res.status(200).json({
          success: true,
          message: 'Payment refunded successfully'
        });
      } else {
        res.status(400).json({
          success: false,
          message: 'Failed to refund payment'
        });
      }
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Refund failed'
      });
    }
  }

  static async getPublicKey(req: Request, res: Response): Promise<void> {
    try {
      const publicKey = PaymentService.getPublicKey();

      res.status(200).json({
        success: true,
        data: { public_key: publicKey }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to get public key'
      });
    }
  }
}
