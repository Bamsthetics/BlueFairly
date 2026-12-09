import type { BookRow, ChapterRow, D1Database, Env, PagesFunction } from '../../../types';
import {
  errorResponse,
  formatBookResponse,
  jsonResponse,
  normalizeGenresInput,
  requireAdminAuth,
  sanitizeSlug,
} from '../../../_lib/utils';

export interface ChapterInput {
  chapter_number: number;
  title: string;
  content_html?: string;
  thumbnail_r2_key?: string | null;
  icon_r2_key?: string | null;
  is_free_preview?: boolean;
}

export interface BookInput {
  slug?: string;
  title: string;
  author: string;
  synopsis?: string;
  cover_r2_key?: string | null;
  pdf_r2_key?: string | null;
  price_ngn?: number;
  is_premium?: boolean;
  category?: string;
  genres?: string[];
  genres_json?: string | string[];
  published_at?: string | null;
  chapters?: ChapterInput[];
}

function validateR2Key(key: unknown): string | null {
  if (key === null || key === undefined || key === '') return null;
  if (typeof key !== 'string') return null;
  const trimmed = key.trim().replace(/^\/+/, '');
  if (!trimmed || trimmed.includes('..') || trimmed.includes('\\') || trimmed.length > 500) {
    return null;
  }
  return trimmed;
}

export function normalizeChaptersInput(raw: unknown): { chapters: ChapterInput[] } | { error: string } {
  if (raw === undefined) return { chapters: [] };
  if (!Array.isArray(raw)) return { error: '"chapters" must be an array.' };

  const chapters: ChapterInput[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i] as Record<string, unknown>;
    if (!item || typeof item !== 'object') {
      return { error: `Chapter at index ${i} must be an object.` };
    }
    const title = typeof item.title === 'string' ? item.title.trim() : '';
    if (!title || title.length > 300) {
      return { error: `Chapter at index ${i} requires a valid title.` };
    }
    const chapterNumber = Number(item.chapter_number ?? i + 1);
    if (!Number.isInteger(chapterNumber) || chapterNumber < 1 || chapterNumber > 9999) {
      return { error: `Chapter "${title}" has an invalid chapter_number.` };
    }
    chapters.push({
      chapter_number: chapterNumber,
      title,
      content_html: typeof item.content_html === 'string' ? item.content_html : '',
      thumbnail_r2_key: validateR2Key(item.thumbnail_r2_key),
      icon_r2_key: validateR2Key(item.icon_r2_key),
      is_free_preview: Boolean(item.is_free_preview),
    });
  }

  return { chapters };
}

