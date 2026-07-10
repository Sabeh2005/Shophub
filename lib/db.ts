import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data.db');

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initTables();
    seedDatabase();
  }
  return db;
}

export function queryAll<T = Record<string, unknown>>(sql: string, ...params: unknown[]): T[] {
  return getDb().prepare(sql).all(...params) as T[];
}

export function queryOne<T = Record<string, unknown>>(sql: string, ...params: unknown[]): T | undefined {
  return getDb().prepare(sql).get(...params) as T | undefined;
}

export function parseProductRow(p: Record<string, unknown>) {
  return {
    ...p,
    images: JSON.parse((p.images as string) || '[]'),
    tags: JSON.parse((p.tags as string) || '[]'),
    specifications: p.specifications ? JSON.parse(p.specifications as string) : undefined,
    inStock: Boolean(p.inStock),
    featured: Boolean(p.featured),
  };
}

export function parseOrderRow(o: Record<string, unknown>) {
  return { ...o, shippingAddress: JSON.parse(o.shippingAddress as string) };
}

function initTables() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      avatar TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price REAL NOT NULL,
      comparePrice REAL,
      images TEXT NOT NULL DEFAULT '[]',
      category TEXT NOT NULL,
      tags TEXT NOT NULL DEFAULT '[]',
      vendorId TEXT NOT NULL,
      vendorName TEXT NOT NULL,
      rating REAL NOT NULL DEFAULT 0,
      reviewCount INTEGER NOT NULL DEFAULT 0,
      inStock INTEGER NOT NULL DEFAULT 1,
      quantity INTEGER NOT NULL DEFAULT 0,
      featured INTEGER NOT NULL DEFAULT 0,
      specifications TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      userName TEXT NOT NULL,
      userEmail TEXT NOT NULL,
      total REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      shippingAddress TEXT NOT NULL,
      paymentMethod TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      orderId TEXT NOT NULL,
      productId TEXT NOT NULL,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      image TEXT NOT NULL,
      vendorId TEXT NOT NULL,
      vendorName TEXT NOT NULL,
      FOREIGN KEY (orderId) REFERENCES orders(id)
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      productId TEXT NOT NULL,
      userId TEXT NOT NULL,
      userName TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL,
      image TEXT NOT NULL,
      description TEXT NOT NULL
    );
  `);
}

export function seedDatabase() {
  const db = getDb();

  const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number };
  if (userCount.c > 0) return;

  const insertUser = db.prepare('INSERT INTO users (id, name, email, password, role, createdAt) VALUES (?, ?, ?, ?, ?, ?)');
  insertUser.run('u-1', 'Admin User', 'admin@shop.com', 'admin123', 'admin', '2025-01-01');
  insertUser.run('u-2', 'Vendor One', 'vendor1@shop.com', 'vendor123', 'vendor', '2025-01-02');
  insertUser.run('u-3', 'Vendor Two', 'vendor2@shop.com', 'vendor123', 'vendor', '2025-01-03');
  insertUser.run('u-4', 'John Doe', 'john@example.com', 'customer123', 'customer', '2025-01-04');
  insertUser.run('u-5', 'Jane Smith', 'jane@example.com', 'customer123', 'customer', '2025-01-05');

  const insertCat = db.prepare('INSERT INTO categories (id, name, slug, image, description) VALUES (?, ?, ?, ?, ?)');
  insertCat.run('cat-1', 'Electronics', 'electronics', 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400', 'Latest gadgets and devices');
  insertCat.run('cat-2', 'Fashion', 'fashion', 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400', 'Trendy clothing and accessories');
  insertCat.run('cat-3', 'Home & Living', 'home-living', 'https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=400', 'Furniture and home decor');
  insertCat.run('cat-4', 'Beauty', 'beauty', 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400', 'Skincare and cosmetics');
  insertCat.run('cat-5', 'Sports', 'sports', 'https://images.unsplash.com/photo-1461896836934-bd45ba8fcf9b?w=400', 'Sports equipment and apparel');
  insertCat.run('cat-6', 'Books', 'books', 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400', 'Books and educational materials');

  const insertProd = db.prepare('INSERT INTO products (id, name, description, price, comparePrice, images, category, tags, vendorId, vendorName, rating, reviewCount, inStock, quantity, featured, specifications, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  insertProd.run('p-1', 'Wireless Noise-Cancelling Headphones', 'Premium wireless headphones with active noise cancellation, 30-hour battery life, and crystal-clear audio.', 299.99, 349.99, JSON.stringify(['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600', 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600']), 'Electronics', JSON.stringify(['wireless', 'audio', 'headphones']), 'u-2', 'Vendor One', 4.8, 234, 1, 50, 1, JSON.stringify([{ label: 'Battery Life', value: '30 hours' }, { label: 'Connectivity', value: 'Bluetooth 5.3' }, { label: 'Weight', value: '250g' }]), '2025-06-01');
  insertProd.run('p-2', 'Smart Watch Pro', 'Advanced smartwatch with health monitoring, GPS tracking, and 7-day battery life.', 449.99, 499.99, JSON.stringify(['https://images.unsplash.com/photo-1546868871-af0de0ae72f2?w=600', 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600']), 'Electronics', JSON.stringify(['wearable', 'smartwatch', 'fitness']), 'u-2', 'Vendor One', 4.6, 189, 1, 30, 1, JSON.stringify([{ label: 'Display', value: '1.4" AMOLED' }, { label: 'Battery', value: '7 days' }, { label: 'Water Rating', value: 'IP68' }]), '2025-06-05');
  insertProd.run('p-3', 'Premium Leather Jacket', 'Handcrafted genuine leather jacket with modern fit. Features YKK zippers and quilted lining.', 599.99, 799.99, JSON.stringify(['https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600', 'https://images.unsplash.com/photo-1520975954732-35dd22299614?w=600']), 'Fashion', JSON.stringify(['leather', 'jacket', 'premium']), 'u-3', 'Vendor Two', 4.7, 156, 1, 20, 1, JSON.stringify([{ label: 'Material', value: 'Genuine Leather' }, { label: 'Fit', value: 'Modern' }, { label: 'Care', value: 'Dry Clean Only' }]), '2025-06-10');
  insertProd.run('p-4', '4K Ultra HD Monitor 32"', 'Professional-grade 32-inch 4K monitor with HDR600, 99% sRGB, USB-C hub.', 799.99, null, JSON.stringify(['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600', 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600']), 'Electronics', JSON.stringify(['monitor', '4k', 'professional']), 'u-2', 'Vendor One', 4.9, 312, 1, 15, 1, JSON.stringify([{ label: 'Resolution', value: '3840x2160' }, { label: 'Refresh Rate', value: '144Hz' }, { label: 'Panel Type', value: 'IPS' }]), '2025-06-15');
  insertProd.run('p-5', 'Organic Skincare Set', 'Complete skincare routine with cleanser, serum, moisturizer, and sunscreen.', 89.99, 119.99, JSON.stringify(['https://images.unsplash.com/photo-1570194065650-d99fb4ee31c6?w=600', 'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=600']), 'Beauty', JSON.stringify(['skincare', 'organic', 'set']), 'u-3', 'Vendor Two', 4.5, 423, 1, 100, 0, null, '2025-06-20');
  insertProd.run('p-6', 'Minimalist Desk Lamp', 'LED desk lamp with wireless charging, adjustable color temperature, and touch controls.', 79.99, 99.99, JSON.stringify(['https://images.unsplash.com/photo-1507473885765-e6ed057ab6fe?w=600', 'https://images.unsplash.com/photo-1534105615257-0f57238f1aa5?w=600']), 'Home & Living', JSON.stringify(['lamp', 'minimalist', 'led']), 'u-2', 'Vendor One', 4.3, 89, 1, 75, 0, null, '2025-06-25');
  insertProd.run('p-7', 'Running Shoes Ultra', 'Lightweight performance running shoes with carbon fiber plate and responsive cushioning.', 189.99, 229.99, JSON.stringify(['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600', 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600']), 'Sports', JSON.stringify(['running', 'shoes', 'performance']), 'u-3', 'Vendor Two', 4.7, 567, 1, 40, 1, null, '2025-07-01');
  insertProd.run('p-8', 'Smart Home Hub', 'Central control hub for all your smart home devices. Compatible with Alexa, Google Home, and Apple HomeKit.', 129.99, null, JSON.stringify(['https://images.unsplash.com/photo-1558089687-f282ffcbc126?w=600', 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600']), 'Electronics', JSON.stringify(['smart-home', 'hub', 'iot']), 'u-2', 'Vendor One', 4.2, 134, 1, 60, 1, null, '2025-07-05');
  insertProd.run('p-9', 'Designer Sunglasses', 'Premium polarized sunglasses with titanium frame and UV400 protection.', 249.99, 299.99, JSON.stringify(['https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600', 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600']), 'Fashion', JSON.stringify(['sunglasses', 'designer', 'polarized']), 'u-3', 'Vendor Two', 4.4, 78, 1, 25, 0, null, '2025-07-10');
  insertProd.run('p-10', 'Yoga Mat Premium', 'Non-slip yoga mat with alignment lines. Eco-friendly TPE material with carrying strap.', 49.99, null, JSON.stringify(['https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600', 'https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?w=600']), 'Sports', JSON.stringify(['yoga', 'fitness', 'mat']), 'u-3', 'Vendor Two', 4.6, 345, 1, 150, 0, null, '2025-07-15');
  insertProd.run('p-11', 'Mechanical Keyboard RGB', 'Hot-swappable mechanical keyboard with per-key RGB, PBT keycaps, and gasket mount.', 169.99, 199.99, JSON.stringify(['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600', 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=600']), 'Electronics', JSON.stringify(['keyboard', 'mechanical', 'gaming']), 'u-2', 'Vendor One', 4.8, 234, 1, 35, 1, null, '2025-07-20');
  insertProd.run('p-12', 'Cashmere Throw Blanket', 'Luxurious cashmere blend throw blanket. Ultra-soft, lightweight, and perfect for any season.', 129.99, 169.99, JSON.stringify(['https://images.unsplash.com/photo-1540653767492-d33e0e3fcd1c?w=600']), 'Home & Living', JSON.stringify(['blanket', 'cashmere', 'luxury']), 'u-3', 'Vendor Two', 4.9, 67, 1, 30, 0, null, '2025-07-25');

  const insertOrder = db.prepare('INSERT INTO orders (id, userId, userName, userEmail, total, status, shippingAddress, paymentMethod, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  insertOrder.run('ord-1', 'u-4', 'John Doe', 'john@example.com', 299.99, 'delivered', JSON.stringify({ street: '123 Main St', city: 'New York', state: 'NY', zip: '10001', country: 'US' }), 'Credit Card', '2025-08-01', '2025-08-05');
  insertOrder.run('ord-2', 'u-4', 'John Doe', 'john@example.com', 849.98, 'shipped', JSON.stringify({ street: '123 Main St', city: 'New York', state: 'NY', zip: '10001', country: 'US' }), 'PayPal', '2025-08-10', '2025-08-12');
  insertOrder.run('ord-3', 'u-5', 'Jane Smith', 'jane@example.com', 379.98, 'processing', JSON.stringify({ street: '456 Oak Ave', city: 'Los Angeles', state: 'CA', zip: '90001', country: 'US' }), 'Credit Card', '2025-08-15', '2025-08-15');

  const insertItem = db.prepare('INSERT INTO order_items (id, orderId, productId, name, price, quantity, image, vendorId, vendorName) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  insertItem.run('oi-1', 'ord-1', 'p-1', 'Wireless Noise-Cancelling Headphones', 299.99, 1, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600', 'u-2', 'Vendor One');
  insertItem.run('oi-2', 'ord-2', 'p-3', 'Premium Leather Jacket', 599.99, 1, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600', 'u-3', 'Vendor Two');
  insertItem.run('oi-3', 'ord-2', 'p-9', 'Designer Sunglasses', 249.99, 1, 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600', 'u-3', 'Vendor Two');
  insertItem.run('oi-4', 'ord-3', 'p-7', 'Running Shoes Ultra', 189.99, 2, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600', 'u-3', 'Vendor Two');

  const insertReview = db.prepare('INSERT INTO reviews (id, productId, userId, userName, rating, comment, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)');
  insertReview.run('rev-1', 'p-1', 'u-4', 'John Doe', 5, 'Amazing sound quality! The noise cancellation is incredible.', '2025-08-06');
  insertReview.run('rev-2', 'p-1', 'u-5', 'Jane Smith', 4, 'Great headphones, very comfortable for long sessions.', '2025-08-07');
  insertReview.run('rev-3', 'p-7', 'u-4', 'John Doe', 5, 'Best running shoes I have ever owned!', '2025-08-08');
}
