import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, BookOpen, Heart, Coffee } from 'lucide-react';

export const AboutView = () => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-bg-whimsical bg-opacity-50 relative pb-24 pattern-dots"
    >
      <div className="absolute top-0 left-0 w-full h-[60vh] bg-gradient-to-b from-white to-transparent pointer-events-none" />
      
      <div className="max-w-4xl mx-auto px-6 relative z-10 pt-32 lg:pt-40">
        
        {/* Header */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-sm text-primary mb-6 border border-ink/5">
             <Sparkles className="w-8 h-8" />
          </div>
          <h1 className="text-5xl lg:text-6xl font-serif font-bold text-ink leading-tight mb-6">
            Our <span className="italic text-primary font-normal">Story</span>
          </h1>
          <p className="text-xl text-ink/70 max-w-2xl mx-auto leading-relaxed">
            We believe that every great story deserves a beautiful home. BlueFairly was created to bring the magic of a local bookshop to the digital world.
          </p>
        </div>

        {/* Content Content */}
        <div className="space-y-20">
          <section className="flex flex-col md:flex-row gap-12 items-center">
            <div className="flex-1 order-2 md:order-1">
              <h2 className="text-3xl font-serif font-bold text-ink mb-4">Born from a love of reading</h2>
              <p className="text-ink/70 leading-relaxed text-lg mb-6">
                Like many readers, we found ourselves surrounded by digital apps that felt more like spreadsheets than storybooks. We missed the feeling of wandering into a warmly lit bookstore, running our fingers over the spines, and discovering a tale that whisks us away.
              </p>
              <p className="text-ink/70 leading-relaxed text-lg">
                BlueFairly was born as an antidote to cold reading interfaces. We wanted to craft a space where the design respects the words, where every page turn feels intentional, and where building a collection feels as personal as having your own magical library.
              </p>
            </div>
            <div className="flex-1 order-1 md:order-2 w-full">
              <div className="aspect-square bg-gradient-to-br from-primary/15 via-primary/5 to-primary-light/20 rounded-3xl overflow-hidden relative border border-ink/5 flex flex-col items-center justify-center p-8 text-center">
                <BookOpen className="w-24 h-24 text-primary/30 mb-4" />
                <p className="font-serif italic text-xl text-primary/70">A cozy corner bookstore, reimagined.</p>
              </div>
            </div>
          </section>

          <section className="bg-white p-10 md:p-16 rounded-3xl shadow-sm border border-ink/5 text-center">
            <h3 className="text-2xl font-serif font-bold text-ink mb-10">Our Core Principles</h3>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
                  <Heart className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-ink mb-2">Design for Readers</h4>
                <p className="text-ink/60 text-sm leading-relaxed">No distractions, no clutter. Just beautiful typography and warm interfaces that let the story shine.</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-ink mb-2">Fair to Authors</h4>
                <p className="text-ink/60 text-sm leading-relaxed">Whether you subscribe or buy to keep, we ensure the creators making these magical worlds are compensated fairly.</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary">
                  <Coffee className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-ink mb-2">A Cozy Corner</h4>
                <p className="text-ink/60 text-sm leading-relaxed">The internet can be a noisy place. Our goal is to provide a quiet, comfortable corner for you to escape to.</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
};
