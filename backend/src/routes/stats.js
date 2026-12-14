import { Router } from 'express';
import pool, { poolError } from '../db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { getTodayIST } from '../utils/date.js';

const router = Router();

router.get('/', requireAuth, requireAdmin, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ message: poolError || 'Database is not configured' });
  }

  const today = getTodayIST();

  try {
    const [[bookRows], [loanStats], [dueRows]] = await Promise.all([
      pool.execute('SELECT COUNT(*) AS total_books FROM books WHERE is_active = TRUE'),
      pool.execute(
        `SELECT
           COUNT(*) AS books_out,
           COALESCE(SUM(CASE WHEN due_date < ? THEN 1 ELSE 0 END), 0) AS overdue_count
         FROM loans
         WHERE return_date IS NULL`,
        [today]
      ),
      pool.execute(
        `SELECT
           l.id,
           u.name AS member_name,
           u.email AS member_email,
           b.title AS book_title,
           l.due_date,
           (l.due_date < ?) AS is_overdue
         FROM loans l
         JOIN users u ON u.id = l.user_id
         JOIN books b ON b.id = l.book_id
         WHERE l.return_date IS NULL
         ORDER BY l.due_date ASC, l.id ASC
         LIMIT 20`,
        [today]
      ),
    ]);

    return res.json({
      total_books: Number(bookRows[0]?.total_books ?? 0),
      books_out: Number(loanStats[0]?.books_out ?? 0),
      overdue_count: Number(loanStats[0]?.overdue_count ?? 0),
      due_loans: dueRows.map((row) => ({
        ...row,
        is_overdue: Boolean(row.is_overdue),
      })),
      today,
    });
  } catch {
    return res.status(500).json({ message: 'Failed to load dashboard stats' });
  }
});

export default router;
