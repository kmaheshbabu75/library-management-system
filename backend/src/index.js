import express from 'express';
import pool, { poolError } from './db.js';
import authRoutes from './routes/auth.js';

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

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
