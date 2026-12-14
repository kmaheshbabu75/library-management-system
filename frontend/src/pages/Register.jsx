import { Link, useNavigate } from 'react-router-dom';

export default function Register() {
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();
    navigate('/login');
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

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-ink">
                Full name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary"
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
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary"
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
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary"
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
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary"
              />
            </div>

            <button
              type="submit"
              className="mt-2 w-full cursor-pointer rounded-lg bg-primary py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-95"
            >
              Create account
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
