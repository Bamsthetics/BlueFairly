import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  FileText,
  Image as ImageIcon,
  Lock,
  Plus,
  Save,
  Tags,
  Trash2,
  Upload,
  Check,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Book, Genre, SEEDED_GENRES } from '../data';
import {
  AdminBookInput,
  UploadAssetType,
  adminCreateBook,
  adminCreateGenre,
  adminDeleteGenre,
  adminFetchBooks,
  adminUpdateBook,
  adminUploadAsset,
  bookMatchesGenre,
  fetchGenres,
  plainTextToHtml,
  resolveBookGenreLabels,
  slugifyTitle,
} from '../services/api';

interface ChapterDraft {
  chapter_number: number;
  title: string;
  content_html: string;
  thumbnail_r2_key: string | null;
  icon_r2_key: string | null;
  is_free_preview: boolean;
}

interface BookDraft {
  id: string | null;
  slug: string;
  title: string;
  author: string;
  genres: string[];
  price_ngn: number;
  is_premium: boolean;
  synopsis: string;
  cover_r2_key: string | null;
  pdf_r2_key: string | null;
  published_at: string;
  chapters: ChapterDraft[];
}

function createEmptyDraft(): BookDraft {
  return {
    id: null,
    slug: '',
    title: '',
    author: 'Julia Smith',
    genres: ['Dark Romance'],
    price_ngn: 15000,
    is_premium: true,
    synopsis: '',
    cover_r2_key: null,
    pdf_r2_key: null,
    published_at: new Date().toISOString().slice(0, 10),
    chapters: [
      {
        chapter_number: 1,
        title: 'Chapter 1',
        content_html: '<p></p>',
        thumbnail_r2_key: null,
        icon_r2_key: null,
        is_free_preview: true,
      },
    ],
  };
}

function bookToDraft(book: Book, catalogGenres: Genre[]): BookDraft {
  const resolvedGenres = resolveBookGenreLabels(book, catalogGenres);
  return {
    id: book.id,
    slug: book.slug || slugifyTitle(book.title),
    title: book.title,
    author: book.author,
    genres: resolvedGenres.length > 0 ? resolvedGenres : ['Fiction'],
    price_ngn: book.priceNgn ?? Math.round(book.price * 1500),
    is_premium: book.isPremium ?? true,
    synopsis: book.description,
    cover_r2_key: book.coverR2Key ?? null,
    pdf_r2_key: book.pdfR2Key ?? null,
    published_at: (book.publishedAt || new Date().toISOString()).slice(0, 10),
    chapters: book.chapters.map((ch, idx) => ({
      chapter_number: ch.chapterNumber ?? idx + 1,
      title: ch.title,
      content_html: ch.contentHtml ?? plainTextToHtml(ch.content),
      thumbnail_r2_key: ch.thumbnailR2Key ?? null,
      icon_r2_key: ch.iconR2Key ?? null,
      is_free_preview: ch.isFree,
    })),
  };
}

