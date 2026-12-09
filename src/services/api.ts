import { Book, Chapter, Genre, SEEDED_GENRES, books as fallbackBooks } from '../data';

export const ASSETS_BASE_URL = 'https://assets.bluefairly.com';
const NGN_TO_USD_DISPLAY_RATE = 1500;
const DEFAULT_SUBSCRIPTION_NGN = 14500;
const DEFAULT_SUBSCRIPTION_USD = 9;

export type CurrencyCode = 'NGN' | 'USD';

export interface GeoPricing {
  country: string | null;
  continent: string | null;
  isAfrica: boolean;
  currency: CurrencyCode;
  subscriptionPriceNgn: number;
  subscriptionPriceUsd: number;
}

export interface ApiGenrePayload {
  id: number | string;
  name: string;
  slug: string;
  description?: string | null;
  book_count?: number;
}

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
  genres?: string[];
  genres_json?: string | null;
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
  genres: string[];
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

function parseBookGenresField(apiBook: ApiBookPayload): string[] {
  const seen = new Set<string>();
  const collected: string[] = [];

  const pushUnique = (val: unknown) => {
    if (typeof val !== 'string') return;
    const trimmed = val.trim();
    if (!trimmed) return;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      collected.push(trimmed);
    }
  };

  if (Array.isArray(apiBook.genres)) {
    apiBook.genres.forEach(pushUnique);
  }

  if (collected.length === 0 && typeof apiBook.genres_json === 'string' && apiBook.genres_json.trim()) {
    try {
      const parsed = JSON.parse(apiBook.genres_json);
      if (Array.isArray(parsed)) {
        parsed.forEach(pushUnique);
      }
    } catch {
      // Fall back to category
    }
  }

  if (collected.length === 0 && apiBook.category?.trim()) {
    pushUnique(apiBook.category);
  }

  return collected.length > 0 ? collected : ['Fiction'];
}

export function mapApiBookToBook(apiBook: ApiBookPayload, index = 0): Book {
  const palette = COVER_PALETTES[index % COVER_PALETTES.length];
  const priceNgn = Number(apiBook.price_ngn ?? 0);
  const displayUsd =
    priceNgn > 0 ? Number((priceNgn / NGN_TO_USD_DISPLAY_RATE).toFixed(2)) : 0;

  const sortedChapters = [...(apiBook.chapters || [])]
    .sort((a, b) => Number(a.chapter_number) - Number(b.chapter_number))
    .map(mapApiChapterToChapter);

  const genres = parseBookGenresField(apiBook);

  return {
    id: String(apiBook.id),
    slug: apiBook.slug,
    title: apiBook.title,
    author: apiBook.author,
    genre: apiBook.category || genres[0] || 'Fiction',
    genres,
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
    genres: book.genres && book.genres.length > 0 ? book.genres : [book.genre || 'Fiction'],
    priceNgn: book.priceNgn ?? Math.round(book.price * NGN_TO_USD_DISPLAY_RATE),
    isPremium: book.isPremium ?? true,
    chapters: book.chapters.map((ch, idx) => ({
      ...ch,
      chapterNumber: ch.chapterNumber ?? idx + 1,
      contentHtml: ch.contentHtml ?? plainTextToHtml(ch.content),
    })),
  }));
}

export function resolveBookGenreLabels(book: Book, catalogGenres: Genre[] = SEEDED_GENRES): string[] {
  const raw = book.genres && book.genres.length > 0 ? book.genres : [book.genre || 'Fiction'];
  const bySlug = new Map<string, string>();
  const byLower = new Map<string, string>();
  for (const g of catalogGenres) {
    bySlug.set(g.slug.toLowerCase(), g.name);
    byLower.set(g.name.toLowerCase(), g.name);
  }

  const seen = new Set<string>();
  const labels: string[] = [];
  for (const token of raw) {
    const clean = token.trim();
    if (!clean) continue;
    const lower = clean.toLowerCase();
    const resolved = byLower.get(lower) || bySlug.get(lower) || bySlug.get(slugifyTitle(clean)) || clean;
    const key = resolved.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      labels.push(resolved);
    }
  }
  return labels.length > 0 ? labels : ['Fiction'];
}

export function bookMatchesGenre(book: Book, selectedGenreNameOrSlug: string, catalogGenres: Genre[] = SEEDED_GENRES): boolean {
  if (!selectedGenreNameOrSlug || selectedGenreNameOrSlug === 'All') return true;
  const targetLower = selectedGenreNameOrSlug.trim().toLowerCase();
  const targetSlug = slugifyTitle(selectedGenreNameOrSlug);

  const labels = resolveBookGenreLabels(book, catalogGenres);
  for (const label of labels) {
    if (label.toLowerCase() === targetLower || slugifyTitle(label) === targetSlug) {
      return true;
    }
  }
  return false;
}

export function computeFallbackGenresWithCounts(bookList: Book[] = getFallbackBooksWithSlugs()): Genre[] {
  return [...SEEDED_GENRES]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((g) => ({
      ...g,
      bookCount: bookList.filter((b) => bookMatchesGenre(b, g.name, SEEDED_GENRES)).length,
    }));
}

export function getDefaultGeoPricing(): GeoPricing {
  let isAfrica = false;
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.startsWith('Africa/')) {
      isAfrica = true;
    }
  } catch {
    // Default to USD outside Africa if timezone cannot be read
  }

  return {
    country: isAfrica ? 'NG' : null,
    continent: isAfrica ? 'AF' : null,
    isAfrica,
    currency: isAfrica ? 'NGN' : 'USD',
    subscriptionPriceNgn: DEFAULT_SUBSCRIPTION_NGN,
    subscriptionPriceUsd: DEFAULT_SUBSCRIPTION_USD,
  };
}

