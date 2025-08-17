import { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { BookService } from '../services/BookService';
import { CreateBookRequest, UpdateBookRequest, PaginationParams } from '../types';

export class BookController {
  static async getAllBooks(req: Request, res: Response): Promise<void> {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const search = req.query.search as string || '';
      const category_id = req.query.category_id ? Number(req.query.category_id) : undefined;
      const min_price = req.query.min_price ? Number(req.query.min_price) : undefined;
      const max_price = req.query.max_price ? Number(req.query.max_price) : undefined;
      const sort_by = req.query.sort_by as string || 'created_at';
      const sort_order = (req.query.sort_order as 'asc' | 'desc') || 'desc';

      const params: PaginationParams = {
        page,
        limit,
        search,
        category_id,
        min_price,
        max_price,
        sort_by,
        sort_order
      };

      const result = await BookService.getAllBooks(params);
      res.json(result);
    } catch (error) {
      console.error('Error fetching books:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getBookById(req: Request, res: Response): Promise<void> {
    try {
      const bookId = parseInt(req.params.id);
      
      if (isNaN(bookId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid book ID'
        });
        return;
      }

      const book = await BookService.getBookById(bookId);

      res.status(200).json({
        success: true,
        data: { book }
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error instanceof Error ? error.message : 'Book not found'
      });
    }
  }

  static async createBook(req: Request, res: Response): Promise<void> {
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

      const bookData = req.body;
      const book = await BookService.createBook(bookData);

      res.status(201).json({
        success: true,
        message: 'Book created successfully',
        data: { book }
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create book'
      });
    }
  }

  static async updateBook(req: Request, res: Response): Promise<void> {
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

      const bookId = parseInt(req.params.id);
      
      if (isNaN(bookId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid book ID'
        });
        return;
      }

      const bookData = req.body;
      const book = await BookService.updateBook(bookId, bookData);

      res.status(200).json({
        success: true,
        message: 'Book updated successfully',
        data: { book }
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update book'
      });
    }
  }

  static async deleteBook(req: Request, res: Response): Promise<void> {
    try {
      const bookId = parseInt(req.params.id);
      
      if (isNaN(bookId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid book ID'
        });
        return;
      }

      await BookService.deleteBook(bookId);

      res.status(200).json({
        success: true,
        message: 'Book deleted successfully'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to delete book'
      });
    }
  }

  static async getBooksByCategory(req: Request, res: Response): Promise<void> {
    try {
      const categoryId = parseInt(req.params.categoryId);
      const { page, limit } = req.query;
      
      if (isNaN(categoryId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid category ID'
        });
        return;
      }

      const result = await BookService.getBooksByCategory(
        categoryId,
        page ? parseInt(page as string) : 1,
        limit ? parseInt(limit as string) : 10
      );

      res.status(200).json({
        success: true,
        data: {
          books: result.books,
          pagination: {
            page: page ? parseInt(page as string) : 1,
            limit: limit ? parseInt(limit as string) : 10,
            total: result.total,
            total_pages: Math.ceil(result.total / (limit ? parseInt(limit as string) : 10))
          }
        }
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error instanceof Error ? error.message : 'Category not found'
      });
    }
  }

  static async searchBooks(req: Request, res: Response): Promise<void> {
    try {
      const q = req.query.q;
      if (!q) {
        res.status(400).json({ error: 'Search query is required' });
        return;
      }

      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const category_id = req.query.category_id ? Number(req.query.category_id) : undefined;
      const min_price = req.query.min_price ? Number(req.query.min_price) : undefined;
      const max_price = req.query.max_price ? Number(req.query.max_price) : undefined;
      const sort_by = req.query.sort_by as string || 'created_at';
      const sort_order = (req.query.sort_order as 'asc' | 'desc') || 'desc';

      const params: PaginationParams = {
        page,
        limit,
        search: q as string,
        category_id,
        min_price,
        max_price,
        sort_by,
        sort_order
      };

      const result = await BookService.searchBooks(q as string, params);
      res.json(result);
    } catch (error) {
      console.error('Error searching books:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  static async getFeaturedBooks(req: Request, res: Response): Promise<void> {
    try {
      const { limit } = req.query;
      const featuredLimit = limit ? parseInt(limit as string) : 6;

      const books = await BookService.getFeaturedBooks(featuredLimit);

      res.status(200).json({
        success: true,
        data: { books }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch featured books'
      });
    }
  }
}
