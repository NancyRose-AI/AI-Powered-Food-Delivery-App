import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail, Phone, Sparkles, User } from 'lucide-react';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { register } from '../features/auth/authApi';

export default function RegisterScreen() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const passwordMatches = password === confirmPassword;
  const canRegister = useMemo(
    () => name.trim().length >= 2 && email.trim().length > 3 && phone.trim().length >= 7 && password.length >= 8 && passwordMatches,
    [name, email, phone, password, passwordMatches]
  );

  const onRegister = async (e) => {
    e.preventDefault();
    if (!canRegister) return;
    setLoading(true);
    setMessage('');
    try {
      await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        role: 'user'
      });
      navigate('/login', { state: { message: 'Registration successful! Please login.' } });
    } catch (error) {
      setMessage(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center overflow-x-hidden px-4 py-12 selection:bg-brand-600/30 sm:px-6 sm:py-16">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] h-[50%] w-[50%] rounded-full bg-brand-600/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] h-[50%] w-[50%] rounded-full bg-brand-500/10 blur-[120px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[21rem] sm:max-w-md"
      >
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-600/20 bg-brand-600/10 px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-brand-500">
            <Sparkles size={12} /> JOIN FOODFLOW
          </span>
          <h1 className="mt-6 text-4xl font-black uppercase italic leading-none tracking-tighter text-white sm:text-5xl">
            Create your <br /> <span className="text-brand-500">Account.</span>
          </h1>
        </div>

        <Card className="p-4 sm:p-8" hover={false}>
          <form onSubmit={onRegister} className="space-y-4">
            <div className="space-y-2">
              <label className="ml-4 text-[10px] font-black uppercase tracking-widest text-muted">Full Name</label>
              <Input icon={User} value={name} onChange={(e) => setName(e.target.value)} type="text" placeholder="Enter your full name" />
            </div>
            <div className="space-y-2">
              <label className="ml-4 text-[10px] font-black uppercase tracking-widest text-muted">Email</label>
              <Input icon={Mail} value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Enter your email" />
            </div>
            <div className="space-y-2">
              <label className="ml-4 text-[10px] font-black uppercase tracking-widest text-muted">WhatsApp Number</label>
              <Input icon={Phone} value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" placeholder="+919876543210" />
            </div>
            <div className="space-y-2">
              <label className="ml-4 text-[10px] font-black uppercase tracking-widest text-muted">Password</label>
              <Input icon={Lock} value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Create password" />
            </div>
            <div className="space-y-2">
              <label className="ml-4 text-[10px] font-black uppercase tracking-widest text-muted">Confirm Password</label>
              <Input
                icon={Lock}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                type="password"
                placeholder="Confirm password"
                error={confirmPassword && !passwordMatches ? 'Passwords do not match' : ''}
              />
            </div>

            {message && <p className="text-sm font-bold text-brand-500">{message}</p>}

            <Button className="w-full py-5 text-lg shadow-premium" variant="primary" disabled={!canRegister || loading} loading={loading}>
              CREATE ACCOUNT <ArrowRight size={20} className="ml-2" />
            </Button>
          </form>
        </Card>

        <p className="mt-8 text-center text-xs font-bold text-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-black uppercase tracking-widest text-brand-500 hover:underline underline-offset-4">
            Login
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
