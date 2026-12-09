import type { Env, PagesFunction } from '../../../types';
import { errorResponse, jsonResponse, requireAdminAuth } from '../../../_lib/utils';

export const onRequestDelete: PagesFunction<Env, 'id'> = async ({ request, env, params }) => {
  const authError = await requireAdminAuth(request, env);
  if (authError) return authError;

  if (!env.DB) {
    return errorResponse('Database binding is not configured.', 503);
  }

  const genreIdParam = typeof params.id === 'string' ? params.id.trim() : '';
  if (!genreIdParam || genreIdParam.length > 100) {
    return errorResponse('Invalid genre ID.', 400);
  }

  try {
    const existing = await env.DB.prepare('SELECT id FROM genres WHERE id = ? LIMIT 1')
      .bind(genreIdParam)
      .first<{ id: number | string }>();

    if (!existing) {
      return errorResponse('Genre not found.', 404);
    }

    await env.DB.prepare('DELETE FROM genres WHERE id = ?').bind(existing.id).run();
    return jsonResponse({ deleted: true, id: existing.id });
  } catch (err) {
    console.error('Failed to delete genre:', err);
    return errorResponse('Failed to delete genre.', 500);
  }
};