export function formatBookPrice(book: Book, geo: GeoPricing): string {
  if (geo.currency === 'NGN') {
    const amountNgn = book.priceNgn && book.priceNgn > 0
      ? Math.round(book.priceNgn)
      : Math.round(book.price * NGN_TO_USD_DISPLAY_RATE);
    return `₦${amountNgn.toLocaleString('en-NG')}`;
  }
  const usd = Number.isFinite(book.price) ? book.price : 0;
  return `$${usd % 1 === 0 ? usd.toFixed(0) : usd.toFixed(2)}`;
}

export function formatSubscriptionPrice(geo: GeoPricing): string {
  if (geo.currency === 'NGN') {
    return `₦${Math.round(geo.subscriptionPriceNgn).toLocaleString('en-NG')}`;
  }
  return `$${geo.subscriptionPriceUsd}`;
}

export function formatFreePrice(geo: GeoPricing): string {
  return geo.currency === 'NGN' ? '₦0' : '$0';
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
        genres: payload.genres,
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
        genres: payload.genres,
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

export async function fetchGeoPricing(): Promise<GeoPricing> {
  const fallback = getDefaultGeoPricing();
  try {
    const res = await fetch('/api/geo', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const data = await parseJsonIfAvailable<Partial<GeoPricing>>(res);
    if (isCloudflareBackendUnavailable(res, data) || !res.ok || !data) {
      return fallback;
    }
    const isAfrica = Boolean(data.isAfrica);
    return {
      country: typeof data.country === 'string' ? data.country : fallback.country,
      continent: typeof data.continent === 'string' ? data.continent : fallback.continent,
      isAfrica,
      currency: data.currency === 'NGN' || data.currency === 'USD' ? data.currency : isAfrica ? 'NGN' : 'USD',
      subscriptionPriceNgn:
        typeof data.subscriptionPriceNgn === 'number' && data.subscriptionPriceNgn > 0
          ? data.subscriptionPriceNgn
          : DEFAULT_SUBSCRIPTION_NGN,
      subscriptionPriceUsd:
        typeof data.subscriptionPriceUsd === 'number' && data.subscriptionPriceUsd > 0
          ? data.subscriptionPriceUsd
          : DEFAULT_SUBSCRIPTION_USD,
    };
  } catch {
    return fallback;
  }
}

export async function fetchGenres(
  currentBooks?: Book[]
): Promise<{ genres: Genre[]; isPreviewFallback: boolean }> {
  try {
    const res = await fetch('/api/genres', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    const data = await parseJsonIfAvailable<{ genres?: ApiGenrePayload[] }>(res);
    if (isCloudflareBackendUnavailable(res, data) || !res.ok || !data?.genres) {
      return {
        genres: computeFallbackGenresWithCounts(currentBooks),
        isPreviewFallback: true,
      };
    }

    if (data.genres.length === 0) {
      return {
        genres: computeFallbackGenresWithCounts(currentBooks),
        isPreviewFallback: false,
      };
    }

    return {
      genres: data.genres.map((g) => ({
        id: String(g.id),
        name: g.name,
        slug: g.slug,
        description: g.description ?? '',
        bookCount: Number(g.book_count ?? 0),
      })),
      isPreviewFallback: false,
    };
  } catch {
    return {
      genres: computeFallbackGenresWithCounts(currentBooks),
      isPreviewFallback: true,
    };
  }
}

export async function adminCreateGenre(
  adminSecret: string,
  payload: { name: string; description?: string }
): Promise<{ genre: Genre; isPreviewFallback: boolean }> {
  const cleanName = payload.name.trim();
  const generatedSlug = slugifyTitle(cleanName);

  const res = await fetch('/api/admin/genres', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${adminSecret}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      name: cleanName,
      slug: generatedSlug,
      description: payload.description?.trim() ?? '',
    }),
  });

  const data = await parseJsonIfAvailable<{ genre?: ApiGenrePayload; error?: string }>(res);

  if (isCloudflareBackendUnavailable(res, data)) {
    return {
      genre: {
        id: `preview-genre-${Date.now()}`,
        name: cleanName,
        slug: generatedSlug,
        description: payload.description?.trim() ?? '',
        bookCount: 0,
      },
      isPreviewFallback: true,
    };
  }

  if (!res.ok || !data?.genre) {
    throw new Error(data?.error || 'Failed to create genre.');
  }

  return {
    genre: {
      id: String(data.genre.id),
      name: data.genre.name,
      slug: data.genre.slug,
      description: data.genre.description ?? '',
      bookCount: Number(data.genre.book_count ?? 0),
    },
    isPreviewFallback: false,
  };
}

export async function adminDeleteGenre(
  adminSecret: string,
  genreId: string | number
): Promise<{ deleted: boolean; isPreviewFallback: boolean }> {
  const res = await fetch(`/api/admin/genres/${encodeURIComponent(String(genreId))}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${adminSecret}`,
      Accept: 'application/json',
    },
  });

  const data = await parseJsonIfAvailable<{ deleted?: boolean; error?: string }>(res);

  if (isCloudflareBackendUnavailable(res, data)) {
    return { deleted: true, isPreviewFallback: true };
  }

  if (!res.ok) {
    throw new Error(data?.error || 'Failed to delete genre.');
  }

  return { deleted: Boolean(data?.deleted ?? true), isPreviewFallback: false };
}
