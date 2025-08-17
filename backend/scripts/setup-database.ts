import { db } from '../src/config/database';

interface ColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
  defaultValue?: string;
  extra?: string;
}

interface TableInfo {
  name: string;
  columns: ColumnInfo[];
}

const getTableInfo = async (connection: any, tableName: string): Promise<TableInfo | null> => {
  try {
    const [columns] = await connection.execute(`
      SELECT 
        COLUMN_NAME as name,
        DATA_TYPE as type,
        IS_NULLABLE as nullable,
        COLUMN_DEFAULT as defaultValue,
        EXTRA as extra
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = DATABASE() 
      AND TABLE_NAME = ?
      ORDER BY ORDINAL_POSITION
    `, [tableName]);
    
    return {
      name: tableName,
      columns: columns as ColumnInfo[]
    };
  } catch (error) {
    console.log(`⚠️  Could not get info for table ${tableName}:`, error);
    return null;
  }
};

const columnExists = (tableInfo: TableInfo, columnName: string): boolean => {
  return tableInfo?.columns.some(col => col.name === columnName) || false;
};

const createUsersTable = async (connection: any): Promise<void> => {
  console.log('🔧 Setting up users table...');
  
  // Create table if it doesn't exist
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
  
  // Get current table structure
  const tableInfo = await getTableInfo(connection, 'users');
  
  if (tableInfo) {
    // Add username column if it doesn't exist
    if (!columnExists(tableInfo, 'username')) {
      try {
        await connection.execute(`ALTER TABLE users ADD COLUMN username VARCHAR(100) UNIQUE NOT NULL AFTER id`);
        console.log('✅ Added username column to users table');
      } catch (error: any) {
        if (error.code === 'ER_DUP_FIELDNAME') {
          console.log('ℹ️  Username column already exists');
        } else {
          console.log('⚠️  Could not add username column:', error.message);
        }
      }
    } else {
      console.log('ℹ️  Username column already exists');
    }
    
    // Add updated_at column if it doesn't exist
    if (!columnExists(tableInfo, 'updated_at')) {
      try {
        await connection.execute(`ALTER TABLE users ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`);
        console.log('✅ Added updated_at column to users table');
      } catch (error: any) {
        console.log('⚠️  Could not add updated_at column:', error.message);
      }
    } else {
      console.log('ℹ️  updated_at column already exists');
    }
  }
  
  console.log('✅ Users table setup complete');
};

