const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkDatabase() {
  let connection;
  
  try {
    // Create connection
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'bookstore'
    });

    console.log('✅ Connected to database successfully');

    // Check if tables exist
    const [tables] = await connection.execute('SHOW TABLES');
    console.log('\n📋 Available tables:');
    tables.forEach(table => {
      console.log(`  - ${Object.values(table)[0]}`);
    });

    // Check books count
    const [booksResult] = await connection.execute('SELECT COUNT(*) as count FROM books');
    console.log(`\n📚 Books in database: ${booksResult[0].count}`);

    if (booksResult[0].count > 0) {
      const [books] = await connection.execute('SELECT id, title, author, price FROM books LIMIT 3');
      console.log('\n📖 Sample books:');
      books.forEach(book => {
        console.log(`  - ${book.title} by ${book.author} ($${book.price})`);
      });
    }

    // Check categories count
    const [categoriesResult] = await connection.execute('SELECT COUNT(*) as count FROM categories');
    console.log(`\n🏷️ Categories in database: ${categoriesResult[0].count}`);

    if (categoriesResult[0].count > 0) {
      const [categories] = await connection.execute('SELECT id, name FROM categories LIMIT 5');
      console.log('\n🏷️ Sample categories:');
      categories.forEach(category => {
        console.log(`  - ${category.name} (ID: ${category.id})`);
      });
    }

    // Check users count
    const [usersResult] = await connection.execute('SELECT COUNT(*) as count FROM users');
    console.log(`\n👥 Users in database: ${usersResult[0].count}`);

  } catch (error) {
    console.error('❌ Database error:', error.message);
    
    if (error.code === 'ER_BAD_DB_ERROR') {
      console.log('\n💡 Database does not exist. Create it first:');
      console.log('   CREATE DATABASE bookstore;');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 MySQL service is not running. Start it first.');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('\n💡 Check your database credentials in .env file.');
    }
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

checkDatabase();
