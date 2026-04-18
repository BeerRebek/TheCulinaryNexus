const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

async function initializeDb() {
  const dbFile = process.env.NODE_ENV === 'test' ? ':memory:' : './database.sqlite';
  const db = await open({
    filename: dbFile,
    driver: sqlite3.Database
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS roles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role_id TEXT NOT NULL,
      is_active BOOLEAN DEFAULT 1,
      name TEXT,
      FOREIGN KEY (role_id) REFERENCES roles (id)
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      type TEXT NOT NULL,
      is_available BOOLEAN DEFAULT 1,
      FOREIGN KEY (category_id) REFERENCES categories (id)
    );

    CREATE TABLE IF NOT EXISTS tables (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      status TEXT DEFAULT 'vacant',
      capacity INTEGER NOT NULL,
      guests_count INTEGER DEFAULT 0,
      area TEXT DEFAULT 'Main Floor',
      pos_x REAL DEFAULT 0,
      pos_y REAL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS waitlist (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT,
      party_size INTEGER NOT NULL,
      quoted_time INTEGER NOT NULL,
      arrived_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS reservations (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT,
      time TEXT NOT NULL,
      party_size INTEGER NOT NULL,
      status TEXT DEFAULT 'upcoming',
      notes TEXT,
      table_id TEXT,
      FOREIGN KEY (table_id) REFERENCES tables (id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      display_id TEXT NOT NULL,
      order_type TEXT NOT NULL,
      status TEXT DEFAULT 'new',
      table_id TEXT,
      waiter_id TEXT,
      subtotal REAL DEFAULT 0,
      tax_total REAL DEFAULT 0,
      grand_total REAL DEFAULT 0,
      placed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      is_held BOOLEAN DEFAULT 0,
      is_priority BOOLEAN DEFAULT 0,
      cgst_total REAL DEFAULT 0,
      sgst_total REAL DEFAULT 0,
      FOREIGN KEY (table_id) REFERENCES tables(id),
      FOREIGN KEY (waiter_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      menu_item_id TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      notes TEXT,
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
    );
    CREATE TABLE IF NOT EXISTS settings (
      id TEXT PRIMARY KEY,
      currency_symbol TEXT DEFAULT '$',
      tax_rate REAL DEFAULT 10,
      low_stock_mode TEXT DEFAULT 'par-level',
      low_stock_percentage INTEGER DEFAULT 20,
      timezone TEXT DEFAULT 'UTC',
      gst_category TEXT DEFAULT 'Standalone (5%)',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS inventory_items (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      unit TEXT NOT NULL,
      quantity REAL NOT NULL DEFAULT 0,
      par_level REAL NOT NULL DEFAULT 0,
      unit_cost REAL NOT NULL DEFAULT 0,
      CHECK(quantity >= 0)
    );

    CREATE TABLE IF NOT EXISTS inventory_logs (
      id TEXT PRIMARY KEY,
      item_id TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('STOCK_IN', 'WASTAGE', 'CONSUMPTION', 'ADJUSTMENT')),
      qty REAL NOT NULL,
      note TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (item_id) REFERENCES inventory_items(id)
    );

    CREATE TABLE IF NOT EXISTS daily_summaries (
      date TEXT PRIMARY KEY,
      total_sales REAL DEFAULT 0,
      total_orders INTEGER DEFAULT 0,
      avg_order_value REAL DEFAULT 0
    );
  `);

  // Migrate existing schema gently
  try {
    await db.exec('ALTER TABLE orders ADD COLUMN cgst_total REAL DEFAULT 0');
    await db.exec('ALTER TABLE orders ADD COLUMN sgst_total REAL DEFAULT 0');
    await db.exec("ALTER TABLE settings ADD COLUMN gst_category TEXT DEFAULT 'Standalone (5%)'");
  } catch (e) {}

  try {
    await db.exec('ALTER TABLE tables ADD COLUMN pos_x REAL DEFAULT 0');
    await db.exec('ALTER TABLE tables ADD COLUMN pos_y REAL DEFAULT 0');
  } catch (e) {}

  console.log("Database & tables synced.");
  return db;
}

let dbInstance = null;

async function getDb() {
  if (!dbInstance) {
    dbInstance = await initializeDb();
  }
  return dbInstance;
}

module.exports = { getDb };
