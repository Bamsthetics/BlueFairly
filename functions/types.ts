export interface D1Meta {
  duration?: number;
  changes?: number;
  last_row_id?: number;
  rows_read?: number;
  rows_written?: number;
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
  batch<T = Record<string, unknown>>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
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
  httpMetadata?: R2HTTPMetadata;
  customMetadata?: Record<string, string>;
}

export interface R2Object {
  key: string;
  version: string;
  size: number;
  etag: string;
  httpEtag: string;
  httpMetadata?: R2HTTPMetadata;
  customMetadata?: Record<string, string>;
}

export interface R2ObjectBody extends R2Object {
  body: ReadableStream<Uint8Array>;
  arrayBuffer(): Promise<ArrayBuffer>;
  text(): Promise<string>;
}

export interface R2Bucket {
  get(key: string): Promise<R2ObjectBody | null>;
  put(
    key: string,
    value: ReadableStream<Uint8Array> | ArrayBuffer | ArrayBufferView | string | Blob,
    options?: R2PutOptions
  ): Promise<R2Object | null>;
  delete(keys: string | string[]): Promise<void>;
  head(key: string): Promise<R2Object | null>;
}

export interface Env {
  DB: D1Database;
  ASSETS_BUCKET: R2Bucket;
  PRIVATE_BUCKET: R2Bucket;
  ADMIN_SECRET?: string;
  PAYSTACK_SECRET_KEY?: string;
  BREVO_API_KEY?: string;
  BREVO_SENDER_EMAIL?: string;
  BREVO_SENDER_NAME?: string;
  APP_URL?: string;
  SUBSCRIPTION_PRICE_NGN?: string;
}

export interface CfIncomingRequestProperties {
  country?: string;
  continent?: string;
  city?: string;
  region?: string;
  timezone?: string;
}

export type CfRequest = Request & {
  cf?: CfIncomingRequestProperties;
};

export interface EventContext<
  TEnv = Env,
  P extends string = string,
  Data = Record<string, unknown>
> {
  request: CfRequest;
  env: TEnv;
  params: Record<P, string | string[]>;
  waitUntil(promise: Promise<unknown>): void;
  next(input?: Request | string, init?: RequestInit): Promise<Response>;
  data: Data;
}

export type PagesFunction<
  TEnv = Env,
  P extends string = string,
  Data = Record<string, unknown>
> = (context: EventContext<TEnv, P, Data>) => Response | Promise<Response>;

export interface GenreRow {
  id: number | string;
  name: string;
  slug: string;
  description: string | null;
}

export interface BookRow {
  id: number | string;
  slug: string;
  title: string;
  author: string;
  synopsis: string | null;
  cover_r2_key: string | null;
  pdf_r2_key: string | null;
  price_ngn: number;
  is_premium: number;
  category: string | null;
  genres_json?: string | null;
  published_at: string | null;
}

export interface ChapterRow {
  id: number | string;
  book_id: number | string;
  chapter_number: number;
  title: string;
  content_html: string | null;
  thumbnail_r2_key: string | null;
  icon_r2_key: string | null;
  is_free_preview: number;
}

export interface OrderRow {
  id: number | string;
  reference: string;
  customer_email: string;
  book_id: number | string | null;
  amount_ngn: number;
  status: string;
  download_token: string | null;
  created_at: string | null;
}
