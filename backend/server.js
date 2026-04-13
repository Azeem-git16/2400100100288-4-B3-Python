const express = require('express');
const cors = require('cors');
const { getDatabase } = require('./db.js');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'super-secret-key-for-dev';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.get('/api/products', async (req, res) => {
  try {
    const db = await getDatabase();
    // Get all products along with their average rating
    const products = await db.all(`
      SELECT 
        p.*, 
        IFNULL(AVG(r.rating), 0) as averageRating,
        COUNT(r.id) as reviewCount
      FROM products p
      LEFT JOIN reviews r ON p.id = r.productId
      GROUP BY p.id
    `);
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const db = await getDatabase();
    const product = await db.get('SELECT * FROM products WHERE id = ?', [req.params.id]);
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const reviews = await db.all('SELECT * FROM reviews WHERE productId = ? ORDER BY createdAt DESC', [req.params.id]);
    
    // Calculate aggregate data
    const averageRating = reviews.length > 0 
      ? reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length 
      : 0;

    res.json({
      ...product,
      averageRating,
      reviewCount: reviews.length,
      reviews
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/products/:id/reviews', async (req, res) => {
  try {
    const { username, rating, comment } = req.body;
    const productId = req.params.id;

    if (!username || !rating || !comment) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const db = await getDatabase();

    // Verify product exists
    const product = await db.get('SELECT id FROM products WHERE id = ?', [productId]);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const result = await db.run(
      'INSERT INTO reviews (productId, username, rating, comment) VALUES (?, ?, ?, ?)',
      [productId, username, rating, comment]
    );

    const newReview = await db.get('SELECT * FROM reviews WHERE id = ?', [result.lastID]);

    res.status(201).json(newReview);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Missing credentials' });

    const db = await getDatabase();
    
    const existing = await db.get('SELECT * FROM users WHERE username = ?', [username]);
    if (existing) return res.status(400).json({ error: 'Username already taken' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await db.run('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashedPassword]);

    const token = jwt.sign({ id: result.lastID, username }, JWT_SECRET);
    res.status(201).json({ token, user: { id: result.lastID, username } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Missing credentials' });

    const db = await getDatabase();
    const user = await db.get('SELECT * FROM users WHERE username = ?', [username]);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET);
    res.json({ token, user: { id: user.id, username: user.username } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
