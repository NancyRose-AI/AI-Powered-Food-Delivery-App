import { motion } from 'framer-motion';

const variants = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 shadow-premium',
  secondary: 'glass text-white hover:bg-white/10',
  outline: 'border border-brand-600/50 text-brand-500 hover:bg-brand-600/10',
  ghost: 'text-muted hover:text-white hover:bg-white/5',
  danger: 'bg-rose-600 text-white hover:bg-rose-700'
};

const sizes = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-6 py-3 text-sm',
  lg: 'px-8 py-4 text-base',
  icon: 'p-3'
};

export default function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  loading = false, 
  disabled = false, 
  ...props 
}) {
  return (
    <motion.button
      whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      className={`
        relative inline-flex items-center justify-center gap-2 rounded-full font-bold transition-all duration-200
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]}
        ${sizes[size]}
        ${className}
      `}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          <span>Loading...</span>
        </div>
      ) : children}
    </motion.button>
  );
}
