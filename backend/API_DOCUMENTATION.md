# Book Store API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require authentication via JWT token. Include the token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 📚 Books API

### Get All Books
**GET** `/books`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)
- `search` (optional): Search term for title, author, or description
- `category_id` (optional): Filter by category ID
- `min_price` (optional): Minimum price filter
- `max_price` (optional): Maximum price filter
- `sort_by` (optional): Sort field (default: 'created_at')
- `sort_order` (optional): Sort direction - 'asc' or 'desc' (default: 'desc')

**Example Request:**
```bash
GET /api/books?page=1&limit=6&sort_by=created_at&sort_order=desc
```

**Response:**
```json
{
  "books": [
    {
      "id": 1,
      "title": "The Great Gatsby",
      "author": "F. Scott Fitzgerald",
      "isbn": "978-0743273565",
      "description": "A story of the fabulously wealthy Jay Gatsby...",
      "price": 12.99,
      "stock_quantity": 50,
      "cover_image_url": "https://example.com/gatsby.jpg",
      "category_id": 1,
      "category_name": "Fiction",
      "publication_year": 1925,
      "created_at": "2024-01-15T10:30:00Z",
      "updated_at": "2024-01-15T10:30:00Z"
    }
  ],
  "total": 1
}
```

### Get Book by ID
**GET** `/books/:id`

**Example Request:**
```bash
GET /api/books/1
```

**Response:**
```json
{
  "success": true,
  "data": {
    "book": {
      "id": 1,
      "title": "The Great Gatsby",
      "author": "F. Scott Fitzgerald",
      "isbn": "978-0743273565",
      "description": "A story of the fabulously wealthy Jay Gatsby...",
      "price": 12.99,
      "stock_quantity": 50,
      "cover_image_url": "https://example.com/gatsby.jpg",
      "category_id": 1,
      "category_name": "Fiction",
      "publication_year": 1925,
      "created_at": "2024-01-15T10:30:00Z",
      "updated_at": "2024-01-15T10:30:00Z"
    }
  }
}
```

### Create Book
**POST** `/books`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "title": "New Book Title",
  "author": "Author Name",
  "isbn": "978-1234567890",
  "description": "Book description...",
  "price": 19.99,
  "stock_quantity": 100,
  "cover_image_url": "https://example.com/cover.jpg",
  "category_id": 1,
  "publication_year": 2024
}
```

**Response:**
```json
{
  "success": true,
  "message": "Book created successfully",
  "data": {
    "book": {
      "id": 2,
      "title": "New Book Title",
      "author": "Author Name",
      "isbn": "978-1234567890",
      "description": "Book description...",
      "price": 19.99,
      "stock_quantity": 100,
      "cover_image_url": "https://example.com/cover.jpg",
      "category_id": 1,
      "category_name": "Fiction",
      "publication_year": 2024,
      "created_at": "2024-01-15T11:00:00Z",
      "updated_at": "2024-01-15T11:00:00Z"
    }
  }
}
```

### Update Book
**PUT** `/books/:id`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "title": "Updated Book Title",
  "price": 24.99,
  "stock_quantity": 75
}
```

**Response:**
```json
{
  "success": true,
  "message": "Book updated successfully",
  "data": {
    "book": {
      "id": 1,
      "title": "Updated Book Title",
      "author": "F. Scott Fitzgerald",
      "price": 24.99,
      "stock_quantity": 75,
      "updated_at": "2024-01-15T12:00:00Z"
    }
  }
}
```

