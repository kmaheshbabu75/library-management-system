import jwt from 'jsonwebtoken';
import pool, { poolError } from '../db.js';

export const COOKIE_NAME = 'token';

export function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  };
}

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not set in backend/.env');
  }
  return secret;
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;

  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex === -1) continue;
    const key = part.slice(0, eqIndex).trim();
    const rawValue = part.slice(eqIndex + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(rawValue);
    } catch {
      cookies[key] = rawValue;
    }
  }
  return cookies;
}

export async function requireAuth(req, res, next) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ message: 'Please log in' });
  }

  let payload;
  try {
    payload = jwt.verify(token, getJwtSecret());
  } catch (err) {
    if (err.message.includes('JWT_SECRET')) {
      return res.status(500).json({ message: err.message });
    }
    return res.status(401).json({ message: 'Please log in' });
  }

  if (!pool) {
    return res.status(500).json({ message: poolError || 'Database is not configured' });
  }

  try {
    const [rows] = await pool.execute(
      'SELECT id, name, email, role FROM users WHERE id = ?',
      [payload.userId]
    );
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Please log in' });
    }
    req.user = rows[0];
    return next();
  } catch {
    return res.status(500).json({ message: 'Could not verify session' });
  }
}

export async function requireAdmin(req, res, next) {
  if (!req.user?.id) {
    return res.status(401).json({ message: 'Please log in' });
  }
  if (!pool) {
    return res.status(500).json({ message: poolError || 'Database is not configured' });
  }

  try {
    const [rows] = await pool.execute('SELECT role FROM users WHERE id = ?', [req.user.id]);
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Please log in' });
    }
    if (rows[0].role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed' });
    }
    return next();
  } catch {
    return res.status(500).json({ message: 'Could not check permissions' });
  }
}
