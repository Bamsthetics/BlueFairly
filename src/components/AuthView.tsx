import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, ChevronLeft, ArrowRight } from 'lucide-react';

export const AuthView = ({ onLogin, onGoBack }: { onLogin: (name: string, isSubscribed: boolean, isSignup: boolean) => void, onGoBack: () => void }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = isLogin ? (email.split('@')[0] || 'Reader') : name;
    if (!isLogin && !name.trim()) return;
    if (!email.trim()) return;
    
    // Pass !isLogin to indicate whether it is a sign-up
    onLogin(finalName, false, !isLogin);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-bg-whimsical flex"
    >
      <div className="hidden lg:flex w-1/2 bg-primary relative overflow-hidden flex-col justify-between p-12">
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-10 left-10 w-[500px] h-[500px] bg-primary-light/30 rounded-full blur-3xl translate-y-1/3" />
        
        <div className="relative z-10 flex items-center gap-2 text-white">
          <Sparkles className="w-8 h-8" />
          <span className="font-serif text-3xl font-bold tracking-tight">BlueFairly</span>
        </div>

        <div className="relative z-10">
          <h2 className="text-5xl font-serif text-white font-bold leading-snug mb-6">
            Enter a world <br/>of endless <span className="italic text-blue-200 font-normal">imagination</span>.
          </h2>
          <p className="text-white/70 text-lg max-w-md leading-relaxed">
            Join thousands of readers who have discovered their favorite stories on our whimsical shelves.
          </p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative pattern-dots">
        <button onClick={onGoBack} className="absolute top-8 left-8 flex items-center gap-2 text-ink/60 hover:text-primary transition-colors text-sm font-medium">
          <ChevronLeft className="w-4 h-4" /> Back Home
        </button>

        <div className="w-full max-w-md bg-white p-10 rounded-3xl shadow-xl shadow-primary/5 border border-ink/5 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full" />
           <div className="relative z-10">
             <h3 className="text-3xl font-serif font-bold text-ink mb-2">
               {isLogin ? 'Welcome back' : 'Begin your journey'}
             </h3>
             <p className="text-ink/60 mb-8">
               {isLogin ? 'Log in to continue reading your favorite stories.' : 'Sign up to build your infinite digital library.'}
             </p>

             <form onSubmit={handleSubmit} className="space-y-5">
               {!isLogin && (
                 <div>
                   <label className="block text-sm font-medium text-ink/80 mb-2">Your Name</label>
                   <input 
                     type="text" 
                     value={name}
                     onChange={(e) => setName(e.target.value)}
                     className="w-full bg-[#FAFAFA] border border-ink/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all text-ink placeholder:text-ink/30"
                     placeholder="e.g. Alice"
                     required={!isLogin}
                   />
                 </div>
               )}
               <div>
                 <label className="block text-sm font-medium text-ink/80 mb-2">Email Address</label>
                 <input 
                   type="email" 
                   value={email}
                   onChange={(e) => setEmail(e.target.value)}
                   className="w-full bg-[#FAFAFA] border border-ink/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all text-ink placeholder:text-ink/30"
                   placeholder="you@example.com"
                   required
                 />
               </div>
               <div>
                 <label className="block text-sm font-medium text-ink/80 mb-2">Password</label>
                 <input 
                   type="password" 
                   className="w-full bg-[#FAFAFA] border border-ink/10 rounded-xl px-4 py-3 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all text-ink placeholder:text-ink/30"
                   placeholder="••••••••"
                   required
                 />
               </div>
               
               <button type="submit" className="w-full bg-primary text-white py-3.5 rounded-xl font-medium hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 mt-4">
                 {isLogin ? 'Enter Library' : 'Create Account'} <ArrowRight className="w-4 h-4" />
               </button>
             </form>

             <div className="mt-8 text-center">
               <button onClick={() => setIsLogin(!isLogin)} className="text-sm font-medium text-ink/60 hover:text-primary transition-colors">
                 {isLogin ? "Don't have an account? Sign up" : "Already have an account? Log in"}
               </button>
             </div>
           </div>
        </div>
      </div>
    </motion.div>
  );
};
