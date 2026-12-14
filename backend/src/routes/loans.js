import { Router } from 'express';
import { FINE_PER_DAY, LOAN_DAYS } from '../config.js';
import pool, { poolError } from '../db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getTodayIST() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

function isValidDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

function parsePositiveInt(value) {
  if (typeof value === 'boolean' || value === null || value === undefined) return null;
  const str = String(value).trim();
  if (!/^\d+$/.test(str)) return null;
  const num = Number(str);
  return Number.isSafeInteger(num) && num >= 1 ? num : null;
}

async function fetchLoanById(connOrPool, loanId, today) {
  const [rows] = await connOrPool.execute(
    `SELECT
       l.id,
       l.user_id,
       l.book_id,
       u.name AS member_name,
       u.email AS member_email,
       b.title AS book_title,
       b.author AS book_author,
       l.issue_date,
       l.due_date,
       l.return_date,
       l.rent_per_day,
       l.fine_per_day,
       l.total_charge,
       (l.return_date IS NULL AND l.due_date < ?) AS is_overdue
     FROM loans l
     JOIN users u ON u.id = l.user_id
     JOIN books b ON b.id = l.book_id
     WHERE l.id = ?`,
    [today, loanId]
  );
  if (rows.length === 0) return null;
  return {
    ...rows[0],
    is_overdue: Boolean(rows[0].is_overdue),
  };
}

router.get('/', requireAuth, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ message: poolError || 'Database is not configured' });
  }

  const today = getTodayIST();
  const isAdmin = req.user.role === 'admin';

  try {
    const baseQuery = `
      SELECT
        l.id,
        l.user_id,
        l.book_id,
        u.name AS member_name,
        u.email AS member_email,
        b.title AS book_title,
        b.author AS book_author,
        l.issue_date,
        l.due_date,
        l.return_date,
        l.rent_per_day,
        l.fine_per_day,
        l.total_charge,
        (l.return_date IS NULL AND l.due_date < ?) AS is_overdue
      FROM loans l
      JOIN users u ON u.id = l.user_id
      JOIN books b ON b.id = l.book_id
    `;

    const [rows] = isAdmin
      ? await pool.execute(
          `${baseQuery} ORDER BY (l.return_date IS NULL) DESC, l.due_date ASC, l.id DESC`,
          [today]
        )
      : await pool.execute(
          `${baseQuery} WHERE l.user_id = ? ORDER BY (l.return_date IS NULL) DESC, l.due_date ASC, l.id DESC`,
          [today, req.user.id]
        );

    const loans = rows.map((row) => ({
      ...row,
      is_overdue: Boolean(row.is_overdue),
    }));

    return res.json({ loans, today });
  } catch {
    return res.status(500).json({ message: 'Failed to load loans' });
  }
});

router.post('/', requireAuth, requireAdmin, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ message: poolError || 'Database is not configured' });
  }

  const { member_email, book_id, issue_date } = req.body ?? {};
  const cleanEmail = typeof member_email === 'string' ? member_email.trim().toLowerCase() : '';
  const bookId = parsePositiveInt(book_id);
  const today = getTodayIST();
  const issueDate =
    issue_date === undefined || issue_date === null || String(issue_date).trim() === ''
      ? today
      : String(issue_date).trim();

  if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
    return res.status(400).json({ message: 'Please enter a valid member email' });
  }
  if (!bookId) {
    return res.status(400).json({ message: 'Please select a valid book' });
  }
  if (!isValidDateString(issueDate)) {
    return res.status(400).json({ message: 'Issue date must be a valid YYYY-MM-DD date' });
  }
  if (issueDate > today) {
    return res.status(400).json({ message: 'Issue date cannot be in the future' });
  }

  let conn;
  try {
    const [userRows] = await pool.execute(
      'SELECT id, name, email FROM users WHERE email = ?',
      [cleanEmail]
    );
    if (userRows.length === 0) {
      return res.status(404).json({ message: 'No member found with that email' });
    }
    const member = userRows[0];

    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [bookUpdate] = await conn.execute(
      'UPDATE books SET available_copies = available_copies - 1 WHERE id = ? AND available_copies > 0 AND is_active = TRUE',
      [bookId]
    );

    if (bookUpdate.affectedRows === 0) {
      await conn.rollback();
      const [bookRows] = await conn.execute(
        'SELECT id, is_active FROM books WHERE id = ?',
        [bookId]
      );
      if (bookRows.length === 0 || !bookRows[0].is_active) {
        return res.status(404).json({ message: 'Book not found' });
      }
      return res.status(409).json({ message: 'No copy available' });
    }

    const [existingLoan] = await conn.execute(
      'SELECT id FROM loans WHERE user_id = ? AND book_id = ? AND return_date IS NULL FOR UPDATE',
      [member.id, bookId]
    );

    if (existingLoan.length > 0) {
      await conn.rollback();
      return res.status(409).json({ message: 'Member already has this book' });
    }

    const [insertResult] = await conn.execute(
      `INSERT INTO loans (user_id, book_id, issue_date, due_date, rent_per_day, fine_per_day)
       SELECT ?, id, ?, DATE_ADD(?, INTERVAL ${LOAN_DAYS} DAY), rent_per_day, ?
       FROM books
       WHERE id = ?`,
      [member.id, issueDate, issueDate, FINE_PER_DAY, bookId]
    );

    await conn.commit();
    const loan = await fetchLoanById(pool, insertResult.insertId, today);
    return res.status(201).json({ message: 'Book issued', loan });
  } catch {
    if (conn) {
      await conn.rollback().catch(() => {});
    }
    return res.status(500).json({ message: 'Failed to issue book' });
  } finally {
    if (conn) conn.release();
  }
});

