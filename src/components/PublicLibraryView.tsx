import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Sparkles } from 'lucide-react';
import { Book, Genre, SEEDED_GENRES } from '../data';
import { BookCover } from './BookCover';
import { bookMatchesGenre, resolveBookGenreLabels } from '../services/api';

export const PublicLibraryView = ({
  books,
  genres = SEEDED_GENRES,
  selectedGenre = 'All',
  onSelectGenre,
  onBookSelect,
  onGoBack: _onGoBack,
  onAuthorClick,
}: {
  books: Book[];
  genres?: Genre[];
  selectedGenre?: string;
  onSelectGenre?: (genre: string) => void;
  onBookSelect: (book: Book) => void;
  onGoBack: () => void;
  onAuthorClick: (name: string) => void;
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [localCategory, setLocalCategory] = useState(selectedGenre);

  const activeCategory = onSelectGenre ? selectedGenre : localCategory;
  const setActiveCategory = (next: string) => {
    if (onSelectGenre) {
      onSelectGenre(next);
    } else {
      setLocalCategory(next);
    }
  };

  const categoryOptions = ['All', ...genres.map((g) => g.name)];

  const filteredBooks = books.filter((book) => {
    const query = searchQuery.trim().toLowerCase();
    const bookGenres = resolveBookGenreLabels(book, genres);
    const matchesSearch =
      !query ||
      book.title.toLowerCase().includes(query) ||
      book.author.toLowerCase().includes(query) ||
      bookGenres.some((g) => g.toLowerCase().includes(query));
    const matchesCategory = bookMatchesGenre(book, activeCategory, genres);
    return matchesSearch && matchesCategory;
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-bg-whimsical bg-opacity-50 relative pb-24 pattern-dots"
    >
      <div className="absolute top-0 left-0 w-full h-[60vh] bg-gradient-to-b from-white to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10 pt-16 lg:pt-24">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-sm text-primary mb-6 border border-ink/5">
            <Sparkles className="w-8 h-8" />
          </div>
          <h1 className="text-5xl lg:text-6xl font-serif font-bold text-[#151515] leading-tight mb-6">
            The Grand <span className="italic text-primary font-normal">Library</span>
          </h1>
          <p className="text-xl text-[#262626]/80 mb-10 max-w-2xl mx-auto leading-relaxed">
            Browse our entire collection of suspenseful romance, historical tales, and unforgettable stories.
          </p>
        </div>

        {/* Search and Dynamic Genre Filters */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl shadow-sm border border-ink/5 mb-12 max-w-5xl mx-auto space-y-4">
          <div className="relative w-full">
            <Search className="w-5 h-5 absolute left-5 top-1/2 -translate-y-1/2 text-ink/40" />
            <input
              type="text"
              placeholder="Search titles, authors, genres..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#FAFAFA] border border-ink/10 rounded-2xl pl-14 pr-4 py-3.5 outline-none focus:border-primary/50 text-ink transition-colors"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {categoryOptions.map((cat) => {
              const isSelected = activeCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-2xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-primary text-white shadow-md shadow-primary/20'
                      : 'bg-[#FAFAFA] text-ink/70 border border-ink/10 hover:bg-ink/5 hover:text-ink'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Book Grid */}
        {filteredBooks.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-10">
            {filteredBooks.map((book) => {
              const genreLabels = resolveBookGenreLabels(book, genres);
              return (
                <motion.div
                  key={book.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="group cursor-pointer"
                  onClick={() => onBookSelect(book)}
                >
                  <div className="mb-4 transition-transform duration-200 group-hover:-translate-y-1.5">
                    <BookCover book={book} className="aspect-[3/4] w-full rounded-lg" />
                  </div>
                  <div className="px-1">
                    <h5 className="font-serif font-bold text-[20px] text-[#151515] group-hover:text-primary transition-colors truncate">
                      {book.title}
                    </h5>
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        onAuthorClick(book.author);
                      }}
                      className="text-xs text-primary hover:underline cursor-pointer relative z-10 inline-block"
                    >
                      {book.author}
                    </span>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {genreLabels.map((genreName) => (
                        <button
                          key={genreName}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveCategory(genreName);
                          }}
                          className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#EFF4FB] text-primary hover:bg-primary hover:text-white transition-colors cursor-pointer border border-primary/10"
                        >
                          {genreName}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-24 object-center flex flex-col items-center justify-center">
            <Search className="w-12 h-12 text-ink/20 mb-4" />
            <h3 className="text-2xl font-serif font-bold text-[#151515] mb-2">No stories found</h3>
            <p className="text-ink/60 mb-6">
              {searchQuery
                ? `We couldn't find any titles matching "${searchQuery}"${activeCategory !== 'All' ? ` in ${activeCategory}` : ''}.`
                : `No titles are currently tagged under "${activeCategory}".`}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
              className="bg-primary/10 text-primary px-6 py-2.5 rounded-full text-sm font-medium hover:bg-primary/20 transition-all border border-primary/20 cursor-pointer"
            >
              Show All Books
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};
