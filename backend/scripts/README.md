# Database Setup Scripts

This folder contains comprehensive database setup and management scripts for the Book Store application.

## 🚀 Quick Start

### 1. Comprehensive Database Setup (Recommended)
```bash
npm run db:setup
```

This script will:
- ✅ Verify database connection
- ✅ Create all required tables if they don't exist
- ✅ Add missing columns to existing tables
- ✅ Update column names and types as needed
- ✅ Remove deprecated/unused columns
- ✅ Establish proper foreign key relationships
- ✅ Seed initial data (admin user, categories, sample books)

### 2. Legacy Migration (Use only if needed)
```bash
npm run db:migrate
```

### 3. Seed Data Only
```bash
npm run db:seed
```

## 📊 What Gets Created

### Tables
- **users** - User accounts with authentication
- **categories** - Book categories/genres
- **books** - Book inventory and details
- **orders** - Customer orders
- **order_items** - Individual items in orders
- **cart** - Shopping cart items
- **reviews** - Book reviews and ratings

### Key Features
- **Smart Column Management**: Automatically detects and adds missing columns
- **Data Preservation**: Never loses existing data during updates
- **Column Renaming**: Safely renames columns (e.g., `image_url` → `cover_image_url`)
- **Enum Updates**: Updates status enums to include new values
- **Foreign Keys**: Establishes proper relationships between tables
- **Sample Data**: Includes default admin user and sample books

## 🔧 Advanced Usage

### Run Setup Programmatically
```typescript
import { runDatabaseSetup } from './scripts/setup-database';

// In your application code
await runDatabaseSetup();
```

### Customize Setup
The script is modular, so you can import individual functions:
```typescript
import { createUsersTable, createBooksTable } from './scripts/setup-database';

// Setup only specific tables
await createUsersTable(connection);
await createBooksTable(connection);
```

## 🚨 Troubleshooting

### Common Issues

1. **Connection Failed**
   - Check your `.env` file has correct database credentials
   - Ensure MySQL server is running
   - Verify database exists

2. **Permission Errors**
   - Ensure database user has CREATE, ALTER, DROP permissions
   - Check if user can access INFORMATION_SCHEMA

3. **Column Already Exists**
   - This is normal and safe - the script handles existing columns gracefully

### Reset Database (DANGER - Destroys all data)
```sql
DROP DATABASE your_database_name;
CREATE DATABASE your_database_name;
```
Then run: `npm run db:setup`

## 📝 Environment Variables

Ensure your `.env` file contains:
```env
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=your_database_name
DB_PORT=3306
```

## 🔄 Migration vs Setup

| Feature | `db:migrate` | `db:setup` |
|---------|--------------|------------|
| **Safety** | ⚠️ Basic | ✅ Comprehensive |
| **Existing Data** | ❌ May fail | ✅ Always safe |
| **Column Detection** | ❌ Manual | ✅ Automatic |
| **Error Handling** | ❌ Basic | ✅ Robust |
| **Column Renaming** | ❌ No | ✅ Yes |
| **Status Updates** | ❌ No | ✅ Yes |

**Recommendation**: Use `db:setup` for all new deployments and database updates.

## 🎯 When to Use Each Script

- **`db:setup`**: 
  - First-time setup
  - After code changes that affect database structure
  - When you want to ensure all fields are present
  - Production deployments

- **`db:migrate`**: 
  - Legacy support
  - Simple table creation (no existing data)

- **`db:seed`**: 
  - Add sample data to existing tables
  - Development/testing environments
