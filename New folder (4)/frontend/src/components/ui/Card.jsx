import { motion } from 'framer-motion';

export default function Card({ children, className = '', hover = true, ...props }) {
  return (
    <motion.div
      whileHover={hover ? { y: -5, boxShadow: '0 20px 40px rgba(0,0,0,0.4)' } : {}}
      className={`
        glass-dark rounded-4xl p-1 transition-shadow duration-300
        ${className}
      `}
      {...props}
    >
      <div className="h-full w-full rounded-[2.25rem] bg-gradient-to-br from-white/5 to-transparent p-4">
        {children}
      </div>
    </motion.div>
  );
}
