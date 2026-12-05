import { Book, Chapter, books as fallbackBooks } from '../data';

export const ASSETS_BASE_URL = 'https://assets.bluefairly.com';
const NGN_TO_USD_DISPLAY_RATE = 1500;

export type UploadAssetType =
  | 'cover'
  | 'chapter-thumb'
  | 'chapter-icon'
  | 'chapter-inline'
  | 'book-pdf';

export interface ApiChapterPayload {
  id?: number | string;
  book_id?: number | string;
  chapter_number: number;
  title: string;
  content_html: string;
  thumbnail_r2_key?: string | null;
  thumbnail_url?: string | null;
  icon_r2_key?: string | null;
  icon_url?: string | null;
  is_free_preview: boolean;
}

export interface ApiBookPayload {
  id: number | string;
  slug: string;
  title: string;
  author: string;
  synopsis: string;
  cover_r2_key?: string | null;
  cover_url?: string | null;
  pdf_r2_key?: string | null;
  has_pdf?: boolean;
  price_ngn: number;
  is_premium: boolean;
  category: string;
  published_at?: string | null;
  chapters: ApiChapterPayload[];
}

export interface AdminBookInput {
  slug: string;
  title: string;
  author: string;
  synopsis: string;
  cover_r2_key: string | null;
  pdf_r2_key: string | null;
  price_ngn: number;
  is_premium: boolean;
  category: string;
  published_at?: string | null;
  chapters: {
    chapter_number: number;
    title: string;
    content_html: string;
    thumbnail_r2_key: string | null;
    icon_r2_key: string | null;
    is_free_preview: boolean;
  }[];
}

export interface UploadAssetResult {
  key: string;
  url: string;
  bucket: 'public' | 'private';
  isPreviewFallback?: boolean;
}

export interface PaymentInitializeResult {
  authorization_url?: string;
  access_code?: string;
  reference: string;
  amount_ngn?: number;
  purchase_type: 'book' | 'subscription';
  book_id?: string | number | null;
  isPreviewFallback?: boolean;
}

export interface PaymentVerifyResult {
  verified: boolean;
  status: string;
  reference: string;
  customer_email?: string;
  book_id?: string | number | null;
  book_title?: string | null;
  amount_ngn?: number;
  purchase_type?: 'book' | 'subscription';
  download_token?: string | null;
  download_url?: string | null;
  email_sent?: boolean;
}

const COVER_PALETTES: Array<{ color: string; accentText?: string }> = [
  { color: 'from-[#E6D5C3] to-[#C29E7C]' },
  { color: 'from-[#2A231E] to-[#120E0C]', accentText: 'text-amber-100' },
  { color: 'from-[#F0D9D5] to-[#D48C86]' },
  { color: 'from-[#222B3D] to-[#0F1523]', accentText: 'text-slate-100' },
];

export function slugifyTitle(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function isSafeHttpUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

/**
 * Safely converts chapter HTML into plain paragraphs separated by blank lines
 * without using DOM innerHTML parsing or dangerouslySetInnerHTML.
 */
export function htmlToPlainParagraphs(html: string | null | undefined): string {
  if (!html) return '';
  const withoutScripts = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');

  const withBreaks = withoutScripts
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\/\s*(p|div|h[1-6]|li|blockquote|section|article)\s*>/gi, '\n\n')
    .replace(/<[^>]+>/g, '');

  const decoded = withBreaks
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");

  return decoded
    .split(/\n{2,}/)
    .map((segment) => segment.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n\n');
}

export function plainTextToHtml(text: string): string {
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      const escaped = p
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      return `<p>${escaped}</p>`;
    })
    .join('\n');
}

function mapApiChapterToChapter(apiChapter: ApiChapterPayload, idx: number): Chapter {
  const num = Number(apiChapter.chapter_number || idx + 1);
  return {
    id: Number.isFinite(Number(apiChapter.id)) ? Number(apiChapter.id) : num,
    chapterNumber: num,
    title: apiChapter.title,
    isFree: Boolean(apiChapter.is_free_preview),
    content: htmlToPlainParagraphs(apiChapter.content_html),
    contentHtml: apiChapter.content_html ?? '',
    thumbnailR2Key: apiChapter.thumbnail_r2_key ?? null,
    thumbnailUrl: isSafeHttpUrl(apiChapter.thumbnail_url) ?? null,
    iconR2Key: apiChapter.icon_r2_key ?? null,
    iconUrl: isSafeHttpUrl(apiChapter.icon_url) ?? null,
  };
}

