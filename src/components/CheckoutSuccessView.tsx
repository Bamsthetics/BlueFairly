import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle, Sparkles, ArrowRight, Download } from 'lucide-react';

export const CheckoutSuccessView = ({
  onGoToDashboard,
  orderReference,
  downloadUrl,
  bookTitle,
}: {
  onGoToDashboard: () => void;
  orderReference?: string | null;
  downloadUrl?: string | null;
  bookTitle?: string | null;
}) => {
  const safeDownloadUrl =
    downloadUrl && (downloadUrl.startsWith('/api/download/') || /^https?:\/\//i.test(downloadUrl))
      ? downloadUrl
      : null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-bg-whimsical flex flex-col items-center justify-center p-6 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-10 left-10 w-[500px] h-[500px] bg-primary-light/10 rounded-full blur-3xl translate-y-1/3" />
      <div className="absolute inset-0 pattern-dots opacity-50" />

      <div className="relative z-10 w-full max-w-md mx-auto text-center bg-white p-10 rounded-3xl shadow-xl shadow-primary/5 border border-ink/5 overflow-hidden">
         <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-bl-full" />
         
         <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-8 border-4 border-white shadow-sm relative z-10">
           <CheckCircle className="w-10 h-10 text-green-500" />
           <motion.div 
             animate={{ rotate: 360 }}
             transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
             className="absolute -inset-4 border border-dashed border-green-500/30 rounded-full"
           />
         </div>

         <div className="relative z-10">
           <h2 className="text-3xl font-serif font-bold text-ink mb-2 flex items-center justify-center gap-2">
             Thank you! <Sparkles className="w-5 h-5 text-primary" />
           </h2>
           <p className="text-ink/60 mb-8 leading-relaxed">
             Your payment has been successfully processed. The magic is now yours to command. 
           </p>

           <div className="bg-[#FAFAFA] rounded-2xl p-5 mb-8 text-sm text-left border border-ink/5">
             <div className="flex justify-between mb-2">
               <span className="text-ink/60">Status</span>
               <span className="text-green-600 font-medium">Paid</span>
             </div>
             {bookTitle && (
               <div className="flex justify-between mb-2 gap-4">
                 <span className="text-ink/60">Item</span>
                 <span className="text-ink font-medium truncate">{bookTitle}</span>
               </div>
             )}
             <div className="flex justify-between mb-2">
               <span className="text-ink/60">Order Date</span>
               <span className="text-ink font-medium">{new Date().toLocaleDateString()}</span>
             </div>
             <div className="flex justify-between gap-4">
               <span className="text-ink/60">{orderReference ? 'Reference' : 'Payment Method'}</span>
               <span className="text-ink font-medium truncate">
                 {orderReference || '•••• 4242'}
               </span>
             </div>
           </div>

           {safeDownloadUrl && (
             <a
               href={safeDownloadUrl}
               className="w-full mb-3 bg-white text-primary border border-primary/20 py-3.5 rounded-xl font-medium hover:bg-primary/5 transition-all flex items-center justify-center gap-2"
             >
               <Download className="w-4 h-4" /> Download Full Book (PDF)
             </a>
           )}

           <button onClick={onGoToDashboard} className="w-full bg-primary text-white py-3.5 rounded-xl font-medium hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20">
             Take me to my dashboard <ArrowRight className="w-4 h-4" />
           </button>
         </div>
      </div>
    </motion.div>
  );
};
