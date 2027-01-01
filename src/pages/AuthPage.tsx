import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppMeta } from '../context/AppMetaContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../utils/format';

type AuthMode = 'login' | 'register' | 'admin-setup';

export function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, claimAdmin } = useAuth();
  const { meta, refreshMeta } = useAppMeta();
  const { showToast } = useToast();

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as { from?: string } | null)?.from || '/dashboard';
  const showAdminSetup = Boolean(meta && !meta.adminClaimed);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode !== 'login' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 8 && mode !== 'login') {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const user = await login(email.trim(), password);
        showToast(`Welcome back, ${user.name}.`);
        navigate(user.role === 'admin' ? '/admin' : from, { replace: true });
      } else if (mode === 'register') {
        const user = await register(name.trim(), email.trim(), password);
        showToast(`Account created. Welcome, ${user.name}.`);
        navigate(from, { replace: true });
      } else {
        const user = await claimAdmin(name.trim() || 'SmartCart Admin', email.trim(), password);
        await refreshMeta();
        showToast(`Admin account configured. Signed in as ${user.name}.`);
        navigate('/admin', { replace: true });
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Authentication failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-md rounded-2xl border border-[#e2e4e8] bg-white p-7 sm:p-8">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#111317]">
          {mode === 'login'
            ? 'Sign in to SmartCart'
            : mode === 'register'
              ? 'Create an account'
              : 'Initial Admin Setup'}
        </h1>
        <p className="mt-1.5 text-sm text-[#686e7a]">
          {mode === 'login'
            ? 'Access your saved wishlist, review history, and recently viewed items.'
            : mode === 'register'
              ? 'Save products, write verified reviews, and sync your personal dashboard.'
              : 'No administrator account exists yet. Create the first admin login to manage catalog products and categories.'}
        </p>

        {/* Mode Switcher */}
        <div
          role="tablist"
          className="mt-6 flex items-center gap-1 rounded-lg bg-[#ecece7] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`flex-1 rounded-md py-1.5 text-xs font-medium whitespace-nowrap ${
              mode === 'login' ? 'bg-white text-[#111317] shadow-sm' : 'text-[#4a4f5a] hover:text-[#111317]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`flex-1 rounded-md py-1.5 text-xs font-medium whitespace-nowrap ${
              mode === 'register' ? 'bg-white text-[#111317] shadow-sm' : 'text-[#4a4f5a] hover:text-[#111317]'
            }`}
          >
            Register
          </button>
          {showAdminSetup && (
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'admin-setup'}
              onClick={() => {
                setMode('admin-setup');
                setError('');
              }}
              className={`flex-1 rounded-md py-1.5 text-xs font-medium whitespace-nowrap ${
                mode === 'admin-setup'
                  ? 'bg-white text-[#111317] shadow-sm'
                  : 'text-[#4a4f5a] hover:text-[#111317]'
              }`}
            >
              Admin Setup
            </button>
          )}
        </div>

        {meta?.mode === 'demo' && (
          <p className="mt-4 rounded-lg border border-[#e2e4e8] bg-[#fafaf8] px-3 py-2 text-xs text-[#4a4f5a]">
            Running in Demo Mode: accounts created right now are held temporarily in server memory until MongoDB Atlas is connected.
          </p>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-[#f1c4c4] bg-[#fef2f2] px-3 py-2.5 text-xs font-medium text-[#b91c1c]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode !== 'login' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-medium text-[#4a4f5a]">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={mode === 'admin-setup' ? 'SmartCart Admin' : 'Your full name'}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#d4d7de] bg-white px-3 text-sm text-[#111317]"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-[#4a4f5a]">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 h-10 w-full rounded-lg border border-[#d4d7de] bg-white px-3 text-sm text-[#111317]"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-medium text-[#4a4f5a]">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={mode === 'login' ? 1 : 8}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'login' ? 'Enter password' : 'Minimum 8 characters'}
              className="mt-1.5 h-10 w-full rounded-lg border border-[#d4d7de] bg-white px-3 text-sm text-[#111317]"
            />
          </div>

          {mode !== 'login' && (
            <div>
              <label htmlFor="auth-confirm" className="block text-xs font-medium text-[#4a4f5a]">
                Confirm Password
              </label>
              <input
                id="auth-confirm"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="mt-1.5 h-10 w-full rounded-lg border border-[#d4d7de] bg-white px-3 text-sm text-[#111317]"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="h-10 w-full rounded-lg bg-[#111317] text-sm font-medium text-white hover:bg-[#1d4ed8] disabled:opacity-60"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : mode === 'register'
                  ? 'Create Account'
                  : 'Create Admin Account'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[#686e7a]">
          Passwords are hashed on the server with bcrypt and sessions use signed JWT bearer tokens kept in memory.
        </p>
      </div>
    </div>
  );
}
