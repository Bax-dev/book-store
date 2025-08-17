# Repository Pattern Implementation

This directory contains the database query layer for the book store application, implementing the Repository pattern to separate database operations from business logic.

## Structure

The repository pattern separates concerns by:

1. **Models** (`../models/`) - Define data structures and implement business logic
2. **Repositories** (`./`) - Handle all database queries and data persistence
3. **Services** (`../services/`) - Implement business logic using repositories
4. **Controllers** (`../controllers/`) - Handle HTTP requests and responses

## Available Repositories

### BookRepository
- `create(bookData)` - Create a new book
- `findById(id)` - Find book by ID with category information
- `findAll(params)` - Get all books with pagination, search, and filtering
- `findByCategory(categoryId, limit, offset)` - Get books by category
- `update(id, bookData)` - Update book information
- `delete(id)` - Delete a book
- `updateStock(id, quantity)` - Update book stock quantity
- `count(params)` - Count books with optional filtering
- `findFeatured(limit)` - Get featured books

### UserRepository
- `create(userData)` - Create a new user
- `findById(id)` - Find user by ID
- `findByEmail(email)` - Find user by email
- `findByUsername(username)` - Find user by username
- `update(id, userData)` - Update user information
- `updatePassword(id, hashedPassword)` - Update user password
- `delete(id)` - Delete a user
- `findAll(limit, offset)` - Get all users with pagination
- `count()` - Count total users

### CategoryRepository
- `create(categoryData)` - Create a new category
- `findById(id)` - Find category by ID
- `findAll()` - Get all categories
- `update(id, categoryData)` - Update category information
- `delete(id)` - Delete a category (with validation)
- `count()` - Count total categories
- `findByName(name)` - Find category by name

### CartRepository
- `findByUserId(userId)` - Get user's cart items with book details
- `findById(id)` - Find cart item by ID with book details
- `findByUserAndBook(userId, bookId)` - Find specific cart item
- `create(cartItemData)` - Add item to cart
- `update(id, cartItemData)` - Update cart item quantity
- `delete(id)` - Remove item from cart
- `deleteByUserId(userId)` - Clear user's entire cart
- `getCartTotal(userId)` - Calculate cart total and item count
- `countByUserId(userId)` - Count items in user's cart

### OrderRepository
- `create(orderData)` - Create a new order with transaction support
- `findById(id)` - Find order by ID with user and item details
- `findByUserId(userId, page, limit)` - Get user's orders
- `findAll(page, limit, status)` - Get all orders with optional status filter
- `findOrderItems(orderId)` - Get order items with book details
- `updateStatus(id, statusData)` - Update order status
- `delete(id)` - Delete order with transaction support
- `countByUserId(userId)` - Count user's orders
- `countAll(status)` - Count all orders with optional status filter
- `getOrderStats()` - Get order statistics

### ReviewRepository
- `create(reviewData)` - Create a new review
- `findById(id)` - Find review by ID with user details
- `findByBookId(bookId, page, limit)` - Get reviews for a book
- `findByUserId(userId)` - Get user's reviews with book details
- `findByUserAndBook(userId, bookId)` - Find user's review for specific book
- `update(id, reviewData)` - Update review
- `delete(id)` - Delete a review
- `countByBookId(bookId)` - Count reviews for a book
- `getBookStats(bookId)` - Get book rating statistics
- `countByUserId(userId)` - Count user's reviews

## Usage Example

```typescript
import { BookRepository } from '../repositories/BookRepository';

// In a service
export class BookService {
  static async getBookById(id: number): Promise<Book> {
    const book = await BookRepository.findById(id);
    if (!book) {
      throw new Error('Book not found');
    }
    return book;
  }
}
```

## Benefits

1. **Separation of Concerns** - Database queries are isolated from business logic
2. **Testability** - Repositories can be easily mocked for unit testing
3. **Maintainability** - Database changes only affect repository layer
4. **Reusability** - Repositories can be used by multiple services
5. **Type Safety** - Strong typing with TypeScript interfaces
6. **Transaction Support** - Complex operations can use database transactions

## Database Connection

All repositories use the shared database connection from `../config/database.ts`, which provides:
- Connection pooling for performance
- Transaction support
- Error handling and logging