const createCategoriesTable = async (connection: any): Promise<void> => {
  console.log('🔧 Setting up categories table...');
  
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS categories (
      id INT PRIMARY KEY AUTO_INCREMENT,
      name VARCHAR(100) NOT NULL,
      description TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  console.log('✅ Categories table setup complete');
};

const createBooksTable = async (connection: any): Promise<void> => {
  console.log('🔧 Setting up books table...');
  
  // Create table if it doesn't exist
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
  
  // Get current table structure
  const tableInfo = await getTableInfo(connection, 'books');
  
  if (tableInfo) {
    // Rename image_url to cover_image_url if needed
    if (columnExists(tableInfo, 'image_url') && !columnExists(tableInfo, 'cover_image_url')) {
      try {
        await connection.execute(`ALTER TABLE books CHANGE COLUMN image_url cover_image_url VARCHAR(500)`);
        console.log('✅ Renamed image_url to cover_image_url');
      } catch (error: any) {
        console.log('⚠️  Could not rename image_url column:', error.message);
      }
    }
    
    // Rename published_date to publication_year if needed
    if (columnExists(tableInfo, 'published_date') && !columnExists(tableInfo, 'publication_year')) {
      try {
        await connection.execute(`ALTER TABLE books CHANGE COLUMN published_date publication_year INT`);
        console.log('✅ Renamed published_date to publication_year');
      } catch (error: any) {
        console.log('⚠️  Could not rename published_date column:', error.message);
      }
    }
    
    // Remove unused columns
    const unusedColumns = ['pages', 'language'];
    for (const col of unusedColumns) {
      if (columnExists(tableInfo, col)) {
        try {
          await connection.execute(`ALTER TABLE books DROP COLUMN ${col}`);
          console.log(`✅ Removed unused column: ${col}`);
        } catch (error: any) {
          console.log(`⚠️  Could not remove column ${col}:`, error.message);
        }
      }
    }
    
    // Add missing columns
    if (!columnExists(tableInfo, 'cover_image_url')) {
      try {
        await connection.execute(`ALTER TABLE books ADD COLUMN cover_image_url VARCHAR(500) AFTER stock_quantity`);
        console.log('✅ Added cover_image_url column');
      } catch (error: any) {
        console.log('⚠️  Could not add cover_image_url column:', error.message);
      }
    }
    
    if (!columnExists(tableInfo, 'publication_year')) {
      try {
        await connection.execute(`ALTER TABLE books ADD COLUMN publication_year INT AFTER category_id`);
        console.log('✅ Added publication_year column');
      } catch (error: any) {
        console.log('⚠️  Could not add publication_year column:', error.message);
      }
    }
    
    if (!columnExists(tableInfo, 'updated_at')) {
      try {
        await connection.execute(`ALTER TABLE books ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`);
        console.log('✅ Added updated_at column');
      } catch (error: any) {
        console.log('⚠️  Could not add updated_at column:', error.message);
      }
    }
  }
  
  console.log('✅ Books table setup complete');
};

const createOrdersTable = async (connection: any): Promise<void> => {
  console.log('🔧 Setting up orders table...');
  
  // Create table if it doesn't exist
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
  
  // Get current table structure
  const tableInfo = await getTableInfo(connection, 'orders');
  
  if (tableInfo) {
    // Remove Stripe reference if it exists
    if (columnExists(tableInfo, 'stripe_payment_intent_id')) {
      try {
        await connection.execute(`ALTER TABLE orders DROP COLUMN stripe_payment_intent_id`);
        console.log('✅ Removed stripe_payment_intent_id column');
      } catch (error: any) {
        console.log('⚠️  Could not remove stripe_payment_intent_id column:', error.message);
      }
    }
    
    // Update status enum if needed
    if (columnExists(tableInfo, 'status')) {
      try {
        await connection.execute(`ALTER TABLE orders MODIFY COLUMN status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded') DEFAULT 'pending'`);
        console.log('✅ Updated status enum values');
      } catch (error: any) {
        console.log('⚠️  Could not update status enum:', error.message);
      }
    }
    
    // Make billing_address nullable if it's not already
    if (columnExists(tableInfo, 'billing_address')) {
      try {
        await connection.execute(`ALTER TABLE orders MODIFY COLUMN billing_address TEXT`);
        console.log('✅ Made billing_address nullable');
      } catch (error: any) {
        console.log('⚠️  Could not modify billing_address column:', error.message);
      }
    }
    
    // Add missing columns
    if (!columnExists(tableInfo, 'updated_at')) {
      try {
        await connection.execute(`ALTER TABLE orders ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`);
        console.log('✅ Added updated_at column');
      } catch (error: any) {
        console.log('⚠️  Could not add updated_at column:', error.message);
      }
    }
  }
  
  console.log('✅ Orders table setup complete');
};

const createOrderItemsTable = async (connection: any): Promise<void> => {
  console.log('🔧 Setting up order_items table...');
  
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
  
  console.log('✅ Order items table setup complete');
};

const createCartTable = async (connection: any): Promise<void> => {
  console.log('🔧 Setting up cart table...');
  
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
  
  console.log('✅ Cart table setup complete');
};

const createReviewsTable = async (connection: any): Promise<void> => {
  console.log('🔧 Setting up reviews table...');
  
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
  
  console.log('✅ Reviews table setup complete');
};

const seedInitialData = async (connection: any): Promise<void> => {
  console.log('🌱 Seeding initial data...');
  
  try {
    // Insert default admin user (password: admin123)
    await connection.execute(`
      INSERT IGNORE INTO users (username, email, password, first_name, last_name, role) VALUES
      (?, ?, ?, ?, ?, ?)
    `, ['admin', 'admin@bookstore.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin', 'User', 'admin']);
    console.log('✅ Admin user created/verified');
    
    // Insert default categories
    await connection.execute(`
      INSERT IGNORE INTO categories (name, description) VALUES
      (?, ?), (?, ?), (?, ?), (?, ?), (?, ?), (?, ?), (?, ?), (?, ?)
    `, [
      'Fiction', 'Fictional literature and novels',
      'Non-Fiction', 'Non-fictional books and educational content',
      'Science Fiction', 'Science fiction and fantasy books',
      'Mystery', 'Mystery and thriller books',
      'Romance', 'Romance novels and love stories',
      'Biography', 'Biographies and autobiographies',
      'History', 'Historical books and accounts',
      'Self-Help', 'Self-help and personal development books'
    ]);
    console.log('✅ Categories created/verified');
    
    // Insert sample books
    await connection.execute(`
      INSERT IGNORE INTO books (title, author, isbn, description, price, stock_quantity, category_id, publication_year) VALUES
      (?, ?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      'The Great Gatsby', 'F. Scott Fitzgerald', '978-0743273565', 'A story of the fabulously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan.', 12.99, 50, 1, 1925,
      'To Kill a Mockingbird', 'Harper Lee', '978-0446310789', 'The story of young Scout Finch and her father Atticus in a racially divided Alabama town.', 14.99, 45, 1, 1960,
      '1984', 'George Orwell', '978-0451524935', 'A dystopian novel about totalitarianism and surveillance society.', 11.99, 60, 3, 1949,
      'Pride and Prejudice', 'Jane Austen', '978-0141439518', 'A romantic novel of manners that follows the emotional development of Elizabeth Bennet.', 9.99, 40, 5, 1813,
      'The Hobbit', 'J.R.R. Tolkien', '978-0547928241', 'A fantasy novel about Bilbo Baggins journey with thirteen dwarves.', 15.99, 55, 3, 1937
    ]);
    console.log('✅ Sample books created/verified');
    
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    throw error;
  }
};

const verifyDatabaseConnection = async (): Promise<void> => {
  console.log('🔍 Verifying database connection...');
  
  try {
    const connection = await db.getConnection();
    await connection.execute('SELECT 1');
    connection.release();
    console.log('✅ Database connection successful');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    throw new Error('Cannot connect to database. Please check your database configuration.');
  }
};

const runDatabaseSetup = async (): Promise<void> => {
  console.log('🚀 Starting comprehensive database setup...\n');
  
  try {
    // Verify connection first
    await verifyDatabaseConnection();
    
    const connection = await db.getConnection();
    
    // Setup all tables
    await createUsersTable(connection);
    await createCategoriesTable(connection);
    await createBooksTable(connection);
    await createOrdersTable(connection);
    await createOrderItemsTable(connection);
    await createCartTable(connection);
    await createReviewsTable(connection);
    
    // Seed initial data
    await seedInitialData(connection);
    
    connection.release();
    
    console.log('\n🎉 Database setup completed successfully!');
    console.log('\n📋 Summary:');
    console.log('   ✅ All required tables created/updated');
    console.log('   ✅ All required columns added/modified');
    console.log('   ✅ Sample data seeded');
    console.log('   ✅ Foreign key relationships established');
    console.log('\n🔑 Default Admin Account:');
    console.log('   Username: admin');
    console.log('   Email: admin@bookstore.com');
    console.log('   Password: admin123');
    
  } catch (error) {
    console.error('\n💥 Database setup failed:', error);
    process.exit(1);
  }
};

// Run if this file is executed directly
if (require.main === module) {
  runDatabaseSetup();
}

export { runDatabaseSetup };
