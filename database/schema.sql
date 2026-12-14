CREATE DATABASE IF NOT EXISTS library_db;
USE library_db;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('member','admin') NOT NULL DEFAULT 'member',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  author VARCHAR(150) NOT NULL,
  isbn VARCHAR(20) UNIQUE,
  category_id INT NOT NULL,
  price DECIMAL(8,2) NOT NULL,
  rent_per_day DECIMAL(6,2) NOT NULL DEFAULT 2.00,
  total_copies INT NOT NULL DEFAULT 1,
  available_copies INT NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id),
  CHECK (price >= 0 AND rent_per_day >= 0),
  CHECK (available_copies >= 0 AND available_copies <= total_copies)
);

CREATE TABLE loans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  book_id INT NOT NULL,
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  return_date DATE NULL,
  rent_per_day DECIMAL(6,2) NOT NULL,
  fine_per_day DECIMAL(6,2) NOT NULL,
  total_charge DECIMAL(8,2) NULL,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (book_id) REFERENCES books(id),
  INDEX idx_open_loans (return_date, due_date),
  CHECK (due_date >= issue_date),
  CHECK (return_date IS NULL OR return_date >= issue_date)
);

INSERT INTO categories (name) VALUES ('Computer Science'), ('Mathematics'), ('Fiction');
