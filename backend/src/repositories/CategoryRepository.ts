import { db } from '../config/database';
import { Category, CreateCategoryRequest, UpdateCategoryRequest } from '../types';

export class CategoryRepository {
  static async create(categoryData: CreateCategoryRequest): Promise<Category> {
    const [result] = await db.execute(
      'INSERT INTO categories (name, description) VALUES (?, ?)',
      [categoryData.name, categoryData.description || null]
    );
    
    const categoryId = (result as { insertId: number }).insertId;
    const createdCategory = await this.findById(categoryId);
    if (!createdCategory) {
      throw new Error('Failed to retrieve created category');
    }
    return createdCategory;
  }

  static async findById(id: number): Promise<Category | null> {
    const [rows] = await db.execute('SELECT * FROM categories WHERE id = ?', [id]);
    const categories = rows as Category[];
    return categories.length > 0 ? categories[0] : null;
  }

  static async findAll(): Promise<Category[]> {
    const [rows] = await db.execute('SELECT * FROM categories ORDER BY name ASC');
    return rows as Category[];
  }

  static async update(id: number, categoryData: UpdateCategoryRequest): Promise<Category | null> {
    const updateFields: string[] = [];
    const values: (string | number | null)[] = [];

    if (categoryData.name !== undefined) {
      updateFields.push('name = ?');
      values.push(categoryData.name);
    }
    if (categoryData.description !== undefined) {
      updateFields.push('description = ?');
      values.push(categoryData.description);
    }

    if (updateFields.length === 0) {
      return this.findById(id);
    }

    values.push(id);
    await db.execute(
      `UPDATE categories SET ${updateFields.join(', ')} WHERE id = ?`,
      values
    );

    return this.findById(id);
  }

  static async delete(id: number): Promise<boolean> {
    // Check if category has associated books
    const [books] = await db.execute('SELECT COUNT(*) as count FROM books WHERE category_id = ?', [id]);
    if ((books as { count: number }[])[0].count > 0) {
      throw new Error('Cannot delete category with associated books');
    }

    const [result] = await db.execute('DELETE FROM categories WHERE id = ?', [id]);
    return (result as { affectedRows: number }).affectedRows > 0;
  }

  static async count(): Promise<number> {
    const [rows] = await db.execute('SELECT COUNT(*) as count FROM categories');
    return (rows as { count: number }[])[0].count;
  }

  static async findByName(name: string): Promise<Category | null> {
    const [rows] = await db.execute('SELECT * FROM categories WHERE name = ?', [name]);
    const categories = rows as Category[];
    return categories.length > 0 ? categories[0] : null;
  }
}
