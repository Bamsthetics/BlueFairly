import type { Env, PagesFunction } from '../../types';
import {
  ASSETS_BASE_URL,
  errorResponse,
  jsonResponse,
  requireAdminAuth,
  sanitizeSlug,
} from '../../_lib/utils';

type AssetType = 'cover' | 'chapter-thumb' | 'chapter-icon' | 'chapter-inline' | 'book-pdf';

const ALLOWED_ASSET_TYPES = new Set<AssetType>([
  'cover',
  'chapter-thumb',
  'chapter-icon',
  'chapter-inline',
  'book-pdf',
]);

const IMAGE_MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

const ALLOWED_IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif']);

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_PDF_BYTES = 50 * 1024 * 1024; // 50 MB

function extractSafeImageExtension(file: File): string | null {
  const mime = (file.type || '').toLowerCase().split(';')[0].trim();
  if (mime && IMAGE_MIME_TO_EXT[mime]) {
    return IMAGE_MIME_TO_EXT[mime];
  }

  const name = file.name || '';
  const dotIdx = name.lastIndexOf('.');
  if (dotIdx !== -1 && dotIdx < name.length - 1) {
    const ext = name.slice(dotIdx + 1).toLowerCase().replace(/[^a-z0-9]/g, '');
    if (ALLOWED_IMAGE_EXTS.has(ext)) {
      return ext === 'jpeg' ? 'jpg' : ext;
    }
  }

  return null;
}

function isPdfFile(file: File): boolean {
  const mime = (file.type || '').toLowerCase().split(';')[0].trim();
  const name = (file.name || '').toLowerCase();
  return mime === 'application/pdf' || name.endsWith('.pdf');
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const authError = await requireAdminAuth(request, env);
  if (authError) return authError;

  if (!env.ASSETS_BUCKET || !env.PRIVATE_BUCKET) {
    return errorResponse('R2 bucket bindings are not configured.', 503);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return errorResponse('Expected multipart/form-data request body.', 400);
  }

  const fileField = formData.get('file');
  const rawSlug = formData.get('bookSlug');
  const rawAssetType = formData.get('assetType');
  const rawChapterNumber = formData.get('chapterNumber');

  if (!(fileField instanceof File)) {
    return errorResponse('Missing required "file" field.', 400);
  }

  if (typeof rawSlug !== 'string') {
    return errorResponse('Missing required "bookSlug" field.', 400);
  }
  const bookSlug = sanitizeSlug(rawSlug);
  if (!bookSlug) {
    return errorResponse('Invalid "bookSlug". Use lowercase letters, numbers, and hyphens.', 400);
  }

  if (typeof rawAssetType !== 'string' || !ALLOWED_ASSET_TYPES.has(rawAssetType as AssetType)) {
    return errorResponse(
      'Invalid "assetType". Allowed values: cover, chapter-thumb, chapter-icon, chapter-inline, book-pdf.',
      400
    );
  }
  const assetType = rawAssetType as AssetType;

  let paddedNum = '';
  if (
    assetType === 'chapter-thumb' ||
    assetType === 'chapter-icon' ||
    assetType === 'chapter-inline'
  ) {
    const parsedNum =
      typeof rawChapterNumber === 'string' && rawChapterNumber.trim() !== ''
        ? Number.parseInt(rawChapterNumber.trim(), 10)
        : NaN;
    if (!Number.isInteger(parsedNum) || parsedNum < 1 || parsedNum > 9999) {
      return errorResponse(
        'A valid positive integer "chapterNumber" is required for chapter assets.',
        400
      );
    }
    paddedNum = String(parsedNum).padStart(2, '0');
  }

  let key = '';
  let contentType = fileField.type || 'application/octet-stream';
  const isPrivatePdf = assetType === 'book-pdf';

  if (isPrivatePdf) {
    if (!isPdfFile(fileField)) {
      return errorResponse('Only PDF files are allowed for assetType "book-pdf".', 400);
    }
    if (fileField.size === 0 || fileField.size > MAX_PDF_BYTES) {
      return errorResponse('PDF file must be between 1 byte and 50 MB.', 400);
    }
    key = `books/${bookSlug}/full-book.pdf`;
    contentType = 'application/pdf';
  } else {
    const ext = extractSafeImageExtension(fileField);
    if (!ext) {
      return errorResponse(
        'Unsupported image format. Allowed formats: jpg, jpeg, png, webp, gif, avif.',
        400
      );
    }
    if (fileField.size === 0 || fileField.size > MAX_IMAGE_BYTES) {
      return errorResponse('Image file must be between 1 byte and 10 MB.', 400);
    }
    if (!contentType.startsWith('image/')) {
      contentType = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;
    }

    switch (assetType) {
      case 'cover':
        key = `books/${bookSlug}/cover.${ext}`;
        break;
      case 'chapter-thumb':
        key = `books/${bookSlug}/chapters/ch${paddedNum}-thumb.${ext}`;
        break;
      case 'chapter-icon':
        key = `books/${bookSlug}/chapters/ch${paddedNum}-icon.${ext}`;
        break;
      case 'chapter-inline': {
        const timestamp = Date.now();
        key = `books/${bookSlug}/chapters/ch${paddedNum}-${timestamp}.${ext}`;
        break;
      }
    }
  }

  try {
    const arrayBuffer = await fileField.arrayBuffer();
    const targetBucket = isPrivatePdf ? env.PRIVATE_BUCKET : env.ASSETS_BUCKET;

    await targetBucket.put(key, arrayBuffer, {
      httpMetadata: {
        contentType,
        cacheControl: isPrivatePdf ? 'private, no-store' : 'public, max-age=31536000, immutable',
      },
      customMetadata: {
        bookSlug,
        assetType,
      },
    });

    return jsonResponse(
      {
        key,
        url: `${ASSETS_BASE_URL}/${key}`,
        bucket: isPrivatePdf ? 'private' : 'public',
      },
      201
    );
  } catch (err) {
    console.error('R2 upload failed:', err);
    return errorResponse('Failed to upload asset to storage.', 500);
  }
};
