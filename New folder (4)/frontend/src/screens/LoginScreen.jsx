import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { login } from '../features/auth/authApi';
import { setCredentials } from '../features/auth/authSlice';

export default function LoginScreen() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(location.state?.message || '');

  const canSubmit = useMemo(() => email.trim().length > 3 && password.trim().length > 3, [email, password]);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    setMessage('');
    try {
      const res = await login({ email: email.trim().toLowerCase(), password });
      const data = res.data;
      dispatch(setCredentials({
        user: data.user,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken
      }));
      const from = location.state?.from?.pathname;
      const roles = data.user?.roles || [];
      navigate(roles.includes('restaurant') ? '/restaurant' : from || '/home', { replace: true });
    } catch (error) {
      setMessage(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center overflow-x-hidden px-4 py-12 selection:bg-brand-600/30 sm:px-6 sm:py-20">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] h-[50%] w-[50%] rounded-full bg-brand-600/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] h-[50%] w-[50%] rounded-full bg-brand-500/10 blur-[120px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[21rem] sm:max-w-md"
      >
        <div className="mb-8 text-center sm:mb-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-600/20 bg-brand-600/10 px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-brand-500">
            <Sparkles size={12} /> WELCOME BACK
          </span>
          <h1 className="mt-6 text-4xl font-black uppercase italic leading-none tracking-tighter text-white sm:text-5xl">
            Login to <br /> <span className="text-brand-500">FoodFlow.</span>
          </h1>
        </div>

        <Card className="p-4 sm:p-10" hover={false}>
          <form onSubmit={onSubmit} className="space-y-5 sm:space-y-6">
            <div className="space-y-2">
              <label className="ml-4 text-[10px] font-black uppercase tracking-widest text-muted">Email</label>
              <Input icon={Mail} value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Enter your email" />
            </div>

            <div className="space-y-2">
              <label className="ml-4 text-[10px] font-black uppercase tracking-widest text-muted">Password</label>
              <Input icon={Lock} value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Password" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-2">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-muted">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-white/10 bg-white/5 accent-brand-600"
                />
                Remember Me
              </label>
            </div>

            {message && <p className="text-sm font-bold text-brand-500">{message}</p>}

            <Button className="w-full py-5 text-lg shadow-premium" variant="primary" disabled={!canSubmit || loading} loading={loading}>
              LOGIN <ArrowRight size={20} className="ml-2" />
            </Button>
          </form>
        </Card>

        <p className="mt-8 text-center text-xs font-bold text-muted">
          Don't have an account?{' '}
          <Link to="/register" className="font-black uppercase tracking-widest text-brand-500 hover:underline underline-offset-4">
            Sign Up
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