router.get('/:id/charge', requireAuth, requireAdmin, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ message: poolError || 'Database is not configured' });
  }

  const loanId = parsePositiveInt(req.params.id);
  if (!loanId) {
    return res.status(400).json({ message: 'Invalid loan ID' });
  }

  const today = getTodayIST();

  try {
    const [rows] = await pool.execute(
      `SELECT
         l.id,
         l.user_id,
         l.book_id,
         u.name AS member_name,
         u.email AS member_email,
         b.title AS book_title,
         l.issue_date,
         l.due_date,
         l.return_date,
         l.rent_per_day,
         l.fine_per_day,
         ? AS returning_date,
         GREATEST(DATEDIFF(?, l.issue_date), 1) AS days_kept,
         GREATEST(DATEDIFF(?, l.due_date), 0) AS late_days,
         GREATEST(DATEDIFF(?, l.issue_date), 1) * l.rent_per_day AS rent_amount,
         GREATEST(DATEDIFF(?, l.due_date), 0) * l.fine_per_day AS fine_amount,
         GREATEST(DATEDIFF(?, l.issue_date), 1) * l.rent_per_day
           + GREATEST(DATEDIFF(?, l.due_date), 0) * l.fine_per_day AS total_charge
       FROM loans l
       JOIN users u ON u.id = l.user_id
       JOIN books b ON b.id = l.book_id
       WHERE l.id = ?`,
      [today, today, today, today, today, today, today, loanId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Loan not found' });
    }

    const preview = rows[0];
    if (preview.return_date !== null) {
      return res.status(409).json({ message: 'This book has already been returned' });
    }
    if (today < preview.issue_date) {
      return res.status(400).json({ message: 'Return date cannot be before issue date' });
    }

    return res.json({ charge: preview });
  } catch {
    return res.status(500).json({ message: 'Failed to calculate return charges' });
  }
});

router.put('/:id/return', requireAuth, requireAdmin, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ message: poolError || 'Database is not configured' });
  }

  const loanId = parsePositiveInt(req.params.id);
  if (!loanId) {
    return res.status(400).json({ message: 'Invalid loan ID' });
  }

  const today = getTodayIST();
  let conn;

  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [loanRows] = await conn.execute(
      'SELECT id, issue_date, return_date FROM loans WHERE id = ? FOR UPDATE',
      [loanId]
    );
    if (loanRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Loan not found' });
    }
    if (loanRows[0].return_date !== null) {
      await conn.rollback();
      return res.status(409).json({ message: 'This book has already been returned' });
    }
    if (today < loanRows[0].issue_date) {
      await conn.rollback();
      return res.status(400).json({ message: 'Return date cannot be before issue date' });
    }

    const [loanUpdate] = await conn.execute(
      `UPDATE loans
       SET return_date = ?,
           total_charge = GREATEST(DATEDIFF(?, issue_date), 1) * rent_per_day
                        + GREATEST(DATEDIFF(?, due_date), 0) * fine_per_day
       WHERE id = ? AND return_date IS NULL`,
      [today, today, today, loanId]
    );

    if (loanUpdate.affectedRows === 0) {
      await conn.rollback();
      return res.status(409).json({ message: 'This book has already been returned' });
    }

    await conn.execute(
      'UPDATE books SET available_copies = available_copies + 1 WHERE id = (SELECT book_id FROM loans WHERE id = ?)',
      [loanId]
    );

    await conn.commit();
    const loan = await fetchLoanById(pool, loanId, today);
    return res.json({ message: 'Book returned', loan });
  } catch {
    if (conn) {
      await conn.rollback().catch(() => {});
    }
    return res.status(500).json({ message: 'Failed to return book' });
  } finally {
    if (conn) conn.release();
  }
});

export default router;
