// scripts/seed-books.js
// run: node --env-file=.env scripts/seed-books.js
import mysql from 'mysql2/promise';
import { buildMysqlOptions } from '../src/utils/mysqlOptions.js';

const { DATABASE_URL } = process.env;
if (!DATABASE_URL) throw new Error('Set DATABASE_URL');

const seedBooks = [
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '9780132350884',
    category: 'Computer Science',
    price: 450,
    rent_per_day: 2,
    total_copies: 2,
  },
  {
    title: 'Introduction to Algorithms',
    author: 'Cormen et al.',
    isbn: '9780262046305',
    category: 'Computer Science',
    price: 900,
    rent_per_day: 3,
    total_copies: 3,
  },
  {
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    isbn: '9781449373320',
    category: 'Computer Science',
    price: 850,
    rent_per_day: 3,
    total_copies: 2,
  },
  {
    title: 'Discrete Mathematics',
    author: 'Kenneth H. Rosen',
    isbn: '9781259676512',
    category: 'Mathematics',
    price: 700,
    rent_per_day: 2,
    total_copies: 4,
  },
  {
    title: 'Linear Algebra Done Right',
    author: 'Sheldon Axler',
    isbn: '9783031410253',
    category: 'Mathematics',
    price: 650,
    rent_per_day: 2,
    total_copies: 2,
  },
  {
    title: 'How Not to Be Wrong',
    author: 'Jordan Ellenberg',
    isbn: '9780143127536',
    category: 'Mathematics',
    price: 420,
    rent_per_day: 2,
    total_copies: 3,
  },
  {
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    isbn: '9780062315007',
    category: 'Fiction',
    price: 350,
    rent_per_day: 2,
    total_copies: 2,
  },
  {
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    isbn: '9780060935467',
    category: 'Fiction',
    price: 380,
    rent_per_day: 2,
    total_copies: 3,
  },
];

const db = await mysql.createConnection(buildMysqlOptions(DATABASE_URL));

try {
  const [catRows] = await db.execute('SELECT id, name FROM categories');
  const categoryMap = new Map(catRows.map((row) => [row.name, row.id]));

  let inserted = 0;
  let skipped = 0;

  for (const book of seedBooks) {
    const categoryId = categoryMap.get(book.category);
    if (!categoryId) {
      throw new Error(`Missing category "${book.category}". Run database/schema.sql first.`);
    }

    const [existing] = await db.execute('SELECT id FROM books WHERE isbn = ?', [book.isbn]);
    if (existing.length > 0) {
      skipped += 1;
      continue;
    }

    await db.execute(
      `INSERT INTO books (title, author, isbn, category_id, price, rent_per_day, total_copies, available_copies)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        book.title,
        book.author,
        book.isbn,
        categoryId,
        book.price,
        book.rent_per_day,
        book.total_copies,
        book.total_copies,
      ]
    );
    inserted += 1;
  }

  console.log(`Seed complete: ${inserted} added, ${skipped} skipped`);
} finally {
  await db.end();
}
