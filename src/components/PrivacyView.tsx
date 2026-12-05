import React from 'react';
import { motion } from 'motion/react';
import { Shield } from 'lucide-react';

export const PrivacyView = () => {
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
             <Shield className="w-8 h-8" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-serif font-bold text-ink leading-tight mb-6">
            Privacy Policy
          </h1>
          <p className="text-lg text-ink/70">Last updated: {new Date().toLocaleDateString()}</p>
        </div>

        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-ink/5 space-y-8 text-ink/80 leading-relaxed">
          <section>
            <h2 className="text-2xl font-serif font-bold text-ink mb-4">1. Introduction</h2>
            <p>Welcome to BlueFairly. We respect your privacy and are committed to protecting your personal data. This privacy policy will inform you as to how we look after your personal data when you visit our website and tell you about your privacy rights and how the law protects you.</p>
          </section>

          <section>
            <h2 className="text-2xl font-serif font-bold text-ink mb-4">2. The Data We Collect</h2>
            <p>We may collect, use, store and transfer different kinds of personal data about you which we have grouped together as follows:</p>
            <ul className="list-disc pl-6 mt-4 space-y-2">
              <li><strong>Identity Data</strong> includes first name, last name, username or similar identifier.</li>
              <li><strong>Contact Data</strong> includes email address and telephone numbers.</li>
              <li><strong>Financial Data</strong> includes payment card details (processed securely by our payment providers).</li>
              <li><strong>Transaction Data</strong> includes details about payments to and from you and other details of products and services you have purchased from us.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-serif font-bold text-ink mb-4">3. How We Use Your Data</h2>
            <p>We will only use your personal data when the law allows us to. Most commonly, we will use your personal data in the following circumstances:</p>
            <ul className="list-disc pl-6 mt-4 space-y-2">
              <li>Where we need to perform the contract we are about to enter into or have entered into with you.</li>
              <li>Where it is necessary for our legitimate interests (or those of a third party) and your interests and fundamental rights do not override those interests.</li>
              <li>Where we need to comply with a legal obligation.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-serif font-bold text-ink mb-4">4. Data Security</h2>
            <p>We have put in place appropriate security measures to prevent your personal data from being accidentally lost, used or accessed in an unauthorised way, altered or disclosed. In addition, we limit access to your personal data to those employees, agents, contractors and other third parties who have a business need to know.</p>
          </section>

          <section>
            <h2 className="text-2xl font-serif font-bold text-ink mb-4">5. Contact Us</h2>
            <p>If you have any questions about this privacy policy or our privacy practices, please contact us at privacy@fableandpage.com.</p>
          </section>
        </div>
      </div>
    </motion.div>
  );
};
