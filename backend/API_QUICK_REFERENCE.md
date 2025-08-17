# Book Store API - Quick Reference

## 🔗 Base URL
```
http://localhost:5000/api
```

## 📚 Core Endpoints

### Books
- `GET /books` - Get all books (with pagination & filters)
- `GET /books/:id` - Get book by ID
- `POST /books` - Create book (Admin only)
- `PUT /books/:id` - Update book (Admin only)
- `DELETE /books/:id` - Delete book (Admin only)
- `GET /books/category/:id` - Get books by category
- `GET /books/search` - Search books
- `GET /books/featured` - Get featured books

### Categories
- `GET /categories` - Get all categories
- `GET /categories/:id` - Get category by ID
- `POST /categories` - Create category (Admin only)
- `PUT /categories/:id` - Update category (Admin only)
- `DELETE /categories/:id` - Delete category (Admin only)

### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /auth/profile` - Get user profile
- `PUT /auth/profile` - Update user profile

### Cart
- `GET /cart` - Get user cart
- `POST /cart` - Add item to cart
- `PUT /cart/:id` - Update cart item
- `DELETE /cart/:id` - Remove cart item
- `DELETE /cart` - Clear cart

### Orders
- `POST /orders` - Create order
- `GET /orders` - Get user orders
- `GET /orders/:id` - Get order by ID
- `PUT /orders/:id/status` - Update order status (Admin only)

### Reviews
- `GET /books/:id/reviews` - Get book reviews
- `POST /books/:id/reviews` - Create review
- `PUT /reviews/:id` - Update review
- `DELETE /reviews/:id` - Delete review

## 🔐 Authentication
```
Authorization: Bearer <jwt_token>
```

## 📊 Common Query Parameters
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)
- `search` - Search term
- `category_id` - Filter by category
- `min_price` / `max_price` - Price range
- `sort_by` - Sort field (default: 'created_at')
- `sort_order` - 'asc' or 'desc' (default: 'desc')

## 📝 Response Format
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

## ❌ Error Format
```json
{
  "success": false,
  "message": "Error description"
}
```

## 🚀 Quick Test
```bash
# Test books endpoint
curl http://localhost:5000/api/books

# Test categories endpoint  
curl http://localhost:5000/api/categories
```

---
*For detailed documentation, see `API_DOCUMENTATION.md`*
