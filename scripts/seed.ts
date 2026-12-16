import Database from 'better-sqlite3';

const db = new Database('arat.db');
db.exec(`
  CREATE TABLE IF NOT EXISTS customers (id TEXT PRIMARY KEY, name_bn TEXT NOT NULL, name_en TEXT, phone TEXT NOT NULL, total_billed INTEGER DEFAULT 0, total_paid INTEGER DEFAULT 0, due INTEGER DEFAULT 0);
  CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, name_bn TEXT NOT NULL, name_en TEXT, category_bn TEXT, category_en TEXT, stock INTEGER DEFAULT 0, rate INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS transactions (id TEXT PRIMARY KEY, memo_no INTEGER, type TEXT NOT NULL, date TEXT, customer_id TEXT, product_id TEXT, qty INTEGER, rate INTEGER, total INTEGER, paid INTEGER, due INTEGER, cum_due INTEGER);
`);
db.prepare('INSERT INTO products (id, name_bn, name_en, category_bn, category_en, stock, rate) VALUES (?,?,?,?,?,?,?)').run('p1','মিনিকেট চাল (৫০ কেজি বস্তা)','Miniket Rice','চাল','Rice',120,3450);
db.prepare('INSERT INTO products (id, name_bn, name_en, category_bn, category_en, stock, rate) VALUES (?,?,?,?,?,?,?)').run('p2','নাজিরশাইল চাল (৫০ কেজি বস্তা)','Nazirshail Rice','চাল','Rice',85,3700);
db.prepare('INSERT INTO customers (id, name_bn, name_en, phone, total_billed, total_paid, due) VALUES (?,?,?,?,?,?,?)').run('c1','মা স্টোর','Maa Store','01712345678',85500,73000,12500);
db.prepare('INSERT INTO customers (id, name_bn, name_en, phone, total_billed, total_paid, due) VALUES (?,?,?,?,?,?,?)').run('c2','বিসমিল্লাহ জেনারেল স্টোর','Bismillah General Store','01819876543',142000,114000,28000);
console.log('Seeded!');
db.close();
