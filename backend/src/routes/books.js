import { Router } from 'express';
import pool, { poolError } from '../db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

function parsePositiveInt(value) {
  if (typeof value === 'boolean' || value === null || value === undefined) return null;
  const str = String(value).trim();
  if (!/^\d+$/.test(str)) return null;
  const num = Number(str);
  return Number.isSafeInteger(num) && num >= 1 ? num : null;
}

function parseNonNegativeNumber(value, max) {
  if (typeof value === 'boolean' || value === null || value === undefined) return null;
  const str = String(value).trim();
  if (!str) return null;
  const num = Number(str);
  if (!Number.isFinite(num) || num < 0 || num > max) return null;
  return Math.round(num * 100) / 100;
}

function validateBookInput(body = {}) {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const author = typeof body.author === 'string' ? body.author.trim() : '';
  const rawIsbn = typeof body.isbn === 'string' ? body.isbn.trim() : '';
  const isbn = rawIsbn || null;

  if (!title || title.length > 200) {
    return { error: 'Title is required (max 200 characters)' };
  }
  if (!author || author.length > 150) {
    return { error: 'Author is required (max 150 characters)' };
  }
  if (isbn && isbn.length > 20) {
    return { error: 'ISBN cannot be longer than 20 characters' };
  }

  const categoryId = parsePositiveInt(body.category_id);
  if (!categoryId) {
    return { error: 'Please select a valid category' };
  }

  const price = parseNonNegativeNumber(body.price, 999999.99);
  if (price === null) {
    return { error: 'Price must be a valid number 0 or higher' };
  }

  const rentPerDay = parseNonNegativeNumber(body.rent_per_day, 9999.99);
  if (rentPerDay === null) {
    return { error: 'Rent per day must be a valid number 0 or higher' };
  }

  const totalCopies = parsePositiveInt(body.total_copies);
  if (!totalCopies) {
    return { error: 'Total copies must be a whole number of at least 1' };
  }

  return {
    data: {
      title,
      author,
      isbn,
      categoryId,
      price,
      rentPerDay,
      totalCopies,
    },
  };
}

async function fetchBookById(connOrPool, id) {
  const [rows] = await connOrPool.execute(
    `SELECT b.*, c.name AS category
     FROM books b
     JOIN categories c ON c.id = b.category_id
     WHERE b.id = ? AND b.is_active = TRUE`,
    [id]
  );
  return rows[0] || null;
}

router.get('/', requireAuth, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ message: poolError || 'Database is not configured' });
  }

  const rawSearch = String(req.query.q ?? req.query.search ?? '').trim();

  try {
    if (!rawSearch) {
      const [rows] = await pool.execute(
        `SELECT b.*, c.name AS category
         FROM books b
         JOIN categories c ON c.id = b.category_id
         WHERE b.is_active = TRUE
         ORDER BY b.id ASC`
      );
      return res.json({ books: rows });
    }

    const escaped = rawSearch.replace(/[\\%_]/g, '\\$&');
    const pattern = `%${escaped}%`;
    const [rows] = await pool.execute(
      `SELECT b.*, c.name AS category
       FROM books b
       JOIN categories c ON c.id = b.category_id
       WHERE b.is_active = TRUE AND (b.title LIKE ? OR b.author LIKE ?)
       ORDER BY b.id ASC`,
      [pattern, pattern]
    );
    return res.json({ books: rows });
  } catch {
    return res.status(500).json({ message: 'Failed to load books' });
  }
});

router.post('/', requireAuth, requireAdmin, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ message: poolError || 'Database is not configured' });
  }

  const { error, data } = validateBookInput(req.body);
  if (error) {
    return res.status(400).json({ message: error });
  }

  try {
    const [catRows] = await pool.execute('SELECT id FROM categories WHERE id = ?', [
      data.categoryId,
    ]);
    if (catRows.length === 0) {
      return res.status(400).json({ message: 'Selected category does not exist' });
    }

    const [result] = await pool.execute(
      `INSERT INTO books (title, author, isbn, category_id, price, rent_per_day, total_copies, available_copies)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.title,
        data.author,
        data.isbn,
        data.categoryId,
        data.price,
        data.rentPerDay,
        data.totalCopies,
        data.totalCopies,
      ]
    );

    const book = await fetchBookById(pool, result.insertId);
    return res.status(201).json({ message: 'Book added', book });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'A book with this ISBN already exists' });
    }
    return res.status(500).json({ message: 'Failed to add book' });
  }
});

router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ message: poolError || 'Database is not configured' });
  }

  const bookId = parsePositiveInt(req.params.id);
  if (!bookId) {
    return res.status(400).json({ message: 'Invalid book ID' });
  }

  const { error, data } = validateBookInput(req.body);
  if (error) {
    return res.status(400).json({ message: error });
  }

  let conn;
  try {
    const [catRows] = await pool.execute('SELECT id FROM categories WHERE id = ?', [
      data.categoryId,
    ]);
    if (catRows.length === 0) {
      return res.status(400).json({ message: 'Selected category does not exist' });
    }

    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [existingRows] = await conn.execute(
      'SELECT id, total_copies, available_copies FROM books WHERE id = ? AND is_active = TRUE FOR UPDATE',
      [bookId]
    );
    if (existingRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Book not found' });
    }

    const existing = existingRows[0];
    const copiesOut = existing.total_copies - existing.available_copies;
    if (data.totalCopies < copiesOut) {
      await conn.rollback();
      return res.status(400).json({
        message: `Total copies cannot be less than copies currently out (${copiesOut})`,
      });
    }

    // Keep available_copies before total_copies so the delta uses the old total_copies.
    await conn.execute(
      `UPDATE books
       SET title = ?, author = ?, isbn = ?, category_id = ?, price = ?, rent_per_day = ?,
           available_copies = available_copies + (? - total_copies),
           total_copies = ?
       WHERE id = ? AND is_active = TRUE`,
      [
        data.title,
        data.author,
        data.isbn,
        data.categoryId,
        data.price,
        data.rentPerDay,
        data.totalCopies,
        data.totalCopies,
        bookId,
      ]
    );

    await conn.commit();
    const book = await fetchBookById(pool, bookId);
    return res.json({ message: 'Book updated', book });
  } catch (err) {
    if (conn) {
      await conn.rollback().catch(() => {});
    }
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'A book with this ISBN already exists' });
    }
    return res.status(500).json({ message: 'Failed to update book' });
  } finally {
    if (conn) conn.release();
  }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  if (!pool) {
    return res.status(500).json({ message: poolError || 'Database is not configured' });
  }

  const bookId = parsePositiveInt(req.params.id);
  if (!bookId) {
    return res.status(400).json({ message: 'Invalid book ID' });
  }

  try {
    const [result] = await pool.execute(
      'UPDATE books SET is_active = FALSE WHERE id = ? AND is_active = TRUE AND available_copies = total_copies',
      [bookId]
    );

    if (result.affectedRows === 1) {
      return res.json({ message: 'Book deleted' });
    }

    const [rows] = await pool.execute(
      'SELECT id, total_copies, available_copies FROM books WHERE id = ? AND is_active = TRUE',
      [bookId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const copiesOut = rows[0].total_copies - rows[0].available_copies;
    return res.status(409).json({
      message: `Cannot delete book while ${copiesOut} ${copiesOut === 1 ? 'copy is' : 'copies are'} issued`,
    });
  } catch {
    return res.status(500).json({ message: 'Failed to delete book' });
  }
});

export default router;
