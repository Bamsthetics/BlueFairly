import type { BookRow, ChapterRow, Env } from '../types';

export const ASSETS_BASE_URL = 'https://assets.bluefairly.com';

const JSON_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
};

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders?: Record<string, string>
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...JSON_HEADERS,
      ...(extraHeaders || {}),
    },
  });
}

export function errorResponse(message: string, status = 400): Response {
  return jsonResponse({ error: message }, status);
}

/**
 * Resolve an R2 key into a public assets.bluefairly.com URL.
 * Rejects unsafe URL schemes and path traversal segments.
 */
export function resolveAssetUrl(r2Key: string | null | undefined): string | null {
  if (!r2Key) return null;
  const trimmed = r2Key.trim();
  if (!trimmed) return null;

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.toString();
      }
      return null;
    } catch {
      return null;
    }
  }

  const normalized = trimmed.replace(/^\/+/, '');
  if (normalized.includes('..') || normalized.includes('\\')) {
    return null;
  }
  return `${ASSETS_BASE_URL}/${normalized}`;
}

/**
 * Constant-time string comparison using SHA-256 digests via Web Crypto
 * so both content and length remain hidden from timing attacks.
 */
async function timingSafeEqual(a: string, b: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(a)),
    crypto.subtle.digest('SHA-256', encoder.encode(b)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i++) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

/**
 * Verify `Authorization: Bearer <env.ADMIN_SECRET>`.
 * Fails closed when ADMIN_SECRET is not configured.
 */
export async function requireAdminAuth(request: Request, env: Env): Promise<Response | null> {
  const secret = env.ADMIN_SECRET?.trim();
  if (!secret) {
    return errorResponse('Admin authentication is not configured on the server.', 503);
  }

  const authHeader = request.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return errorResponse('Missing or invalid Authorization header.', 401);
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return errorResponse('Missing bearer token.', 401);
  }

  const valid = await timingSafeEqual(token, secret);
  if (!valid) {
    return errorResponse('Unauthorized.', 401);
  }

  return null;
}

/**
 * Normalize and validate a book slug so it can safely be used in URLs and R2 object keys.
 */
export function sanitizeSlug(input: string): string | null {
  const slug = input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  if (!slug || slug.length > 100 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return null;
  }
  return slug;
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generateSecureToken(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function formatChapterResponse(row: ChapterRow) {
  return {
    id: row.id,
    book_id: row.book_id,
    chapter_number: Number(row.chapter_number),
    title: row.title,
    content_html: row.content_html ?? '',
    thumbnail_r2_key: row.thumbnail_r2_key ?? null,
    thumbnail_url: resolveAssetUrl(row.thumbnail_r2_key),
    icon_r2_key: row.icon_r2_key ?? null,
    icon_url: resolveAssetUrl(row.icon_r2_key),
    is_free_preview: Boolean(row.is_free_preview),
  };
}

export function parseGenresJson(
  genresJson: string | null | undefined,
  fallbackCategory?: string | null
): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  if (genresJson && typeof genresJson === 'string') {
    try {
      const parsed = JSON.parse(genresJson);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (typeof item === 'string') {
            const trimmed = item.trim();
            if (trimmed && !seen.has(trimmed.toLowerCase())) {
              seen.add(trimmed.toLowerCase());
              result.push(trimmed);
            }
          }
        }
      }
    } catch {
      // Ignore invalid JSON and fall back to legacy category
    }
  }

  if (result.length === 0 && fallbackCategory && fallbackCategory.trim()) {
    result.push(fallbackCategory.trim());
  }

  return result;
}

export function normalizeGenresInput(raw: unknown): string[] | null {
  if (raw === undefined) return null;

  let list: unknown[] = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        list = parsed;
      } else {
        list = [trimmed];
      }
    } catch {
      list = trimmed.split(',');
    }
  } else {
    return null;
  }

  const seen = new Set<string>();
  const normalized: string[] = [];
  for (const item of list) {
    if (typeof item !== 'string') continue;
    const clean = item.trim();
    if (!clean || clean.length > 80) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      normalized.push(clean);
    }
    if (normalized.length >= 20) break;
  }

  return normalized;
}

export function formatBookResponse(row: BookRow, chapters: ChapterRow[]) {
  const sortedChapters = [...chapters].sort(
    (a, b) => Number(a.chapter_number) - Number(b.chapter_number)
  );
  const genres = parseGenresJson(row.genres_json, row.category);
  const primaryCategory = row.category?.trim() || genres[0] || 'Fiction';

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    author: row.author,
    synopsis: row.synopsis ?? '',
    cover_r2_key: row.cover_r2_key ?? null,
    cover_url: resolveAssetUrl(row.cover_r2_key),
    pdf_r2_key: row.pdf_r2_key ?? null,
    has_pdf: Boolean(row.pdf_r2_key),
    price_ngn: Number(row.price_ngn ?? 0),
    is_premium: Boolean(row.is_premium),
    category: primaryCategory,
    genres,
    genres_json: JSON.stringify(genres),
    published_at: row.published_at ?? null,
    chapters: sortedChapters.map(formatChapterResponse),
  };
}

export function resolveBaseAppUrl(request: Request, env: Env): string {
  const configured = env.APP_URL?.trim();
  if (configured) {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // Fall through to request origin
    }
  }
  return new URL(request.url).origin;
}
