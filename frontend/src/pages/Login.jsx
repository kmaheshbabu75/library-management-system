import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading, sessionExpired, clearSessionExpired, login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.message || '');

  if (!authLoading && user) {
    return <Navigate to={user.role === 'admin' ? '/dashboard' : '/books'} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    clearSessionExpired();

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError('Email and password are required');
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login(cleanEmail, password);
      setSuccess('Logged in! Redirecting...');
      navigate(loggedInUser.role === 'admin' ? '/dashboard' : '/books', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password');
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

        <h2 className="my-10 font-heading text-3xl font-bold leading-tight md:my-0 md:text-4xl">
          Welcome back.
        </h2>

        <p className="text-sm text-slate-300">Members and librarians log in here.</p>
      </aside>

      {/* Right form panel */}
      <main className="flex items-center justify-center bg-background p-6 md:p-12">
        <div className="w-full max-w-md">
          <h1 className="font-heading text-3xl font-bold text-ink">Log in</h1>

          {sessionExpired && !error && !success && (
            <div
              role="status"
              className="mt-4 rounded-lg border border-highlight/60 bg-highlight/15 px-3.5 py-2.5 text-sm text-ink"
            >
              Your session expired. Please log in again.
            </div>
          )}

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
                Password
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

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full cursor-pointer rounded-lg bg-primary py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Logging in...' : 'Log in'}
            </button>
          </form>

          <p className="mt-4 text-sm text-slate-600">
            New here?{' '}
            <Link to="/register" className="font-medium text-primary underline">
              Create account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
