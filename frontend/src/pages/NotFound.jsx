import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6 text-ink">
      <div className="w-full max-w-md rounded-xl border border-slate-200/80 bg-white p-8 text-center shadow-xs">
        <span className="inline-block rounded-full bg-highlight/20 px-3 py-1 text-xs font-semibold text-ink">
          404
        </span>
        <h1 className="mt-4 font-heading text-2xl font-bold text-ink">Page not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The page you are looking for does not exist or may have moved.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-95"
          >
            Go to home
          </Link>
          <Link
            to="/dashboard"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-slate-50"
          >
            Go to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
