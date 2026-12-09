import type { BookRow, ChapterRow, Env, PagesFunction } from '../../../types';
import {
  errorResponse,
  formatBookResponse,
  jsonResponse,
  normalizeGenresInput,
  parseGenresJson,
  requireAdminAuth,
  sanitizeSlug,
} from '../../../_lib/utils';
import { BookInput, insertChapters, normalizeChaptersInput } from './index';

function validateOptionalR2Key(key: unknown, fallback: string | null): string | null {
  if (key === undefined) return fallback;
  if (key === null || key === '') return null;
  if (typeof key !== 'string') return fallback;
  const trimmed = key.trim().replace(/^\/+/, '');
  if (!trimmed || trimmed.includes('..') || trimmed.includes('\\') || trimmed.length > 500) {
    return fallback;
  }
  return trimmed;
}

export const onRequestPut: PagesFunction<Env, 'id'> = async ({ request, env, params }) => {
  const authError = await requireAdminAuth(request, env);
  if (authError) return authError;

  if (!env.DB) {
    return errorResponse('Database binding is not configured.', 503);
  }

  const bookIdParam = typeof params.id === 'string' ? params.id.trim() : '';
  if (!bookIdParam || bookIdParam.length > 100) {
    return errorResponse('Invalid book ID.', 400);
  }

  let body: Partial<BookInput>;
  try {
    body = (await request.json()) as Partial<BookInput>;
  } catch {
    return errorResponse('Invalid JSON request body.', 400);
  }

  try {
    const existing = await env.DB.prepare(
      `SELECT id, slug, title, author, synopsis, cover_r2_key, pdf_r2_key, price_ngn, is_premium, category, genres_json, published_at
       FROM books
       WHERE id = ?
       LIMIT 1`
    )
      .bind(bookIdParam)
      .first<BookRow>();

    if (!existing) {
      return errorResponse('Book not found.', 404);
    }

    const title =
      typeof body.title === 'string' && body.title.trim() ? body.title.trim() : existing.title;
    const author =
      typeof body.author === 'string' && body.author.trim() ? body.author.trim() : existing.author;
    const slug =
      body.slug !== undefined ? sanitizeSlug(body.slug) : existing.slug;
    if (!slug) {
      return errorResponse('Invalid "slug".', 400);
    }

    if (slug !== existing.slug) {
      const collision = await env.DB.prepare(
        'SELECT id FROM books WHERE slug = ? AND id != ? LIMIT 1'
      )
        .bind(slug, existing.id)
        .first<{ id: number | string }>();
      if (collision) {
        return errorResponse(`Another book already uses slug "${slug}".`, 409);
      }
    }

    const priceNgn =
      body.price_ngn !== undefined ? Number(body.price_ngn) : Number(existing.price_ngn);
    if (!Number.isFinite(priceNgn) || priceNgn < 0) {
      return errorResponse('"price_ngn" must be a non-negative number.', 400);
    }

    const synopsis =
      body.synopsis !== undefined ? String(body.synopsis).trim() : (existing.synopsis ?? '');
    const incomingGenres = normalizeGenresInput(body.genres ?? body.genres_json);
    const resolvedGenres =
      incomingGenres !== null
        ? incomingGenres.length > 0
          ? incomingGenres
          : ['Fiction']
        : parseGenresJson(existing.genres_json, existing.category);
    const genresJson = JSON.stringify(resolvedGenres);
    const category =
      typeof body.category === 'string' && body.category.trim()
        ? body.category.trim()
        : resolvedGenres[0] || existing.category || 'Fiction';
    const coverKey = validateOptionalR2Key(body.cover_r2_key, existing.cover_r2_key);
    const pdfKey = validateOptionalR2Key(body.pdf_r2_key, existing.pdf_r2_key);
    const isPremium =
      body.is_premium !== undefined ? (body.is_premium ? 1 : 0) : Number(existing.is_premium);
    const publishedAt =
      body.published_at !== undefined
        ? body.published_at
          ? String(body.published_at).trim()
          : null
        : existing.published_at;

    let chaptersToReplace: ReturnType<typeof normalizeChaptersInput> | null = null;
    if (body.chapters !== undefined) {
      chaptersToReplace = normalizeChaptersInput(body.chapters);
      if ('error' in chaptersToReplace) {
        return errorResponse(chaptersToReplace.error, 400);
      }
    }

    await env.DB.prepare(
      `UPDATE books
       SET slug = ?, title = ?, author = ?, synopsis = ?, cover_r2_key = ?, pdf_r2_key = ?, price_ngn = ?, is_premium = ?, category = ?, genres_json = ?, published_at = ?
       WHERE id = ?`
    )
      .bind(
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
        publishedAt,
        existing.id
      )
      .run();

    if (chaptersToReplace && 'chapters' in chaptersToReplace) {
      await env.DB.prepare('DELETE FROM chapters WHERE book_id = ?').bind(existing.id).run();
      if (chaptersToReplace.chapters.length > 0) {
        await insertChapters(env.DB, existing.id, chaptersToReplace.chapters);
      }
    }

    const updatedBook = await env.DB.prepare(
      `SELECT id, slug, title, author, synopsis, cover_r2_key, pdf_r2_key, price_ngn, is_premium, category, genres_json, published_at
       FROM books
       WHERE id = ?
       LIMIT 1`
    )
      .bind(existing.id)
      .first<BookRow>();

    const chaptersResult = await env.DB.prepare(
      `SELECT id, book_id, chapter_number, title, content_html, thumbnail_r2_key, icon_r2_key, is_free_preview
       FROM chapters
       WHERE book_id = ?
       ORDER BY chapter_number ASC, id ASC`
    )
      .bind(existing.id)
      .all<ChapterRow>();

    if (!updatedBook) {
      return errorResponse('Book not found after update.', 404);
    }

    return jsonResponse({
      book: formatBookResponse(updatedBook, chaptersResult.results || []),
    });
  } catch (err) {
    console.error('Failed to update book:', err);
    return errorResponse('Failed to update book in database.', 500);
  }
};

export const onRequestDelete: PagesFunction<Env, 'id'> = async ({ request, env, params }) => {
  const authError = await requireAdminAuth(request, env);
  if (authError) return authError;

  if (!env.DB) {
    return errorResponse('Database binding is not configured.', 503);
  }

  const bookIdParam = typeof params.id === 'string' ? params.id.trim() : '';
  if (!bookIdParam || bookIdParam.length > 100) {
    return errorResponse('Invalid book ID.', 400);
  }

  try {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM chapters WHERE book_id = ?').bind(bookIdParam),
      env.DB.prepare('DELETE FROM books WHERE id = ?').bind(bookIdParam),
    ]);
    return jsonResponse({ deleted: true, id: bookIdParam });
  } catch (err) {
    console.error('Failed to delete book:', err);
    return errorResponse('Failed to delete book.', 500);
  }
};
