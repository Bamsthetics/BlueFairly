import type { Env, GenreRow, PagesFunction } from '../../../types';
import {
  errorResponse,
  jsonResponse,
  requireAdminAuth,
  sanitizeSlug,
} from '../../../_lib/utils';

interface CreateGenreInput {
  name?: string;
  slug?: string;
  description?: string;
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const authError = await requireAdminAuth(request, env);
  if (authError) return authError;

  if (!env.DB) {
    return errorResponse('Database binding is not configured.', 503);
  }

  try {
    const result = await env.DB.prepare(
      `SELECT id, name, slug, description
       FROM genres
       ORDER BY name COLLATE NOCASE ASC`
    ).all<GenreRow>();

    return jsonResponse({
      genres: (result.results || []).map((g) => ({
        id: g.id,
        name: g.name,
        slug: g.slug,
        description: g.description ?? '',
      })),
    });
  } catch (err) {
    console.error('Admin GET genres failed:', err);
    return errorResponse('Failed to load genres.', 500);
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const authError = await requireAdminAuth(request, env);
  if (authError) return authError;

  if (!env.DB) {
    return errorResponse('Database binding is not configured.', 503);
  }

  let body: CreateGenreInput;
  try {
    body = (await request.json()) as CreateGenreInput;
  } catch {
    return errorResponse('Invalid JSON request body.', 400);
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name || name.length > 80) {
    return errorResponse('A valid genre "name" (1-80 characters) is required.', 400);
  }

  const slug = sanitizeSlug(body.slug || name);
  if (!slug) {
    return errorResponse('Unable to generate a valid slug from genre name.', 400);
  }

  const description =
    typeof body.description === 'string' ? body.description.trim().slice(0, 500) : '';

  try {
    const existing = await env.DB.prepare(
      'SELECT id FROM genres WHERE slug = ? OR LOWER(name) = LOWER(?) LIMIT 1'
    )
      .bind(slug, name)
      .first<{ id: number | string }>();

    if (existing) {
      return errorResponse(`Genre "${name}" already exists.`, 409);
    }

    try {
      await env.DB.prepare(
        `INSERT INTO genres (name, slug, description)
         VALUES (?, ?, ?)`
      )
        .bind(name, slug, description)
        .run();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('NOT NULL') && msg.includes('genres.id')) {
        await env.DB.prepare(
          `INSERT INTO genres (id, name, slug, description)
           VALUES (?, ?, ?, ?)`
        )
          .bind(crypto.randomUUID(), name, slug, description)
          .run();
      } else {
        throw err;
      }
    }

    const created = await env.DB.prepare(
      `SELECT id, name, slug, description
       FROM genres
       WHERE slug = ?
       LIMIT 1`
    )
      .bind(slug)
      .first<GenreRow>();

    if (!created) {
      return errorResponse('Genre was created but could not be retrieved.', 500);
    }

    return jsonResponse(
      {
        genre: {
          id: created.id,
          name: created.name,
          slug: created.slug,
          description: created.description ?? '',
          book_count: 0,
        },
      },
      201
    );
  } catch (err) {
    console.error('Failed to create genre:', err);
    return errorResponse('Failed to create genre.', 500);
  }
};
