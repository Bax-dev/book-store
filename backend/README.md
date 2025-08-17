# Book Store Backend

A robust Node.js/Express.js backend for an online book store with full CRUD operations, authentication, and e-commerce features.

## 🏗️ Project Structure

```
backend/
├── src/
│   ├── config/          # Database and app configuration
│   ├── controllers/     # HTTP request handlers
│   ├── middleware/      # Custom middleware (auth, validation)
│   ├── models/          # Data structure definitions
│   ├── repositories/    # Database query layer (Repository Pattern)
│   ├── routes/          # API route definitions
│   ├── services/        # Business logic layer
│   ├── types/           # TypeScript type definitions
│   └── index.ts         # Main application entry point
├── database_schema.sql  # Complete database schema
├── API_DOCUMENTATION.md # Comprehensive API documentation
├── API_QUICK_REFERENCE.md # Quick endpoint reference
└── package.json
```

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
Create a `.env` file:
```env
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=bookstore
JWT_SECRET=your_jwt_secret
PORT=5000
```

### 3. Database Setup
```bash
# Run the migration script
npm run migrate

# Or manually import the schema
mysql -u your_username -p your_database < database_schema.sql
```

### 4. Start Development Server
```bash
npm run dev
```

The server will start at `http://localhost:5000`

## 📚 API Documentation

### 📖 Full Documentation
See `API_DOCUMENTATION.md` for comprehensive API reference including:
- All endpoints with examples
- Request/response formats
- Authentication details
- Error handling
- Development setup

### ⚡ Quick Reference
See `API_QUICK_REFERENCE.md` for:
- Endpoint overview
- Common parameters
- Quick examples
- Authentication headers

## 🔧 Architecture

### Repository Pattern
The backend uses the Repository Pattern to separate database logic from business logic:

- **Models**: Data structure definitions only
- **Repositories**: Database query operations
- **Services**: Business logic and validation
- **Controllers**: HTTP request handling
- **Routes**: API endpoint definitions

### Key Features
- **JWT Authentication**: Secure user authentication
- **Role-Based Access**: User and admin permissions
- **Input Validation**: Request validation with express-validator
- **Error Handling**: Global error handling middleware
- **Database Transactions**: ACID compliance for critical operations
- **Pagination**: Built-in pagination for list endpoints
- **Search & Filtering**: Advanced book search capabilities

## 🗄️ Database

### Schema Overview
- **Users**: User accounts and authentication
- **Books**: Book catalog with categories
- **Categories**: Book classification system
- **Cart**: Shopping cart functionality
- **Orders**: Order management and tracking
- **Reviews**: User book reviews and ratings

### Migration
The `database_schema.sql` file contains:
- Complete table definitions
- Foreign key constraints
- Sample data insertion
- Useful reference queries

## 🧪 Testing

### Manual Testing
Use the API documentation to test endpoints with tools like:
- Postman
- Insomnia
- curl commands
- Browser developer tools

### Example Test Commands
```bash
# Test books endpoint
curl http://localhost:5000/api/books

# Test categories endpoint
curl http://localhost:5000/api/categories

# Test with authentication
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:5000/api/cart
```

## 🔒 Security Features

- **JWT Tokens**: Secure authentication
- **Password Hashing**: bcrypt.js for password security
- **Input Validation**: Request sanitization
- **SQL Injection Protection**: Parameterized queries
- **Role-Based Access**: Admin/user permission system

## 📊 Performance Features

- **Connection Pooling**: MySQL connection management
- **Query Optimization**: Efficient database queries
- **Pagination**: Large dataset handling
- **Caching Ready**: Structure supports Redis integration

## 🚀 Deployment

### Production Considerations
- Set `NODE_ENV=production`
- Use strong JWT secrets
- Configure database connection pooling
- Set up proper logging
- Configure CORS for production domains

### Environment Variables
```env
NODE_ENV=production
DB_HOST=your_production_db_host
DB_USER=your_production_db_user
DB_PASSWORD=your_production_db_password
DB_NAME=your_production_db_name
JWT_SECRET=your_very_strong_jwt_secret
PORT=5000
```

## 🤝 Contributing

1. Follow the existing code structure
2. Use TypeScript for type safety
3. Implement proper error handling
4. Add input validation
5. Update API documentation
6. Test all endpoints

## 📝 License

This project is for educational purposes.

---

## 🆘 Troubleshooting

### Common Issues

**Database Connection Error**
- Check database credentials in `.env`
- Ensure MySQL service is running
- Verify database exists

**JWT Token Issues**
- Check JWT_SECRET in `.env`
- Verify token expiration
- Check Authorization header format

**Port Already in Use**
- Change PORT in `.env
- Kill existing process: `lsof -ti:5000 | xargs kill`

### Getting Help
1. Check the API documentation
2. Review error logs in console
3. Verify environment variables
4. Test database connectivity

---

*For detailed API usage, see `API_DOCUMENTATION.md`*
