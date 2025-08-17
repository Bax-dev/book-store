import { BookRepository } from '../repositories/BookRepository';
import { CategoryRepository } from '../repositories/CategoryRepository';
import { CreateBookRequest, UpdateBookRequest, PaginationParams, Book } from '../types';

export class BookService {
  static async createBook(bookData: CreateBookRequest): Promise<Book> {
    // Validate category exists
    const category = await CategoryRepository.findById(bookData.category_id);
    if (!category) {
      throw new Error('Category not found');
    }

    // Validate stock quantity
    if (bookData.stock_quantity < 0) {
      throw new Error('Stock quantity cannot be negative');
    }

    // Validate price
    if (bookData.price <= 0) {
      throw new Error('Price must be greater than zero');
    }

    return await BookRepository.create(bookData);
  }

  static async getBookById(id: number): Promise<Book> {
    const book = await BookRepository.findById(id);
    if (!book) {
      throw new Error('Book not found');
    }
    return book;
  }

  static async getAllBooks(params: PaginationParams = {}): Promise<{ books: Book[]; total: number }> {
    const books = await BookRepository.findAll(params);
    const total = await BookRepository.count(params);
    
    return { books, total };
  }

  static async getBooksByCategory(categoryId: number, page: number = 1, limit: number = 10): Promise<{ books: Book[]; total: number }> {
    // Validate category exists
    const category = await CategoryRepository.findById(categoryId);
    if (!category) {
      throw new Error('Category not found');
    }

    const offset = (page - 1) * limit;
    const books = await BookRepository.findByCategory(categoryId, limit, offset);
    const total = await BookRepository.count({ category_id: categoryId });
    
    return { books, total };
  }

  static async updateBook(id: number, bookData: UpdateBookRequest): Promise<Book> {
    // Check if book exists
    const existingBook = await BookRepository.findById(id);
    if (!existingBook) {
      throw new Error('Book not found');
    }

    // Validate category if being updated
    if (bookData.category_id) {
      const category = await CategoryRepository.findById(bookData.category_id);
      if (!category) {
        throw new Error('Category not found');
      }
    }

    // Validate stock quantity
    if (bookData.stock_quantity !== undefined && bookData.stock_quantity < 0) {
      throw new Error('Stock quantity cannot be negative');
    }

    // Validate price
    if (bookData.price !== undefined && bookData.price <= 0) {
      throw new Error('Price must be greater than zero');
    }

    const updatedBook = await BookRepository.update(id, bookData);
    if (!updatedBook) {
      throw new Error('Failed to update book');
    }

    return updatedBook;
  }

  static async deleteBook(id: number): Promise<boolean> {
    // Check if book exists
    const existingBook = await BookRepository.findById(id);
    if (!existingBook) {
      throw new Error('Book not found');
    }

    return await BookRepository.delete(id);
  }

  static async searchBooks(searchTerm: string, params: PaginationParams = {}): Promise<{ books: Book[]; total: number }> {
    if (!searchTerm || searchTerm.trim().length === 0) {
      return this.getAllBooks(params);
    }

    const searchParams = { ...params, search: searchTerm.trim() };
    const books = await BookRepository.findAll(searchParams);
    const total = await BookRepository.count(searchParams);
    
    return { books, total };
  }

  static async getFeaturedBooks(limit: number = 6): Promise<Book[]> {
    return await BookRepository.findFeatured(limit);
  }

  static async updateBookStock(id: number, quantity: number): Promise<boolean> {
    // Check if book exists
    const existingBook = await BookRepository.findById(id);
    if (!existingBook) {
      throw new Error('Book not found');
    }

    // Check if new stock would be negative
    if (existingBook.stock_quantity + quantity < 0) {
      throw new Error('Insufficient stock');
    }

    return await BookRepository.updateStock(id, quantity);
  }

  static async getBookRecommendations(bookId: number, limit: number = 4): Promise<Book[]> {
    // Get the current book to find its category
    const currentBook = await BookRepository.findById(bookId);
    if (!currentBook) {
      throw new Error('Book not found');
    }

    // Get other books from the same category
    const recommendations = await BookRepository.findByCategory(currentBook.category_id, limit, 0);
    
    // Filter out the current book
    return recommendations.filter(book => book.id !== bookId);
  }
}
