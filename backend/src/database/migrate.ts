import { db } from '../config/database';

const createTables = async (): Promise<void> => {
  try {
    const connection = await db.getConnection();
    
    // Users table
    await connection.execute(`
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
      )
    `);

    // Add username column if it doesn't exist
    try {
      await connection.execute(`ALTER TABLE users ADD COLUMN username VARCHAR(100) UNIQUE NOT NULL AFTER id`);
      console.log('✅ Added username column to users table');
    } catch (error: any) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('ℹ️  Username column already exists');
      } else {
        console.log('ℹ️  Could not add username column (may already exist)');
      }
    }

    // Categories table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS categories (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Books table
    await connection.execute(`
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
      )
    `);

    // Alter books table to update column names if needed
    try {
      await connection.execute(`ALTER TABLE books CHANGE COLUMN image_url cover_image_url VARCHAR(500)`);
      console.log('✅ Updated image_url to cover_image_url in books table');
    } catch (error: any) {
      if (error.code === 'ER_BAD_FIELD_ERROR') {
        console.log('ℹ️  cover_image_url column already exists or image_url doesn\'t exist');
      } else {
        console.log('ℹ️  Could not update image_url column');
      }
    }

    try {
      await connection.execute(`ALTER TABLE books CHANGE COLUMN published_date publication_year INT`);
      console.log('✅ Updated published_date to publication_year in books table');
    } catch (error: any) {
      if (error.code === 'ER_BAD_FIELD_ERROR') {
        console.log('ℹ️  publication_year column already exists or published_date doesn\'t exist');
      } else {
        console.log('ℹ️  Could not update published_date column');
      }
    }

    // Remove unused columns if they exist
    try {
      await connection.execute(`ALTER TABLE books DROP COLUMN pages`);
      console.log('✅ Removed pages column from books table');
    } catch (error: any) {
      console.log('ℹ️  pages column doesn\'t exist or couldn\'t be removed');
    }

    try {
      await connection.execute(`ALTER TABLE books DROP COLUMN language`);
      console.log('✅ Removed language column from books table');
    } catch (error: any) {
      console.log('ℹ️  language column doesn\'t exist or couldn\'t be removed');
    }

    // Orders table
    await connection.execute(`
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
      )
    `);

    // Alter orders table to remove Stripe reference and update status if needed
    try {
      await connection.execute(`ALTER TABLE orders DROP COLUMN stripe_payment_intent_id`);
      console.log('✅ Removed stripe_payment_intent_id column from orders table');
    } catch (error: any) {
      console.log('ℹ️  stripe_payment_intent_id column doesn\'t exist or couldn\'t be removed');
    }

    try {
      await connection.execute(`ALTER TABLE orders MODIFY COLUMN billing_address TEXT`);
      console.log('✅ Updated billing_address to be nullable in orders table');
    } catch (error: any) {
      console.log('ℹ️  Could not update billing_address column');
    }

    // Order items table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INT PRIMARY KEY AUTO_INCREMENT,
        order_id INT NOT NULL,
        book_id INT NOT NULL,
        quantity INT NOT NULL,
        unit_price DECIMAL(10,2) NOT NULL,
        total_price DECIMAL(10,2) NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
      )
    `);

    // Cart table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS cart (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        book_id INT NOT NULL,
        quantity INT NOT NULL DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
        UNIQUE KEY unique_user_book (user_id, book_id)
      )
    `);

    // Reviews table
    await connection.execute(`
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
      )
    `);

    connection.release();
    console.log('✅ Database tables created successfully');
  } catch (error) {
    console.error('❌ Error creating tables:', error);
    throw error;
  }
};

const seedInitialData = async (): Promise<void> => {
  try {
    const connection = await db.getConnection();
    
    // Insert default admin user (password: admin123)
    await connection.execute(`
      INSERT IGNORE INTO users (username, email, password, first_name, last_name, role) VALUES
      ('admin', 'admin@bookstore.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin', 'User', 'admin')
    `);
    
    // Insert default categories
    await connection.execute(`
      INSERT IGNORE INTO categories (name, description) VALUES
      ('Fiction', 'Fictional literature and novels'),
      ('Non-Fiction', 'Non-fictional books and educational content'),
      ('Science Fiction', 'Science fiction and fantasy books'),
      ('Mystery', 'Mystery and thriller books'),
      ('Romance', 'Romance novels and love stories'),
      ('Biography', 'Biographies and autobiographies'),
      ('History', 'Historical books and accounts'),
      ('Self-Help', 'Self-help and personal development books')
    `);

    // Insert sample books
    await connection.execute(`
      INSERT IGNORE INTO books (title, author, isbn, description, price, stock_quantity, category_id, publication_year) VALUES
      ('The Great Gatsby', 'F. Scott Fitzgerald', '978-0743273565', 'A story of the fabulously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan.', 12.99, 50, 1, 1925),
      ('To Kill a Mockingbird', 'Harper Lee', '978-0446310789', 'The story of young Scout Finch and her father Atticus in a racially divided Alabama town.', 14.99, 45, 1, 1960),
      ('1984', 'George Orwell', '978-0451524935', 'A dystopian novel about totalitarianism and surveillance society.', 11.99, 60, 3, 1949),
      ('Pride and Prejudice', 'Jane Austen', '978-0141439518', 'A romantic novel of manners that follows the emotional development of Elizabeth Bennet.', 9.99, 40, 5, 1813),
      ('The Hobbit', 'J.R.R. Tolkien', '978-0547928241', 'A fantasy novel about Bilbo Baggins journey with thirteen dwarves.', 15.99, 55, 3, 1937)
    `);

    connection.release();
    console.log('✅ Initial data seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    throw error;
  }
};

const runMigrations = async (): Promise<void> => {
  try {
    await createTables();
    await seedInitialData();
    console.log(' Database migration completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('💥 Migration failed:', error);
    process.exit(1);
  }
};

if (require.main === module) {
  runMigrations();
}
