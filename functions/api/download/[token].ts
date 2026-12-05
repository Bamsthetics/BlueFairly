import type { Env, PagesFunction } from '../../types';
import { errorResponse } from '../../_lib/utils';

interface DownloadOrderRow {
  order_id: number | string;
  status: string;
  book_id: number | string;
  slug: string;
  title: string;
  pdf_r2_key: string | null;
}

function sanitizeDownloadFilename(titleOrSlug: string): string {
  const cleaned = titleOrSlug
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
  return cleaned || 'bluefairly-book';
}

export const onRequestGet: PagesFunction<Env, 'token'> = async ({ env, params }) => {
  if (!env.DB || !env.PRIVATE_BUCKET) {
    return errorResponse('Storage or database bindings are not configured.', 503);
  }

  const token = typeof params.token === 'string' ? params.token.trim() : '';
  if (!token || !/^[a-fA-F0-9_-]{16,128}$/.test(token)) {
    return errorResponse('Invalid download token.', 400);
  }

  let row: DownloadOrderRow | null = null;
  try {
    row = await env.DB.prepare(
      `SELECT o.id AS order_id, o.status, o.book_id, b.slug, b.title, b.pdf_r2_key
       FROM orders o
       INNER JOIN books b ON b.id = o.book_id
       WHERE o.download_token = ? AND o.status = 'paid'
       LIMIT 1`
    )
      .bind(token)
      .first<DownloadOrderRow>();
  } catch (err) {
    console.error('Failed to look up download token in D1:', err);
    return errorResponse('Failed to verify download token.', 500);
  }

  if (!row) {
    return errorResponse('Download link not found or payment has not been completed.', 404);
  }

  const pdfKey = row.pdf_r2_key?.trim().replace(/^\/+/, '');
  if (!pdfKey || pdfKey.includes('..') || pdfKey.includes('\\')) {
    return errorResponse('No downloadable PDF is attached to this book yet.', 404);
  }

  try {
    const object = await env.PRIVATE_BUCKET.get(pdfKey);
    if (!object) {
      return errorResponse('Book PDF file was not found in private storage.', 404);
    }

    const filename = `${sanitizeDownloadFilename(row.slug || row.title)}.pdf`;
    const headers = new Headers();
    headers.set('Content-Type', object.httpMetadata?.contentType || 'application/pdf');
    headers.set('Content-Disposition', `attachment; filename="${filename}"`);
    headers.set('Cache-Control', 'private, no-store');
    headers.set('X-Content-Type-Options', 'nosniff');
    if (typeof object.size === 'number' && object.size > 0) {
      headers.set('Content-Length', String(object.size));
    }
    if (object.httpEtag) {
      headers.set('ETag', object.httpEtag);
    }

    return new Response(object.body, {
      status: 200,
      headers,
    });
  } catch (err) {
    console.error('Failed to stream PDF from PRIVATE_BUCKET:', err);
    return errorResponse('Failed to retrieve book PDF.', 500);
  }
};
