const Database = require('better-sqlite3');
const path = require('path');

// Crear o abrir base de datos
const dbPath = path.join(__dirname, 'splitpay.db');
const db = new Database(dbPath);

// Habilitar foreign keys
db.pragma('foreign_keys = ON');

// Crear tablas inmediatamente
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price INTEGER NOT NULL,
    splits TEXT NOT NULL,
    created_at TEXT NOT NULL
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    payment_hash TEXT UNIQUE NOT NULL,
    invoice TEXT NOT NULL,
    amount INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    splits TEXT NOT NULL,
    created_at TEXT NOT NULL,
    paid_at TEXT,
    FOREIGN KEY (product_id) REFERENCES products(id)
  )
`);

function initDB() {
  console.log('✅ Base de datos inicializada');
}

// Productos
const productQueries = {
  getAll: db.prepare('SELECT * FROM products ORDER BY created_at DESC'),
  getById: db.prepare('SELECT * FROM products WHERE id = ?'),
  create: db.prepare(
    'INSERT INTO products (name, price, splits, created_at) VALUES (?, ?, ?, ?)'
  ),
  delete: db.prepare('DELETE FROM products WHERE id = ?'),
};

// Pagos
const paymentQueries = {
  getAll: db.prepare('SELECT * FROM payments ORDER BY created_at DESC'),
  getById: db.prepare('SELECT * FROM payments WHERE id = ?'),
  getByHash: db.prepare('SELECT * FROM payments WHERE payment_hash = ?'),
  create: db.prepare(
    'INSERT INTO payments (product_id, payment_hash, invoice, amount, status, splits, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ),
  updateStatus: db.prepare(
    'UPDATE payments SET status = ?, paid_at = ? WHERE payment_hash = ?'
  ),
  delete: db.prepare('DELETE FROM payments WHERE id = ?'),
};

module.exports = {
  db,
  initDB,
  productQueries,
  paymentQueries,
};
