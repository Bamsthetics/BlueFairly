import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Star,
  ArrowRight,
  Menu,
  ChevronLeft,
  Lock,
  Download,
  CheckCircle2,
  X,
  User as UserIcon,
  Check,
  Crown,
} from 'lucide-react';
import { Book, Chapter, Genre, User } from './data';
import { BookCover } from './components/BookCover';
import { BrandMark } from './components/BrandMark';
import { AuthView } from './components/AuthView';
import { DashboardView } from './components/DashboardView';
import { PricingView } from './components/PricingView';
import { CheckoutSuccessView } from './components/CheckoutSuccessView';
import { PublicLibraryView } from './components/PublicLibraryView';
import { AboutView } from './components/AboutView';
import { ContactView } from './components/ContactView';
import { AuthorView } from './components/AuthorView';
import { PrivacyView } from './components/PrivacyView';
import { TermsView } from './components/TermsView';
import { RefundView } from './components/RefundView';
import { AdminDashboardView } from './components/AdminDashboardView';
import {
  GeoPricing,
  computeFallbackGenresWithCounts,
  fetchBookBySlug,
  fetchBooks,
  fetchGenres,
  fetchGeoPricing,
  formatBookPrice,
  formatFreePrice,
  formatSubscriptionPrice,
  getDefaultGeoPricing,
  getFallbackBooksWithSlugs,
  initializePayment,
  resolveBookGenreLabels,
  verifyPayment,
} from './services/api';

/**
 * Optional backdrop image path for the "Letters From Our Library's Ravens" banner.
 * Add your local asset path or URL here later (e.g. "/assets/raven-letters-bg.jpg").
 */
const RAVEN_BANNER_IMAGE = 'https://assets.bluefairly.com/brand/newsletter-image.png';

type ViewState =
  | 'landing'
  | 'preview'
  | 'reading'
  | 'auth'
  | 'dashboard'
  | 'pricing'
  | 'checkout-success'
  | 'public-library'
  | 'about'
  | 'contact'
  | 'author'
  | 'privacy'
  | 'terms'
  | 'refund'
  | 'admin';

const Navbar = ({
  currentView,
  onNavigateHome,
  onNavigateView,
  onLoginClick,
  onLibraryClick,
  user,
}: {
  currentView: ViewState;
  onNavigateHome: () => void;
  onNavigateView: (view: ViewState) => void;
  onLoginClick: () => void;
  onLibraryClick: () => void;
  user: User | null;
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<'pricing' | 'raven-letters' | null>(null);

  useEffect(() => {
    let rafId: number | null = null;
    const updateScrollState = () => {
      rafId = null;
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setIsScrolled((prev) => {
        if (!prev && y > 28) return true;
        if (prev && y < 8) return false;
        return prev;
      });
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (currentView !== 'landing') {
      setActiveSection(null);
    }
  }, [currentView]);

  const scrollToSection = (id: 'pricing' | 'raven-letters') => {
    setIsMenuOpen(false);
    setActiveSection(id);
    if (currentView !== 'landing') {
      onNavigateView('landing');
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 180);
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header className="fixed top-2 left-0 right-0 w-full z-50 px-4 sm:px-6 pointer-events-none">
        <div
          className={`pointer-events-auto mx-auto flex items-center justify-between gap-8 h-16 md:h-[68px] rounded-full border transform-gpu transition-[max-width,background-color,box-shadow,border-color] duration-300 ease-out ${
            isScrolled
              ? 'max-w-5xl px-6 md:px-9 bg-white/75 backdrop-blur-xl shadow-[0_8px_32px_rgba(21,21,21,0.08)] border-white/60'
              : currentView === 'landing'
              ? 'max-w-7xl px-6 md:px-10 bg-transparent border-transparent shadow-none'
              : 'max-w-7xl px-6 md:px-10 bg-[#F4F9FF] border-transparent shadow-none'
          }`}
        >
          {/* Zone 1: Brand Logo */}
          <button
            onClick={() => {
              setActiveSection(null);
              onNavigateHome();
            }}
            aria-label="BlueFairly Home"
            className="flex items-center cursor-pointer bg-transparent border-none p-0 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
          >
            <BrandMark className="h-12 md:h-14 w-auto" />
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#262626]">
          <button
            onClick={() => {
              setIsMenuOpen(false);
              setActiveSection(null);
              onNavigateView('public-library');
            }}
            className={`hover:text-primary transition-colors cursor-pointer bg-transparent border-none whitespace-nowrap shrink-0 ${
              currentView === 'public-library' ? 'text-[#EC55EF] font-semibold' : ''
            }`}
          >
            Library
          </button>
          <button
            onClick={() => scrollToSection('pricing')}
            className={`hover:text-primary transition-colors cursor-pointer bg-transparent border-none whitespace-nowrap shrink-0 ${
              currentView === 'pricing' || (currentView === 'landing' && activeSection === 'pricing')
                ? 'text-[#EC55EF] font-semibold'
                : ''
            }`}
          >
            Pricing
          </button>
          <button
            onClick={() => {
              setIsMenuOpen(false);
              setActiveSection(null);
              onNavigateView('about');
            }}
            className={`hover:text-primary transition-colors cursor-pointer bg-transparent border-none whitespace-nowrap shrink-0 ${
              currentView === 'about' ? 'text-[#EC55EF] font-semibold' : ''
            }`}
          >
            About
          </button>
          <button
            onClick={() => {
              setIsMenuOpen(false);
              setActiveSection(null);
              onNavigateView('contact');
            }}
            className={`hover:text-primary transition-colors cursor-pointer bg-transparent border-none whitespace-nowrap shrink-0 ${
              currentView === 'contact' ? 'text-[#EC55EF] font-semibold' : ''
            }`}
          >
            Contact
          </button>
          <button
            onClick={() => scrollToSection('raven-letters')}
            className={`hover:text-primary transition-colors cursor-pointer bg-transparent border-none whitespace-nowrap shrink-0 ${
              currentView === 'landing' && activeSection === 'raven-letters'
                ? 'text-[#EC55EF] font-semibold'
                : ''
            }`}
          >
            Raven Letters
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="hidden md:flex items-center shrink-0">
          {user ? (
            <button
              onClick={onLibraryClick}
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80 transition-colors cursor-pointer bg-transparent border-none whitespace-nowrap shrink-0"
            >
              <span className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary font-serif font-bold text-xs">
                {user.name.charAt(0).toUpperCase()}
              </span>
              <span>My Library</span>
            </button>
          ) : (
            <button
              onClick={onLoginClick}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-ink hover:text-primary hover:bg-primary/5 transition-colors cursor-pointer bg-transparent border-none whitespace-nowrap shrink-0"
            >
              <UserIcon className="w-4 h-4 text-ink/70" />
              <span>Log in</span>
            </button>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden text-ink hover:bg-ink/5 p-2 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto md:hidden mt-2 max-w-5xl mx-auto rounded-3xl bg-white/95 backdrop-blur-xl border border-slate-200/70 shadow-xl overflow-hidden"
          >
            <div className="px-10 py-5 flex flex-col gap-3 text-sm font-medium text-ink/80">
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  onNavigateView('public-library');
                }}
                className="text-left py-2.5 border-b border-slate-100 hover:text-primary transition-colors cursor-pointer"
              >
                Library
              </button>
              <button
                onClick={() => scrollToSection('pricing')}
                className="text-left py-2.5 border-b border-slate-100 hover:text-primary transition-colors cursor-pointer"
              >
                Pricing
              </button>
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  onNavigateView('about');
                }}
                className="text-left py-2.5 border-b border-slate-100 hover:text-primary transition-colors cursor-pointer"
              >
                About
              </button>
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  onNavigateView('contact');
                }}
                className="text-left py-2.5 border-b border-slate-100 hover:text-primary transition-colors cursor-pointer"
              >
                Contact
              </button>
              <button
                onClick={() => scrollToSection('raven-letters')}
                className="text-left py-2.5 border-b border-slate-100 hover:text-primary transition-colors cursor-pointer"
              >
                Raven Letters
              </button>

              <div className="pt-2">
                {user ? (
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      onLibraryClick();
                    }}
                    className="w-full py-3 rounded-full font-semibold text-white bg-primary hover:bg-primary/90 transition-colors cursor-pointer"
                  >
                    My Library ({user.name})
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      onLoginClick();
                    }}
                    className="w-full py-3 rounded-full font-semibold text-white bg-primary hover:bg-primary/90 transition-colors cursor-pointer"
                  >
                    Log in
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </header>
      {currentView !== 'landing' && <div className="h-20 md:h-24" aria-hidden="true" />}
    </>
  );
};

