import type { BookRow, Env, OrderRow, PagesFunction } from '../../types';
import {
  errorResponse,
  escapeHtml,
  generateSecureToken,
  jsonResponse,
  resolveBaseAppUrl,
} from '../../_lib/utils';

interface PaystackVerifyResponse {
  status: boolean;
  message: string;
  data?: {
    status: string;
    reference: string;
    amount: number;
    currency: string;
    paid_at?: string;
    customer?: {
      email?: string;
    };
    metadata?: {
      purchase_type?: string;
      book_id?: string | number | null;
      book_slug?: string | null;
      book_title?: string | null;
    };
  };
}

async function sendBrevoConfirmationEmail(params: {
  env: Env;
  toEmail: string;
  reference: string;
  amountNgn: number;
  bookTitle: string | null;
  downloadUrl: string | null;
  purchaseType: 'book' | 'subscription';
}): Promise<boolean> {
  const apiKey = params.env.BREVO_API_KEY?.trim();
  if (!apiKey) return false;

  const senderEmail = params.env.BREVO_SENDER_EMAIL?.trim() || 'library@bluefairly.com';
  const senderName = params.env.BREVO_SENDER_NAME?.trim() || 'BlueFairly Library';

  const safeTitle = escapeHtml(params.bookTitle || 'BlueFairly Stars Subscription');
  const safeRef = escapeHtml(params.reference);
  const formattedAmount = `NGN ${params.amountNgn.toLocaleString('en-NG')}`;

  const subject =
    params.purchaseType === 'book' && params.bookTitle
      ? `Your BlueFairly Book Download: ${params.bookTitle}`
      : 'Welcome to BlueFairly Stars — Payment Confirmed';

  const htmlContent =
    params.purchaseType === 'book' && params.downloadUrl
      ? `
        <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; color: #0F172A; line-height: 1.6;">
          <h1 style="color: #1B3B96; margin-bottom: 12px;">Thank you for your purchase!</h1>
          <p>Your copy of <strong>${safeTitle}</strong> is ready to download and keep forever.</p>
          <p style="margin: 28px 0;">
            <a href="${escapeHtml(params.downloadUrl)}" style="display: inline-block; background-color: #1B3B96; color: #FFFFFF; text-decoration: none; padding: 14px 26px; border-radius: 999px; font-family: Arial, sans-serif; font-weight: 600;">
              Download Your Full Book (PDF)
            </a>
          </p>
          <p style="font-size: 14px; color: #475569;">
            Save this email — your personal download link remains active whenever you need another copy.
          </p>
          <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 24px 0;" />
          <p style="font-size: 13px; color: #64748B; font-family: Arial, sans-serif;">
            Order Reference: <strong>${safeRef}</strong><br />
            Amount Paid: <strong>${escapeHtml(formattedAmount)}</strong>
          </p>
        </div>
      `
      : `
        <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; color: #0F172A; line-height: 1.6;">
          <h1 style="color: #1B3B96; margin-bottom: 12px;">Welcome to BlueFairly Stars!</h1>
          <p>Your unlimited reading subscription is now active. Enjoy full access to every story in the BlueFairly library.</p>
          <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 24px 0;" />
          <p style="font-size: 13px; color: #64748B; font-family: Arial, sans-serif;">
            Order Reference: <strong>${safeRef}</strong><br />
            Amount Paid: <strong>${escapeHtml(formattedAmount)}</strong>
          </p>
        </div>
      `;

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: params.toEmail }],
        subject,
        htmlContent,
      }),
    });

    if (!res.ok) {
      console.error('Brevo email API failed:', res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error('Brevo email request error:', err);
    return false;
  }
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) {
    return errorResponse('Database binding is not configured.', 503);
  }
  if (!env.PAYSTACK_SECRET_KEY?.trim()) {
    return errorResponse('Paystack payment gateway is not configured.', 503);
  }

  const url = new URL(request.url);
  const reference = (url.searchParams.get('reference') || url.searchParams.get('trxref') || '').trim();
  if (!reference || !/^[A-Za-z0-9._-]{6,120}$/.test(reference)) {
    return errorResponse('A valid payment "reference" query parameter is required.', 400);
  }

  const baseAppUrl = resolveBaseAppUrl(request, env);

  // Check if order was already verified & paid (idempotent return)
  let existingOrder: OrderRow | null = null;
  try {
    existingOrder = await env.DB.prepare(
      `SELECT id, reference, customer_email, book_id, amount_ngn, status, download_token, created_at
       FROM orders
       WHERE reference = ?
       LIMIT 1`
    )
      .bind(reference)
      .first<OrderRow>();
  } catch (err) {
    console.error('Failed to query existing order:', err);
    return errorResponse('Failed to query order status.', 500);
  }

  if (existingOrder && existingOrder.status === 'paid') {
    let existingBook: BookRow | null = null;
    if (existingOrder.book_id !== null && existingOrder.book_id !== undefined) {
      existingBook = await env.DB.prepare(
        'SELECT id, slug, title, author, synopsis, cover_r2_key, pdf_r2_key, price_ngn, is_premium, category, published_at FROM books WHERE id = ? LIMIT 1'
      )
        .bind(existingOrder.book_id)
        .first<BookRow>();
    }

    const downloadUrl = existingOrder.download_token
      ? `${baseAppUrl}/api/download/${existingOrder.download_token}`
      : null;

    return jsonResponse({
      verified: true,
      status: 'paid',
      reference: existingOrder.reference,
      customer_email: existingOrder.customer_email,
      book_id: existingOrder.book_id,
      book_title: existingBook?.title ?? null,
      amount_ngn: Number(existingOrder.amount_ngn),
      purchase_type: existingOrder.book_id ? 'book' : 'subscription',
      download_token: existingOrder.download_token,
      download_url: downloadUrl,
      email_sent: true,
    });
  }

  // Verify transaction directly with Paystack
  let paystackRes: Response;
  let paystackJson: PaystackVerifyResponse;
  try {
    paystackRes = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY.trim()}`,
          Accept: 'application/json',
        },
      }
    );
    paystackJson = (await paystackRes.json()) as PaystackVerifyResponse;
  } catch (err) {
    console.error('Paystack verify request failed:', err);
    return errorResponse('Unable to verify payment with Paystack.', 502);
  }

  if (!paystackRes.ok || !paystackJson.status || !paystackJson.data) {
    return errorResponse(paystackJson.message || 'Payment verification failed.', 400);
  }

  const tx = paystackJson.data;
  if (tx.status !== 'success') {
    if (existingOrder) {
      await env.DB.prepare('UPDATE orders SET status = ? WHERE reference = ?')
        .bind(tx.status || 'failed', reference)
        .run();
    }
    return jsonResponse(
      {
        verified: false,
        status: tx.status || 'failed',
        reference,
        message: 'Payment was not completed.',
      },
      400
    );
  }

  const paidAmountNgn = Math.round(Number(tx.amount) / 100);
  const customerEmail = (
    existingOrder?.customer_email ||
    tx.customer?.email ||
    ''
  )
    .trim()
    .toLowerCase();

  const metadataBookId = tx.metadata?.book_id ?? null;
  const bookId = existingOrder?.book_id ?? metadataBookId ?? null;
  const purchaseType: 'book' | 'subscription' =
    bookId !== null && bookId !== undefined && String(bookId) !== ''
      ? 'book'
      : 'subscription';

  // Verify paid amount matches expected order/book amount
  if (existingOrder && paidAmountNgn < Math.floor(Number(existingOrder.amount_ngn))) {
    return errorResponse('Verified payment amount is less than expected order total.', 400);
  }

  let book: BookRow | null = null;
  if (purchaseType === 'book' && bookId !== null) {
    book = await env.DB.prepare(
      'SELECT id, slug, title, author, synopsis, cover_r2_key, pdf_r2_key, price_ngn, is_premium, category, published_at FROM books WHERE id = ? LIMIT 1'
    )
      .bind(bookId)
      .first<BookRow>();

    if (book && paidAmountNgn < Math.floor(Number(book.price_ngn))) {
      return errorResponse('Verified payment amount does not match book price.', 400);
    }
  }

  const downloadToken =
    purchaseType === 'book'
      ? existingOrder?.download_token || generateSecureToken(32)
      : null;

  try {
    if (existingOrder) {
      await env.DB.prepare(
        `UPDATE orders
         SET status = 'paid', amount_ngn = ?, download_token = ?, customer_email = ?
         WHERE reference = ?`
      )
        .bind(paidAmountNgn, downloadToken, customerEmail, reference)
        .run();
    } else {
      const createdAt = new Date().toISOString();
      try {
        await env.DB.prepare(
          `INSERT INTO orders (reference, customer_email, book_id, amount_ngn, status, download_token, created_at)
           VALUES (?, ?, ?, ?, 'paid', ?, ?)`
        )
          .bind(reference, customerEmail, bookId, paidAmountNgn, downloadToken, createdAt)
          .run();
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (msg.includes('NOT NULL') && msg.includes('orders.id')) {
          await env.DB.prepare(
            `INSERT INTO orders (id, reference, customer_email, book_id, amount_ngn, status, download_token, created_at)
             VALUES (?, ?, ?, ?, ?, 'paid', ?, ?)`
          )
            .bind(
              crypto.randomUUID(),
              reference,
              customerEmail,
              bookId,
              paidAmountNgn,
              downloadToken,
              createdAt
            )
            .run();
        } else {
          throw err;
        }
      }
    }
  } catch (err) {
    console.error('Failed to persist verified order:', err);
    return errorResponse('Payment succeeded but order could not be saved.', 500);
  }

  const downloadUrl = downloadToken ? `${baseAppUrl}/api/download/${downloadToken}` : null;

  const emailSent = customerEmail
    ? await sendBrevoConfirmationEmail({
        env,
        toEmail: customerEmail,
        reference,
        amountNgn: paidAmountNgn,
        bookTitle: book?.title ?? tx.metadata?.book_title ?? null,
        downloadUrl,
        purchaseType,
      })
    : false;

  return jsonResponse({
    verified: true,
    status: 'paid',
    reference,
    customer_email: customerEmail,
    book_id: bookId,
    book_title: book?.title ?? tx.metadata?.book_title ?? null,
    amount_ngn: paidAmountNgn,
    purchase_type: purchaseType,
    download_token: downloadToken,
    download_url: downloadUrl,
    email_sent: emailSent,
  });
};
