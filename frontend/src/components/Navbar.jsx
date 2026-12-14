import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const homePath = user?.role === 'admin' ? '/dashboard' : '/books';

  const navItems =
    user?.role === 'admin'
      ? [
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/books', label: 'Books' },
          { to: '/loans', label: 'Loans' },
          { to: '/members', label: 'Members' },
        ]
      : [
          { to: '/books', label: 'Books' },
          { to: '/loans', label: 'Loans' },
        ];

  const linkClass = ({ isActive }) =>
    `block rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary text-white'
        : 'text-slate-300 hover:bg-white/10 hover:text-white'
    }`;

  async function handleLogout() {
    setLoggingOut(true);
    setMenuOpen(false);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-background md:flex">
      {/* Mobile top bar */}
      <header className="flex items-center justify-between bg-sidebar px-4 py-3.5 text-white md:hidden">
        <Link to={homePath} className="font-heading text-xl font-bold tracking-tight">
          Shelfwise
        </Link>
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          className="rounded-lg p-1.5 text-slate-200 hover:bg-white/10"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </header>

      {/* Mobile dropdown nav */}
      {menuOpen && (
        <nav className="space-y-1 bg-sidebar px-4 pb-4 text-white md:hidden">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMenuOpen(false)}
              className={linkClass}
            >
              {item.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="block w-full cursor-pointer rounded-lg px-4 py-2.5 text-left text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white disabled:opacity-60"
          >
            {loggingOut ? 'Logging out...' : 'Log out'}
          </button>
        </nav>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col bg-sidebar px-4 py-7 text-white md:flex">
        <Link
          to={homePath}
          className="mb-8 px-4 font-heading text-xl font-bold tracking-tight text-white"
        >
          Shelfwise
        </Link>

        <nav className="space-y-1.5">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="block w-full cursor-pointer rounded-lg px-4 py-2.5 text-left text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-60"
          >
            {loggingOut ? 'Logging out...' : 'Log out'}
          </button>
        </nav>
      </aside>

      {/* Main page content */}
      <main className="flex-1 min-w-0 p-6 md:p-10">
        <div className="mx-auto max-w-5xl">{children ?? <Outlet />}</div>
      </main>
    </div>
  );
}
