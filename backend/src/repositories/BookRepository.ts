import { db } from '../config/database';
import { Book, CreateBookRequest, UpdateBookRequest, PaginationParams } from '../types';

export class BookRepository {
  static async create(bookData: CreateBookRequest): Promise<Book> {
    const [result] = await db.execute(
      'INSERT INTO books (title, author, isbn, description, price, stock_quantity, cover_image_url, category_id, publication_year) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        bookData.title,
        bookData.author,
        bookData.isbn || null,
        bookData.description || null,
        bookData.price,
        bookData.stock_quantity,
        bookData.cover_image_url || null,
        bookData.category_id,
        bookData.publication_year || null
      ]
    );
    
    const bookId = (result as { insertId: number }).insertId;
    const createdBook = await this.findById(bookId);
    if (!createdBook) {
      throw new Error('Failed to retrieve created book');
    }
    return createdBook;
  }

  static async findById(id: number): Promise<Book | null> {
    const [rows] = await db.execute(
      `SELECT b.*, c.name as category_name 
       FROM books b 
       LEFT JOIN categories c ON b.category_id = c.id 
       WHERE b.id = ?`,
      [id]
    );
    const books = rows as Book[];
    return books.length > 0 ? books[0] : null;
  }

  static async findAll(params: PaginationParams = {}): Promise<Book[]> {
    const { page = 1, limit = 10, search, category_id, min_price, max_price, sort_by = 'created_at', sort_order = 'DESC' } = params;
    
    // Ensure limit and page are valid numbers
    const validLimit = Math.max(1, Math.min(100, limit || 10)); // Limit between 1 and 100
    const validPage = Math.max(1, page || 1);
    const offset = (validPage - 1) * validLimit;
    
    let query = `
      SELECT b.*, c.name as category_name 
      FROM books b 
      LEFT JOIN categories c ON b.category_id = c.id
      WHERE 1=1
    `;
    const values: (string | number)[] = [];

    if (search) {
      query += ` AND (b.title LIKE ? OR b.author LIKE ? OR b.description LIKE ?)`;
      values.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (category_id) {
      query += ` AND b.category_id = ?`;
      values.push(category_id);
    }

    if (min_price !== undefined) {
      query += ` AND b.price >= ?`;
      values.push(min_price);
    }

    if (max_price !== undefined) {
      query += ` AND b.price <= ?`;
      values.push(max_price);
    }

    query += ` ORDER BY b.${sort_by} ${sort_order} LIMIT ${validLimit} OFFSET ${offset}`;
    // No values to push since we're using string interpolation

    try {
      const [rows] = await db.execute(query, values);
      console.log('✅ BookRepository.findAll - Query executed successfully');
      return rows as Book[];
    } catch (error: any) {
      console.error('❌ BookRepository.findAll - Database error:', error);
      console.error('❌ BookRepository.findAll - Error details:', {
        message: error.message,
        code: error.code,
        sqlMessage: error.sqlMessage,
        sql: error.sql
      });
      throw error;
    }
  }

  static async findByCategory(categoryId: number, limit: number = 10, offset: number = 0): Promise<Book[]> {
    // Ensure limit and offset are valid numbers
    const validLimit = Math.max(1, Math.min(100, limit || 10)); // Limit between 1 and 100
    const validOffset = Math.max(0, offset || 0);
    
    const [rows] = await db.execute(
      `SELECT b.*, c.name as category_name 
       FROM books b 
       LEFT JOIN categories c ON b.category_id = c.id 
       WHERE b.category_id = ? 
       ORDER BY b.created_at DESC 
       LIMIT ${validLimit} OFFSET ${validOffset}`,
      [categoryId]
    );
    return rows as Book[];
  }

  static async update(id: number, bookData: UpdateBookRequest): Promise<Book | null> {
    const updateFields: string[] = [];
    const values: (string | number | null)[] = [];

    if (bookData.title !== undefined) {
      updateFields.push('title = ?');
      values.push(bookData.title);
    }
    if (bookData.author !== undefined) {
      updateFields.push('author = ?');
      values.push(bookData.author);
    }
    if (bookData.description !== undefined) {
      updateFields.push('description = ?');
      values.push(bookData.description);
    }
    if (bookData.price !== undefined) {
      updateFields.push('price = ?');
      values.push(bookData.price);
    }
    if (bookData.stock_quantity !== undefined) {
      updateFields.push('stock_quantity = ?');
      values.push(bookData.stock_quantity);
    }
    if (bookData.category_id !== undefined) {
      updateFields.push('category_id = ?');
      values.push(bookData.category_id);
    }
    if (bookData.isbn !== undefined) {
      updateFields.push('isbn = ?');
      values.push(bookData.isbn);
    }
    if (bookData.publication_year !== undefined) {
      updateFields.push('publication_year = ?');
      values.push(bookData.publication_year);
    }
    if (bookData.cover_image_url !== undefined) {
      updateFields.push('cover_image_url = ?');
      values.push(bookData.cover_image_url);
    }

    if (updateFields.length === 0) {
      return this.findById(id);
    }

    values.push(id);
    await db.execute(
      `UPDATE books SET ${updateFields.join(', ')} WHERE id = ?`,
      values
    );

    return this.findById(id);
  }

  static async delete(id: number): Promise<boolean> {
    const [result] = await db.execute('DELETE FROM books WHERE id = ?', [id]);
    return (result as { affectedRows: number }).affectedRows > 0;
  }

  static async updateStock(id: number, quantity: number): Promise<boolean> {
    const [result] = await db.execute(
      'UPDATE books SET stock_quantity = stock_quantity + ? WHERE id = ?',
      [quantity, id]
    );
    return (result as { affectedRows: number }).affectedRows > 0;
  }

  static async count(params: Omit<PaginationParams, 'page' | 'limit'> = {}): Promise<number> {
    const { search, category_id, min_price, max_price } = params;
    
    let query = 'SELECT COUNT(*) as count FROM books WHERE 1=1';
    const values: (string | number)[] = [];

    if (search) {
      query += ` AND (title LIKE ? OR author LIKE ? OR description LIKE ?)`;
      values.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (category_id) {
      query += ` AND category_id = ?`;
      values.push(category_id);
    }

    if (min_price !== undefined) {
      query += ` AND price >= ?`;
      values.push(min_price);
    }

    if (max_price !== undefined) {
      query += ` AND price <= ?`;
      values.push(max_price);
    }

    const [rows] = await db.execute(query, values);
    return (rows as { count: number }[])[0].count;
  }

  static async findFeatured(limit: number = 6): Promise<Book[]> {
    const validLimit = Math.max(1, Math.min(100, limit || 6));
    
    const [rows] = await db.execute(
      `SELECT b.*, c.name as category_name 
       FROM books b 
       LEFT JOIN categories c ON b.category_id = c.id 
       ORDER BY b.created_at DESC 
       LIMIT ${validLimit}`
    );
    return rows as Book[];
  }
}
