const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');

async function getDatabase() {
  const db = await open({
    filename: path.join(__dirname, 'data.sqlite'),
    driver: sqlite3.Database
  });

  // Create tables if they do not exist
  await db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price REAL NOT NULL,
      imageUrl TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      productId INTEGER NOT NULL,
      username TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (productId) REFERENCES products (id)
    );
  `);

  // Seed data if products table is empty
  const productCount = await db.get('SELECT COUNT(*) as count FROM products');
  if (productCount.count === 0) {
    const products = [
      {
        name: 'Quantum Wireless Headphones',
        description: 'Experience pure audio fidelity with active noise cancellation and 40-hour battery life.',
        price: 249.99,
        imageUrl: '/images/quantum_headphones.png'
      },
      {
        name: 'Aero Series Smartwatch',
        description: 'Track your fitness, heart rate, and notifications on a brilliant OLED display.',
        price: 199.99,
        imageUrl: '/images/aero_smartwatch.png'
      },
      {
        name: 'Ergo Mechanical Keyboard',
        description: 'Tactile switches with customizable RGB lighting and premium aluminum build.',
        price: 129.99,
        imageUrl: '/images/ergo_keyboard.png'
      },
      {
        name: 'Lumina 4K Web Camera',
        description: 'Crystal clear video calls with AI-powered autofocus and low-light correction.',
        price: 89.99,
        imageUrl: '/images/lumina_webcam.png'
      },
      {
        name: 'Portable SSD Drive 2TB',
        description: 'Ultra-fast transfer speeds up to 1050MB/s in a compact, rugged design.',
        price: 159.99,
        imageUrl: '/images/portable_ssd.png'
      }
    ];

    for (const p of products) {
      await db.run(
        'INSERT INTO products (name, description, price, imageUrl) VALUES (?, ?, ?, ?)',
        [p.name, p.description, p.price, p.imageUrl]
      );
    }
  }

  return db;
}

module.exports = { getDatabase };
