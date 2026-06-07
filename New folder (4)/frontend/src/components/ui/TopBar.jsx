import { motion } from 'framer-motion';
import { ChevronLeft } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function TopBar({ 
  title, 
  backTo, 
  rightSlot, 
  showSearch = false, 
  searchValue = '', 
  onSearchChange,
  transparent = false
}) {
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth || {});

  return (
    <header className={`
      fixed top-0 left-0 right-0 z-40 transition-all duration-300
      ${transparent ? 'bg-transparent' : 'bg-surface/80 backdrop-blur-2xl border-b border-white/5 shadow-soft'}
    `}>
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 sm:px-8">
        <div className="flex items-center gap-4">
          {backTo && (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => (typeof backTo === 'string' ? navigate(backTo) : navigate(-1))}
              className="grid h-10 w-10 place-items-center rounded-2xl bg-white/5 text-white hover:bg-white/10"
            >
              <ChevronLeft size={20} />
            </motion.button>
          )}
          <h1 className="text-xl font-black tracking-tight text-white sm:text-2xl">
            {title}
          </h1>
        </div>

        {showSearch && (
          <div className="mx-8 hidden flex-1 md:block">
            <input
              type="text"
              value={searchValue}
              onChange={onSearchChange}
              placeholder="Search for food or restaurants..."
              className="w-full rounded-2xl border border-white/5 bg-white/5 px-6 py-3 text-sm font-medium text-white transition-all focus:border-brand-600/50 focus:bg-white/10 focus:outline-none focus:ring-4 focus:ring-brand-600/10"
            />
          </div>
        )}

        <div className="flex items-center gap-3">
          {!isAuthenticated && (
            <>
              <Link to="/login" className="text-sm font-bold text-white hover:text-red-500">Login</Link>
              <Link to="/register" className="text-sm font-bold text-red-500 hover:text-white">Register</Link>
            </>
          )}
          {rightSlot}
        </div>
      </div>
    </header>
  );
}
