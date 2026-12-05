import React from 'react';
import { motion } from 'motion/react';
import { RefreshCcw } from 'lucide-react';

export const RefundView = () => {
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
             <RefreshCcw className="w-8 h-8" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-serif font-bold text-ink leading-tight mb-6">
            Refund & Returns Policy
          </h1>
          <p className="text-lg text-ink/70">Last updated: {new Date().toLocaleDateString()}</p>
        </div>

        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-ink/5 space-y-8 text-ink/80 leading-relaxed">
          <section>
            <h2 className="text-2xl font-serif font-bold text-ink mb-4">1. Digital Products</h2>
            <p>Due to the nature of digital goods (e-books, online reading access, and digital downloads), all sales are generally considered final. Once a digital item has been downloaded or accessed, it cannot be "returned" in the traditional sense.</p>
          </section>

          <section>
            <h2 className="text-2xl font-serif font-bold text-ink mb-4">2. Subscription Refunds</h2>
            <p>For our monthly and annual subscriptions, we do not offer refunds for partial billing periods. You may cancel your subscription at any time, and you will continue to have access to the service through the end of your current billing cycle.</p>
          </section>

          <section>
            <h2 className="text-2xl font-serif font-bold text-ink mb-4">3. Exceptions</h2>
            <p>We may grant exceptions to our no-refund policy for digital goods under the following circumstances:</p>
            <ul className="list-disc pl-6 mt-4 space-y-2">
              <li><strong>Technical Issues:</strong> If the file is corrupted, unreadable, or fails to deliver, and our support team cannot resolve the issue within 48 hours.</li>
              <li><strong>Duplicate Purchases:</strong> If you accidentally purchase the same item twice within a 24-hour period.</li>
              <li><strong>Accidental Purchases:</strong> If you contact us within 2 hours of purchase and have not downloaded or accessed the content.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-serif font-bold text-ink mb-4">4. Requesting a Refund</h2>
            <p>To request a refund under one of our exceptions, please contact our support team at refunds@bluefairly.com within 7 days of your purchase. Please include your order number and a detailed explanation of the issue.</p>
          </section>

          <section>
            <h2 className="text-2xl font-serif font-bold text-ink mb-4">5. Processing Time</h2>
            <p>If your refund is approved, it will be processed, and a credit will automatically be applied to your credit card or original method of payment, within 5-10 business days, depending on your bank or payment provider.</p>
          </section>
        </div>
      </div>
    </motion.div>
  );
};