export async function insertChapters(
  db: D1Database,
  bookId: number | string,
  chapters: ChapterInput[]
): Promise<void> {
  if (chapters.length === 0) return;

  const statements = chapters.map((ch) =>
    db
      .prepare(
        `INSERT INTO chapters (book_id, chapter_number, title, content_html, thumbnail_r2_key, icon_r2_key, is_free_preview)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        bookId,
        ch.chapter_number,
        ch.title,
        ch.content_html ?? '',
        ch.thumbnail_r2_key ?? null,
        ch.icon_r2_key ?? null,
        ch.is_free_preview ? 1 : 0
      )
  );

  try {
    await db.batch(statements);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('NOT NULL') && msg.includes('chapters.id')) {
      const statementsWithId = chapters.map((ch) =>
        db
          .prepare(
            `INSERT INTO chapters (id, book_id, chapter_number, title, content_html, thumbnail_r2_key, icon_r2_key, is_free_preview)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            crypto.randomUUID(),
            bookId,
            ch.chapter_number,
            ch.title,
            ch.content_html ?? '',
            ch.thumbnail_r2_key ?? null,
            ch.icon_r2_key ?? null,
            ch.is_free_preview ? 1 : 0
          )
      );
      await db.batch(statementsWithId);
      return;
    }
    throw err;
  }
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const authError = await requireAdminAuth(request, env);
  if (authError) return authError;

  if (!env.DB) {
    return errorResponse('Database binding is not configured.', 503);
  }

  try {
    const booksResult = await env.DB.prepare(
      `SELECT id, slug, title, author, synopsis, cover_r2_key, pdf_r2_key, price_ngn, is_premium, category, genres_json, published_at
       FROM books
       ORDER BY COALESCE(published_at, '') DESC, id ASC`
    ).all<BookRow>();

    const chaptersResult = await env.DB.prepare(
      `SELECT id, book_id, chapter_number, title, content_html, thumbnail_r2_key, icon_r2_key, is_free_preview
       FROM chapters
       ORDER BY chapter_number ASC, id ASC`
    ).all<ChapterRow>();

    const chaptersByBookId = new Map<string, ChapterRow[]>();
    for (const ch of chaptersResult.results || []) {
      const key = String(ch.book_id);
      const list = chaptersByBookId.get(key) || [];
      list.push(ch);
      chaptersByBookId.set(key, list);
    }

    const formatted = (booksResult.results || []).map((book) =>
      formatBookResponse(book, chaptersByBookId.get(String(book.id)) || [])
    );

    return jsonResponse({ books: formatted });
  } catch (err) {
    console.error('Admin GET books failed:', err);
    return errorResponse('Failed to load admin books.', 500);
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const authError = await requireAdminAuth(request, env);
  if (authError) return authError;

  if (!env.DB) {
    return errorResponse('Database binding is not configured.', 503);
  }

  let body: BookInput;
  try {
    body = (await request.json()) as BookInput;
  } catch {
    return errorResponse('Invalid JSON request body.', 400);
  }

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const author = typeof body.author === 'string' ? body.author.trim() : '';
  if (!title || title.length > 300) {
    return errorResponse('A valid book "title" is required.', 400);
  }
  if (!author || author.length > 200) {
    return errorResponse('A valid book "author" is required.', 400);
  }

  const slug = sanitizeSlug(body.slug || title);
  if (!slug) {
    return errorResponse('A valid "slug" is required.', 400);
  }

  const priceNgn = Number(body.price_ngn ?? 0);
  if (!Number.isFinite(priceNgn) || priceNgn < 0) {
    return errorResponse('"price_ngn" must be a non-negative number.', 400);
  }

  const synopsis = typeof body.synopsis === 'string' ? body.synopsis.trim() : '';
  const parsedGenres =
    normalizeGenresInput(body.genres ?? body.genres_json) ??
    (typeof body.category === 'string' && body.category.trim() ? [body.category.trim()] : ['Fiction']);
  const genresList = parsedGenres.length > 0 ? parsedGenres : ['Fiction'];
  const genresJson = JSON.stringify(genresList);
  const category =
    typeof body.category === 'string' && body.category.trim()
      ? body.category.trim()
      : genresList[0] || 'Fiction';
  const coverKey = validateR2Key(body.cover_r2_key);
  const pdfKey = validateR2Key(body.pdf_r2_key);
  const isPremium = body.is_premium ? 1 : 0;
  const publishedAt =
    typeof body.published_at === 'string' && body.published_at.trim()
      ? body.published_at.trim()
      : new Date().toISOString();

  const normalizedChapters = normalizeChaptersInput(body.chapters);
  if ('error' in normalizedChapters) {
    return errorResponse(normalizedChapters.error, 400);
  }

  try {
    const existing = await env.DB.prepare('SELECT id FROM books WHERE slug = ? LIMIT 1')
      .bind(slug)
      .first<{ id: number | string }>();

    if (existing) {
      return errorResponse(`A book with slug "${slug}" already exists.`, 409);
    }

    try {
      await env.DB.prepare(
        `INSERT INTO books (slug, title, author, synopsis, cover_r2_key, pdf_r2_key, price_ngn, is_premium, category, genres_json, published_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(slug, title, author, synopsis, coverKey, pdfKey, priceNgn, isPremium, category, genresJson, publishedAt)
        .run();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('NOT NULL') && msg.includes('books.id')) {
        await env.DB.prepare(
          `INSERT INTO books (id, slug, title, author, synopsis, cover_r2_key, pdf_r2_key, price_ngn, is_premium, category, genres_json, published_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(
            crypto.randomUUID(),
            slug,
            title,
            author,
            synopsis,
            coverKey,
            pdfKey,
            priceNgn,
            isPremium,
            category,
            genresJson,
            publishedAt
          )
          .run();
      } else {
        throw err;
      }
    }

    const createdBook = await env.DB.prepare(
      `SELECT id, slug, title, author, synopsis, cover_r2_key, pdf_r2_key, price_ngn, is_premium, category, genres_json, published_at
       FROM books
       WHERE slug = ?
       LIMIT 1`
    )
      .bind(slug)
      .first<BookRow>();

    if (!createdBook) {
      return errorResponse('Book was inserted but could not be retrieved.', 500);
    }

    if (normalizedChapters.chapters.length > 0) {
      await insertChapters(env.DB, createdBook.id, normalizedChapters.chapters);
    }

    const chaptersResult = await env.DB.prepare(
      `SELECT id, book_id, chapter_number, title, content_html, thumbnail_r2_key, icon_r2_key, is_free_preview
       FROM chapters
       WHERE book_id = ?
       ORDER BY chapter_number ASC, id ASC`
    )
      .bind(createdBook.id)
      .all<ChapterRow>();

    return jsonResponse(
      { book: formatBookResponse(createdBook, chaptersResult.results || []) },
      201
    );
  } catch (err) {
    console.error('Failed to create book:', err);
    return errorResponse('Failed to create book in database.', 500);
  }
};