### Delete Book
**DELETE** `/books/:id`

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Book deleted successfully"
}
```

### Get Books by Category
**GET** `/books/category/:categoryId`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Example Request:**
```bash
GET /api/books/category/1?page=1&limit=10
```

**Response:**
```json
{
  "success": true,
  "data": {
    "books": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "total_pages": 3
    }
  }
}
```

### Search Books
**GET** `/books/search`

**Query Parameters:**
- `q` (required): Search query
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `category_id` (optional): Filter by category
- `min_price` (optional): Minimum price
- `max_price` (optional): Maximum price
- `sort_by` (optional): Sort field (default: 'created_at')
- `sort_order` (optional): Sort direction (default: 'desc')

**Example Request:**
```bash
GET /api/books/search?q=gatsby&category_id=1&min_price=10&max_price=30
```

**Response:**
```json
{
  "books": [...],
  "total": 1
}
```

### Get Featured Books
**GET** `/books/featured`

**Query Parameters:**
- `limit` (optional): Number of featured books (default: 6, max: 100)

**Example Request:**
```bash
GET /api/books/featured?limit=6
```

**Response:**
```json
{
  "success": true,
  "data": {
    "books": [...]
  }
}
```

---

## 🏷️ Categories API

### Get All Categories
**GET** `/categories`

**Response:**
```json
[
  {
    "id": 1,
    "name": "Fiction",
    "description": "Fictional literature and novels",
    "created_at": "2024-01-15T10:00:00Z",
    "updated_at": "2024-01-15T10:00:00Z"
  },
  {
    "id": 2,
    "name": "Non-Fiction",
    "description": "Non-fictional books and reference materials",
    "created_at": "2024-01-15T10:00:00Z",
    "updated_at": "2024-01-15T10:00:00Z"
  }
]
```

### Get Category by ID
**GET** `/categories/:id`

**Response:**
```json
{
  "id": 1,
  "name": "Fiction",
  "description": "Fictional literature and novels",
  "created_at": "2024-01-15T10:00:00Z",
  "updated_at": "2024-01-15T10:00:00Z"
}
```

### Create Category
**POST** `/categories`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "name": "Science Fiction",
  "description": "Science fiction and fantasy books"
}
```

**Response:**
```json
{
  "id": 3,
  "name": "Science Fiction",
  "description": "Science fiction and fantasy books",
  "created_at": "2024-01-15T13:00:00Z",
  "updated_at": "2024-01-15T13:00:00Z"
}
```

### Update Category
**PUT** `/categories/:id`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "name": "Updated Category Name",
  "description": "Updated description"
}
```

**Response:**
```json
{
  "id": 1,
  "name": "Updated Category Name",
  "description": "Updated description",
  "updated_at": "2024-01-15T14:00:00Z"
}
```

### Delete Category
**DELETE** `/categories/:id`

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Category deleted successfully"
}
```

---

## 👥 Users API

### User Registration
**POST** `/auth/register`

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john.doe@example.com",
  "password": "securepassword123",
  "role": "user"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "first_name": "John",
      "last_name": "Doe",
      "email": "john.doe@example.com",
      "role": "user",
      "created_at": "2024-01-15T10:00:00Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### User Login
**POST** `/auth/login`

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "first_name": "John",
      "last_name": "Doe",
      "email": "john.doe@example.com",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Get User Profile
**GET** `/auth/profile`

**Headers:**
```
Authorization: Bearer <user_token>
```

**Response:**
```json
{
  "id": 1,
  "first_name": "John",
  "last_name": "Doe",
  "email": "john.doe@example.com",
  "role": "user",
  "created_at": "2024-01-15T10:00:00Z"
}
```

### Update User Profile
**PUT** `/auth/profile`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <user_token>
```

**Request Body:**
```json
{
  "first_name": "Johnny",
  "last_name": "Smith"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      "id": 1,
      "first_name": "Johnny",
      "last_name": "Smith",
      "email": "john.doe@example.com",
      "role": "user",
      "updated_at": "2024-01-15T15:00:00Z"
    }
  }
}
```

### Get All Users (Admin Only)
**GET** `/users`

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response:**
```json
{
  "users": [
    {
      "id": 1,
      "first_name": "John",
      "last_name": "Doe",
      "email": "john.doe@example.com",
      "role": "user",
      "created_at": "2024-01-15T10:00:00Z"
    }
  ],
  "total": 1
}
```

---

## 🛒 Cart API

### Get User Cart
**GET** `/cart`

**Headers:**
```
Authorization: Bearer <user_token>
```

**Response:**
```json
{
  "items": [
    {
      "id": 1,
      "user_id": 1,
      "book_id": 1,
      "quantity": 2,
      "title": "The Great Gatsby",
      "author": "F. Scott Fitzgerald",
      "price": 12.99,
      "cover_image_url": "https://example.com/gatsby.jpg",
      "stock_quantity": 50,
      "created_at": "2024-01-15T10:00:00Z",
      "updated_at": "2024-01-15T10:00:00Z"
    }
  ],
  "total": 25.98,
  "item_count": 2
}
```

### Add Item to Cart
**POST** `/cart`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <user_token>
```

