import type { Env, GenreRow, PagesFunction } from '../../types';
import { errorResponse, jsonResponse, parseGenresJson, sanitizeSlug } from '../../_lib/utils';

interface BookGenreSlice {
  genres_json?: string | null;
  category: string | null;
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  if (!env.DB) {
    return errorResponse('Database binding is not configured.', 503);
  }

  try {
    const genresResult = await env.DB.prepare(
      `SELECT id, name, slug, description
       FROM genres
       ORDER BY name COLLATE NOCASE ASC`
    ).all<GenreRow>();

    let bookSlices: BookGenreSlice[] = [];
    try {
      const booksResult = await env.DB.prepare(
        `SELECT genres_json, category FROM books`
      ).all<BookGenreSlice>();
      bookSlices = booksResult.results || [];
    } catch {
      const legacyResult = await env.DB.prepare(
        `SELECT category FROM books`
      ).all<BookGenreSlice>();
      bookSlices = legacyResult.results || [];
    }

    const parsedBookSets = bookSlices.map((row) => {
      const list = parseGenresJson(row.genres_json, row.category);
      const tokenSet = new Set<string>();
      for (const item of list) {
        tokenSet.add(item.toLowerCase());
        const asSlug = sanitizeSlug(item);
        if (asSlug) tokenSet.add(asSlug);
      }
      return tokenSet;
    });

    const genres = (genresResult.results || []).map((genre) => {
      const nameLower = genre.name.trim().toLowerCase();
      const slugLower = genre.slug.trim().toLowerCase();
      let bookCount = 0;

      for (const tokenSet of parsedBookSets) {
        if (tokenSet.has(nameLower) || tokenSet.has(slugLower)) {
          bookCount += 1;
        }
      }

      return {
        id: genre.id,
        name: genre.name,
        slug: genre.slug,
        description: genre.description ?? '',
        book_count: bookCount,
      };
    });

    return jsonResponse({ genres });
  } catch (err) {
    console.error('Failed to query genres from D1:', err);
    return errorResponse('Failed to load genres.', 500);
  }
};