const Hero = ({
  featuredBooks,
  onBookSelect,
  onStartReading,
}: {
  featuredBooks: Book[];
  onBookSelect: (book: Book) => void;
  onStartReading: () => void;
}) => {
  const leftBook = featuredBooks[0];
  const centerBook = featuredBooks[3] || featuredBooks[1];
  const rightBook = featuredBooks[1];

  return (
    <section className="relative bg-[#F4F9FF] pattern-dots pt-28 pb-32 lg:pt-36 lg:pb-40 overflow-hidden">
      {/* Spinning gradient flower accents */}
      <img
        src="https://assets.bluefairly.com/brand/gradient%20blue.svg"
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none select-none hidden md:block absolute top-28 left-[38%] w-[40px] h-[40px] animate-spin-medium z-10"
      />
      <img
        src="https://assets.bluefairly.com/brand/gradient%20pink%20fower.svg"
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none select-none hidden md:block absolute top-32 left-[55%] w-[40px] h-[40px] animate-spin-medium-reverse z-10"
      />
      <img
        src="https://assets.bluefairly.com/brand/gradient%20pink%20fower.svg"
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none select-none hidden md:block absolute bottom-28 left-[38%] w-[40px] h-[40px] animate-spin-medium z-10"
      />
      <img
        src="https://assets.bluefairly.com/brand/gradient%20blue.svg"
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none select-none hidden lg:block absolute bottom-36 right-[6%] w-[40px] h-[40px] animate-spin-medium-reverse z-10"
      />

      <div className="max-w-7xl mx-auto px-10 md:px-16 relative z-10 grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        {/* Left copy */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 text-center lg:text-left"
        >
          <div className="inline-flex items-center gap-2.5 bg-[#F8FBFF]/95 border border-white px-5 py-2.5 rounded-full shadow-[0_8px_24px_rgba(30,58,138,0.10)] text-[#1E3A8A] text-sm font-medium mb-7">
            <BookOpen className="w-4 h-4 shrink-0 fill-[#1E3A8A] text-[#1E3A8A]" aria-hidden="true" />
            <span>Lose yourself in a new world everyday</span>
          </div>

          <h1 className="text-[40px] sm:text-[48px] md:text-[56px] font-serif font-bold text-[#151515] leading-[1.12] tracking-tight mb-6 text-balance max-w-xl mx-auto lg:mx-0">
            You&apos;re only one{' '}
            <span className="italic font-normal text-primary">book</span> away
            from a good{' '}
            <span className="italic font-normal text-primary">mood</span>!
          </h1>

          <p className="text-base sm:text-lg text-[#262626] leading-relaxed mb-9 max-w-lg mx-auto lg:mx-0">
            Read endlessly with our unlimited subscription, or purchase the
            stories you want to keep forever. The choice is yours, the magic is
            everywhere.
          </p>

          <div className="flex justify-center lg:justify-start">
            <button
              onClick={onStartReading}
              className="h-[56px] min-w-[235px] sm:min-w-[260px] px-12 bg-[#1E3A8A] text-white rounded-full text-sm font-semibold hover:bg-gradient-to-r hover:from-[#60A5FA] hover:to-[#1E3A8A] transition-all duration-200 shadow-lg shadow-primary/20 hover:-translate-y-0.5 inline-flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Start Reading</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

        {/* Right staggered 3-book showcase */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 flex items-center justify-center"
        >
          <div className="hero-book-cluster">
            {/* Back-right tilted book */}
            {rightBook && (
              <button
                type="button"
                onClick={() => onBookSelect(rightBook)}
                aria-label={`Preview ${rightBook.title}`}
                className="hero-book-card hero-book-right group p-0 bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
              >
                <BookCover book={rightBook} size="sm" unframed className="w-full h-full" />
              </button>
            )}

            {/* Center tall anchor book */}
            {centerBook && (
              <button
                type="button"
                onClick={() => onBookSelect(centerBook)}
                aria-label={`Preview ${centerBook.title}`}
                className="hero-book-card hero-book-main group p-0 bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer text-left"
              >
                <BookCover book={centerBook} size="md" unframed className="w-full h-full" />
              </button>
            )}

            {/* Front-left overlapping book */}
            {leftBook && (
              <button
                type="button"
                onClick={() => onBookSelect(leftBook)}
                aria-label={`Preview ${leftBook.title}`}
                className="hero-book-card hero-book-left group p-0 bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
              >
                <BookCover book={leftBook} size="sm" unframed className="w-full h-full" />
              </button>
            )}
          </div>
        </motion.div>
      </div>

      {/* Open-book bottom shape divider */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0 w-full overflow-hidden leading-none z-10"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 110"
          preserveAspectRatio="none"
          className="block w-full h-[64px] sm:h-[84px] lg:h-[108px]"
        >
          <path
            d="M0,104 Q480,100 720,10 Q960,100 1440,104 L1440,110 L0,110 Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>
    </section>
  );
};

const CuratedSection = ({
  books,
  onBookSelect,
  onViewAllClick,
}: {
  books: Book[];
  onBookSelect: (book: Book) => void;
  onViewAllClick: () => void;
}) => (
  <section id="curated" className="py-20 lg:py-24 bg-white">
    <div className="max-w-7xl mx-auto px-10 md:px-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
        <div>
          <h2 className="text-[36px] sm:text-[44px] leading-tight font-serif font-bold text-primary mb-2">
            Curated for you
          </h2>
          <p className="text-[#262626]/85 text-base">
            Lose yourself in this week&apos;s most enchanting tales.
          </p>
        </div>
        <button
          onClick={onViewAllClick}
          className="text-sm font-semibold text-[#151515] hover:text-primary transition-colors inline-flex items-center gap-1.5 cursor-pointer bg-transparent border-none whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <span>View All Library</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
        {books.map((book) => (
          <button
            key={book.id}
            type="button"
            onClick={() => onBookSelect(book)}
            className="group text-left cursor-pointer bg-transparent border-none p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
          >
            <div className="transition-transform duration-200 group-hover:-translate-y-1.5">
              <BookCover
                book={book}
                className="aspect-[3/4] w-full rounded-lg"
              />
            </div>
            <h3 className="font-serif font-medium text-[20px] lg:text-[22px] text-[#151515] mt-4 leading-snug group-hover:text-primary transition-colors">
              {book.title}
            </h3>
          </button>
        ))}
      </div>
    </div>
  </section>
);

const TestimonialsSection = () => (
  <section className="py-20 lg:py-24 bg-[#193B8F] text-white">
    <div className="max-w-7xl mx-auto px-10 md:px-16">
      <h2 className="text-3xl lg:text-4xl font-serif font-bold text-center mb-12 text-balance">
        What Our Readers Have To Say
      </h2>

      <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        {[
          {
            quote:
              'Bluefairly feels less like an app and more like a cozy corner bookstore. The curations are always wonderfully magical.',
            name: 'Linda K.',
            role: 'Fantasy Lover',
          },
          {
            quote:
              "I have tried almost every reading platform out there, and the stories here are just outstanding. I can't ever forget my first read The Hangman and The Queen. It genuinely feels like a cozy library built here.",
            name: 'Chloe M.',
            role: 'Fiction Enthusiast',
          },
        ].map((item, idx) => (
          <div
            key={idx}
            className="bg-[#2D4EA3]/85 border border-white/15 rounded-2xl p-8 lg:p-10 flex flex-col justify-between"
          >
            <div>
              <div className="flex gap-1 text-amber-400 mb-6" aria-label="5 out of 5 stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="font-serif italic text-base lg:text-lg leading-relaxed text-white/95 mb-8">
                &ldquo;{item.quote}&rdquo;
              </p>
            </div>
            <div>
              <p className="font-semibold text-sm text-white">{item.name}</p>
              <p className="text-white/70 text-xs mt-1">{item.role}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const ChooseJourneySection = ({
  geoPricing,
  onContinueFree,
  onSubscribe,
}: {
  geoPricing: GeoPricing;
  onContinueFree: () => void;
  onSubscribe: () => void;
}) => (
  <section id="pricing" className="py-20 lg:py-24 bg-[#EFF4FB]">
    <div className="max-w-7xl mx-auto px-10 md:px-16">
      <div className="text-center mb-14">
        <h2 className="text-3xl lg:text-4xl font-serif font-bold text-[#151515] mb-3 text-balance">
          Choose your journey
        </h2>
        <p className="text-[#262626]/85 text-base max-w-xl mx-auto leading-relaxed">
          Unlock all the books in BlueFairly library with our BlueFairly Stars
          subscription, or continue to pay as you go. We add new stories monthly.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
        {/* Free Tier */}
        <div className="bg-white rounded-3xl p-8 lg:p-10 border border-slate-200/90 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xl lg:text-2xl font-serif font-bold text-[#151515] mb-3">
              BlueFairly Fairies
            </h3>
            <div className="flex items-baseline gap-1 mb-3 tabular-nums">
              <span className="text-4xl lg:text-5xl font-serif font-bold text-[#151515]">
                {formatFreePrice(geoPricing)}
              </span>
              <span className="text-sm text-[#262626]/75 font-medium">/month</span>
            </div>
            <p className="text-sm text-[#262626]/85 mb-8 leading-relaxed">
              Pay only for the stories you want to keep forever.
            </p>

            <ul className="space-y-3.5 mb-10">
              {[
                'Read first chapters free',
                'Pay per book for lifetime access',
                'Download purchased books',
              ].map((feature) => (
                <li key={feature} className="flex items-center gap-3 text-sm text-ink/80">
                  <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 text-ink/60" />
                  </span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            onClick={onContinueFree}
            className="w-full py-3.5 px-6 rounded-full text-sm font-semibold text-ink bg-white border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            Continue for free
          </button>
        </div>

        {/* Paid Subscription Tier */}
        <div className="bg-[#1B3B96] text-white rounded-3xl p-8 lg:p-10 shadow-xl relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 bg-white text-primary text-[11px] font-bold uppercase tracking-wider px-4 py-1.5 rounded-bl-2xl">
            Most Popular
          </div>

          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <Crown className="w-5 h-5 text-amber-300 shrink-0" aria-hidden="true" />
              <h3 className="text-xl lg:text-2xl font-serif font-bold text-white">
                BlueFairly Stars
              </h3>
            </div>
            <div className="flex items-baseline gap-1 mb-3 tabular-nums">
              <span className="text-4xl lg:text-5xl font-serif font-bold text-white">
                {formatSubscriptionPrice(geoPricing)}
              </span>
              <span className="text-sm text-white/75 font-medium">/month</span>
            </div>
            <p className="text-sm text-white/85 mb-8 leading-relaxed">
              Read as much as you want whenever you want.
            </p>

            <ul className="space-y-3.5 mb-10">
              {[
                'Unlimited access to the entire library',
                'Early access to all new book releases',
                'Cancel anytime',
              ].map((feature) => (
                <li key={feature} className="flex items-center gap-3 text-sm text-white/95">
                  <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 text-white" />
                  </span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            onClick={onSubscribe}
            className="w-full py-3.5 px-6 rounded-full text-sm font-semibold text-primary bg-white hover:bg-white/95 transition-colors cursor-pointer shadow-md whitespace-nowrap"
          >
            Subscribe
          </button>
        </div>
      </div>
    </div>
  </section>
);

const EditorsFavoritesSection = ({
  books,
  onBookSelect,
  onAuthorClick,
}: {
  books: Book[];
  onBookSelect: (book: Book) => void;
  onAuthorClick: (name: string) => void;
}) => (
  <section className="py-20 lg:py-24 bg-white">
    <div className="max-w-7xl mx-auto px-10 md:px-16">
      <div className="text-center mb-12">
        <h2 className="text-3xl lg:text-4xl font-serif font-bold text-[#151515] mb-2">
          Some Editor&apos;s Favorites
        </h2>
        <p className="text-[#262626]/85 text-base">
          Lose yourself in this week&apos;s most enchanting tales.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
        {books.map((book) => (
          <div key={book.id} className="group">
            <button
              type="button"
              onClick={() => onBookSelect(book)}
              className="w-full text-left cursor-pointer bg-transparent border-none p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
            >
              <div className="transition-transform duration-200 group-hover:-translate-y-1.5">
                <BookCover
                  book={book}
                  className="aspect-[3/4] w-full rounded-lg"
                />
              </div>
              <h3 className="font-serif font-medium text-[20px] lg:text-[22px] text-[#151515] mt-4 leading-snug group-hover:text-primary transition-colors">
                {book.title}
              </h3>
            </button>
            <button
              type="button"
              onClick={() => onAuthorClick(book.author)}
              className="text-sm text-primary hover:underline mt-1 cursor-pointer bg-transparent border-none p-0"
            >
              {book.author}
            </button>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const RavenLettersSection = ({
  onPrivacyClick,
}: {
  onPrivacyClick: () => void;
}) => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail('');
  };

  return (
    <section id="raven-letters" className="bg-white pb-20 lg:pb-24 px-10 md:px-16">
      <div className="max-w-5xl mx-auto rounded-2xl overflow-hidden relative bg-gradient-to-br from-[#0D1E4A] via-[#1B357A] to-[#112250] px-6 py-14 sm:px-14 lg:py-16 text-center text-white shadow-xl">
        {RAVEN_BANNER_IMAGE && (
          <>
            <img
              src={RAVEN_BANNER_IMAGE}
              alt=""
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/55 to-slate-950/55" />
          </>
        )}

        {/* Subtle atmospheric starry accents when background image is not yet added */}
        {!RAVEN_BANNER_IMAGE && (
          <div className="pointer-events-none absolute inset-0 opacity-25" aria-hidden="true">
            <div className="absolute -top-24 -left-16 w-72 h-72 rounded-full bg-sky-400/30 blur-3xl" />
            <div className="absolute -bottom-24 -right-16 w-80 h-80 rounded-full bg-indigo-400/25 blur-3xl" />
          </div>
        )}

        <div className="relative z-10 max-w-xl mx-auto">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold mb-3 text-balance">
            Letters From Our Library&apos;s Ravens
          </h2>
          <p className="text-sm sm:text-base text-white/85 mb-8 leading-relaxed">
            Fresh stories, Author Secrets, Exclusive Lore, and Reading Updates
            delivered straight to your inbox!
          </p>

          {submitted ? (
            <div className="bg-white/15 border border-white/25 rounded-xl px-6 py-5 text-white">
              <div className="flex items-center justify-center gap-2 font-semibold mb-1">
                <CheckCircle2 className="w-5 h-5 text-emerald-300" />
                <span>You&apos;re in the Inner Circle!</span>
              </div>
              <p className="text-xs text-white/80">
                Keep an eye on your inbox for our next raven dispatch.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <label htmlFor="raven-email" className="sr-only">
                Email Address
              </label>
              <input
                id="raven-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address *"
                required
                className="w-full bg-white text-ink placeholder:text-ink/45 rounded-full px-6 py-3.5 text-sm outline-none focus:ring-2 focus:ring-sky-300 shadow-sm"
              />
              <button
                type="submit"
                className="w-full bg-[#1E3A8A] hover:bg-gradient-to-r hover:from-[#60A5FA] hover:to-[#1E3A8A] text-white font-semibold text-sm py-3.5 px-6 rounded-full transition-all cursor-pointer shadow-md"
              >
                Join the Inner Circle of Readers!
              </button>
            </form>
          )}

          <p className="text-xs text-white/75 mt-4">
            We don&apos;t spam! Read our{' '}
            <button
              type="button"
              onClick={onPrivacyClick}
              className="underline text-sky-200 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0"
            >
              privacy policy
            </button>{' '}
            for more info.
          </p>
        </div>
      </div>
    </section>
  );
};

const Footer = ({
  genres,
  onNavigate,
  onGenreSelect,
}: {
  genres: Genre[];
  onNavigate: (view: ViewState) => void;
  onGenreSelect: (genreName: string) => void;
}) => {
  const featuredGenreNames = ['Dark Romance', 'Historical', 'Assassin Fiction', 'Emotional'];
  const footerGenres =
    genres.length > 0
      ? [
          ...genres.filter((g) => featuredGenreNames.includes(g.name)),
          ...genres.filter((g) => !featuredGenreNames.includes(g.name)),
        ].slice(0, 6)
      : featuredGenreNames.map((name) => ({ id: name, name, slug: name.toLowerCase() }));

  return (
  <footer className="bg-[#102660] text-white/80">
    <div className="max-w-7xl mx-auto px-10 md:px-16 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
      {/* Brand */}
      <div>
        <button
          type="button"
          aria-label="BlueFairly Home"
          onClick={() => {
            onNavigate('landing');
            window.scrollTo(0, 0);
          }}
          className="flex items-center mb-5 cursor-pointer bg-transparent border-none p-0 text-left"
        >
          <BrandMark variant="light" className="h-14 w-auto" />
        </button>
        <p className="text-sm text-white/75 leading-relaxed max-w-xs">
          Get lost in a world of suspense filled romance books.
        </p>
      </div>

      {/* Library */}
      <div>
        <h4 className="text-white font-serif font-bold text-base mb-4">
          Library
        </h4>
        <ul className="space-y-2.5 text-sm">
          {footerGenres.map((genre) => (
            <li key={genre.id}>
              <button
                type="button"
                onClick={() => onGenreSelect(genre.name)}
                className="hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0"
              >
                {genre.name}
              </button>
            </li>
          ))}
          <li className="pt-1">
            <button
              type="button"
              onClick={() => onGenreSelect('All')}
              className="font-semibold text-white hover:text-sky-200 transition-colors inline-flex items-center gap-1 cursor-pointer bg-transparent border-none p-0"
            >
              <span>View All Genres</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </li>
        </ul>
      </div>

      {/* Company */}
      <div>
        <h4 className="text-white font-serif font-bold text-base mb-4">
          Company
        </h4>
        <ul className="space-y-2.5 text-sm">
          <li>
            <button
              type="button"
              onClick={() => {
                onNavigate('about');
                window.scrollTo(0, 0);
              }}
              className="hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0"
            >
              About
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => {
                onNavigate('auth');
                window.scrollTo(0, 0);
              }}
              className="hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0"
            >
              Log In
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => {
                onNavigate('pricing');
                window.scrollTo(0, 0);
              }}
              className="hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0"
            >
              Pricing
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => {
                onNavigate('privacy');
                window.scrollTo(0, 0);
              }}
              className="hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0"
            >
              Privacy Policy
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => {
                onNavigate('terms');
                window.scrollTo(0, 0);
              }}
              className="hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0"
            >
              Terms Of Service
            </button>
          </li>
        </ul>
      </div>

      {/* Connect */}
      <div>
        <h4 className="text-white font-serif font-bold text-base mb-4">
          Connect with us
        </h4>
        <div className="flex flex-wrap items-center gap-2.5">
          {[
            { label: 'Instagram', short: 'IG' },
            { label: 'TikTok', short: 'TT' },
            { label: 'Pinterest', short: 'PI' },
            { label: 'X', short: 'X' },
            { label: 'YouTube', short: 'YT' },
          ].map((social) => (
            <button
              key={social.label}
              type="button"
              aria-label={`BlueFairly on ${social.label}`}
              onClick={() => {
                onNavigate('contact');
                window.scrollTo(0, 0);
              }}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer border border-white/10"
            >
              {social.short}
            </button>
          ))}
        </div>
      </div>
    </div>

    <div className="border-t border-white/10">
      <div className="max-w-7xl mx-auto px-10 md:px-16 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
        <p>Copyright &copy; 2026 BlueFairly | Powered by BlueFairly</p>
        <button
          type="button"
          onClick={() => {
            onNavigate('refund');
            window.scrollTo(0, 0);
          }}
          className="hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0"
        >
          Refund and Returns Policy
        </button>
      </div>
    </div>
  </footer>
  );
};

const BookPreview = ({
  book,
  genres,
  geoPricing,
  onReadChapter,
  onGoBack,
  onPurchase,
  onAuthorClick,
  onGenreClick,
}: {
  book: Book;
  genres: Genre[];
  geoPricing: GeoPricing;
  onReadChapter: (c: Chapter) => void;
  onGoBack: () => void;
  onPurchase: () => void;
  onAuthorClick: (name: string) => void;
  onGenreClick: (genreName: string) => void;
}) => {
  const assignedGenres = resolveBookGenreLabels(book, genres);

  return (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -16 }}
    className="pt-12 pb-24 max-w-6xl mx-auto px-10 md:px-16"
  >
    <button
      onClick={onGoBack}
      className="flex items-center gap-2 text-ink/60 hover:text-primary mb-10 transition-colors font-medium cursor-pointer"
    >
      <ChevronLeft className="w-4 h-4" /> Back to library
    </button>

    <div className="flex flex-col md:flex-row gap-12 items-start">
      <div className="w-full max-w-xs mx-auto md:mx-0 md:w-1/3">
        <BookCover book={book} size="lg" className="aspect-[3/4] w-full rounded-r-2xl" />
        {assignedGenres.length > 0 && (
          <div className="mt-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink/50 mb-2">
              Genres
            </p>
            <div className="flex flex-wrap gap-2">
              {assignedGenres.map((genreName) => (
                <button
                  key={genreName}
                  type="button"
                  onClick={() => onGenreClick(genreName)}
                  className="text-xs font-medium px-3 py-1 rounded-full bg-white text-primary border border-primary/15 hover:bg-primary hover:text-white transition-colors cursor-pointer shadow-xs"
                >
                  {genreName}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="w-full md:w-2/3">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {assignedGenres.map((genreName) => (
            <button
              key={genreName}
              type="button"
              onClick={() => onGenreClick(genreName)}
              className="text-xs font-semibold uppercase tracking-wider text-primary hover:underline cursor-pointer bg-transparent border-none p-0 after:content-['•'] after:ml-2 after:text-primary/35 last:after:content-none"
            >
              {genreName}
            </button>
          ))}
        </div>
        <h1 className="text-4xl lg:text-5xl font-serif font-bold text-[#151515] mb-4">
          {book.title}
        </h1>
        <p className="text-xl text-[#262626]/80 mb-8 font-serif italic">
          by{' '}
          <button
            onClick={() => onAuthorClick(book.author)}
            className="hover:text-primary transition-colors font-medium border-b border-primary/30 pb-0.5 cursor-pointer"
          >
            {book.author}
          </button>
        </p>
        <p className="text-lg text-[#262626] leading-relaxed mb-10">{book.description}</p>

        <div className="flex flex-col sm:flex-row gap-4 mb-14 border-b border-ink/10 pb-12">
          <button
            onClick={() => onReadChapter(book.chapters[0])}
            className="bg-primary text-white px-8 py-3.5 rounded-full font-medium hover:bg-gradient-to-r hover:from-[#60A5FA] hover:to-[#1E3A8A] transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:-translate-y-0.5 cursor-pointer"
          >
            <BookOpen className="w-5 h-5" /> Start Reading
          </button>
          <button
            onClick={onPurchase}
            className="bg-white text-ink border border-ink/10 px-8 py-3.5 rounded-full font-medium hover:bg-ink/5 transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer tabular-nums"
          >
            <Download className="w-5 h-5 text-ink/60" /> Purchase Book ({formatBookPrice(book, geoPricing)})
          </button>
        </div>

        <div>
          <h3 className="text-2xl font-serif font-bold text-[#151515] mb-6 flex items-center justify-between">
            <span>Table of Contents</span>
            <span className="text-sm font-sans font-normal text-ink/60 tabular-nums">
              {book.chapters.length} Chapters
            </span>
          </h3>
          <div className="space-y-3">
            {book.chapters.map((chapter) => (
              <button
                key={chapter.id}
                onClick={() => onReadChapter(chapter)}
                className="w-full text-left bg-white border border-ink/5 p-5 rounded-xl flex items-center justify-between hover:border-primary/30 transition-all hover:shadow-md group cursor-pointer"
              >
                <div>
                  <h4 className="font-medium text-[#151515] group-hover:text-primary transition-colors">
                    {chapter.title}
                  </h4>
                </div>
                <div className="shrink-0 ml-4">
                  {chapter.isFree ? (
                    <span className="text-xs font-semibold text-emerald-700">
                      Free Preview
                    </span>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-ink/5 flex items-center justify-center text-ink/40 group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                      <Lock className="w-4 h-4" />
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  </motion.div>
  );
};

const Reader = ({
  book,
  chapter,
  onNextChapter,
  onPrevChapter,
  onGoBack,
}: {
  book: Book;
  chapter: Chapter;
  onNextChapter: () => void;
  onPrevChapter: () => void;
  onGoBack: () => void;
}) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="min-h-screen bg-[#FCFBF8] text-[#262626] selection:bg-primary/20"
  >
    <div className="fixed top-0 w-full bg-[#FCFBF8]/95 backdrop-blur-sm border-b border-ink/5 z-40 transition-all duration-300">
      <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
        <button
          onClick={onGoBack}
          className="flex items-center gap-2 text-ink/60 hover:text-primary transition-colors text-sm font-medium cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" /> Exit
        </button>
        <div className="text-center truncate px-4">
          <div className="text-[10px] font-bold uppercase tracking-widest text-ink/40 mb-0.5">
            {book.title}
          </div>
          <div className="text-sm font-medium text-ink/80 truncate">{chapter.title}</div>
        </div>
        <div className="w-16" />
      </div>
    </div>

    <div className="pt-32 pb-32 max-w-2xl mx-auto px-6">
      <h2 className="text-3xl font-serif font-bold text-[#151515] mb-12 text-center">
        {chapter.title}
      </h2>
      <div className="font-serif text-xl leading-relaxed text-ink/90 space-y-8">
        {chapter.content.split('\n\n').map((p, i) => (
          <p
            key={i}
            className="first-letter:text-5xl first-letter:font-bold first-letter:text-primary first-letter:mr-1 first-letter:float-left first-letter:leading-none"
          >
            {p}
          </p>
        ))}
      </div>

      <div className="mt-24 pt-8 border-t border-ink/10 flex items-center justify-between">
        <button
          onClick={onPrevChapter}
          className="text-ink/60 hover:text-primary font-medium px-4 py-2 flex items-center gap-2 transition-colors disabled:opacity-30 disabled:hover:text-ink/60 cursor-pointer"
          disabled={chapter.id === 1}
        >
          <ChevronLeft className="w-4 h-4" /> Previous
        </button>
        <button
          onClick={onNextChapter}
          className="bg-primary text-white border border-primary px-6 py-2.5 rounded-full font-medium hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-md hover:-translate-y-0.5 cursor-pointer"
        >
          Next Chapter <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  </motion.div>
);

const PaywallModal = ({
  isOpen,
  onClose,
  book,
  geoPricing,
  onSubscribe,
  onPurchase,
}: {
  isOpen: boolean;
  onClose: () => void;
  book: Book | null;
  geoPricing: GeoPricing;
  onSubscribe: () => void;
  onPurchase: () => void;
}) => {
  if (!isOpen || !book) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-white rounded-[2rem] shadow-2xl max-w-3xl w-full relative z-10 overflow-hidden"
        >
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute top-6 right-6 p-2 text-ink/40 hover:text-ink hover:bg-ink/5 rounded-full transition-colors z-20 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="grid md:grid-cols-5 h-full">
            <div className="hidden md:flex col-span-2 bg-[#EFF4FB] p-8 flex-col justify-center items-center text-center">
              <div className="w-36 mb-6">
                <BookCover book={book} size="sm" className="aspect-[3/4] w-full rounded-md" />
              </div>
              <h3 className="font-serif font-bold text-xl text-ink mb-1">Continue reading</h3>
              <p className="text-sm text-ink/70">&ldquo;{book.title}&rdquo;</p>
            </div>

            <div className="col-span-3 p-8 md:p-10 text-center relative">
              <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-5 text-primary">
                <Lock className="w-7 h-7" />
              </div>
              <h2 className="text-3xl font-serif font-bold text-ink mb-2">
                Unlock the Story
              </h2>
              <p className="text-ink/60 mb-8 max-w-sm mx-auto text-sm">
                You&apos;ve reached the end of the free preview. Choose how you want
                to continue your journey.
              </p>

              <div className="space-y-4">
                <div className="border-2 border-primary bg-primary/5 rounded-2xl p-5 text-left relative overflow-hidden">
                  <div className="absolute top-0 right-0 bg-primary text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-bl-lg">
                    Most Popular
                  </div>
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-serif font-bold text-lg">BlueFairly Stars</h3>
                    <div className="text-right tabular-nums">
                      <span className="text-2xl font-bold text-primary">
                        {formatSubscriptionPrice(geoPricing)}
                      </span>
                      <span className="text-xs text-ink/60">/month</span>
                    </div>
                  </div>
                  <ul className="space-y-2 mb-5">
                    <li className="flex items-center gap-2 text-sm text-ink/80">
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />{' '}
                      Unlimited access to the entire library
                    </li>
                    <li className="flex items-center gap-2 text-sm text-ink/80">
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />{' '}
                      Early access to all new book releases
                    </li>
                  </ul>
                  <button
                    onClick={onSubscribe}
                    className="w-full bg-primary text-white py-3 rounded-xl font-medium hover:bg-primary/90 transition-colors cursor-pointer"
                  >
                    Subscribe
                  </button>
                </div>

                <div className="border border-ink/10 bg-white rounded-2xl p-5 text-left">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-serif font-bold text-lg">
                      Buy Once, Keep Forever
                    </h3>
                    <div className="text-right tabular-nums">
                      <span className="text-2xl font-bold text-ink">
                        {formatBookPrice(book, geoPricing)}
                      </span>
                    </div>
                  </div>
                  <ul className="space-y-2 mb-5">
                    <li className="flex items-center gap-2 text-sm text-ink/70">
                      <CheckCircle2 className="w-4 h-4 text-ink/30 shrink-0" />{' '}
                      Lifetime access to this book
                    </li>
                    <li className="flex items-center gap-2 text-sm text-ink/70">
                      <CheckCircle2 className="w-4 h-4 text-ink/30 shrink-0" />{' '}
                      Download purchased book
                    </li>
                  </ul>
                  <button
                    onClick={onPurchase}
                    className="w-full bg-bg-whimsical text-ink py-3 rounded-xl font-medium hover:bg-ink/5 transition-colors border border-ink/10 cursor-pointer"
                  >
                    Purchase Book
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default function App() {
  const [catalogBooks, setCatalogBooks] = useState<Book[]>(() => getFallbackBooksWithSlugs());
  const [catalogGenres, setCatalogGenres] = useState<Genre[]>(() =>
    computeFallbackGenresWithCounts(getFallbackBooksWithSlugs())
  );
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [geoPricing, setGeoPricing] = useState<GeoPricing>(() => getDefaultGeoPricing());
  const [view, setView] = useState<ViewState>(() => {
    if (
      typeof window !== 'undefined' &&
      (window.location.pathname === '/admin' || window.location.hash === '#admin')
    ) {
      return 'admin';
    }
    return 'landing';
  });
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [currentChapter, setCurrentChapter] = useState<Chapter | null>(null);
  const [showPaywall, setShowPaywall] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [selectedAuthorName, setSelectedAuthorName] = useState<string | null>(null);
  const [checkoutReceipt, setCheckoutReceipt] = useState<{
    reference?: string | null;
    downloadUrl?: string | null;
    bookTitle?: string | null;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetchBooks().then(({ books: loadedBooks }) => {
      if (active && loadedBooks.length > 0) {
        setCatalogBooks(loadedBooks);
        fetchGenres(loadedBooks).then(({ genres: loadedGenres }) => {
          if (active && loadedGenres.length > 0) {
            setCatalogGenres(loadedGenres);
          }
        });
      }
    });
    fetchGeoPricing().then((geo) => {
      if (active) {
        setGeoPricing(geo);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const syncAdminRoute = () => {
      if (window.location.pathname === '/admin' || window.location.hash === '#admin') {
        setView('admin');
      }
    };
    window.addEventListener('hashchange', syncAdminRoute);
    window.addEventListener('popstate', syncAdminRoute);
    return () => {
      window.removeEventListener('hashchange', syncAdminRoute);
      window.removeEventListener('popstate', syncAdminRoute);
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reference = params.get('reference') || params.get('trxref');
    if (!reference) return;

    let active = true;
    verifyPayment(reference).then((result) => {
      if (!active || !result || !result.verified) return;

      const purchasedBookId =
        result.purchase_type === 'book' && result.book_id ? String(result.book_id) : null;

      setUser((prev) => {
        const base: User = prev || {
          name: result.customer_email?.split('@')[0] || 'Reader',
          email: result.customer_email || '',
          isSubscribed: false,
          purchasedBooks: [],
        };
        const nextPurchased =
          purchasedBookId && !base.purchasedBooks.includes(purchasedBookId)
            ? [...base.purchasedBooks, purchasedBookId]
            : base.purchasedBooks;
        return {
          ...base,
          email: base.email || result.customer_email || '',
          isSubscribed: base.isSubscribed || result.purchase_type === 'subscription',
          purchasedBooks: nextPurchased,
        };
      });

      setCheckoutReceipt({
        reference: result.reference,
        downloadUrl: result.download_url ?? null,
        bookTitle: result.book_title ?? null,
      });
      setView('checkout-success');

      // Clean payment callback params from URL
      const cleanUrl = `${window.location.pathname}${window.location.hash}`;
      window.history.replaceState({}, '', cleanUrl);
    });

    return () => {
      active = false;
    };
  }, []);

  const canAccessChapter = (book: Book | null, chapter: Chapter): boolean => {
    if (chapter.isFree) return true;
    if (!user || !book) return false;
    return user.isSubscribed || user.purchasedBooks.includes(book.id.toString());
  };

  const navigateToAuthor = (authorName: string) => {
    setSelectedAuthorName(authorName);
    setView('author');
    window.scrollTo(0, 0);
  };

  const navigateHome = () => {
    setView(user ? 'dashboard' : 'landing');
    setSelectedBook(null);
    setCurrentChapter(null);
    window.scrollTo(0, 0);
  };

  const navigateView = (next: ViewState) => {
    if (next === 'public-library') {
      setSelectedGenre('All');
    }
    setView(next);
    window.scrollTo(0, 0);
  };

  const navigateToGenre = (genreName: string) => {
    setSelectedGenre(genreName || 'All');
    setView('public-library');
    window.scrollTo(0, 0);
  };

  const handleLogin = (name: string, isSubscribed: boolean, isSignup: boolean, email = '') => {
    setUser({ name, email, isSubscribed, purchasedBooks: [] });
    if (isSignup) {
      setView('pricing');
    } else {
      setView('dashboard');
    }
    window.scrollTo(0, 0);
  };

  const startPaystackCheckout = async (purchaseType: 'book' | 'subscription', book?: Book) => {
    const email = user?.email?.trim() || 'reader@bluefairly.com';
    try {
      const init = await initializePayment({
        email,
        purchaseType,
        bookId: book?.id,
        bookSlug: book?.slug,
      });

      if (!init.isPreviewFallback && init.authorization_url) {
        const parsed = new URL(init.authorization_url);
        if (parsed.protocol === 'https:') {
          window.location.assign(parsed.toString());
          return;
        }
      }
    } catch (err) {
      console.error('Payment initialization error:', err);
    }

    // Seamless fallback in preview mode where Cloudflare/Paystack bindings are unavailable
    if (purchaseType === 'subscription') {
      if (user) {
        setUser({ ...user, isSubscribed: true });
      } else {
        setUser({ name: 'Guest Reader', email, isSubscribed: true, purchasedBooks: [] });
      }
      setCheckoutReceipt({
        reference: null,
        downloadUrl: null,
        bookTitle: 'BlueFairly Stars',
      });
    } else if (book) {
      if (user) {
        setUser({
          ...user,
          purchasedBooks: user.purchasedBooks.includes(book.id.toString())
            ? user.purchasedBooks
            : [...user.purchasedBooks, book.id.toString()],
        });
      } else {
        setUser({
          name: 'Guest Reader',
          email,
          isSubscribed: false,
          purchasedBooks: [book.id.toString()],
        });
      }
      setCheckoutReceipt({
        reference: null,
        downloadUrl: null,
        bookTitle: book.title,
      });
    }

    setView('checkout-success');
    window.scrollTo(0, 0);
  };

  const handleSubscribe = () => {
    void startPaystackCheckout('subscription');
  };

  const handleSkipPricing = () => {
    if (!user) {
      setUser({ name: 'Guest Reader', email: '', isSubscribed: false, purchasedBooks: [] });
    }
    setView('dashboard');
    window.scrollTo(0, 0);
  };

  const handleLogout = () => {
    setUser(null);
    setView('landing');
    window.scrollTo(0, 0);
  };

  const navigateToPreview = (book: Book) => {
    setSelectedBook(book);
    setView('preview');
    window.scrollTo(0, 0);

    if (book.slug) {
      fetchBookBySlug(book.slug).then((freshBook) => {
        if (freshBook) {
          setSelectedBook((current) =>
            current && (current.id === book.id || current.slug === book.slug) ? freshBook : current
          );
        }
      });
    }
  };

  const handleReadChapter = (chapter: Chapter) => {
    if (!canAccessChapter(selectedBook, chapter)) {
      setShowPaywall(true);
      return;
    }
    setCurrentChapter(chapter);
    setView('reading');
    window.scrollTo(0, 0);
  };

  const handleNextChapter = () => {
    if (!selectedBook || !currentChapter) return;
    const currentIndex = selectedBook.chapters.findIndex((c) => c.id === currentChapter.id);
    const nextChapter = selectedBook.chapters[currentIndex + 1];

    if (nextChapter) {
      if (!canAccessChapter(selectedBook, nextChapter)) {
        setShowPaywall(true);
      } else {
        setCurrentChapter(nextChapter);
        window.scrollTo(0, 0);
      }
    } else {
      setView('preview');
      window.scrollTo(0, 0);
    }
  };

  const handlePrevChapter = () => {
    if (!selectedBook || !currentChapter) return;
    const currentIndex = selectedBook.chapters.findIndex((c) => c.id === currentChapter.id);
    if (currentIndex > 0) {
      setCurrentChapter(selectedBook.chapters[currentIndex - 1]);
      window.scrollTo(0, 0);
    }
  };

  return (
    <div className="min-h-screen bg-bg-whimsical font-sans text-ink selection:bg-primary/20">
      {view !== 'reading' &&
        view !== 'auth' &&
        view !== 'pricing' &&
        view !== 'dashboard' &&
        view !== 'checkout-success' &&
        view !== 'admin' && (
          <Navbar
            currentView={view}
            onNavigateHome={navigateHome}
            onNavigateView={navigateView}
            onLoginClick={() => navigateView('auth')}
            onLibraryClick={() => navigateView('dashboard')}
            user={user}
          />
        )}

      <AnimatePresence mode="wait">
        {view === 'landing' && (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Hero
              featuredBooks={catalogBooks}
              onBookSelect={navigateToPreview}
              onStartReading={() => navigateView('public-library')}
            />
            <CuratedSection
              books={catalogBooks}
              onBookSelect={navigateToPreview}
              onViewAllClick={() => navigateView('public-library')}
            />
            <TestimonialsSection />
            <ChooseJourneySection
              geoPricing={geoPricing}
              onContinueFree={() => navigateView('public-library')}
              onSubscribe={() => navigateView('pricing')}
            />
            <EditorsFavoritesSection
              books={catalogBooks}
              onBookSelect={navigateToPreview}
              onAuthorClick={navigateToAuthor}
            />
            <RavenLettersSection onPrivacyClick={() => navigateView('privacy')} />
            <Footer
              genres={catalogGenres}
              onNavigate={navigateView}
              onGenreSelect={navigateToGenre}
            />
          </motion.div>
        )}

        {view === 'public-library' && (
          <motion.div
            key="public-library"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            <PublicLibraryView
              books={catalogBooks}
              genres={catalogGenres}
              selectedGenre={selectedGenre}
              onSelectGenre={setSelectedGenre}
              onBookSelect={navigateToPreview}
              onGoBack={navigateHome}
              onAuthorClick={navigateToAuthor}
            />
            <Footer
              genres={catalogGenres}
              onNavigate={navigateView}
              onGenreSelect={navigateToGenre}
            />
          </motion.div>
        )}

        {view === 'author' && selectedAuthorName && (
          <motion.div
            key="author"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            <AuthorView
              authorName={selectedAuthorName}
              books={catalogBooks}
              onBookSelect={navigateToPreview}
              onGoBack={navigateHome}
            />
            <Footer
              genres={catalogGenres}
              onNavigate={navigateView}
              onGenreSelect={navigateToGenre}
            />
          </motion.div>
        )}

        {view === 'about' && (
          <motion.div
            key="about"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            <AboutView />
            <Footer
              genres={catalogGenres}
              onNavigate={navigateView}
              onGenreSelect={navigateToGenre}
            />
          </motion.div>
        )}

        {view === 'contact' && (
          <motion.div
            key="contact"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            <ContactView />
            <Footer
              genres={catalogGenres}
              onNavigate={navigateView}
              onGenreSelect={navigateToGenre}
            />
          </motion.div>
        )}

        {view === 'privacy' && (
          <motion.div
            key="privacy"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            <PrivacyView />
            <Footer
              genres={catalogGenres}
              onNavigate={navigateView}
              onGenreSelect={navigateToGenre}
            />
          </motion.div>
        )}

        {view === 'terms' && (
          <motion.div
            key="terms"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            <TermsView />
            <Footer
              genres={catalogGenres}
              onNavigate={navigateView}
              onGenreSelect={navigateToGenre}
            />
          </motion.div>
        )}

        {view === 'refund' && (
          <motion.div
            key="refund"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            <RefundView />
            <Footer
              genres={catalogGenres}
              onNavigate={navigateView}
              onGenreSelect={navigateToGenre}
            />
          </motion.div>
        )}

        {view === 'preview' && selectedBook && (
          <motion.div
            key="preview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen relative z-10 bg-bg-whimsical"
          >
            <BookPreview
              book={selectedBook}
              genres={catalogGenres}
              geoPricing={geoPricing}
              onReadChapter={handleReadChapter}
              onGoBack={navigateHome}
              onPurchase={() => setShowPaywall(true)}
              onAuthorClick={navigateToAuthor}
              onGenreClick={navigateToGenre}
            />
            <Footer
              genres={catalogGenres}
              onNavigate={navigateView}
              onGenreSelect={navigateToGenre}
            />
          </motion.div>
        )}

        {view === 'reading' && selectedBook && currentChapter && (
          <motion.div
            key="reader"
            className="w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Reader
              book={selectedBook}
              chapter={currentChapter}
              onNextChapter={handleNextChapter}
              onPrevChapter={handlePrevChapter}
              onGoBack={() => {
                setView('preview');
                window.scrollTo(0, 0);
              }}
            />
          </motion.div>
        )}

        {view === 'auth' && (
          <motion.div
            key="auth"
            className="w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <AuthView
              onLogin={handleLogin}
              onGoBack={() => {
                setView('landing');
                window.scrollTo(0, 0);
              }}
            />
          </motion.div>
        )}

        {view === 'pricing' && (
          <motion.div
            key="pricing"
            className="w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <PricingView
              geoPricing={geoPricing}
              onSubscribe={handleSubscribe}
              onSkip={handleSkipPricing}
            />
          </motion.div>
        )}

        {view === 'dashboard' && user && (
          <motion.div
            key="dashboard"
            className="w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <DashboardView
              user={user}
              books={catalogBooks}
              geoPricing={geoPricing}
              onBookSelect={navigateToPreview}
              onAuthorClick={navigateToAuthor}
              onLogout={handleLogout}
              onSubscribe={() => {
                void startPaystackCheckout('subscription');
              }}
            />
          </motion.div>
        )}

        {view === 'checkout-success' && (
          <motion.div
            key="checkout-success"
            className="w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <CheckoutSuccessView
              orderReference={checkoutReceipt?.reference}
              downloadUrl={checkoutReceipt?.downloadUrl}
              bookTitle={checkoutReceipt?.bookTitle}
              onGoToDashboard={() => {
                if (!user) {
                  setUser({ name: 'Guest Reader', email: '', isSubscribed: false, purchasedBooks: [] });
                }
                setView('dashboard');
                window.scrollTo(0, 0);
              }}
            />
          </motion.div>
        )}

        {view === 'admin' && (
          <motion.div
            key="admin"
            className="w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <AdminDashboardView
              initialBooks={catalogBooks}
              initialGenres={catalogGenres}
              onCatalogUpdated={(updated) => setCatalogBooks(updated)}
              onGenresUpdated={(updatedGenres) => setCatalogGenres(updatedGenres)}
              onExit={() => {
                if (window.location.pathname === '/admin' || window.location.hash === '#admin') {
                  window.history.replaceState({}, '', '/');
                }
                setView('landing');
                window.scrollTo(0, 0);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {showPaywall && selectedBook && (
        <PaywallModal
          isOpen={showPaywall}
          onClose={() => setShowPaywall(false)}
          book={selectedBook}
          geoPricing={geoPricing}
          onSubscribe={() => {
            setShowPaywall(false);
            if (user) {
              void startPaystackCheckout('subscription');
            } else {
              setView('pricing');
            }
          }}
          onPurchase={() => {
            setShowPaywall(false);
            if (user) {
              void startPaystackCheckout('book', selectedBook);
            } else {
              void startPaystackCheckout('book', selectedBook);
            }
          }}
        />
      )}
    </div>
  );
}
