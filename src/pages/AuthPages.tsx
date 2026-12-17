import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, ShieldCheck, UserPlus } from 'lucide-react';
import { z } from 'zod';
import { useApp } from '../app/AppContext';
import { BrandLogo } from '../components/ui/BrandLogo';
import { useToast } from '../components/ui/ToastProvider';
import { DEMO_WARDS } from '../utils/constants';
import type { UserRole } from '../types/auth';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address.'),
  password: z.string().min(4, 'Password must be at least 4 characters.'),
});

const registerSchema = z.object({
  name: z.string().min(2, 'Full name is required.'),
  email: z.string().email('Enter a valid email address.'),
  ward: z.string().min(1, 'Select your ward.'),
  phone: z.string().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export function LoginPage() {
  const { login, loginAsPreset } = useApp();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('citizen@roadwatch.demo');
  const [password, setPassword] = useState('demo1234');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setSubmitting(true);
    try {
      const signed = await login(parsed.data);
      pushToast({ title: `Welcome back, ${signed.name}`, tone: 'success' });
      navigate(
        signed.role === 'admin' ? '/admin' : signed.role === 'officer' ? '/officer' : '/dashboard'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickRole = async (role: UserRole) => {
    const signed = await loginAsPreset(role);
    pushToast({ title: `Signed in as ${signed.name}`, tone: 'info' });
    navigate(role === 'admin' ? '/admin' : role === 'officer' ? '/officer' : '/dashboard');
  };

  return (
    <div className="mx-auto max-w-md py-4 sm:py-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-elevated sm:p-8 space-y-6">
        <div className="space-y-2 text-center">
          <div className="flex justify-center">
            <BrandLogo darkText />
          </div>
          <h1 className="text-2xl font-extrabold text-navy-900 pt-2">Sign in to ROADWATCH</h1>
          <p className="text-xs text-slate-500">
            Demo Authentication — Stored locally in your browser (no live backend connected).
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-navy-900 mb-1">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              placeholder="citizen@roadwatch.demo"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-navy-900 mb-1"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-10 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 py-3 text-sm font-bold text-white hover:bg-navy-800 disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4 text-teal-400" />
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="border-t border-slate-200 pt-4 space-y-2.5">
          <p className="text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
            One-Click Demo Personas
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => void handleQuickRole('citizen')}
              className="rounded-xl border border-teal-200 bg-teal-50 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100"
            >
              Citizen
            </button>
            <button
              type="button"
              onClick={() => void handleQuickRole('officer')}
              className="rounded-xl border border-sky-200 bg-sky-50 py-2 text-xs font-bold text-sky-800 hover:bg-sky-100"
            >
              Officer
            </button>
            <button
              type="button"
              onClick={() => void handleQuickRole('admin')}
              className="rounded-xl border border-navy-200 bg-navy-50 py-2 text-xs font-bold text-navy-800 hover:bg-navy-100"
            >
              Admin
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-slate-600">
          New citizen?{' '}
          <Link to="/register" className="font-bold text-teal-700 hover:underline">
            Create a Demo Account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useApp();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [ward, setWard] = useState<string>(DEMO_WARDS[0]);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = registerSchema.safeParse({ name, email, ward, phone, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setSubmitting(true);
    try {
      const created = await register(parsed.data);
      pushToast({
        title: 'Citizen Account Created',
        description: `Signed in as ${created.name} (Demo Mode).`,
        tone: 'success',
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-4 sm:py-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-elevated sm:p-8 space-y-5">
        <div className="space-y-1 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-navy-900 text-teal-400">
            <UserPlus className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-extrabold text-navy-900 pt-1">Citizen Registration</h1>
          <p className="text-xs text-slate-500">
            Register a local demo profile to report issues and track municipal progress.
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-navy-900 mb-1">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Kavya Menon"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-navy-900 mb-1">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-ward" className="block text-xs font-semibold text-navy-900 mb-1">
              Primary Neighbourhood / Ward
            </label>
            <select
              id="reg-ward"
              value={ward}
              onChange={(e) => setWard(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            >
              {DEMO_WARDS.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-xs font-semibold text-navy-900 mb-1">
              Phone (Optional — Demo)
            </label>
            <input
              id="reg-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91-98XXX-XXXXX"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-pass" className="block text-xs font-semibold text-navy-900 mb-1">
              Password
            </label>
            <input
              id="reg-pass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
            <ShieldCheck className="h-4 w-4 text-teal-600 shrink-0" />
            <span>Demo data stays inside your browser localStorage only.</span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-teal-600 py-3 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-60"
          >
            {submitting ? 'Creating Account...' : 'Register & Continue'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-600">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-navy-900 hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
