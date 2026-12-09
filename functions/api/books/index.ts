import type { BookRow, ChapterRow, Env, PagesFunction } from '../../types';
import { errorResponse, formatBookResponse, jsonResponse } from '../../_lib/utils';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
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
    for (const chapter of chaptersResult.results || []) {
      const key = String(chapter.book_id);
      const list = chaptersByBookId.get(key) || [];
      list.push(chapter);
      chaptersByBookId.set(key, list);
    }

    const formatted = (booksResult.results || []).map((book) =>
      formatBookResponse(book, chaptersByBookId.get(String(book.id)) || [])
    );

    return jsonResponse({ books: formatted });
  } catch (err) {
    console.error('Failed to query books from D1:', err);
    return errorResponse('Failed to load books.', 500);
  }
};
