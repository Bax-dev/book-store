-- Book Store Database Schema
-- This file contains all the SQL statements to create the database tables
-- Execute the statements in the order shown below due to foreign key dependencies


-- Make sure you’re using the database
-- USE `book-store`;

-- -- Create the users table
-- CREATE TABLE IF NOT EXISTS users (
--   id INT PRIMARY KEY AUTO_INCREMENT,
--   username VARCHAR(100) UNIQUE NOT NULL,
--   email VARCHAR(255) UNIQUE NOT NULL,
--   password VARCHAR(255) NOT NULL,
--   first_name VARCHAR(100) NOT NULL,
--   last_name VARCHAR(100) NOT NULL,
--   role ENUM('user', 'admin') DEFAULT 'user',
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
-- );

-- =====================================================
-- 1. USERS TABLE (Start here - no dependencies)
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =====================================================
-- 2. CATEGORIES TABLE (no dependencies)
-- =====================================================
CREATE TABLE IF NOT EXISTS categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 3. BOOKS TABLE (depends on categories)
-- =====================================================
CREATE TABLE IF NOT EXISTS books (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(255) NOT NULL,
  isbn VARCHAR(20) UNIQUE,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  stock_quantity INT NOT NULL DEFAULT 0,
  cover_image_url VARCHAR(500),
  category_id INT,
  publication_year INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- =====================================================
-- 4. ORDERS TABLE (depends on users)
-- =====================================================
CREATE TABLE IF NOT EXISTS orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded') DEFAULT 'pending',
  shipping_address TEXT NOT NULL,
  billing_address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =====================================================
-- 5. ORDER ITEMS TABLE (depends on orders and books)
-- =====================================================
CREATE TABLE IF NOT EXISTS order_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  book_id INT NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

-- =====================================================
-- 6. CART TABLE (depends on users and books)
-- =====================================================
CREATE TABLE IF NOT EXISTS cart (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  book_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_book (user_id, book_id)
);

-- =====================================================
-- 7. REVIEWS TABLE (depends on users and books)
-- =====================================================
CREATE TABLE IF NOT EXISTS reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  book_id INT NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_book_review (user_id, book_id)
);

-- =====================================================
-- SAMPLE DATA INSERTION (Optional)
-- =====================================================

-- Insert default admin user (password: admin123)
INSERT IGNORE INTO users (username, email, password, first_name, last_name, role) VALUES
('admin', 'admin@bookstore.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin', 'User', 'admin');

-- Insert default categories
INSERT IGNORE INTO categories (name, description) VALUES
('Fiction', 'Fictional literature and novels'),
('Non-Fiction', 'Non-fictional books and educational content'),
('Science Fiction', 'Science fiction and fantasy books'),
('Mystery', 'Mystery and thriller books'),
('Romance', 'Romance novels and love stories'),
('Biography', 'Biographies and autobiographies'),
('History', 'Historical books and accounts'),
('Self-Help', 'Self-help and personal development books');

-- Insert sample books
INSERT IGNORE INTO books (title, author, isbn, description, price, stock_quantity, category_id, publication_year) VALUES
('The Great Gatsby', 'F. Scott Fitzgerald', '978-0743273565', 'A story of the fabulously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan.', 12.99, 50, 1, 1925),
('To Kill a Mockingbird', 'Harper Lee', '978-0446310789', 'The story of young Scout Finch and her father Atticus in a racially divided Alabama town.', 14.99, 45, 1, 1960),
('1984', 'George Orwell', '978-0451524935', 'A dystopian novel about totalitarianism and surveillance society.', 11.99, 60, 3, 1949),
('Pride and Prejudice', 'Jane Austen', '978-0141439518', 'A romantic novel of manners that follows the emotional development of Elizabeth Bennet.', 9.99, 40, 5, 1813),
('The Hobbit', 'J.R.R. Tolkien', '978-0547928241', 'A fantasy novel about Bilbo Baggins journey with thirteen dwarves.', 15.99, 55, 3, 1937);

-- =====================================================
-- USEFUL QUERIES FOR REFERENCE
-- =====================================================

-- View all tables
-- SHOW TABLES;

-- View table structure
-- DESCRIBE users;
-- DESCRIBE categories;
-- DESCRIBE books;
-- DESCRIBE orders;
-- DESCRIBE order_items;
-- DESCRIBE cart;
-- DESCRIBE reviews;

-- View foreign key constraints
-- SELECT 
--   TABLE_NAME,
--   COLUMN_NAME,
--   CONSTRAINT_NAME,
--   REFERENCED_TABLE_NAME,
--   REFERENCED_COLUMN_NAME
-- FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
-- WHERE REFERENCED_TABLE_SCHEMA = DATABASE()
--   AND REFERENCED_TABLE_NAME IS NOT NULL;

-- =====================================================
-- NOTES
-- =====================================================
-- 
-- 1. Execute CREATE TABLE statements in the order shown above
-- 2. Foreign key constraints require referenced tables to exist first
-- 3. All tables use IF NOT EXISTS to prevent overwriting existing tables
-- 4. Sample data is optional and can be skipped if you want empty tables
-- 5. The admin user password hash corresponds to 'admin123'
-- 6. Category IDs in sample books correspond to the order of inserted categories
--
-- =====================================================