**Request Body:**
```json
{
  "book_id": 1,
  "quantity": 2
}
```

**Response:**
```json
{
  "success": true,
  "message": "Item added to cart successfully",
  "data": {
    "cart_item": {
      "id": 1,
      "user_id": 1,
      "book_id": 1,
      "quantity": 2,
      "created_at": "2024-01-15T10:00:00Z"
    }
  }
}
```

### Update Cart Item Quantity
**PUT** `/cart/:itemId`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <user_token>
```

**Request Body:**
```json
{
  "quantity": 3
}
```

**Response:**
```json
{
  "success": true,
  "message": "Cart item updated successfully"
}
```

### Remove Item from Cart
**DELETE** `/cart/:itemId`

**Headers:**
```
Authorization: Bearer <user_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Item removed from cart successfully"
}
```

### Clear Cart
**DELETE** `/cart`

**Headers:**
```
Authorization: Bearer <user_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Cart cleared successfully"
}
```

---

## 📦 Orders API

### Create Order
**POST** `/orders`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <user_token>
```

**Request Body:**
```json
{
  "shipping_address": "123 Main St, City, State 12345",
  "billing_address": "123 Main St, City, State 12345",
  "payment_method": "credit_card"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "order": {
      "id": 1,
      "user_id": 1,
      "total_amount": 25.98,
      "status": "pending",
      "shipping_address": "123 Main St, City, State 12345",
      "billing_address": "123 Main St, City, State 12345",
      "created_at": "2024-01-15T10:00:00Z",
      "items": [
        {
          "id": 1,
          "order_id": 1,
          "book_id": 1,
          "quantity": 2,
          "unit_price": 12.99,
          "total_price": 25.98,
          "title": "The Great Gatsby",
          "author": "F. Scott Fitzgerald",
          "cover_image_url": "https://example.com/gatsby.jpg"
        }
      ]
    }
  }
}
```

### Get User Orders
**GET** `/orders`

**Headers:**
```
Authorization: Bearer <user_token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response:**
```json
{
  "orders": [
    {
      "id": 1,
      "user_id": 1,
      "total_amount": 25.98,
      "status": "pending",
      "shipping_address": "123 Main St, City, State 12345",
      "billing_address": "123 Main St, City, State 12345",
      "created_at": "2024-01-15T10:00:00Z",
      "items": [...]
    }
  ],
  "total": 1
}
```

### Get Order by ID
**GET** `/orders/:id`

**Headers:**
```
Authorization: Bearer <user_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "order": {
      "id": 1,
      "user_id": 1,
      "total_amount": 25.98,
      "status": "pending",
      "shipping_address": "123 Main St, City, State 12345",
      "billing_address": "123 Main St, City, State 12345",
      "created_at": "2024-01-15T10:00:00Z",
      "items": [...]
    }
  }
}
```

### Update Order Status (Admin Only)
**PUT** `/orders/:id/status`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "status": "processing"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Order status updated successfully"
}
```

### Get All Orders (Admin Only)
**GET** `/admin/orders`

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by order status

**Response:**
```json
{
  "orders": [...],
  "total": 1,
  "stats": {
    "total_orders": 1,
    "total_revenue": 25.98,
    "pending_orders": 1
  }
}
```

---

## ⭐ Reviews API

