import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, CheckCircle2, Crown, ArrowRight } from 'lucide-react';
import {
  GeoPricing,
  formatFreePrice,
  formatSubscriptionPrice,
  getDefaultGeoPricing,
} from '../services/api';

export const PricingView = ({
  geoPricing = getDefaultGeoPricing(),
  onSubscribe,
  onSkip,
}: {
  geoPricing?: GeoPricing;
  onSubscribe: () => void;
  onSkip: () => void;
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-bg-whimsical flex flex-col items-center justify-center p-6 relative overflow-hidden"
    >
      {/* Background decorations w/ whimsical pattern */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-10 left-10 w-[500px] h-[500px] bg-primary-light/10 rounded-full blur-3xl translate-y-1/3" />
      <div className="absolute inset-0 pattern-dots opacity-50" />

      <div className="relative z-10 w-full max-w-4xl mx-auto text-center mt-12 pb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-sm text-primary mb-8 border border-ink/5">
          <Sparkles className="w-8 h-8" />
        </div>
        
        <h2 className="text-4xl lg:text-5xl font-serif font-bold text-ink mb-4">
          Choose your journey
        </h2>
        <p className="text-lg text-ink/60 max-w-xl mx-auto mb-16">
          Unlock all the books in BlueFairly library with our BlueFairly Stars subscription, or continue to pay as you go. We add new stories monthly.
        </p>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-10 text-left items-center pt-4">
          {/* Free Tier */}
          <div className="bg-white border border-ink/5 p-8 rounded-3xl relative overflow-hidden shadow-sm h-full flex flex-col">
            <h3 className="text-2xl font-serif font-bold text-ink mb-2">BlueFairly Fairies</h3>
            <div className="flex items-baseline gap-1 mb-6 tabular-nums">
              <span className="text-4xl font-bold text-ink">{formatFreePrice(geoPricing)}</span>
              <span className="text-ink/50 font-medium">/month</span>
            </div>
            <p className="text-ink/60 mb-8 h-12">Pay only for the stories you want to keep forever.</p>
            
            <ul className="space-y-4 mb-10 flex-1">
              <li className="flex items-start gap-3 text-sm text-ink/80 font-medium leading-relaxed">
                <CheckCircle2 className="w-5 h-5 text-ink/30 shrink-0" /> Read first chapters free
              </li>
              <li className="flex items-start gap-3 text-sm text-ink/80 font-medium leading-relaxed">
                <CheckCircle2 className="w-5 h-5 text-ink/30 shrink-0" /> Pay per book for lifetime access
              </li>
              <li className="flex items-start gap-3 text-sm text-ink/80 font-medium leading-relaxed">
                <CheckCircle2 className="w-5 h-5 text-ink/30 shrink-0" /> Download purchased books
              </li>
            </ul>

            <button onClick={onSkip} className="w-full py-4 rounded-xl font-medium text-ink bg-[#FAFAFA] border border-ink/10 hover:bg-ink/5 transition-colors cursor-pointer">
              Continue for Free
            </button>
          </div>

          {/* Premium Tier */}
          <div className="bg-primary p-10 rounded-3xl relative overflow-hidden text-white shadow-2xl shadow-primary/30 md:scale-105 border-4 border-white h-full flex flex-col">
            <div className="absolute top-0 right-0 bg-white text-primary text-[10px] font-bold uppercase tracking-wider px-4 py-2 rounded-bl-2xl z-20 shadow-sm">
              Most Popular
            </div>
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
            
            <h3 className="text-3xl font-serif font-bold mb-2 flex items-center gap-2">
              <Crown className="w-6 h-6 text-yellow-400" /> BlueFairly Stars
            </h3>
            <div className="flex items-baseline gap-1 mb-6 tabular-nums">
              <span className="text-5xl font-bold">{formatSubscriptionPrice(geoPricing)}</span>
              <span className="text-white/70 font-medium">/month</span>
            </div>
            <p className="text-white/90 mb-8 h-12 font-medium">Read as much as you want whenever you want.</p>
            
            <ul className="space-y-5 mb-10 flex-1">
              <li className="flex items-start gap-3 text-sm font-medium leading-relaxed">
                <CheckCircle2 className="w-5 h-5 text-white/50 shrink-0" /> Unlimited access to the entire library
              </li>
              <li className="flex items-start gap-3 text-sm font-medium leading-relaxed">
                <CheckCircle2 className="w-5 h-5 text-white/50 shrink-0" /> Early access to all new book releases
              </li>
              <li className="flex items-start gap-3 text-sm font-medium leading-relaxed">
                <CheckCircle2 className="w-5 h-5 text-white/50 shrink-0" /> Cancel anytime
              </li>
            </ul>

            <button onClick={onSubscribe} className="w-full py-4 rounded-xl font-bold text-primary bg-white hover:bg-white/90 transition-all flex items-center justify-center gap-2 shadow-lg hover:-translate-y-1 cursor-pointer">
              Subscribe <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <button onClick={onSkip} className="text-ink/40 hover:text-ink/80 transition-colors font-medium text-sm underline underline-offset-4 mt-8">
          Skip and go to dashboard
        </button>
      </div>
    </motion.div>
  );
};
