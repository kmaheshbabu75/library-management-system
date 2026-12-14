import { Router } from 'express';
import pool, { poolError } from '../db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, requireAdmin, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ message: poolError || 'Database is not configured' });
  }

  try {
    const [rows] = await pool.execute(
      'SELECT id, name, email, role, created_at FROM users ORDER BY id ASC'
    );
    return res.json({ members: rows });
  } catch {
    return res.status(500).json({ message: 'Failed to load members' });
  }
});

export default router;
