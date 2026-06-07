import { motion } from 'framer-motion';

export default function Chip({ children, active, onClick, className = '' }) {
  return (
    <motion.button
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`
        shrink-0 rounded-2xl px-6 py-2.5 text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300
        ${active 
          ? 'bg-brand-600 text-white shadow-premium' 
          : 'bg-white/5 text-muted border border-white/5 hover:bg-white/10 hover:text-white'}
        ${className}
      `}
    >
      {children}
    </motion.button>
  );
}
