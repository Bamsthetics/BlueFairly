import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { Book } from '../data';

interface BookCoverProps {
  book: Book;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  unframed?: boolean;
}

export const BookCover: React.FC<BookCoverProps> = ({
  book,
  className = '',
  size = 'md',
  unframed = false,
}) => {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(book.coverImage && !imgError);
  const isDark = Boolean(book.accentText);

  if (showImage) {
    return (
      <div className={`relative select-none bg-transparent ${className}`}>
        <img
          src={book.coverImage}
          alt={book.title}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-contain block"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${book.color} ${
        unframed ? '' : 'book-shadow'
      } select-none ${className}`}
    >
      <>
        {/* Subtle spine shading and inner editorial border */}
        <div className="book-spine-overlay absolute inset-0 pointer-events-none" />
          <div
            className={`absolute inset-3 border ${
              isDark ? 'border-white/15' : 'border-ink/10'
            } rounded-sm pointer-events-none`}
          />

          <div
            className={`relative z-10 h-full w-full flex flex-col justify-between items-center text-center ${
              size === 'sm' ? 'p-4' : size === 'lg' ? 'p-8' : 'p-6'
            } ${isDark ? 'text-white/90' : 'text-ink/90'}`}
          >
            <div
              className={`text-[10px] tracking-[0.22em] uppercase font-semibold ${
                isDark ? 'text-white/55' : 'text-ink/50'
              }`}
            >
              {book.genre}
            </div>

            <div className="my-auto px-1">
              <h4
                className={`font-serif font-bold leading-snug text-balance ${
                  size === 'sm'
                    ? 'text-sm'
                    : size === 'lg'
                    ? 'text-2xl lg:text-3xl'
                    : 'text-lg sm:text-xl'
                }`}
              >
                {book.title}
              </h4>
            </div>

            <div className="flex flex-col items-center gap-2">
              <BookOpen
                className={`w-4 h-4 ${isDark ? 'text-white/40' : 'text-ink/35'}`}
                aria-hidden="true"
              />
              <span
                className={`text-xs font-medium ${
                  isDark ? 'text-white/70' : 'text-ink/65'
                }`}
              >
                {book.author}
              </span>
            </div>
        </div>
      </>
    </div>
  );
};
