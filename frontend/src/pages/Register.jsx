import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const navigate = useNavigate();
  const { user, loading: authLoading, clearSessionExpired, register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const redirectTimer = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    };
  }, []);

  if (!authLoading && user) {
    return <Navigate to={user.role === 'admin' ? '/dashboard' : '/books'} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    clearSessionExpired();

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) {
      setError('Full name is required');
      return;
    }
    if (!cleanEmail) {
      setError('Email is required');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setSubmitting(true);
    try {
      await register(cleanName, cleanEmail, password);
      setSuccess('Account created! Redirecting to log in...');
      redirectTimer.current = setTimeout(() => {
        navigate('/login', {
          replace: true,
          state: { message: 'Account created! Please log in.' },
        });
      }, 900);
    } catch (err) {
      setError(err.message || 'Could not create account');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen grid-cols-1 md:grid-cols-2">
      {/* Left dark panel */}
      <aside className="flex flex-col justify-between bg-sidebar p-8 text-white md:p-12">
        <Link to="/" className="w-fit font-heading text-xl font-bold tracking-tight text-white">
          Shelfwise
        </Link>

        <h2 className="my-10 max-w-sm font-heading text-3xl font-bold leading-tight md:my-0 md:text-4xl">
          Your next book is waiting on the shelf.
        </h2>

        <p className="max-w-md text-sm leading-relaxed text-slate-300">
          New accounts are member accounts. Librarian accounts are set up by the library.
        </p>
      </aside>

      {/* Right form panel */}
      <main className="flex items-center justify-center bg-background p-6 md:p-12">
        <div className="w-full max-w-md">
          <h1 className="font-heading text-3xl font-bold text-ink">Create account</h1>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-[#F3C6BE] bg-[#FDECE9] px-3.5 py-2.5 text-sm text-overdue"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800"
            >
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-ink">
                Full name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={submitting}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary disabled:opacity-60"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-ink">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitting}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary disabled:opacity-60"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-ink">
                Password (at least 8 characters)
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Confirm password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={submitting}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary disabled:opacity-60"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full cursor-pointer rounded-lg bg-primary py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="mt-4 text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-primary underline">
              Log in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
