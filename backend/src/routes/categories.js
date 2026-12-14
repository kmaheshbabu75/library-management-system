import { Router } from 'express';
import pool, { poolError } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ message: poolError || 'Database is not configured' });
  }

  try {
    const [rows] = await pool.execute('SELECT id, name FROM categories ORDER BY id ASC');
    return res.json({ categories: rows });
  } catch {
    return res.status(500).json({ message: 'Failed to load categories' });
  }
});

export default router;
