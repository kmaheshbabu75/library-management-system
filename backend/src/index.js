import express from 'express';
import pool, { poolError } from './db.js';
import authRoutes from './routes/auth.js';
import booksRoutes from './routes/books.js';
import categoriesRoutes from './routes/categories.js';
import loansRoutes from './routes/loans.js';
import membersRoutes from './routes/members.js';
import statsRoutes from './routes/stats.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(express.json());

app.get('/api/health', async (req, res) => {
  if (!pool) {
    return res.status(500).json({
      ok: false,
      db: 'disconnected',
      error: poolError || 'Database pool is not initialized.',
    });
  }

  try {
    await pool.query('SELECT 1');
    return res.json({ ok: true, db: 'connected' });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      db: 'disconnected',
      error: err.message || 'Database connection failed.',
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/books', booksRoutes);
app.use('/api/loans', loansRoutes);
app.use('/api/members', membersRoutes);
app.use('/api/stats', statsRoutes);

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