export const AdminDashboardView = ({
  initialBooks,
  initialGenres = SEEDED_GENRES,
  onCatalogUpdated,
  onGenresUpdated,
  onExit,
}: {
  initialBooks: Book[];
  initialGenres?: Genre[];
  onCatalogUpdated: (books: Book[]) => void;
  onGenresUpdated?: (genres: Genre[]) => void;
  onExit: () => void;
}) => {
  // Stored in React memory only — never written to localStorage/sessionStorage
  const [adminSecret, setAdminSecret] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isPreviewFallback, setIsPreviewFallback] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'books' | 'genres'>('books');

  const [books, setBooks] = useState<Book[]>(initialBooks);
  const [genres, setGenres] = useState<Genre[]>(initialGenres);
  const [draft, setDraft] = useState<BookDraft>(() =>
    initialBooks.length > 0 ? bookToDraft(initialBooks[0], initialGenres) : createEmptyDraft()
  );
  const [newGenreName, setNewGenreName] = useState('');
  const [newGenreDescription, setNewGenreDescription] = useState('');
  const [isGenreBusy, setIsGenreBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  const syncGenresWithCounts = (genreList: Genre[], bookList: Book[]): Genre[] =>
    [...genreList]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((g) => ({
        ...g,
        bookCount: bookList.filter((b) => bookMatchesGenre(b, g.name, genreList)).length,
      }));

  const handleAuthenticate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminSecret.trim()) {
      setAuthError('Enter your Admin Secret to continue.');
      return;
    }

    setIsLoading(true);
    setAuthError(null);
    try {
      const result = await adminFetchBooks(adminSecret.trim());
      const genresResult = await fetchGenres(result.books);
      const nextGenres = syncGenresWithCounts(genresResult.genres, result.books);

      setBooks(result.books);
      setGenres(nextGenres);
      setIsPreviewFallback(result.isPreviewFallback);
      setIsAuthenticated(true);
      if (result.books.length > 0) {
        setDraft(bookToDraft(result.books[0], nextGenres));
      }
      onCatalogUpdated(result.books);
      onGenresUpdated?.(nextGenres);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectBook = (book: Book) => {
    setDraft(bookToDraft(book, genres));
    setStatusMessage(null);
  };

  const handleNewBook = () => {
    setActiveTab('books');
    setDraft(createEmptyDraft());
    setStatusMessage(null);
  };

  const toggleDraftGenre = (genreName: string) => {
    setDraft((prev) => {
      const exists = prev.genres.some((g) => g.toLowerCase() === genreName.toLowerCase());
      if (exists) {
        const filtered = prev.genres.filter((g) => g.toLowerCase() !== genreName.toLowerCase());
        return { ...prev, genres: filtered };
      }
      return { ...prev, genres: [...prev.genres, genreName] };
    });
  };

  const handleCreateGenre = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newGenreName.trim();
    if (!cleanName) {
      setStatusMessage({ type: 'error', text: 'Please enter a genre name.' });
      return;
    }

    setIsGenreBusy(true);
    setStatusMessage(null);
    try {
      const created = await adminCreateGenre(adminSecret.trim(), {
        name: cleanName,
        description: newGenreDescription.trim(),
      });
      const updatedGenres = syncGenresWithCounts([...genres, created.genre], books);
      setGenres(updatedGenres);
      onGenresUpdated?.(updatedGenres);
      setNewGenreName('');
      setNewGenreDescription('');
      setStatusMessage({
        type: 'success',
        text: `Added genre "${created.genre.name}"${created.isPreviewFallback ? ' (preview mode)' : ' to Cloudflare D1'}.`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to create genre.',
      });
    } finally {
      setIsGenreBusy(false);
    }
  };

  const handleDeleteGenre = async (genre: Genre) => {
    setIsGenreBusy(true);
    setStatusMessage(null);
    try {
      const res = await adminDeleteGenre(adminSecret.trim(), genre.id);
      const updatedGenres = syncGenresWithCounts(
        genres.filter((g) => g.id !== genre.id),
        books
      );
      setGenres(updatedGenres);
      onGenresUpdated?.(updatedGenres);
      setStatusMessage({
        type: 'success',
        text: `Removed genre "${genre.name}"${res.isPreviewFallback ? ' (preview mode)' : ' from Cloudflare D1'}.`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete genre.',
      });
    } finally {
      setIsGenreBusy(false);
    }
  };

  const handleUpload = async (
    file: File | undefined,
    assetType: UploadAssetType,
    chapterIdx?: number
  ) => {
    if (!file) return;
    const activeSlug = slugifyTitle(draft.slug || draft.title);
    if (!activeSlug) {
      setStatusMessage({
        type: 'error',
        text: 'Enter a book title or slug before uploading assets.',
      });
      return;
    }

    const chapterNumber =
      chapterIdx !== undefined ? draft.chapters[chapterIdx]?.chapter_number : undefined;
    const uploadTag = `${assetType}-${chapterIdx ?? 'book'}`;

    setUploadingKey(uploadTag);
    setStatusMessage(null);
    try {
      const uploaded = await adminUploadAsset(adminSecret.trim(), {
        file,
        bookSlug: activeSlug,
        assetType,
        chapterNumber,
      });

      setDraft((prev) => {
        const nextSlug = prev.slug || activeSlug;
        if (assetType === 'cover') {
          return { ...prev, slug: nextSlug, cover_r2_key: uploaded.key };
        }
        if (assetType === 'book-pdf') {
          return { ...prev, slug: nextSlug, pdf_r2_key: uploaded.key };
        }
        if (chapterIdx !== undefined) {
          const nextChapters = [...prev.chapters];
          const target = { ...nextChapters[chapterIdx] };
          if (assetType === 'chapter-thumb') {
            target.thumbnail_r2_key = uploaded.key;
          } else if (assetType === 'chapter-icon') {
            target.icon_r2_key = uploaded.key;
          } else if (assetType === 'chapter-inline') {
            const safeAlt = target.title
              .replace(/&/g, '&amp;')
              .replace(/"/g, '&quot;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;');
            const imgMarkup = `\n<figure><img src="${uploaded.url}" alt="${safeAlt}" /></figure>`;
            target.content_html = `${target.content_html}${imgMarkup}`;
          }
          nextChapters[chapterIdx] = target;
          return { ...prev, slug: nextSlug, chapters: nextChapters };
        }
        return prev;
      });

      setStatusMessage({
        type: 'success',
        text: `Uploaded to ${uploaded.key}${uploaded.isPreviewFallback ? ' (preview mode)' : ''}`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Asset upload failed.',
      });
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSaveBook = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSlug = slugifyTitle(draft.slug || draft.title);
    if (!draft.title.trim() || !cleanSlug) {
      setStatusMessage({ type: 'error', text: 'Book title and valid slug are required.' });
      return;
    }

    const selectedGenres = draft.genres.length > 0 ? draft.genres : ['Fiction'];

    const payload: AdminBookInput = {
      slug: cleanSlug,
      title: draft.title.trim(),
      author: draft.author.trim() || 'Julia Smith',
      synopsis: draft.synopsis.trim(),
      cover_r2_key: draft.cover_r2_key,
      pdf_r2_key: draft.pdf_r2_key,
      price_ngn: Number(draft.price_ngn) || 0,
      is_premium: draft.is_premium,
      category: selectedGenres[0] || 'Fiction',
      genres: selectedGenres,
      published_at: draft.published_at || new Date().toISOString(),
      chapters: draft.chapters.map((ch, idx) => ({
        chapter_number: Number(ch.chapter_number) || idx + 1,
        title: ch.title.trim() || `Chapter ${idx + 1}`,
        content_html: ch.content_html,
        thumbnail_r2_key: ch.thumbnail_r2_key,
        icon_r2_key: ch.icon_r2_key,
        is_free_preview: ch.is_free_preview,
      })),
    };

    setIsLoading(true);
    setStatusMessage(null);
    try {
      const result = draft.id
        ? await adminUpdateBook(adminSecret.trim(), draft.id, payload)
        : await adminCreateBook(adminSecret.trim(), payload);

      const updatedList = draft.id
        ? books.map((b) => (b.id === draft.id ? result.book : b))
        : [result.book, ...books];
      const updatedGenres = syncGenresWithCounts(genres, updatedList);

      setBooks(updatedList);
      setGenres(updatedGenres);
      setDraft(bookToDraft(result.book, updatedGenres));
      onCatalogUpdated(updatedList);
      onGenresUpdated?.(updatedGenres);
      setStatusMessage({
        type: 'success',
        text: `Saved "${result.book.title}"${result.isPreviewFallback ? ' (preview mode)' : ' to Cloudflare D1'}.`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save book.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const addChapter = () => {
    setDraft((prev) => ({
      ...prev,
      chapters: [
        ...prev.chapters,
        {
          chapter_number: prev.chapters.length + 1,
          title: `Chapter ${prev.chapters.length + 1}`,
          content_html: '<p></p>',
          thumbnail_r2_key: null,
          icon_r2_key: null,
          is_free_preview: false,
        },
      ],
    }));
  };

  const removeChapter = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      chapters: prev.chapters
        .filter((_, idx) => idx !== index)
        .map((ch, idx) => ({ ...ch, chapter_number: idx + 1 })),
    }));
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#EFF4FB] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 md:p-10 shadow-xl border border-slate-200/80">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 text-sm text-ink/60 hover:text-primary mb-6 cursor-pointer bg-transparent border-none p-0"
          >
            <ArrowLeft className="w-4 h-4" /> Back to BlueFairly
          </button>

          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-5">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-serif font-bold text-ink mb-2">
            BlueFairly Admin Studio
          </h1>
          <p className="text-sm text-ink/65 mb-6">
            Enter your Cloudflare Pages Admin Secret to manage D1 books, chapters, and R2 media assets.
          </p>

          <form onSubmit={handleAuthenticate} className="space-y-4">
            <div>
              <label htmlFor="admin-secret" className="block text-sm font-medium text-ink/80 mb-1.5">
                Admin Secret
              </label>
              <input
                id="admin-secret"
                type="password"
                value={adminSecret}
                onChange={(e) => setAdminSecret(e.target.value)}
                placeholder="Bearer secret"
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {authError && (
              <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary text-white py-3 rounded-xl font-semibold text-sm hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-60"
            >
              {isLoading ? 'Verifying...' : 'Open Admin Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EFF4FB] text-ink">
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/70 hover:text-primary cursor-pointer bg-transparent border-none p-0"
            >
              <ArrowLeft className="w-4 h-4" /> Storefront
            </button>
            <span className="text-slate-300">|</span>
            <h1 className="font-serif text-lg font-bold text-primary">
              BlueFairly Admin Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center rounded-full bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('books');
                  setStatusMessage(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'books'
                    ? 'bg-white text-primary shadow-xs'
                    : 'text-ink/70 hover:text-ink'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" /> Books ({books.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('genres');
                  setStatusMessage(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'genres'
                    ? 'bg-white text-primary shadow-xs'
                    : 'text-ink/70 hover:text-ink'
                }`}
              >
                <Tags className="w-3.5 h-3.5" /> Genres ({genres.length})
              </button>
            </div>
            {isPreviewFallback && (
              <span className="hidden sm:inline-block text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
                Preview Fallback Mode
              </span>
            )}
            <button
              type="button"
              onClick={handleNewBook}
              className="inline-flex items-center gap-1.5 bg-primary text-white text-sm font-semibold px-4 py-2 rounded-full hover:bg-primary/90 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> New Book
            </button>
          </div>
        </div>
      </header>

      {activeTab === 'genres' ? (
        <div className="max-w-7xl mx-auto px-6 py-8 grid lg:grid-cols-12 gap-8 items-start">
          {/* Add Genre Form */}
          <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-6">
            <h2 className="font-serif font-bold text-xl text-ink mb-1">Add New Genre</h2>
            <p className="text-xs text-ink/60 mb-5">
              URL slug is generated automatically and synced to Cloudflare D1.
            </p>

            <form onSubmit={handleCreateGenre} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink/60 mb-1.5">
                  Genre Name
                </label>
                <input
                  type="text"
                  value={newGenreName}
                  onChange={(e) => setNewGenreName(e.target.value)}
                  placeholder="e.g. Gothic Fantasy"
                  required
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                />
                {newGenreName.trim() && (
                  <p className="text-[11px] font-mono text-ink/55 mt-1.5">
                    Slug: {slugifyTitle(newGenreName)}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink/60 mb-1.5">
                  Description (Optional)
                </label>
                <textarea
                  rows={3}
                  value={newGenreDescription}
                  onChange={(e) => setNewGenreDescription(e.target.value)}
                  placeholder="Short description for this genre..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>

              <button
                type="submit"
                disabled={isGenreBusy}
                className="w-full inline-flex items-center justify-center gap-2 bg-primary text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-primary/90 cursor-pointer disabled:opacity-60"
              >
                <Plus className="w-4 h-4" /> {isGenreBusy ? 'Saving...' : 'Add Genre'}
              </button>
            </form>
          </aside>

          {/* Existing Genres List */}
          <main className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-serif font-bold text-2xl text-ink">
                  Manage Genres ({genres.length})
                </h2>
                <p className="text-xs text-ink/60 mt-0.5">
                  Ordered alphabetically and available across the Book Editor, Library, and Footer.
                </p>
              </div>
            </div>

            {statusMessage && (
              <div
                className={`flex items-center gap-2 text-sm px-4 py-3 rounded-xl border ${
                  statusMessage.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {statusMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{statusMessage.text}</span>
              </div>
            )}

            <div className="divide-y divide-slate-100">
              {genres.map((genre) => (
                <div
                  key={genre.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-serif font-semibold text-base text-ink">
                        {genre.name}
                      </span>
                      <span className="text-[11px] font-mono text-ink/55 bg-slate-100 px-2 py-0.5 rounded-md">
                        {genre.slug}
                      </span>
                      <span className="text-[11px] font-medium text-primary bg-[#EFF4FB] px-2.5 py-0.5 rounded-full">
                        {genre.bookCount ?? 0}{' '}
                        {(genre.bookCount ?? 0) === 1 ? 'book' : 'books'}
                      </span>
                    </div>
                    {genre.description && (
                      <p className="text-xs text-ink/65 mt-1">{genre.description}</p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={isGenreBusy}
                    onClick={() => handleDeleteGenre(genre)}
                    aria-label={`Delete ${genre.name}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-ink/55 hover:text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer bg-transparent border border-transparent hover:border-red-200 shrink-0 disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              ))}
            </div>
          </main>
        </div>
      ) : (
      <div className="max-w-7xl mx-auto px-6 py-8 grid lg:grid-cols-12 gap-8 items-start">
        {/* Book List */}
        <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-serif font-bold text-lg text-ink">Catalog ({books.length})</h2>
          </div>

          <div className="space-y-2">
            {books.map((book) => {
              const bookGenreTags = resolveBookGenreLabels(book, genres);
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => handleSelectBook(book)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                    draft.id === book.id
                      ? 'border-primary bg-primary/5'
                      : 'border-slate-200/70 hover:border-primary/40 bg-white'
                  }`}
                >
                  <div className="font-serif font-semibold text-sm text-ink truncate">
                    {book.title}
                  </div>
                  <div className="text-xs text-ink/60 mt-0.5 flex items-center justify-between">
                    <span>{book.author}</span>
                    <span>₦{(book.priceNgn ?? 0).toLocaleString()}</span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {bookGenreTags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#EFF4FB] text-primary"
                      >
                        {tag}
                      </span>
                    ))}
                    {bookGenreTags.length > 3 && (
                      <span className="text-[10px] font-medium text-ink/50 px-1">
                        +{bookGenreTags.length - 3}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Book & Chapter Editor */}
        <main className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8">
          <form onSubmit={handleSaveBook} className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-serif font-bold text-2xl text-ink">
                  {draft.id ? 'Edit Book' : 'Create New Book'}
                </h2>
                <p className="text-xs text-ink/60 mt-0.5">
                  Assets upload to Cloudflare R2 under <code className="font-mono">books/{draft.slug || 'slug'}/</code>
                </p>
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-primary/90 cursor-pointer disabled:opacity-60"
              >
                <Save className="w-4 h-4" /> {isLoading ? 'Saving...' : 'Save Book'}
              </button>
            </div>

            {statusMessage && (
              <div
                className={`flex items-center gap-2 text-sm px-4 py-3 rounded-xl border ${
                  statusMessage.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {statusMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{statusMessage.text}</span>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink/60 mb-1.5">
                  Title
                </label>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setDraft((prev) => ({
                      ...prev,
                      title: nextTitle,
                      slug: prev.id ? prev.slug : slugifyTitle(nextTitle),
                    }));
                  }}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink/60 mb-1.5">
                  Slug
                </label>
                <input
                  type="text"
                  value={draft.slug}
                  onChange={(e) => setDraft({ ...draft, slug: slugifyTitle(e.target.value) })}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink/60 mb-1.5">
                  Author
                </label>
                <input
                  type="text"
                  value={draft.author}
                  onChange={(e) => setDraft({ ...draft, author: e.target.value })}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink/60 mb-1.5">
                  Price (NGN)
                </label>
                <input
                  type="number"
                  min={0}
                  value={draft.price_ngn}
                  onChange={(e) => setDraft({ ...draft, price_ngn: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>

              <div className="sm:col-span-2">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-ink/60">
                    Genres ({draft.genres.length} selected)
                  </label>
                  <button
                    type="button"
                    onClick={() => setActiveTab('genres')}
                    className="text-xs font-medium text-primary hover:underline cursor-pointer bg-transparent border-none p-0"
                  >
                    Manage genres
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50/70">
                  {genres.map((genre) => {
                    const isChecked = draft.genres.some(
                      (g) =>
                        g.toLowerCase() === genre.name.toLowerCase() ||
                        slugifyTitle(g) === genre.slug.toLowerCase()
                    );
                    return (
                      <button
                        key={genre.id}
                        type="button"
                        onClick={() => toggleDraftGenre(genre.name)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer border ${
                          isChecked
                            ? 'bg-primary text-white border-primary shadow-xs'
                            : 'bg-white text-ink/75 border-slate-200 hover:border-primary/50 hover:text-primary'
                        }`}
                      >
                        {isChecked && <Check className="w-3 h-3" />}
                        <span>{genre.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sm:col-span-2 flex items-center pt-1">
                <label className="inline-flex items-center gap-2.5 text-sm font-medium text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.is_premium}
                    onChange={(e) => setDraft({ ...draft, is_premium: e.target.checked })}
                    className="w-4 h-4 rounded accent-primary"
                  />
                  <span>Premium Subscription Included</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-ink/60 mb-1.5">
                Synopsis
              </label>
              <textarea
                rows={3}
                value={draft.synopsis}
                onChange={(e) => setDraft({ ...draft, synopsis: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>

            {/* Book Root R2 Uploads */}
            <div className="grid sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200/70">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-ink/60 mb-2 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5" /> Book Cover (Public R2)
                </div>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-ink hover:border-primary cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingKey === 'cover-book' ? 'Uploading...' : 'Upload Cover Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUpload(e.target.files?.[0], 'cover')}
                  />
                </label>
                {draft.cover_r2_key && (
                  <p className="text-[11px] font-mono text-ink/60 mt-2 truncate">
                    {draft.cover_r2_key}
                  </p>
                )}
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-ink/60 mb-2 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" /> Full Book PDF (Private R2)
                </div>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-ink hover:border-primary cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingKey === 'book-pdf-book' ? 'Uploading...' : 'Upload Full PDF'}</span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => handleUpload(e.target.files?.[0], 'book-pdf')}
                  />
                </label>
                {draft.pdf_r2_key && (
                  <p className="text-[11px] font-mono text-ink/60 mt-2 truncate">
                    {draft.pdf_r2_key}
                  </p>
                )}
              </div>
            </div>

            {/* Chapters */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="font-serif font-bold text-lg text-ink flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary" /> Chapters ({draft.chapters.length})
                </h3>
                <button
                  type="button"
                  onClick={addChapter}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer bg-transparent border-none"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Chapter
                </button>
              </div>

              {draft.chapters.map((chapter, idx) => (
                <div
                  key={idx}
                  className="border border-slate-200 rounded-2xl p-4 space-y-3 bg-white"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                      <input
                        type="number"
                        min={1}
                        value={chapter.chapter_number}
                        onChange={(e) => {
                          const next = [...draft.chapters];
                          next[idx] = { ...next[idx], chapter_number: Number(e.target.value) || 1 };
                          setDraft({ ...draft, chapters: next });
                        }}
                        className="w-16 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm text-center"
                      />
                      <input
                        type="text"
                        value={chapter.title}
                        onChange={(e) => {
                          const next = [...draft.chapters];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setDraft({ ...draft, chapters: next });
                        }}
                        placeholder="Chapter title"
                        className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                      />
                    </div>

                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 text-xs font-medium text-ink/80 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={chapter.is_free_preview}
                          onChange={(e) => {
                            const next = [...draft.chapters];
                            next[idx] = { ...next[idx], is_free_preview: e.target.checked };
                            setDraft({ ...draft, chapters: next });
                          }}
                          className="accent-primary"
                        />
                        <span>Free Preview</span>
                      </label>
                      {draft.chapters.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeChapter(idx)}
                          aria-label="Remove chapter"
                          className="text-ink/40 hover:text-red-600 cursor-pointer bg-transparent border-none p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Chapter R2 Asset Uploads */}
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-ink hover:border-primary cursor-pointer">
                      <Upload className="w-3 h-3" />
                      <span>
                        {uploadingKey === `chapter-thumb-${idx}` ? 'Uploading...' : 'Thumbnail'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleUpload(e.target.files?.[0], 'chapter-thumb', idx)}
                      />
                    </label>

                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-ink hover:border-primary cursor-pointer">
                      <Upload className="w-3 h-3" />
                      <span>
                        {uploadingKey === `chapter-icon-${idx}` ? 'Uploading...' : 'Icon'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleUpload(e.target.files?.[0], 'chapter-icon', idx)}
                      />
                    </label>

                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-ink hover:border-primary cursor-pointer">
                      <Upload className="w-3 h-3" />
                      <span>
                        {uploadingKey === `chapter-inline-${idx}`
                          ? 'Uploading...'
                          : 'Insert Inline Image'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleUpload(e.target.files?.[0], 'chapter-inline', idx)}
                      />
                    </label>
                  </div>

                  {(chapter.thumbnail_r2_key || chapter.icon_r2_key) && (
                    <div className="text-[11px] font-mono text-ink/55 space-y-0.5">
                      {chapter.thumbnail_r2_key && <div>Thumb: {chapter.thumbnail_r2_key}</div>}
                      {chapter.icon_r2_key && <div>Icon: {chapter.icon_r2_key}</div>}
                    </div>
                  )}

                  <textarea
                    rows={4}
                    value={chapter.content_html}
                    onChange={(e) => {
                      const next = [...draft.chapters];
                      next[idx] = { ...next[idx], content_html: e.target.value };
                      setDraft({ ...draft, chapters: next });
                    }}
                    placeholder="<p>Chapter content...</p>"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono outline-none focus:border-primary"
                  />
                </div>
              ))}
            </div>
          </form>
        </main>
      </div>
      )}
    </div>
  );
};
