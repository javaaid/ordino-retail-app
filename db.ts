import Database from 'better-sqlite3';
import path from 'path';

const db = new Database('pos.db');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    category_id INTEGER,
    price REAL,
    unit TEXT,
    image TEXT,
    barcode TEXT UNIQUE,
    stock REAL,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );

  CREATE TABLE IF NOT EXISTS sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    total REAL,
    vat REAL,
    payment_method TEXT,
    invoice_number TEXT UNIQUE
  );

  CREATE TABLE IF NOT EXISTS sale_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sale_id INTEGER,
    product_id INTEGER,
    quantity REAL,
    price REAL,
    FOREIGN KEY (sale_id) REFERENCES sales(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT UNIQUE,
    email TEXT,
    category TEXT DEFAULT 'Individual', -- 'Individual', 'Business'
    vat_number TEXT,
    national_id TEXT,
    building_number TEXT,
    street_name TEXT,
    district TEXT,
    city TEXT,
    postal_code TEXT,
    is_tax_exempt INTEGER DEFAULT 0,
    loyalty_points REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    pin_code TEXT UNIQUE,
    role TEXT NOT NULL, -- 'admin', 'manager', 'cashier'
    full_name TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS branches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    building_number TEXT,
    street_name TEXT,
    district TEXT,
    city TEXT,
    postal_code TEXT,
    cr_number TEXT,
    phone TEXT,
    email TEXT,
    is_active INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS expense_categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL
  );

  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER,
    amount REAL NOT NULL,
    description TEXT,
    date DATETIME DEFAULT CURRENT_TIMESTAMP,
    payment_method TEXT,
    reference_number TEXT,
    FOREIGN KEY (category_id) REFERENCES expense_categories(id)
  );
`);

try {
  db.exec('ALTER TABLE sales ADD COLUMN discount REAL DEFAULT 0;');
} catch (e) { /* ignore if exists */ }

try {
  db.exec("ALTER TABLE sales ADD COLUMN customer TEXT DEFAULT 'Walk-in Customer';");
} catch (e) { /* ignore if exists */ }

try {
  db.exec('ALTER TABLE products ADD COLUMN critical_threshold REAL DEFAULT 10;');
} catch (e) { /* ignore if exists */ }

try {
  db.exec('ALTER TABLE products ADD COLUMN is_active INTEGER DEFAULT 1;');
} catch (e) { /* ignore if exists */ }

try {
  db.exec('ALTER TABLE products ADD COLUMN is_service INTEGER DEFAULT 0;');
} catch (e) { /* ignore if exists */ }

try {
  db.exec('ALTER TABLE products ADD COLUMN expiry_date TEXT;');
} catch (e) { /* ignore if exists */ }

try {
  db.exec('ALTER TABLE products ADD COLUMN vat_rate REAL DEFAULT 15.0;');
} catch (e) { /* ignore if exists */ }

try {
  db.exec('ALTER TABLE products ADD COLUMN cost_price REAL DEFAULT 0;');
} catch (e) { /* ignore if exists */ }

try {
  db.exec('ALTER TABLE products ADD COLUMN markup REAL DEFAULT 0;');
} catch (e) { /* ignore if exists */ }

try {
  db.exec('ALTER TABLE products ADD COLUMN age_restriction INTEGER DEFAULT 0;');
} catch (e) { /* ignore if exists */ }

try {
  db.exec('ALTER TABLE users ADD COLUMN pin_code TEXT UNIQUE;');
} catch (e) { /* ignore if exists */ }

// Seed initial data if empty
const productCount = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };
if (productCount.count === 0) {
  const insertCategory = db.prepare('INSERT INTO categories (name) VALUES (?)');
  const freshId = insertCategory.run('Fresh Produce').lastInsertRowid;
  const packagedId = insertCategory.run('Packaged Goods').lastInsertRowid;

  const insertProduct = db.prepare('INSERT INTO products (name, category_id, price, unit, image, barcode, stock) VALUES (?, ?, ?, ?, ?, ?, ?)');
  insertProduct.run('Apple Red', freshId, 5.50, 'kg', 'https://picsum.photos/seed/apple/200', '1001', 50);
  insertProduct.run('Banana', freshId, 3.25, 'kg', 'https://picsum.photos/seed/banana/200', '1002', 100);
  insertProduct.run('Milk 1L', packagedId, 6.00, 'pcs', 'https://picsum.photos/seed/milk/200', '1003', 24);
  insertProduct.run('Bread', packagedId, 1.50, 'pcs', 'https://picsum.photos/seed/bread/200', '1004', 30);

  const insertSetting = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)');
  insertSetting.run('seller_name', 'My Superstore');
  insertSetting.run('vat_number', '312345678900003');
  insertSetting.run('cloud_enabled', 'false');
  insertSetting.run('auto_sync', 'true');
}

const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
if (userCount.count === 0) {
  const insertUser = db.prepare('INSERT INTO users (username, password, pin_code, role, full_name) VALUES (?, ?, ?, ?, ?)');
  insertUser.run('admin', 'admin123', '1234', 'admin', 'System Administrator');
} else {
  // Ensure admin has a PIN if it was created before the PIN feature
  db.prepare("UPDATE users SET pin_code = '1234' WHERE username = 'admin' AND (pin_code IS NULL OR pin_code = '')").run();
}

export default db;
