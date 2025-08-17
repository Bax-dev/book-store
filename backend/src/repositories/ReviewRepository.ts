import { db } from '../config/database';
import { Review, CreateReviewRequest, UpdateReviewRequest } from '../types';

export class ReviewRepository {
  static async create(reviewData: CreateReviewRequest): Promise<Review> {
    const [result] = await db.execute(
      'INSERT INTO reviews (user_id, book_id, rating, comment) VALUES (?, ?, ?, ?)',
      [reviewData.user_id, reviewData.book_id, reviewData.rating, reviewData.comment || null]
    );
    
    const reviewId = (result as { insertId: number }).insertId;
    const createdReview = await this.findById(reviewId);
    if (!createdReview) {
      throw new Error('Failed to retrieve created review');
    }
    return createdReview;
  }

  static async findById(id: number): Promise<Review | null> {
    const [rows] = await db.execute(
      `SELECT r.*, u.username, u.first_name, u.last_name
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.id = ?`,
      [id]
    );
    
    const reviews = rows as Review[];
    return reviews.length > 0 ? reviews[0] : null;
  }

  static async findByBookId(bookId: number, page: number = 1, limit: number = 10): Promise<Review[]> {
    // Ensure limit and page are valid numbers
    const validLimit = Math.max(1, Math.min(100, limit || 10)); // Limit between 1 and 100
    const validPage = Math.max(1, page || 1);
    const offset = (validPage - 1) * validLimit;
    
    const [rows] = await db.execute(
      `SELECT r.*, u.username, u.first_name, u.last_name
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.book_id = ?
       ORDER BY r.created_at DESC
       LIMIT ? OFFSET ?`,
      [bookId, validLimit, offset]
    );
    
    return rows as Review[];
  }

  static async findByUserId(userId: number): Promise<Review[]> {
    const [rows] = await db.execute(
      `SELECT r.*, b.title, b.cover_image_url
       FROM reviews r
       JOIN books b ON r.book_id = b.id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [userId]
    );
    
    return rows as Review[];
  }

  static async findByUserAndBook(userId: number, bookId: number): Promise<Review | null> {
    const [rows] = await db.execute(
      'SELECT * FROM reviews WHERE user_id = ? AND book_id = ?',
      [userId, bookId]
    );
    
    const reviews = rows as Review[];
    return reviews.length > 0 ? reviews[0] : null;
  }

  static async update(id: number, reviewData: UpdateReviewRequest): Promise<Review | null> {
    const updateFields: string[] = [];
    const values: (number | string | null)[] = [];

    if (reviewData.rating !== undefined) {
      updateFields.push('rating = ?');
      values.push(reviewData.rating);
    }
    if (reviewData.comment !== undefined) {
      updateFields.push('comment = ?');
      values.push(reviewData.comment);
    }

    if (updateFields.length === 0) {
      return this.findById(id);
    }

    values.push(id);
    await db.execute(
      `UPDATE reviews SET ${updateFields.join(', ')} WHERE id = ?`,
      values
    );

    return this.findById(id);
  }

  static async delete(id: number): Promise<boolean> {
    const [result] = await db.execute('DELETE FROM reviews WHERE id = ?', [id]);
    return (result as { affectedRows: number }).affectedRows > 0;
  }

  static async countByBookId(bookId: number): Promise<number> {
    const [rows] = await db.execute(
      'SELECT COUNT(*) as count FROM reviews WHERE book_id = ?',
      [bookId]
    );
    return (rows as { count: number }[])[0].count;
  }

  static async getBookStats(bookId: number): Promise<{ average_rating: number; total_reviews: number; rating_distribution: Record<string, number> }> {
    const [rows] = await db.execute(
      `SELECT 
         AVG(rating) as average_rating,
         COUNT(*) as total_reviews,
         SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) as rating_1,
         SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) as rating_2,
         SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) as rating_3,
         SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) as rating_4,
         SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) as rating_5
       FROM reviews 
       WHERE book_id = ?`,
      [bookId]
    );
    
    const result = (rows as { 
      average_rating: number; 
      total_reviews: number; 
      rating_1: number; 
      rating_2: number; 
      rating_3: number; 
      rating_4: number; 
      rating_5: number 
    }[])[0];
    
    return {
      average_rating: result.average_rating || 0,
      total_reviews: result.total_reviews || 0,
      rating_distribution: {
        '1': result.rating_1 || 0,
        '2': result.rating_2 || 0,
        '3': result.rating_3 || 0,
        '4': result.rating_4 || 0,
        '5': result.rating_5 || 0
      }
    };
  }

  static async countByUserId(userId: number): Promise<number> {
    const [rows] = await db.execute(
      'SELECT COUNT(*) as count FROM reviews WHERE user_id = ?',
      [userId]
    );
    return (rows as { count: number }[])[0].count;
  }
}
