import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, MessageSquare, MapPin, Send } from 'lucide-react';

export const ContactView = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    setTimeout(() => setIsSubmitted(false), 5000); // Reset after 5 seconds
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-bg-whimsical bg-opacity-50 relative pb-24 pattern-dots"
    >
      <div className="absolute top-0 left-0 w-full h-[60vh] bg-gradient-to-b from-white to-transparent pointer-events-none" />
      
      <div className="max-w-5xl mx-auto px-6 relative z-10 pt-32 lg:pt-40">
        
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-sm text-primary mb-6 border border-ink/5">
             <MessageSquare className="w-8 h-8" />
          </div>
          <h1 className="text-5xl lg:text-6xl font-serif font-bold text-ink leading-tight mb-6">
            Get in <span className="italic text-primary font-normal">Touch</span>
          </h1>
          <p className="text-xl text-ink/70 max-w-2xl mx-auto leading-relaxed">
            Have a question, a lovely book recommendation, or just want to say hello? Our ravens are ready to deliver your message.
          </p>
        </div>

        <div className="grid md:grid-cols-5 gap-12 lg:gap-16">
          {/* Contact Info */}
          <div className="md:col-span-2 space-y-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-ink/5 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg mb-1">Send us a raven</h3>
                <p className="text-ink/60 text-sm mb-2">Our support team magically appears when needed.</p>
                <a href="mailto:hello@bluefairly.com" className="text-primary font-medium hover:underline">hello@bluefairly.com</a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-ink/5 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg mb-1">Our Quarters</h3>
                <p className="text-ink/60 text-sm leading-relaxed mb-2">
                  Come visit our magical library nestled in the quiet corners of the city.
                </p>
                <p className="text-ink font-medium">
                  123 Whispering Willow Way,<br />
                  Booktown, BK 10110
                </p>
              </div>
            </div>
            
            <div className="p-6 bg-white rounded-2xl shadow-sm border border-ink/5 mt-8">
               <h4 className="font-serif font-bold text-ink mb-2">Author Inquiries</h4>
               <p className="text-sm text-ink/70 mb-4">Are you a scribe looking to house your grimoire in our library?</p>
               <a href="mailto:authors@bluefairly.com" className="text-primary font-medium text-sm hover:underline">authors@bluefairly.com</a>
            </div>
          </div>

          {/* Contact Form */}
          <div className="md:col-span-3">
            <div className="bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-ink/5">
              {isSubmitted ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-16"
                >
                  <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6 text-green-500">
                    <Send className="w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-serif font-bold mb-2">Message Sent!</h3>
                  <p className="text-ink/60">Your letter has been dispatched. We will write back to you written in ink shortly.</p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label htmlFor="name" className="text-sm font-bold text-ink/70 uppercase tracking-wider">Your Name</label>
                      <input 
                        id="name"
                        type="text" 
                        required
                        className="w-full bg-[#FAFAFA] border border-ink/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 text-ink transition-colors"
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="email" className="text-sm font-bold text-ink/70 uppercase tracking-wider">Your Email</label>
                      <input 
                        id="email"
                        type="email" 
                        required
                        className="w-full bg-[#FAFAFA] border border-ink/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 text-ink transition-colors"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label htmlFor="subject" className="text-sm font-bold text-ink/70 uppercase tracking-wider">Subject</label>
                    <input 
                      id="subject"
                      type="text" 
                      required
                      className="w-full bg-[#FAFAFA] border border-ink/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 text-ink transition-colors"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="message" className="text-sm font-bold text-ink/70 uppercase tracking-wider">Message</label>
                    <textarea 
                      id="message"
                      rows={5}
                      required
                      className="w-full bg-[#FAFAFA] border border-ink/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 text-ink transition-colors resize-none"
                    ></textarea>
                  </div>

                  <button 
                    type="submit" 
                    className="w-full bg-primary text-white py-4 rounded-xl font-medium hover:bg-primary/90 transition-all shadow-md shadow-primary/20 flex items-center justify-center gap-2"
                  >
                    Dispatch Letter <Send className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
