# 📚 BookStore - E-commerce Book Store

A full-stack e-commerce book store application built with React, Node.js, TypeScript, and MySQL, featuring Paystack payment integration.

## ✨ Features

### 🛒 E-commerce Features
- **Book Catalog**: Browse books by category, search, and filter
- **Shopping Cart**: Add, update, and manage cart items
- **Order Management**: Complete order workflow with status tracking
- **User Reviews**: Rate and review books
- **Payment Processing**: Secure payments via Paystack

### 🔐 Authentication & Authorization
- **User Registration & Login**: JWT-based authentication
- **Role-based Access**: User and Admin roles
- **Profile Management**: Update user information and change passwords

### 🎨 Modern UI/UX
- **Responsive Design**: Mobile-first approach
- **Tailwind CSS**: Utility-first styling with custom components
- **Smooth Animations**: CSS transitions and micro-interactions
- **Dark/Light Mode**: Theme switching capability

## 🏗️ Architecture

### Backend (Node.js + TypeScript)
- **MVC + Services Pattern**: Clean separation of concerns
- **RESTful API**: Well-structured endpoints
- **MySQL Database**: Relational data management
- **JWT Authentication**: Secure token-based auth
- **Input Validation**: Request validation with express-validator
- **Error Handling**: Comprehensive error management

### Frontend (React + TypeScript)
- **Component-based Architecture**: Reusable UI components
- **State Management**: React Context + React Query
- **Routing**: Client-side navigation with React Router
- **API Integration**: Axios with interceptors
- **Responsive Design**: Mobile-first approach

## 🚀 Tech Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MySQL with mysql2
- **Authentication**: JWT + bcryptjs
- **Payment**: Paystack API
- **Validation**: express-validator
- **Security**: helmet, cors, compression

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: React Query + Context API
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **UI Components**: Lucide React icons
- **Notifications**: React Hot Toast

## 📋 Prerequisites

- **Node.js** (v16 or higher)
- **MySQL** (v8.0 or higher)
- **Paystack Account** (for payment processing)

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd book_store
```

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Database Setup
```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE bookstore;
USE bookstore;
EXIT;

# Run migrations
cd backend
npm run db:migrate
```

### 4. Environment Configuration

#### Backend (.env)
```bash
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=bookstore

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=24h

# Paystack Configuration
PAYSTACK_SECRET_KEY=sk_test_your_paystack_secret_key_here
PAYSTACK_PUBLIC_KEY=pk_test_your_paystack_public_key_here

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

#### Frontend (.env)
```bash
VITE_API_URL=http://localhost:5000/api
VITE_PAYSTACK_PUBLIC_KEY=pk_test_your_paystack_public_key_here
```

### 5. Paystack Setup
1. **Create Account**: Sign up at [paystack.com](https://paystack.com)
2. **Get API Keys**: 
   - Go to Settings → API Keys & Webhooks
   - Copy your Secret Key and Public Key
   - Add them to your `.env` file
3. **Configure Webhook**:
   - Set webhook URL: `https://yourdomain.com/api/payments/webhook`
   - Events: `charge.success`, `charge.failed`

### 6. Run the Application
```bash
# Development mode (both frontend and backend)
npm run dev

# Or run separately
npm run dev:frontend    # Frontend on port 3000
npm run dev:backend     # Backend on port 5000
```

## 📁 Project Structure

```
book_store/
├── backend/                 # Backend API
│   ├── src/
│   │   ├── config/         # Database & configuration
│   │   ├── controllers/    # Request handlers (MVC)
│   │   ├── models/         # Data access layer (MVC)
│   │   ├── services/       # Business logic layer
│   │   ├── routes/         # API route definitions
│   │   ├── middleware/     # Auth & validation
│   │   ├── types/          # TypeScript type definitions
│   │   └── database/       # Migration & seeding
│   └── package.json
├── frontend/                # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React Context providers
│   │   ├── services/       # API service layer
│   │   ├── types/          # TypeScript interfaces
│   │   └── utils/          # Helper functions
│   └── package.json
└── README.md
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Books
- `GET /api/books` - Get all books (with pagination & filters)
- `GET /api/books/:id` - Get book by ID
- `POST /api/books` - Create book (admin only)
- `PUT /api/books/:id` - Update book (admin only)
- `DELETE /api/books/:id` - Delete book (admin only)
- `GET /api/books/search` - Search books
- `GET /api/books/featured` - Get featured books

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get category by ID
- `POST /api/categories` - Create category (admin only)
- `PUT /api/categories/:id` - Update category (admin only)
- `DELETE /api/categories/:id` - Delete category (admin only)

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:id` - Update cart item
- `DELETE /api/cart/:id` - Remove item from cart
- `DELETE /api/cart` - Clear cart
- `GET /api/cart/total` - Get cart total

### Orders
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:id` - Get order by ID
- `POST /api/orders` - Create order from cart
- `PUT /api/orders/:id/status` - Update order status (admin only)
- `GET /api/orders/admin/all` - Get all orders (admin only)

### Reviews
- `GET /api/reviews/book/:bookId` - Get book reviews
- `GET /api/reviews/user` - Get user's reviews
- `POST /api/reviews` - Create review
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review

### Payments (Paystack)
- `POST /api/payments/create-intent` - Create payment intent
- `GET /api/payments/verify/:reference` - Verify payment
- `GET /api/payments/status/:orderId` - Get payment status
- `POST /api/payments/webhook` - Paystack webhook handler
- `GET /api/payments/history` - Get payment history
- `POST /api/payments/refund` - Refund payment
- `GET /api/payments/public-key` - Get Paystack public key

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 🚀 Deployment

### Backend Deployment
1. **Build the application**:
   ```bash
   cd backend
   npm run build
   ```

2. **Set production environment variables**
3. **Deploy to your preferred hosting service** (Heroku, AWS, DigitalOcean, etc.)

### Frontend Deployment
1. **Build the application**:
   ```bash
   cd frontend
   npm run build
   ```

2. **Deploy the `dist` folder to your hosting service**

### Database Deployment
- Use a managed MySQL service (AWS RDS, PlanetScale, etc.)
- Ensure proper security groups and access controls

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check the code comments and this README
- **Issues**: Report bugs via GitHub Issues
- **Discussions**: Ask questions in GitHub Discussions

## 🔒 Security Considerations

- **JWT Tokens**: Store securely and implement proper expiration
- **Database**: Use parameterized queries to prevent SQL injection
- **Input Validation**: Validate all user inputs
- **HTTPS**: Use HTTPS in production
- **Webhook Verification**: Implement Paystack webhook signature verification
- **Rate Limiting**: Consider implementing API rate limiting

## 📊 Performance Optimization

- **Database Indexing**: Add indexes on frequently queried columns
- **Caching**: Implement Redis for session and data caching
- **Image Optimization**: Compress and optimize book cover images
- **Lazy Loading**: Implement lazy loading for book lists
- **CDN**: Use CDN for static assets

## 🔮 Future Enhancements

- **Real-time Notifications**: WebSocket integration
- **Advanced Search**: Elasticsearch integration
- **Analytics Dashboard**: Sales and user analytics
- **Multi-language Support**: Internationalization
- **Mobile App**: React Native version
- **AI Recommendations**: Machine learning book suggestions
