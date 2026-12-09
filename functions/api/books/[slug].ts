import type { BookRow, ChapterRow, Env, PagesFunction } from '../../types';
import { errorResponse, formatBookResponse, jsonResponse, sanitizeSlug } from '../../_lib/utils';

export const onRequestGet: PagesFunction<Env, 'slug'> = async ({ env, params }) => {
  if (!env.DB) {
    return errorResponse('Database binding is not configured.', 503);
  }

  const rawSlug = typeof params.slug === 'string' ? params.slug : '';
  const slug = sanitizeSlug(rawSlug);
  if (!slug) {
    return errorResponse('Invalid book slug.', 400);
  }

  try {
    const book = await env.DB.prepare(
      `SELECT id, slug, title, author, synopsis, cover_r2_key, pdf_r2_key, price_ngn, is_premium, category, genres_json, published_at
       FROM books
       WHERE slug = ?
       LIMIT 1`
    )
      .bind(slug)
      .first<BookRow>();

    if (!book) {
      return errorResponse('Book not found.', 404);
    }

    const chaptersResult = await env.DB.prepare(
      `SELECT id, book_id, chapter_number, title, content_html, thumbnail_r2_key, icon_r2_key, is_free_preview
       FROM chapters
       WHERE book_id = ?
       ORDER BY chapter_number ASC, id ASC`
    )
      .bind(book.id)
      .all<ChapterRow>();

    return jsonResponse({
      book: formatBookResponse(book, chaptersResult.results || []),
    });
  } catch (err) {
    console.error('Failed to load book by slug:', err);
    return errorResponse('Failed to load book.', 500);
  }
};
