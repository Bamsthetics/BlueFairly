import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Search, LogOut, Library, Compass, Clock, Star, Crown, BookMarked, Download } from 'lucide-react';
import { User, Book } from '../data';
import { BrandMark } from './BrandMark';
import { GeoPricing, formatSubscriptionPrice, getDefaultGeoPricing } from '../services/api';

export const DashboardView = ({
  user,
  books,
  geoPricing = getDefaultGeoPricing(),
  onBookSelect,
  onLogout,
  onSubscribe,
  onAuthorClick,
}: {
  user: User;
  books: Book[];
  geoPricing?: GeoPricing;
  onBookSelect: (book: Book) => void;
  onLogout: () => void;
  onSubscribe: () => void;
  onAuthorClick: (name: string) => void;
}) => {
  const [activeTab, setActiveTab] = useState<'explore' | 'library'>('explore');
  const [libraryFilter, setLibraryFilter] = useState<'all' | 'purchased' | 'downloaded'>('all');

  const myLibraryBooks = user.isSubscribed ? books : books.filter(b => user.purchasedBooks.includes(b.id.toString()));

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-[#F4F9FF] font-sans text-ink flex flex-col md:flex-row"
    >
      {/* Sidebar */}
      <aside className="md:w-64 bg-[#F4F9FF]/85 backdrop-blur-md md:flex flex-col md:fixed h-full z-20 w-full hidden">
        <div className="h-20 flex items-center px-8">
          <BrandMark className="h-12 w-auto" />
        </div>
        
        <div className="flex-1 py-6 px-5 space-y-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-primary/45 mb-3 px-3">Discover</p>
            <nav className="space-y-1.5">
              <button 
                onClick={() => setActiveTab('explore')}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-full transition-all cursor-pointer ${
                  activeTab === 'explore'
                    ? 'bg-white text-primary shadow-[0_4px_16px_rgba(30,58,138,0.08)] font-semibold'
                    : 'text-[#262626]/75 hover:text-primary hover:bg-white/60'
                }`}
              >
                <Compass className={`w-4 h-4 ${activeTab === 'explore' ? 'text-primary' : 'opacity-70'}`} /> Explore
              </button>
            </nav>
          </div>
          
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-primary/45 mb-3 px-3">My Books</p>
            <nav className="space-y-1.5">
              <button 
                onClick={() => setActiveTab('library')}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-full transition-all cursor-pointer ${
                  activeTab === 'library'
                    ? 'bg-white text-primary shadow-[0_4px_16px_rgba(30,58,138,0.08)] font-semibold'
                    : 'text-[#262626]/75 hover:text-primary hover:bg-white/60'
                }`}
              >
                <Library className={`w-4 h-4 ${activeTab === 'library' ? 'text-primary' : 'opacity-70'}`} /> My Collection
              </button>
            </nav>
          </div>
        </div>

        <div className="p-5 pt-4 pb-8">
          {!user.isSubscribed ? (
            <div className="bg-gradient-to-br from-[#1E3A8A] to-[#102660] p-5 rounded-2xl shadow-lg shadow-primary/15 mb-6 text-center text-white flex flex-col items-center">
              <div className="w-10 h-10 bg-white/15 rounded-full flex items-center justify-center mb-3 text-amber-300">
                 <Crown className="w-5 h-5" />
              </div>
              <h4 className="font-serif font-bold text-lg mb-1 text-white">BlueFairly Stars</h4>
              <p className="text-xs text-white/80 mb-4 leading-relaxed">Read everything with no limits.</p>
              <button onClick={onSubscribe} className="w-full bg-white text-primary py-2.5 px-4 rounded-full text-xs font-bold shadow-sm hover:bg-white/95 transition-colors cursor-pointer">
                Subscribe for {formatSubscriptionPrice(geoPricing)}/mo
              </button>
            </div>
          ) : (
            <div className="bg-white/80 border border-primary/10 p-5 rounded-2xl mb-6 text-center shadow-xs">
               <div className="text-primary font-serif font-bold mb-1">Active Member</div>
               <p className="text-xs text-ink/60">Unlimited reading unlocked</p>
            </div>
          )}

          <div className="flex items-center gap-3 px-2 py-2 rounded-2xl hover:bg-white/60 transition-colors">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-serif font-bold text-lg shrink-0">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 truncate">
               <div className="text-sm font-bold text-[#151515] truncate">{user.name}</div>
               <button type="button" className="text-xs text-ink/55 truncate cursor-pointer hover:text-primary transition-colors bg-transparent border-none p-0" onClick={onLogout}>Sign out</button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 md:ml-64 relative min-h-screen">
        <div className="absolute inset-0 pattern-dots pointer-events-none opacity-40" />
        <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-[#F4F9FF] to-transparent pointer-events-none" />

        <div className="relative z-10 px-8 lg:px-12 py-10 max-w-6xl mx-auto mt-16 md:mt-0">
          
          <AnimatePresence mode="wait">
            {activeTab === 'explore' ? (
              <motion.div 
                key="explore"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <header className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
                  <div>
                    <h1 className="text-3xl font-serif font-bold text-ink mb-1">Greetings, {user.name}</h1>
                    <p className="text-ink/60">What magical world will you visit today?</p>
                  </div>
                  
                  <div className="relative w-full md:w-72">
                    <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
                    <input 
                      type="text" 
                      placeholder="Search titles, authors..." 
                      className="w-full bg-white border border-ink/10 rounded-full pl-12 pr-4 py-2.5 outline-none focus:border-primary/50 text-sm transition-colors shadow-sm"
                    />
                  </div>
                </header>

                <section className="mb-16">
                  <h2 className="text-xl font-serif font-bold text-ink mb-6 flex items-center justify-between">
                    Continue reading
                  </h2>
                  <div className="bg-white rounded-3xl p-6 md:p-8 flex flex-col sm:flex-row items-center gap-8 shadow-sm border border-ink/5">
                    <div className="w-32 aspect-[2/3] bg-gradient-to-br from-[#E2A6A2] to-[#F3D7D5] rounded-r-lg book-shadow border-l-[4px] border-white/60 relative overflow-hidden flex-shrink-0 cursor-pointer" onClick={() => onBookSelect(books[0])}>
                      <div className="absolute inset-0 bg-black/5" />
                      <div className="absolute inset-0 p-4 flex flex-col justify-center items-center text-center">
                        <h4 className="font-serif font-bold text-sm text-ink/90 leading-tight">{books[0].title}</h4>
                      </div>
                    </div>
                    <div className="flex-1 w-full text-center sm:text-left">
                      <p className="text-xs uppercase tracking-widest text-primary font-bold mb-2">Currently Reading</p>
                      <h3 className="text-2xl font-serif font-bold text-ink mb-2">{books[0].title}</h3>
                      <span onClick={() => onAuthorClick(books[0].author)} className="text-ink/60 text-sm mb-6 hover:text-primary transition-colors cursor-pointer inline-block">{books[0].author}</span>
                      
                      <div className="flex items-center gap-4 max-w-md mx-auto sm:mx-0">
                        <div className="flex-1 h-2 bg-ink/5 rounded-full overflow-hidden">
                          <div className="h-full w-1/3 bg-primary rounded-full" />
                        </div>
                        <span className="text-xs font-medium text-ink/50">32%</span>
                      </div>
                      
                      <button onClick={() => onBookSelect(books[0])} className="mt-8 w-full sm:w-auto bg-primary text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-primary/90 transition-all shadow-md shadow-primary/20 hover:-translate-y-0.5">
                        Resume Chapter 4
                      </button>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-xl font-serif font-bold text-ink mb-6">Popular this week</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
                    {books.map((book) => (
                      <div 
                        key={book.id}
                        className="group cursor-pointer"
                        onClick={() => onBookSelect(book)}
                      >
                        <div className={`aspect-[2/3] w-full rounded-r-xl bg-gradient-to-br ${book.color} book-shadow border-l-[6px] border-white/60 mb-5 relative overflow-hidden transition-transform duration-300 group-hover:-translate-y-2`}>
                           <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                           <div className="absolute inset-0 p-5 flex flex-col justify-between items-center text-center">
                              <p className="text-[10px] uppercase tracking-widest text-ink/40 font-bold mt-2">Staff Pick</p>
                              <h4 className="font-serif font-bold text-lg text-ink/90 leading-tight">{book.title}</h4>
                              <span onClick={(e) => { e.stopPropagation(); onAuthorClick(book.author); }} className="text-xs font-medium text-ink/60 mb-2 hover:text-primary transition-colors cursor-pointer relative z-10 inline-block">{book.author}</span>
                           </div>
                        </div>
                        <div className="px-1">
                          <h5 className="font-serif font-bold text-base text-ink group-hover:text-primary transition-colors">{book.title}</h5>
                          <span onClick={(e) => { e.stopPropagation(); onAuthorClick(book.author); }} className="text-xs text-ink/60 hover:text-primary transition-colors cursor-pointer relative z-10 inline-block">{book.author}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </motion.div>
            ) : (
              <motion.div 
                key="library"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <header className="mb-10">
                  <h1 className="text-3xl font-serif font-bold text-ink mb-2">My Collection</h1>
                  <p className="text-ink/60">Your personal library of enchanting tales.</p>
                </header>

                <div className="bg-white rounded-2xl p-2 border border-ink/5 shadow-sm inline-flex mb-10 overflow-x-auto max-w-full">
                   <button 
                     onClick={() => setLibraryFilter('all')}
                     className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${libraryFilter === 'all' ? 'bg-primary/5 text-primary' : 'text-ink/60 hover:text-ink hover:bg-ink/5'}`}
                   >
                     All Books
                   </button>
                   <button 
                     onClick={() => setLibraryFilter('purchased')}
                     className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${libraryFilter === 'purchased' ? 'bg-primary/5 text-primary' : 'text-ink/60 hover:text-ink hover:bg-ink/5'}`}
                   >
                     Purchased
                   </button>
                   <button 
                     onClick={() => setLibraryFilter('downloaded')}
                     className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap flex items-center gap-2 ${libraryFilter === 'downloaded' ? 'bg-primary/5 text-primary' : 'text-ink/60 hover:text-ink hover:bg-ink/5'}`}
                   >
                     <Download className="w-4 h-4" /> Downloaded
                   </button>
                </div>

                {myLibraryBooks.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6 lg:gap-8">
                    {myLibraryBooks.map((book) => (
                      <div 
                        key={book.id}
                        className="group cursor-pointer"
                        onClick={() => onBookSelect(book)}
                      >
                        <div className={`aspect-[2/3] w-full rounded-r-xl bg-gradient-to-br ${book.color} book-shadow border-l-[6px] border-white/60 mb-5 relative overflow-hidden transition-transform duration-300 group-hover:-translate-y-2`}>
                           <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                           <div className="absolute inset-0 p-5 flex flex-col justify-between items-center text-center">
                              {user.purchasedBooks.includes(book.id.toString()) ? (
                                <div className="absolute top-2 right-2 bg-white/90 p-1.5 rounded-lg shadow-sm">
                                  <BookMarked className="w-4 h-4 text-primary" />
                                </div>
                              ) : null}
                              <div className="flex-1 flex flex-col items-center justify-center">
                                <h4 className="font-serif font-bold text-lg text-ink/90 leading-tight mb-2">{book.title}</h4>
                                <span onClick={(e) => { e.stopPropagation(); onAuthorClick(book.author); }} className="text-xs font-medium text-ink/60 hover:text-primary transition-colors cursor-pointer relative z-10 inline-block">{book.author}</span>
                              </div>
                           </div>
                        </div>
                        <div className="px-1 text-center md:text-left">
                          <h5 className="font-serif font-bold text-base text-ink group-hover:text-primary transition-colors truncate">{book.title}</h5>
                          <span onClick={(e) => { e.stopPropagation(); onAuthorClick(book.author); }} className="text-xs text-ink/60 hover:text-primary transition-colors cursor-pointer relative z-10 inline-block">{book.author}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-24 bg-white/50 rounded-3xl border border-ink/5 border-dashed">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                      <Library className="w-8 h-8 text-ink/20" />
                    </div>
                    <h3 className="text-xl font-serif font-bold text-ink mb-2">Your library is empty</h3>
                    <p className="text-ink/60 mb-6 max-w-sm mx-auto">You haven't added any books to your collection yet. Start exploring to find your first story.</p>
                    <button 
                      onClick={() => setActiveTab('explore')}
                      className="bg-primary text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
                    >
                      Explore Library
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile Bottom Nav (Optional, since sidebar is hidden) */}
      <div className="md:hidden fixed bottom-0 left-0 w-full bg-[#F4F9FF]/90 backdrop-blur-xl border-t border-primary/10 z-50 flex justify-around p-3 pb-safe">
         <button 
           onClick={() => setActiveTab('explore')}
           className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${activeTab === 'explore' ? 'text-primary' : 'text-ink/50'}`}
         >
           <Compass className="w-6 h-6" />
           <span className="text-[10px] font-medium uppercase tracking-wider">Explore</span>
         </button>
         <button 
           onClick={() => setActiveTab('library')}
           className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${activeTab === 'library' ? 'text-primary' : 'text-ink/50'}`}
         >
           <Library className="w-6 h-6" />
           <span className="text-[10px] font-medium uppercase tracking-wider">Library</span>
         </button>
      </div>
    </motion.div>
  );
};