export function mapApiBookToBook(apiBook: ApiBookPayload, index = 0): Book {
  const palette = COVER_PALETTES[index % COVER_PALETTES.length];
  const priceNgn = Number(apiBook.price_ngn ?? 0);
  const displayUsd =
    priceNgn > 0 ? Number((priceNgn / NGN_TO_USD_DISPLAY_RATE).toFixed(2)) : 0;

  const sortedChapters = [...(apiBook.chapters || [])]
    .sort((a, b) => Number(a.chapter_number) - Number(b.chapter_number))
    .map(mapApiChapterToChapter);

  return {
    id: String(apiBook.id),
    slug: apiBook.slug,
    title: apiBook.title,
    author: apiBook.author,
    genre: apiBook.category || 'Fiction',
    color: palette.color,
    accentText: palette.accentText,
    coverImage: isSafeHttpUrl(apiBook.cover_url) ?? '',
    coverR2Key: apiBook.cover_r2_key ?? null,
    pdfR2Key: apiBook.pdf_r2_key ?? null,
    hasPdf: Boolean(apiBook.has_pdf ?? apiBook.pdf_r2_key),
    price: displayUsd,
    priceNgn,
    isPremium: Boolean(apiBook.is_premium),
    publishedAt: apiBook.published_at ?? null,
    description: apiBook.synopsis || '',
    chapters: sortedChapters,
    delay: index * 0.08,
  };
}

export function getFallbackBooksWithSlugs(): Book[] {
  return fallbackBooks.map((book) => ({
    ...book,
    slug: book.slug || slugifyTitle(book.title),
    priceNgn: book.priceNgn ?? Math.round(book.price * NGN_TO_USD_DISPLAY_RATE),
    isPremium: book.isPremium ?? true,
    chapters: book.chapters.map((ch, idx) => ({
      ...ch,
      chapterNumber: ch.chapterNumber ?? idx + 1,
      contentHtml: ch.contentHtml ?? plainTextToHtml(ch.content),
    })),
  }));
}

async function parseJsonIfAvailable<T>(response: Response): Promise<T | null> {
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return null;
  }
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

/**
 * Detects whether an API response indicates Vite preview mode without Cloudflare Pages Functions
 * (e.g., HTML index fallback, 404 from Vite dev server, or 503 missing binding).
 */
function isCloudflareBackendUnavailable(response: Response, parsedJson: unknown): boolean {
  if (parsedJson === null && (response.status === 200 || response.status === 404)) {
    return true;
  }
  if (response.status === 404 && parsedJson === null) {
    return true;
  }
  if (response.status === 503) {
    return true;
  }
  return false;
}

export async function fetchBooks(): Promise<{ books: Book[]; isPreviewFallback: boolean }> {
  try {
    const res = await fetch('/api/books', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    const data = await parseJsonIfAvailable<{ books?: ApiBookPayload[] }>(res);
    if (isCloudflareBackendUnavailable(res, data) || !res.ok || !data?.books) {
      return { books: getFallbackBooksWithSlugs(), isPreviewFallback: true };
    }

    if (data.books.length === 0) {
      return { books: getFallbackBooksWithSlugs(), isPreviewFallback: false };
    }

    return {
      books: data.books.map((book, idx) => mapApiBookToBook(book, idx)),
      isPreviewFallback: false,
    };
  } catch {
    return { books: getFallbackBooksWithSlugs(), isPreviewFallback: true };
  }
}

export async function fetchBookBySlug(slug: string): Promise<Book | null> {
  const cleanSlug = slugifyTitle(slug);
  if (!cleanSlug) return null;

  try {
    const res = await fetch(`/api/books/${encodeURIComponent(cleanSlug)}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const data = await parseJsonIfAvailable<{ book?: ApiBookPayload }>(res);
    if (!isCloudflareBackendUnavailable(res, data) && res.ok && data?.book) {
      return mapApiBookToBook(data.book, 0);
    }
  } catch {
    // Fall back to mock catalog below
  }

  return getFallbackBooksWithSlugs().find((b) => b.slug === cleanSlug) ?? null;
}

export async function adminFetchBooks(
  adminSecret: string
): Promise<{ books: Book[]; isPreviewFallback: boolean }> {
  const res = await fetch('/api/admin/books', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${adminSecret}`,
      Accept: 'application/json',
    },
  });

  const data = await parseJsonIfAvailable<{ books?: ApiBookPayload[]; error?: string }>(res);

  if (isCloudflareBackendUnavailable(res, data)) {
    return { books: getFallbackBooksWithSlugs(), isPreviewFallback: true };
  }

  if (res.status === 401 || res.status === 403) {
    throw new Error(data?.error || 'Invalid Admin Secret.');
  }

  if (!res.ok || !data?.books) {
    throw new Error(data?.error || 'Failed to load books from Cloudflare D1.');
  }

  return {
    books: data.books.map((book, idx) => mapApiBookToBook(book, idx)),
    isPreviewFallback: false,
  };
}

