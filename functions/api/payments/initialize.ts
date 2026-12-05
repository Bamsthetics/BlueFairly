import type { BookRow, Env, PagesFunction } from '../../types';
import {
  errorResponse,
  generateSecureToken,
  isValidEmail,
  jsonResponse,
  resolveBaseAppUrl,
  sanitizeSlug,
} from '../../_lib/utils';

interface InitializePaymentRequest {
  email?: string;
  purchaseType?: 'book' | 'subscription';
  bookId?: string | number;
  bookSlug?: string;
  callbackUrl?: string;
}

interface PaystackInitializeResponse {
  status: boolean;
  message: string;
  data?: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

function resolveSafeCallbackUrl(
  requestedCallback: string | undefined,
  baseAppUrl: string
): string {
  const defaultCallback = `${baseAppUrl}/?payment=verify`;
  if (!requestedCallback) return defaultCallback;

  try {
    const parsed = new URL(requestedCallback);
    const allowed = new URL(baseAppUrl);
    if (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      parsed.origin === allowed.origin
    ) {
      return parsed.toString();
    }
  } catch {
    // Fall back to safe same-origin callback
  }

  return defaultCallback;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) {
    return errorResponse('Database binding is not configured.', 503);
  }
  if (!env.PAYSTACK_SECRET_KEY?.trim()) {
    return errorResponse('Paystack payment gateway is not configured.', 503);
  }

  let body: InitializePaymentRequest;
  try {
    body = (await request.json()) as InitializePaymentRequest;
  } catch {
    return errorResponse('Invalid JSON request body.', 400);
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!isValidEmail(email)) {
    return errorResponse('A valid customer email address is required.', 400);
  }

  const purchaseType: 'book' | 'subscription' =
    body.purchaseType === 'subscription' || (!body.bookId && !body.bookSlug)
      ? 'subscription'
      : 'book';

  let book: BookRow | null = null;
  let amountNgn = 0;

  if (purchaseType === 'book') {
    try {
      if (body.bookId !== undefined && body.bookId !== null && String(body.bookId).trim() !== '') {
        book = await env.DB.prepare(
          `SELECT id, slug, title, author, synopsis, cover_r2_key, pdf_r2_key, price_ngn, is_premium, category, published_at
           FROM books
           WHERE id = ?
           LIMIT 1`
        )
          .bind(String(body.bookId).trim())
          .first<BookRow>();
      }

      if (!book && typeof body.bookSlug === 'string') {
        const slug = sanitizeSlug(body.bookSlug);
        if (slug) {
          book = await env.DB.prepare(
            `SELECT id, slug, title, author, synopsis, cover_r2_key, pdf_r2_key, price_ngn, is_premium, category, published_at
             FROM books
             WHERE slug = ?
             LIMIT 1`
          )
            .bind(slug)
            .first<BookRow>();
        }
      }
    } catch (err) {
      console.error('Failed to look up book for payment:', err);
      return errorResponse('Failed to look up book pricing.', 500);
    }

    if (!book) {
      return errorResponse('Selected book was not found.', 404);
    }

    amountNgn = Number(book.price_ngn);
    if (!Number.isFinite(amountNgn) || amountNgn <= 0) {
      return errorResponse('Selected book does not have a valid purchase price.', 400);
    }
  } else {
    const configuredPrice = Number(env.SUBSCRIPTION_PRICE_NGN || '14500');
    amountNgn = Number.isFinite(configuredPrice) && configuredPrice > 0 ? configuredPrice : 14500;
  }

  const reference = `BF-${Date.now()}-${generateSecureToken(6).toUpperCase()}`;
  const baseAppUrl = resolveBaseAppUrl(request, env);
  const callbackUrl = resolveSafeCallbackUrl(body.callbackUrl, baseAppUrl);
  const createdAt = new Date().toISOString();

  try {
    try {
      await env.DB.prepare(
        `INSERT INTO orders (reference, customer_email, book_id, amount_ngn, status, download_token, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(reference, email, book ? book.id : null, amountNgn, 'pending', null, createdAt)
        .run();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('NOT NULL') && msg.includes('orders.id')) {
        await env.DB.prepare(
          `INSERT INTO orders (id, reference, customer_email, book_id, amount_ngn, status, download_token, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(
            crypto.randomUUID(),
            reference,
            email,
            book ? book.id : null,
            amountNgn,
            'pending',
            null,
            createdAt
          )
          .run();
      } else {
        throw err;
      }
    }
  } catch (err) {
    console.error('Failed to record pending order in D1:', err);
    return errorResponse('Failed to create order record.', 500);
  }

  try {
    const paystackRes = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        amount: Math.round(amountNgn * 100), // Paystack expects kobo
        currency: 'NGN',
        reference,
        callback_url: callbackUrl,
        metadata: {
          purchase_type: purchaseType,
          book_id: book ? String(book.id) : null,
          book_slug: book ? book.slug : null,
          book_title: book ? book.title : 'BlueFairly Stars Subscription',
        },
      }),
    });

    const paystackData = (await paystackRes.json()) as PaystackInitializeResponse;
    if (!paystackRes.ok || !paystackData.status || !paystackData.data?.authorization_url) {
      console.error('Paystack initialize rejected:', paystackData);
      return errorResponse(
        paystackData.message || 'Unable to initialize payment with Paystack.',
        502
      );
    }

    return jsonResponse({
      authorization_url: paystackData.data.authorization_url,
      access_code: paystackData.data.access_code,
      reference: paystackData.data.reference,
      amount_ngn: amountNgn,
      purchase_type: purchaseType,
      book_id: book ? book.id : null,
    });
  } catch (err) {
    console.error('Paystack initialize request error:', err);
    return errorResponse('Payment provider is temporarily unreachable.', 502);
  }
};
