// scripts/create-admin.js
// run: node --env-file=.env scripts/create-admin.js
import bcrypt from 'bcrypt';
import mysql from 'mysql2/promise';

const { ADMIN_EMAIL, ADMIN_PASSWORD, DATABASE_URL } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD');

const db = await mysql.createConnection(DATABASE_URL);
const hash = await bcrypt.hash(ADMIN_PASSWORD, 12);
await db.execute(
  "INSERT INTO users (name, email, password_hash, role) VALUES ('Librarian', ?, ?, 'admin')",
  [ADMIN_EMAIL.trim().toLowerCase(), hash]
);
await db.end();
console.log('Admin created');
