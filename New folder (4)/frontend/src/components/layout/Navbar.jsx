import { Link, NavLink } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../features/auth/authSlice';
import { toggleTheme } from '../../features/ui/themeSlice';
import { useMemo, useState } from 'react';
import Button from '../ui/Button';

const Navbar = ({ customNavLinks }) => {
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const cartCount = useSelector((state) => state.cart.items.length);
  const theme = useSelector((state) => state.ui.theme);
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);

  const defaultNavLinks = useMemo(
    () => [
      { to: '/restaurants', label: 'Restaurants' }
    ],
    [isAuthenticated]
  );

  const navLinks = customNavLinks || defaultNavLinks;

  return (
    <header className="sticky top-0 z-50">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="glass w-full rounded-3xl px-4 py-3 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <Link to="/" className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 via-brand-500 to-brand-300 text-white shadow-soft">
                🍽️
              </div>
              <div className="leading-tight">
                <div className="text-base font-extrabold tracking-tight text-foreground">Foodie</div>
                <div className="text-xs text-muted">Delicious, delivered fast</div>
              </div>
            </Link>

            <div className="hidden items-center gap-2 md:flex">
              {navLinks.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  className={({ isActive }) =>
                    [
                      'rounded-full px-3 py-2 text-sm font-semibold transition',
                      isActive
                        ? 'bg-white/70 text-foreground shadow-soft dark:bg-slate-900/50'
                        : 'text-muted hover:bg-white/60 dark:hover:bg-slate-900/40'
                    ].join(' ')
                  }
                >
                  {l.label}
                </NavLink>
              ))}

              {isAuthenticated && (
                <NavLink
                  to="/cart"
                  className={({ isActive }) =>
                    [
                      'relative rounded-full px-3 py-2 text-sm font-semibold transition',
                      isActive
                        ? 'bg-white/70 text-foreground shadow-soft dark:bg-slate-900/50'
                        : 'text-muted hover:bg-white/60 dark:hover:bg-slate-900/40'
                    ].join(' ')
                  }
                >
                  Cart
                  {cartCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white shadow-soft">
                      {cartCount > 9 ? '9+' : cartCount}
                    </span>
                  )}
                </NavLink>
              )}

              {isAuthenticated && (
                <NavLink
                  to="/profile"
                  className={({ isActive }) =>
                    [
                      'rounded-full px-3 py-2 text-sm font-semibold transition',
                      isActive
                        ? 'bg-white/70 text-foreground shadow-soft dark:bg-slate-900/50'
                        : 'text-muted hover:bg-white/60 dark:hover:bg-slate-900/40'
                    ].join(' ')
                  }
                >
                  Profile
                </NavLink>
              )}

              {isAuthenticated ? (
                <Button variant="primary" size="sm" onClick={() => dispatch(logout())}>
                  Sign out
                </Button>
              ) : (
                <Link to="/login">
                  <Button variant="primary" size="sm">
                    Sign in
                  </Button>
                </Link>
              )}
            </div>

            <button
              type="button"
              className="md:hidden rounded-2xl border border-border bg-white/50 px-3 py-2 text-sm shadow-soft transition hover:bg-white/70 dark:bg-slate-900/30 dark:hover:bg-slate-900/50"
              onClick={() => setOpen((v) => !v)}
              aria-label="Open menu"
              aria-expanded={open}
            >
              ☰
            </button>
          </div>

          {open && (
            <div className="mt-3 grid gap-2 md:hidden">
              {navLinks.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    [
                      'rounded-2xl px-4 py-3 text-sm font-semibold transition',
                      isActive
                        ? 'bg-white/70 text-foreground shadow-soft dark:bg-slate-900/50'
                        : 'text-muted hover:bg-white/60 dark:hover:bg-slate-900/40'
                    ].join(' ')
                  }
                >
                  {l.label}
                </NavLink>
              ))}

              {isAuthenticated && (
                <NavLink
                  to="/cart"
                  onClick={() => setOpen(false)}
                  className="rounded-2xl px-4 py-3 text-sm font-semibold text-muted hover:bg-white/60 dark:hover:bg-slate-900/40"
                >
                  Cart {cartCount > 0 ? `(${cartCount})` : ''}
                </NavLink>
              )}

              <div className="flex items-center gap-2 pt-2">
                {isAuthenticated ? (
                  <Button
                    variant="primary"
                    className="flex-1"
                    onClick={() => {
                      dispatch(logout());
                      setOpen(false);
                    }}
                  >
                    Sign out
                  </Button>
                ) : (
                  <Link to="/login" onClick={() => setOpen(false)} className="flex-1">
                    <Button variant="primary" className="w-full">
                      Sign in
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
