import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function SplashScreen() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      const token = localStorage.getItem('accessToken');
      const onboardingCompleted = localStorage.getItem('foodflow_onboarding_completed') === 'true';
      
      if (token) {
        navigate('/home');
      } else if (!onboardingCompleted) {
        navigate('/onboarding');
      } else {
        navigate('/login');
      }
    }, 2500);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="flex h-screen flex-col items-center justify-center bg-surface overflow-hidden">
      {/* Background Pulse */}
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3]
        }}
        transition={{ duration: 4, repeat: Infinity }}
        className="absolute h-[600px] w-[600px] rounded-full bg-brand-600/10 blur-[120px]"
      />

      <div className="relative">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center"
        >
          {/* Logo Animation */}
          <div className="relative mb-8 h-24 w-24">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-[2rem] border-4 border-dashed border-brand-500/30"
            />
            <div className="absolute inset-2 grid place-items-center rounded-3xl bg-brand-600 shadow-premium">
              <span className="text-4xl">🍕</span>
            </div>
          </div>

          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-6xl font-black italic tracking-tighter text-white uppercase"
          >
            FOOD<span className="text-brand-500">FLOW</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            transition={{ delay: 0.8 }}
            className="mt-4 text-[10px] font-black uppercase tracking-[0.4em] text-white"
          >
            Premium Food Delivery
          </motion.p>
        </motion.div>

        {/* Loading Bar */}
        <div className="absolute -bottom-24 left-1/2 w-48 -translate-x-1/2">
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/5">
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              className="h-full w-1/2 bg-brand-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
