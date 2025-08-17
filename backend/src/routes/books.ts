import { Router } from 'express';
import { body } from 'express-validator';
import { BookController } from '../controllers/BookController';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = Router();

// Validation rules
const createBookValidation = [
  body('title')
    .isLength({ min: 1, max: 200 })
    .withMessage('Title is required and must be less than 200 characters'),
  body('author')
    .isLength({ min: 1, max: 100 })
    .withMessage('Author is required and must be less than 100 characters'),
  body('description')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('price')
    .isFloat({ min: 0.01 })
    .withMessage('Price must be a positive number'),
  body('stock_quantity')
    .isInt({ min: 0 })
    .withMessage('Stock quantity must be a non-negative integer'),
  body('category_id')
    .isInt({ min: 1 })
    .withMessage('Valid category ID is required'),
  body('isbn')
    .optional()
    .isLength({ min: 10, max: 13 })
    .withMessage('ISBN must be between 10 and 13 characters'),
  body('publication_year')
    .optional()
    .isInt({ min: 1900, max: new Date().getFullYear() })
    .withMessage('Publication year must be between 1900 and current year'),
  body('cover_image_url')
    .optional()
    .isURL()
    .withMessage('Cover image URL must be a valid URL')
];

const updateBookValidation = [
  body('title')
    .optional()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be less than 200 characters'),
  body('author')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Author must be less than 100 characters'),
  body('description')
    .optional()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('price')
    .optional()
    .isFloat({ min: 0.01 })
    .withMessage('Price must be a positive number'),
  body('stock_quantity')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock quantity must be a non-negative integer'),
  body('category_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Valid category ID is required'),
  body('isbn')
    .optional()
    .isLength({ min: 10, max: 13 })
    .withMessage('ISBN must be between 10 and 13 characters'),
  body('publication_year')
    .optional()
    .isInt({ min: 1900, max: new Date().getFullYear() })
    .withMessage('Publication year must be between 1900 and current year'),
  body('cover_image_url')
    .optional()
    .isURL()
    .withMessage('Cover image URL must be a valid URL')
];

// Public routes
router.get('/', BookController.getAllBooks);
router.get('/featured', BookController.getFeaturedBooks);
router.get('/search', BookController.searchBooks);
router.get('/category/:categoryId', BookController.getBooksByCategory);
router.get('/:id', BookController.getBookById);

// Admin routes
router.post('/', authenticateToken, requireAdmin, createBookValidation, BookController.createBook);
router.put('/:id', authenticateToken, requireAdmin, updateBookValidation, BookController.updateBook);
router.delete('/:id', authenticateToken, requireAdmin, BookController.deleteBook);

export default router;
