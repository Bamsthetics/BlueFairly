/**
 * Minimal, strictly typed Cloudflare Pages Functions interfaces.
 * Defined locally so the project compiles cleanly alongside browser DOM libs.
 */

export interface D1Meta {
  changed_db?: boolean;
  changes?: number;
  duration?: number;
  last_row_id?: number;
  rows_read?: number;
  rows_written?: number;
  size_after?: number;
}

export interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta: D1Meta;
  error?: string;
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  run<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = Record<string, unknown>>(
    statements: D1PreparedStatement[]
  ): Promise<D1Result<T>[]>;
}

export interface R2HTTPMetadata {
  contentType?: string;
  contentLanguage?: string;
  contentDisposition?: string;
  contentEncoding?: string;
  cacheControl?: string;
  cacheExpiry?: Date;
}

export interface R2PutOptions {
  httpMetadata?: R2HTTPMetadata | Headers;
  customMetadata?: Record<string, string>;
}

export interface R2Object {
  key: string;
  version: string;
  size: number;
  etag: string;
  httpEtag: string;
  uploaded: Date;
  httpMetadata?: R2HTTPMetadata;
  customMetadata?: Record<string, string>;
  writeHttpMetadata(headers: Headers): void;
}

export interface R2ObjectBody extends R2Object {
  body: ReadableStream<Uint8Array>;
  bodyUsed: boolean;
  arrayBuffer(): Promise<ArrayBuffer>;
  text(): Promise<string>;
}

export interface R2Bucket {
  get(key: string): Promise<R2ObjectBody | null>;
  head(key: string): Promise<R2Object | null>;
  put(
    key: string,
    value: ReadableStream<Uint8Array> | ArrayBuffer | ArrayBufferView | string | Blob,
    options?: R2PutOptions
  ): Promise<R2Object | null>;
  delete(keys: string | string[]): Promise<void>;
}

export interface Env {
  DB: D1Database;
  ASSETS_BUCKET: R2Bucket;
  PRIVATE_BUCKET: R2Bucket;
  ADMIN_SECRET: string;
  PAYSTACK_SECRET_KEY: string;
  BREVO_API_KEY: string;
  BREVO_SENDER_EMAIL?: string;
  BREVO_SENDER_NAME?: string;
  APP_URL?: string;
}

export interface PagesContext<
  Params extends Record<string, string> = Record<string, string>
> {
  request: Request;
  env: Env;
  params: Params;
  waitUntil(promise: Promise<unknown>): void;
  next(input?: Request | string, init?: RequestInit): Promise<Response>;
  data: Record<string, unknown>;
}

export type PagesHandler<
  Params extends Record<string, string> = Record<string, string>
> = (context: PagesContext<Params>) => Response | Promise<Response>;

export interface BookRow {
  id: string;
  slug: string;
  title: string;
  author: string;
  synopsis: string;
  cover_r2_key: string;
  pdf_r2_key: string;
  price_ngn: number;
  is_premium: number;
  category: string;
  published_at: string;
}

export interface ChapterRow {
  id: string;
  book_id: string;
  chapter_number: number;
  title: string;
  content_html: string;
  is_free_preview: number;
}

export interface OrderRow {
  id: string;
  reference: string;
  customer_email: string;
  book_id: string;
  amount_ngn: number;
  status: string;
  download_token: string | null;
  created_at: string;
}
