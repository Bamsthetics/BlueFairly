import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Sparkles } from 'lucide-react';
import { Book } from '../data';
import { BookCover } from './BookCover';

export const PublicLibraryView = ({ books, onBookSelect, onGoBack, onAuthorClick }: { books: Book[], onBookSelect: (book: Book) => void, onGoBack: () => void, onAuthorClick: (name: string) => void }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = ["All", "Dark Romance", "Historical", "Assassin Fiction", "Emotional"];

  const filteredBooks = books.filter(book => {
    const matchesSearch =
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === "All" || book.genre === activeCategory;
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
          <h1 className="text-5xl lg:text-6xl font-serif font-bold text-ink leading-tight mb-6">
            The Grand <span className="italic text-primary font-normal">Library</span>
          </h1>
          <p className="text-xl text-ink/70 mb-10 max-w-2xl mx-auto leading-relaxed">
            Browse our entire collection of suspenseful romance, historical tales, and unforgettable stories. 
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white p-4 rounded-3xl shadow-sm border border-ink/5 mb-12 flex flex-col md:flex-row gap-4 items-center max-w-4xl mx-auto justify-between">
            <div className="relative w-full md:flex-1">
              <Search className="w-5 h-5 absolute left-5 top-1/2 -translate-y-1/2 text-ink/40" />
              <input 
                type="text" 
                placeholder="Search titles, authors, keywords..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#FAFAFA] border border-ink/10 rounded-2xl pl-14 pr-4 py-3.5 outline-none focus:border-primary/50 text-ink transition-colors"
              />
            </div>
            
            <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
              {categories.map((cat) => (
                <button 
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${activeCategory === cat ? 'bg-primary text-white shadow-md shadow-primary/20' : 'bg-[#FAFAFA] text-ink/70 border border-ink/10 hover:bg-ink/5 hover:text-ink'}`}
                >
                   {cat}
                </button>
              ))}
            </div>
        </div>

        {/* Book Grid */}
        {filteredBooks.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-10">
            {filteredBooks.map((book) => (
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
                  <h5 className="font-serif font-bold text-base text-ink group-hover:text-primary transition-colors truncate">{book.title}</h5>
                  <span onClick={(e) => { e.stopPropagation(); onAuthorClick(book.author); }} className="text-xs text-primary hover:underline cursor-pointer relative z-10 inline-block">{book.author}</span>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 object-center flex flex-col items-center justify-center">
            <Search className="w-12 h-12 text-ink/20 mb-4" />
            <h3 className="text-2xl font-serif font-bold text-ink mb-2">No grimoires found</h3>
            <p className="text-ink/60 mb-6">We couldn't find any titles matching "{searchQuery}". Try different keywords.</p>
            <button 
              onClick={() => setSearchQuery('')}
              className="bg-primary/10 text-primary px-6 py-2.5 rounded-full text-sm font-medium hover:bg-primary/20 transition-all border border-primary/20"
            >
              Clear Search
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};
