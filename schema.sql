-- BlueFairly Cloudflare D1 Schema Reference
-- Database: bluefairly-db (id: a37d256c-80e1-410e-b72f-373a8799654d)

CREATE TABLE IF NOT EXISTS books (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  synopsis TEXT NOT NULL DEFAULT '',
  cover_r2_key TEXT NOT NULL DEFAULT '',
  pdf_r2_key TEXT NOT NULL DEFAULT '',
  price_ngn INTEGER NOT NULL DEFAULT 0,
  is_premium INTEGER NOT NULL DEFAULT 1,
  category TEXT NOT NULL DEFAULT 'General',
  published_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS chapters (
  id TEXT PRIMARY KEY,
  book_id TEXT NOT NULL,
  chapter_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  content_html TEXT NOT NULL DEFAULT '',
  is_free_preview INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  UNIQUE (book_id, chapter_number)
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  customer_email TEXT NOT NULL,
  book_id TEXT NOT NULL,
  amount_ngn INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  download_token TEXT UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_books_slug ON books(slug);
CREATE INDEX IF NOT EXISTS idx_books_category ON books(category);
CREATE INDEX IF NOT EXISTS idx_chapters_book_order ON chapters(book_id, chapter_number);
CREATE INDEX IF NOT EXISTS idx_orders_reference ON orders(reference);
CREATE INDEX IF NOT EXISTS idx_orders_download_token ON orders(download_token);
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(customer_email);