export async function adminUploadAsset(
  adminSecret: string,
  params: {
    file: File;
    bookSlug: string;
    assetType: UploadAssetType;
    chapterNumber?: number;
  }
): Promise<UploadAssetResult> {
  const slug = slugifyTitle(params.bookSlug);
  if (!slug) {
    throw new Error('Please enter a valid book slug before uploading assets.');
  }

  const formData = new FormData();
  formData.append('file', params.file);
  formData.append('bookSlug', slug);
  formData.append('assetType', params.assetType);
  if (params.chapterNumber !== undefined) {
    formData.append('chapterNumber', String(params.chapterNumber));
  }

  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${adminSecret}`,
    },
    body: formData,
  });

  const data = await parseJsonIfAvailable<UploadAssetResult & { error?: string }>(res);

  if (isCloudflareBackendUnavailable(res, data)) {
    const ext = (params.file.name.split('.').pop() || 'png').toLowerCase();
    const padded = String(params.chapterNumber ?? 1).padStart(2, '0');
    let previewKey = `books/${slug}/cover.${ext}`;
    if (params.assetType === 'chapter-thumb') {
      previewKey = `books/${slug}/chapters/ch${padded}-thumb.${ext}`;
    } else if (params.assetType === 'chapter-icon') {
      previewKey = `books/${slug}/chapters/ch${padded}-icon.${ext}`;
    } else if (params.assetType === 'chapter-inline') {
      previewKey = `books/${slug}/chapters/ch${padded}-${Date.now()}.${ext}`;
    } else if (params.assetType === 'book-pdf') {
      previewKey = `books/${slug}/full-book.pdf`;
    }

    return {
      key: previewKey,
      url: `${ASSETS_BASE_URL}/${previewKey}`,
      bucket: params.assetType === 'book-pdf' ? 'private' : 'public',
      isPreviewFallback: true,
    };
  }

  if (!res.ok || !data?.key) {
    throw new Error(data?.error || 'Upload failed.');
  }

  return data;
}

export async function adminCreateBook(
  adminSecret: string,
  payload: AdminBookInput
): Promise<{ book: Book; isPreviewFallback: boolean }> {
  const res = await fetch('/api/admin/books', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${adminSecret}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await parseJsonIfAvailable<{ book?: ApiBookPayload; error?: string }>(res);

  if (isCloudflareBackendUnavailable(res, data)) {
    const localBook = mapApiBookToBook(
      {
        id: `preview-${Date.now()}`,
        slug: slugifyTitle(payload.slug || payload.title),
        title: payload.title,
        author: payload.author,
        synopsis: payload.synopsis,
        cover_r2_key: payload.cover_r2_key,
        cover_url: payload.cover_r2_key ? `${ASSETS_BASE_URL}/${payload.cover_r2_key}` : null,
        pdf_r2_key: payload.pdf_r2_key,
        has_pdf: Boolean(payload.pdf_r2_key),
        price_ngn: payload.price_ngn,
        is_premium: payload.is_premium,
        category: payload.category,
        published_at: payload.published_at ?? new Date().toISOString(),
        chapters: payload.chapters.map((ch) => ({
          ...ch,
          thumbnail_url: ch.thumbnail_r2_key ? `${ASSETS_BASE_URL}/${ch.thumbnail_r2_key}` : null,
          icon_url: ch.icon_r2_key ? `${ASSETS_BASE_URL}/${ch.icon_r2_key}` : null,
        })),
      },
      0
    );
    return { book: localBook, isPreviewFallback: true };
  }

  if (!res.ok || !data?.book) {
    throw new Error(data?.error || 'Failed to create book.');
  }

  return { book: mapApiBookToBook(data.book, 0), isPreviewFallback: false };
}

export async function adminUpdateBook(
  adminSecret: string,
  bookId: string | number,
  payload: AdminBookInput
): Promise<{ book: Book; isPreviewFallback: boolean }> {
  const res = await fetch(`/api/admin/books/${encodeURIComponent(String(bookId))}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${adminSecret}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await parseJsonIfAvailable<{ book?: ApiBookPayload; error?: string }>(res);

  if (isCloudflareBackendUnavailable(res, data)) {
    const localBook = mapApiBookToBook(
      {
        id: bookId,
        slug: slugifyTitle(payload.slug || payload.title),
        title: payload.title,
        author: payload.author,
        synopsis: payload.synopsis,
        cover_r2_key: payload.cover_r2_key,
        cover_url: payload.cover_r2_key ? `${ASSETS_BASE_URL}/${payload.cover_r2_key}` : null,
        pdf_r2_key: payload.pdf_r2_key,
        has_pdf: Boolean(payload.pdf_r2_key),
        price_ngn: payload.price_ngn,
        is_premium: payload.is_premium,
        category: payload.category,
        published_at: payload.published_at ?? new Date().toISOString(),
        chapters: payload.chapters.map((ch) => ({
          ...ch,
          thumbnail_url: ch.thumbnail_r2_key ? `${ASSETS_BASE_URL}/${ch.thumbnail_r2_key}` : null,
          icon_url: ch.icon_r2_key ? `${ASSETS_BASE_URL}/${ch.icon_r2_key}` : null,
        })),
      },
      0
    );
    return { book: localBook, isPreviewFallback: true };
  }

  if (!res.ok || !data?.book) {
    throw new Error(data?.error || 'Failed to update book.');
  }

  return { book: mapApiBookToBook(data.book, 0), isPreviewFallback: false };
}

