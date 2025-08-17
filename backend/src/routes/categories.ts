import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { db } from '../config/database';
import { Category } from '../types';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = Router();

// Validation middleware
const validateCategory = [
  body('name').trim().isLength({ min: 1, max: 100 }),
  body('description').optional().trim().isLength({ max: 500 })
];

// Get all categories
router.get('/', async (req: Request, res: Response) => {
  try {
    const [categories] = await db.execute(
      'SELECT * FROM categories ORDER BY name ASC'
    ) as any;

    res.json(categories);
  } catch (error) {
    console.error('Categories fetch error:', error);
    res.status(500).json({ message: 'Failed to fetch categories' });
  }
});

// Get category by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const categoryId = Number(req.params.id);

    const [categories] = await db.execute(
      'SELECT * FROM categories WHERE id = ?',
      [categoryId]
    ) as any;

    if (categories.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }

    const category = categories[0];
    return res.json(category);
  } catch (error) {
    console.error('Error fetching category:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/', authenticateToken, requireAdmin, validateCategory, async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const categoryData: Category = req.body;

    const [result] = await db.execute(
      'INSERT INTO categories (name, description) VALUES (?, ?)',
      [categoryData.name, categoryData.description || null]
    ) as any;

    const categoryId = (result as any).insertId;

    // Get created category
    const [categories] = await db.execute(
      'SELECT * FROM categories WHERE id = ?',
      [categoryId]
    ) as any;

    const newCategory = categories[0];
    return res.status(201).json(newCategory);
  } catch (error) {
    console.error('Error creating category:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/:id', authenticateToken, requireAdmin, validateCategory, async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const categoryId = Number(req.params.id);
    const categoryData: Category = req.body;

    // Check if category exists
    const [existingCategories] = await db.execute(
      'SELECT id FROM categories WHERE id = ?',
      [categoryId]
    ) as any;

    if (existingCategories.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }

    // Update category
    await db.execute(
      'UPDATE categories SET name = ?, description = ? WHERE id = ?',
      [categoryData.name, categoryData.description || null, categoryId]
    );

    // Get updated category
    const [categories] = await db.execute(
      'SELECT * FROM categories WHERE id = ?',
      [categoryId]
    ) as any;

    const updatedCategory = categories[0];
    return res.json(updatedCategory);
  } catch (error) {
    console.error('Error updating category:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});


router.delete('/:id', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  try {
    const categoryId = Number(req.params.id);

    // Check if category exists
    const [existingCategories] = await db.execute(
      'SELECT id FROM categories WHERE id = ?',
      [categoryId]
    ) as any;

    if (existingCategories.length === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }

    // Check if category is being used by any books
    const [booksUsingCategory] = await db.execute(
      'SELECT COUNT(*) as count FROM books WHERE category_id = ?',
      [categoryId]
    ) as any;

    if (booksUsingCategory[0].count > 0) {
      return res.status(400).json({ error: 'Cannot delete category that has books' });
    }

    // Delete category
    await db.execute('DELETE FROM categories WHERE id = ?', [categoryId]);

    return res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Error deleting category:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
