import React from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, PenTool, Sparkles, BookOpen } from 'lucide-react';
import { Book } from '../data';

export const AuthorView = ({ authorName, books, onBookSelect, onGoBack }: { authorName: string, books: Book[], onBookSelect: (book: Book) => void, onGoBack: () => void }) => {
  const authorBooks = books.filter(b => b.author === authorName);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-bg-whimsical bg-opacity-50 relative pb-24 pattern-dots"
    >
      <div className="absolute top-0 left-0 w-full h-[60vh] bg-gradient-to-b from-white to-transparent pointer-events-none" />
      
      <div className="max-w-6xl mx-auto px-6 relative z-10 pt-32 lg:pt-40">
        
        <button 
          onClick={onGoBack} 
          className="flex items-center gap-2 text-ink/60 hover:text-ink transition-colors font-medium mb-10"
        >
          <ChevronLeft className="w-5 h-5" /> Back to library
        </button>

        {/* Header */}
        <div className="flex flex-col md:flex-row items-center md:items-start gap-10 lg:gap-16 mb-20 text-center md:text-left">
          <div className="w-32 h-32 md:w-48 md:h-48 rounded-full bg-gradient-to-br from-primary/10 to-primary/30 flex items-center justify-center border-4 border-white shadow-lg shrink-0">
            <PenTool className="w-12 h-12 md:w-16 md:h-16 text-primary" />
          </div>
          <div className="flex-1 mt-4 md:mt-6">
            <h1 className="text-4xl lg:text-6xl font-serif font-bold text-ink leading-tight mb-4">
              {authorName}
            </h1>
            <p className="text-lg text-ink/70 leading-relaxed max-w-3xl">
              An enchanting weaver of tales, capturing imaginations with worlds built on magic and mystery. Explore their curated collection that brings pages to life.
            </p>
          </div>
        </div>

        {/* Books by Author */}
        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-ink/5 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
           <h3 className="text-2xl font-serif font-bold text-ink mb-10 flex items-center gap-3">
             <BookOpen className="w-6 h-6 text-primary" />
             Works by {authorName}
           </h3>

           <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-10">
            {authorBooks.map((book) => (
              <motion.div 
                key={book.id}
                whileHover={{ y: -5 }}
                className="group cursor-pointer"
                onClick={() => onBookSelect(book)}
              >
                <div className={`aspect-[2/3] w-full rounded-r-xl bg-gradient-to-br ${book.color} book-shadow border-l-[6px] border-white/60 mb-5 relative overflow-hidden transition-transform duration-300`}>
                   <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                   <div className="absolute inset-0 p-5 flex flex-col justify-between items-center text-center">
                      <p className="text-[10px] uppercase tracking-widest text-ink/40 font-bold mt-2" />
                      <h4 className="font-serif font-bold text-lg text-ink/90 leading-tight absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full px-4">{book.title}</h4>
                      <p className="text-xs font-medium text-ink/60 mb-4 absolute bottom-0 left-0 right-0">{book.author}</p>
                   </div>
                </div>
                <div className="px-1 text-center md:text-left">
                  <h5 className="font-serif font-bold text-base text-ink group-hover:text-primary transition-colors truncate">{book.title}</h5>
                  <p className="text-xs text-ink/60">{book.author}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </motion.div>
  );
};
