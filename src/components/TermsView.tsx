import React from 'react';
import { motion } from 'motion/react';
import { FileText } from 'lucide-react';

export const TermsView = () => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-bg-whimsical bg-opacity-50 relative pb-24 pattern-dots"
    >
      <div className="absolute top-0 left-0 w-full h-[60vh] bg-gradient-to-b from-white to-transparent pointer-events-none" />
      
      <div className="max-w-4xl mx-auto px-6 relative z-10 pt-32 lg:pt-40">
        
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-sm text-primary mb-6 border border-ink/5">
             <FileText className="w-8 h-8" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-serif font-bold text-ink leading-tight mb-6">
            Terms of Service
          </h1>
          <p className="text-lg text-ink/70">Last updated: {new Date().toLocaleDateString()}</p>
        </div>

        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-ink/5 space-y-8 text-ink/80 leading-relaxed">
          <section>
            <h2 className="text-2xl font-serif font-bold text-ink mb-4">1. Acceptance of Terms</h2>
            <p>By accessing or using the BlueFairly website and services, you agree to be bound by these Terms of Service. If you do not agree to all the terms and conditions, then you may not access the website or use any services.</p>
          </section>

          <section>
            <h2 className="text-2xl font-serif font-bold text-ink mb-4">2. Digital Content</h2>
            <p>When you purchase or subscribe to access digital content on BlueFairly, you are granted a limited, non-exclusive, non-transferable license to access and read the content for your personal, non-commercial use. You may not copy, reproduce, distribute, or create derivative works from the content without explicit permission from the author or copyright holder.</p>
          </section>

          <section>
            <h2 className="text-2xl font-serif font-bold text-ink mb-4">3. User Accounts</h2>
            <p>You are responsible for maintaining the confidentiality of your account and password and for restricting access to your computer. You agree to accept responsibility for all activities that occur under your account or password.</p>
          </section>

          <section>
            <h2 className="text-2xl font-serif font-bold text-ink mb-4">4. Subscriptions and Payments</h2>
            <p>Subscription fees are billed on a recurring basis as selected during checkout. You may cancel your subscription at any time, but no refunds will be provided for partial subscription periods. We reserve the right to modify pricing with reasonable notice.</p>
          </section>

          <section>
            <h2 className="text-2xl font-serif font-bold text-ink mb-4">5. Modifications to the Service</h2>
            <p>We reserve the right to modify or discontinue, temporarily or permanently, the service (or any part thereof) with or without notice. We shall not be liable to you or to any third party for any modification, price change, suspension or discontinuance of the service.</p>
          </section>
        </div>
      </div>
    </motion.div>
  );
};
