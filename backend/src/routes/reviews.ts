import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { db } from '../config/database';
import { authenticateToken, requireUser } from '../middleware/auth';
import { Review, ReviewWithUser } from '../types';

const router = Router();

// Validation middleware
const validateReview = [
  body('book_id').isInt({ min: 1 }),
  body('rating').isInt({ min: 1, max: 5 }),
  body('comment').optional().trim().isLength({ max: 1000 })
];

// Get reviews for a book
router.get('/book/:bookId', async (req: Request, res: Response) => {
  try {
    const bookId = Number(req.params.bookId);
    const { page = 1, limit = 10 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    // Get total count
    const [countResult] = await db.execute(
      'SELECT COUNT(*) as total FROM reviews WHERE book_id = ?',
      [bookId]
    ) as any;

    const total = countResult[0].total;

    // Get reviews with user info
    const [reviews] = await db.execute(
      `SELECT r.*, u.first_name, u.last_name
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.book_id = ?
       ORDER BY r.created_at DESC
       LIMIT ? OFFSET ?`,
      [bookId, Number(limit), offset]
    ) as any;

    const totalPages = Math.ceil(total / Number(limit));

    res.json({
      data: reviews,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        total_pages: totalPages
      }
    });
  } catch (error) {
    console.error('Reviews fetch error:', error);
    res.status(500).json({ message: 'Failed to fetch reviews' });
  }
});

// Get user's reviews
router.get('/user', authenticateToken, requireUser, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    // Get total count
    const [countResult] = await db.execute(
      'SELECT COUNT(*) as total FROM reviews WHERE user_id = ?',
      [userId]
    ) as any;

    const total = countResult[0].total;

    // Get reviews with book info
    const [reviews] = await db.execute(
      `SELECT r.*, b.title, b.author, b.image_url
       FROM reviews r
       JOIN books b ON r.book_id = b.id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC
       LIMIT ? OFFSET ?`,
      [userId, Number(limit), offset]
    ) as any;

    const totalPages = Math.ceil(total / Number(limit));

    res.json({
      data: reviews,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        total_pages: totalPages
      }
    });
  } catch (error) {
    console.error('User reviews fetch error:', error);
    res.status(500).json({ message: 'Failed to fetch user reviews' });
  }
});

// Create review
router.post('/', authenticateToken, requireUser, validateReview, async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const userId = (req as any).user.id;
    const { book_id, rating, comment } = req.body;

    // Check if book exists
    const [books] = await db.execute(
      'SELECT id FROM books WHERE id = ?',
      [book_id]
    ) as any;

    if (books.length === 0) {
      return res.status(404).json({ error: 'Book not found' });
    }

    // Check if user already reviewed this book
    const [existingReviews] = await db.execute(
      'SELECT id FROM reviews WHERE user_id = ? AND book_id = ?',
      [userId, book_id]
    ) as any;

    if (existingReviews.length > 0) {
      return res.status(400).json({ error: 'You have already reviewed this book' });
    }

    // Create review
    const [result] = await db.execute(
      'INSERT INTO reviews (user_id, book_id, rating, comment) VALUES (?, ?, ?, ?)',
      [userId, book_id, rating, comment || null]
    ) as any;

    const reviewId = (result as any).insertId;

    // Get created review with user info
    const [reviews] = await db.execute(
      `SELECT r.*, u.first_name, u.last_name
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.id = ?`,
      [reviewId]
    ) as any;

    const reviewWithUser: ReviewWithUser = {
      ...reviews[0],
      user: {
        id: reviews[0].user_id,
        username: '',
        email: '',
        first_name: reviews[0].first_name,
        last_name: reviews[0].last_name,
        role: 'user',
        created_at: new Date()
      }
    };

    return res.status(201).json(reviewWithUser);
  } catch (error) {
    console.error('Error creating review:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Update review
router.put('/:id', authenticateToken, requireUser, validateReview, async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const reviewId = Number(req.params.id);
    const userId = (req as any).user.id;
    const { rating, comment } = req.body;

    // Check if review exists and belongs to user
    const [existingReviews] = await db.execute(
      'SELECT id FROM reviews WHERE id = ? AND user_id = ?',
      [reviewId, userId]
    ) as any;

    if (existingReviews.length === 0) {
      return res.status(404).json({ error: 'Review not found' });
    }

    // Update review
    await db.execute(
      'UPDATE reviews SET rating = ?, comment = ? WHERE id = ?',
      [rating, comment || null, reviewId]
    );

    // Get updated review with user info
    const [reviews] = await db.execute(
      `SELECT r.*, u.first_name, u.last_name
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.id = ?`,
      [reviewId]
    ) as any;

    const reviewWithUser: ReviewWithUser = {
      ...reviews[0],
      user: {
        id: reviews[0].user_id,
        username: '',
        email: '',
        first_name: reviews[0].first_name,
        last_name: reviews[0].last_name,
        role: 'user',
        created_at: new Date()
      }
    };

    return res.json(reviewWithUser);
  } catch (error) {
    console.error('Error updating review:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete review
router.delete('/:id', authenticateToken, requireUser, async (req: Request, res: Response) => {
  try {
    const reviewId = Number(req.params.id);
    const userId = (req as any).user.id;

    // Check if review exists and belongs to user
    const [existingReviews] = await db.execute(
      'SELECT id FROM reviews WHERE id = ? AND user_id = ?',
      [reviewId, userId]
    ) as any;

    if (existingReviews.length === 0) {
      return res.status(404).json({ error: 'Review not found' });
    }

    // Delete review
    await db.execute('DELETE FROM reviews WHERE id = ?', [reviewId]);

    return res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Error deleting review:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get book rating statistics
router.get('/book/:bookId/stats', async (req: Request, res: Response) => {
  try {
    const bookId = Number(req.params.bookId);

    const [stats] = await db.execute(
      `SELECT 
         COUNT(*) as total_reviews,
         AVG(rating) as average_rating,
         COUNT(CASE WHEN rating = 5 THEN 1 END) as five_star,
         COUNT(CASE WHEN rating = 4 THEN 1 END) as four_star,
         COUNT(CASE WHEN rating = 3 THEN 1 END) as three_star,
         COUNT(CASE WHEN rating = 2 THEN 1 END) as two_star,
         COUNT(CASE WHEN rating = 1 THEN 1 END) as one_star
       FROM reviews 
       WHERE book_id = ?`,
      [bookId]
    ) as any;

    const result = stats[0];
    result.average_rating = Number(result.average_rating) || 0;

    res.json(result);
  } catch (error) {
    console.error('Review stats error:', error);
    res.status(500).json({ message: 'Failed to fetch review statistics' });
  }
});

export default router;
