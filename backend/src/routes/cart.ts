import { Router } from 'express';
import { body } from 'express-validator';
import { CartController } from '../controllers/CartController';
import { authenticateToken, requireUser } from '../middleware/auth';

const router = Router();

// Validation rules
const addToCartValidation = [
  body('book_id')
    .isInt({ min: 1 })
    .withMessage('Valid book ID is required'),
  body('quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be a positive integer')
];

const updateCartItemValidation = [
  body('quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be a positive integer')
];

// All cart routes require authentication
router.use(authenticateToken, requireUser);

// Routes
router.get('/', CartController.getUserCart);
router.get('/total', CartController.getCartTotal);
router.get('/validate', CartController.validateCart);
router.post('/', addToCartValidation, CartController.addToCart);
router.put('/:id', updateCartItemValidation, CartController.updateCartItem);
router.delete('/:id', CartController.removeFromCart);
router.delete('/', CartController.clearCart);

export default router;