### Get Book Reviews
**GET** `/books/:bookId/reviews`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response:**
```json
{
  "reviews": [
    {
      "id": 1,
      "user_id": 1,
      "book_id": 1,
      "rating": 5,
      "comment": "Excellent book! Highly recommended.",
      "created_at": "2024-01-15T10:00:00Z",
      "first_name": "John",
      "last_name": "Doe",
      "title": "The Great Gatsby"
    }
  ],
  "total": 1
}
```

### Create Review
**POST** `/books/:bookId/reviews`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <user_token>
```

**Request Body:**
```json
{
  "rating": 5,
  "comment": "Excellent book! Highly recommended."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Review created successfully",
  "data": {
    "review": {
      "id": 1,
      "user_id": 1,
      "book_id": 1,
      "rating": 5,
      "comment": "Excellent book! Highly recommended.",
      "created_at": "2024-01-15T10:00:00Z"
    }
  }
}
```

### Update Review
**PUT** `/reviews/:id`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <user_token>
```

**Request Body:**
```json
{
  "rating": 4,
  "comment": "Updated comment"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Review updated successfully"
}
```

### Delete Review
**DELETE** `/reviews/:id`

**Headers:**
```
Authorization: Bearer <user_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Review deleted successfully"
}
```

### Get Book Review Stats
**GET** `/books/:bookId/reviews/stats`

**Response:**
```json
{
  "total_reviews": 10,
  "average_rating": 4.5,
  "five_star": 6,
  "four_star": 3,
  "three_star": 1,
  "two_star": 0,
  "one_star": 0
}
```

---

## 💳 Payment API

### Create Payment Intent
**POST** `/payment/create-intent`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer <user_token>
```

**Request Body:**
```json
{
  "amount": 2598,
  "currency": "usd",
  "order_id": 1
}
```

**Response:**
```json
{
  "client_secret": "pi_3OqJ2L2eZvKYlo2C1gFJQqXx_secret_...",
  "payment_intent_id": "pi_3OqJ2L2eZvKYlo2C1gFJQqXx"
}
```

---

## 🔐 Authentication & Authorization

### JWT Token Structure
The JWT token contains user information and is used for authentication across protected endpoints.

**Token Payload:**
```json
{
  "user_id": 1,
  "email": "john.doe@example.com",
  "role": "user",
  "iat": 1705315200,
  "exp": 1705401600
}
```

### Role-Based Access Control
- **User Role**: Can access their own profile, cart, orders, and reviews
- **Admin Role**: Can access all endpoints, manage books, categories, and users

### Protected Endpoints
All endpoints except `/auth/register` and `/auth/login` require a valid JWT token.

---

## 📊 Error Handling

### Standard Error Response Format
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error information (optional)"
}
```

### Common HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

### Validation Errors
```json
{
  "success": false,
  "errors": [
    {
      "field": "email",
      "message": "Email is required",
      "value": ""
    }
  ]
}
```

---

## 🚀 Getting Started

### 1. Start the Backend Server
```bash
cd backend
npm install
npm run dev
```

### 2. Test the API
Use tools like Postman, Insomnia, or curl to test the endpoints.

**Example: Test the books endpoint**
```bash
curl http://localhost:5000/api/books
```

### 3. Frontend Integration
The frontend can use these endpoints with React Query or Axios for data fetching.

---

## 📝 Notes

- All timestamps are in ISO 8601 format (UTC)
- Prices are stored as numbers (e.g., 12.99 for $12.99)
- File uploads for book covers should be handled separately
- The API supports pagination for list endpoints
- Search functionality includes fuzzy matching
- Categories are hierarchical and can be nested
- Orders have a status workflow: pending → processing → shipped → delivered

---

## 🔧 Development

### Environment Variables
Create a `.env` file in the backend directory:
```env
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=bookstore
JWT_SECRET=your_jwt_secret
PORT=5000
```

### Database Schema
See `database_schema.sql` for the complete database structure.

### Testing
```bash
npm test
```

---

*Last updated: January 2024*