export async function initializePayment(params: {
  email: string;
  purchaseType: 'book' | 'subscription';
  bookId?: string | number;
  bookSlug?: string;
}): Promise<PaymentInitializeResult> {
  const callbackUrl = `${window.location.origin}/?payment=verify`;

  try {
    const res = await fetch('/api/payments/initialize', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        email: params.email,
        purchaseType: params.purchaseType,
        bookId: params.bookId,
        bookSlug: params.bookSlug,
        callbackUrl,
      }),
    });

    const data = await parseJsonIfAvailable<PaymentInitializeResult & { error?: string }>(res);
    if (isCloudflareBackendUnavailable(res, data)) {
      return {
        reference: `PREVIEW-${Date.now()}`,
        purchase_type: params.purchaseType,
        book_id: params.bookId ?? null,
        isPreviewFallback: true,
      };
    }

    if (!res.ok || !data?.reference) {
      throw new Error(data?.error || 'Unable to initialize Paystack payment.');
    }

    return data;
  } catch (err) {
    if (err instanceof TypeError) {
      return {
        reference: `PREVIEW-${Date.now()}`,
        purchase_type: params.purchaseType,
        book_id: params.bookId ?? null,
        isPreviewFallback: true,
      };
    }
    throw err;
  }
}

export async function verifyPayment(reference: string): Promise<PaymentVerifyResult | null> {
  if (!reference.trim()) return null;

  try {
    const res = await fetch(
      `/api/payments/verify?reference=${encodeURIComponent(reference.trim())}`,
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
      }
    );

    const data = await parseJsonIfAvailable<PaymentVerifyResult>(res);
    if (isCloudflareBackendUnavailable(res, data) || !data) {
      return null;
    }

    return data;
  } catch {
    return null;
  }
}

export function getDownloadUrl(token: string): string {
  return `/api/download/${encodeURIComponent(token)}`;
}
