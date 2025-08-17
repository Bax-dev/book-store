import { Router } from 'express';
import { body } from 'express-validator';
import { PaymentController } from '../controllers/PaymentController';
import { authenticateToken, requireUser } from '../middleware/auth';

const router = Router();

// Validation rules
const createPaymentIntentValidation = [
  body('order_id')
    .isInt({ min: 1 })
    .withMessage('Valid order ID is required'),
  body('email')
    .isEmail()
    .withMessage('Valid email is required')
];

const refundPaymentValidation = [
  body('order_id')
    .isInt({ min: 1 })
    .withMessage('Valid order ID is required'),
  body('amount')
    .optional()
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be a positive number')
];

// Public routes (webhook doesn't need authentication)
router.post('/webhook', PaymentController.processWebhook);

// Protected routes
router.use(authenticateToken, requireUser);

// Payment routes
router.post('/create-intent', createPaymentIntentValidation, PaymentController.createPaymentIntent);
router.get('/verify/:reference', PaymentController.verifyPayment);
router.get('/status/:orderId', PaymentController.getPaymentStatus);
router.get('/history', PaymentController.getPaymentHistory);
router.post('/refund', refundPaymentValidation, PaymentController.refundPayment);
router.get('/public-key', PaymentController.getPublicKey);

export default router;
