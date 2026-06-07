import { NavLink } from 'react-router-dom';
import { Home, Search, ShoppingBag, User, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

const items = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/restaurants', label: 'Search', icon: Search },
  { to: '/for-you', label: 'For You', icon: Sparkles },
  { to: '/cart', label: 'Cart', icon: ShoppingBag, showBadge: true },
  { to: '/profile', label: 'Profile', icon: User }
];

export default function BottomNav({ cartCount = 0 }) {
  return (
    <div className="fixed bottom-6 left-1/2 z-50 w-full max-w-md -translate-x-1/2 px-4">
      <nav className="glass rounded-4xl px-4 py-3 shadow-lifted border-white/5 bg-black/40 backdrop-blur-2xl">
        <ul className="flex items-center justify-between">
          {items.map((it) => {
            const Icon = it.icon;
            return (
              <li key={it.to}>
                <NavLink
                  to={it.to}
                  className={({ isActive }) => `
                    relative flex flex-col items-center gap-1 p-2 transition-all duration-300
                    ${isActive ? 'text-brand-500' : 'text-muted hover:text-white'}
                  `}
                >
                  {({ isActive }) => (
                    <>
                      <motion.div
                        animate={isActive ? { scale: 1.1, y: -2 } : { scale: 1, y: 0 }}
                        className="relative"
                      >
                        <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                        {it.showBadge && cartCount > 0 && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute -right-2 -top-2 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-black text-white"
                          >
                            {cartCount}
                          </motion.span>
                        )}
                      </motion.div>
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${isActive ? 'opacity-100' : 'opacity-60'}`}>
                        {it.label}
                      </span>
                      {isActive && (
                        <motion.div
                          layoutId="nav-glow"
                          className="absolute -bottom-1 h-1 w-4 rounded-full bg-brand-500 shadow-[0_0_12px_rgba(220,38,38,0.8)]"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
