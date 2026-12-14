import mysql from 'mysql2/promise';
import { buildMysqlOptions } from './utils/mysqlOptions.js';

let pool = null;
let poolError = null;

if (!process.env.DATABASE_URL) {
  poolError = 'DATABASE_URL is not set. Copy backend/.env.example to backend/.env and add your MySQL URL.';
} else {
  try {
    pool = mysql.createPool({
      ...buildMysqlOptions(process.env.DATABASE_URL),
      dateStrings: true,
      waitForConnections: true,
      connectionLimit: 10,
    });
  } catch (err) {
    poolError = `Invalid DATABASE_URL: ${err.message}`;
  }
}

export { poolError };
export default pool;
