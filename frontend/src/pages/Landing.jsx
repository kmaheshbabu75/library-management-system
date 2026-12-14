import { Link } from 'react-router-dom';

const features = [
  {
    title: 'Find a book',
    description: 'Search by title or author and see if a copy is free.',
  },
  {
    title: 'Track due dates',
    description: 'Issue date, due date and return date are kept for every loan.',
  },
  {
    title: 'Clear charges',
    description: 'Rent per day, plus a late fine only after the due date.',
  },
];

const shelfBars = [
  { height: 'h-36 sm:h-40', color: 'bg-highlight' },
  { height: 'h-44 sm:h-48', color: 'bg-[#6B73E8]' },
  { height: 'h-28 sm:h-32', color: 'bg-[#EEF0F7]' },
  { height: 'h-40 sm:h-44', color: 'bg-[#0FA97C]' },
  { height: 'h-32 sm:h-36', color: 'bg-[#EE5D43]' },
  { height: 'h-48 sm:h-52', color: 'bg-highlight' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-ink">
      {/* Top navigation */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link to="/" className="font-heading text-xl font-bold tracking-tight text-ink">
          Shelfwise
        </Link>
        <div className="flex items-center gap-4 sm:gap-6">
          <Link
            to="/login"
            className="text-sm font-medium text-ink transition-colors hover:text-primary"
          >
            Log in
          </Link>
          <Link
            to="/register"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-95"
          >
            Create account
          </Link>
        </div>
      </header>

      {/* Hero section */}
      <main className="mx-auto max-w-6xl px-6 pb-16 pt-8 md:pt-12">
        <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <div>
            <h1 className="font-heading text-4xl font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl">
              Every book, every borrower, in one place.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-slate-600">
              Search the catalogue, see what you have borrowed and know your charges before you
              return.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/register"
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-95"
              >
                Create account
              </Link>
              <Link
                to="/login"
                className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-slate-50"
              >
                I already have an account
              </Link>
            </div>
          </div>

          {/* Book-spine illustration card */}
          <div className="rounded-2xl bg-sidebar p-6 sm:p-10 shadow-sm">
            <div className="flex h-56 items-end justify-center gap-2.5 px-2 sm:gap-5">
              {shelfBars.map((bar, index) => (
                <div
                  key={index}
                  className={`w-7 rounded-t-md sm:w-11 ${bar.height} ${bar.color}`}
                />
              ))}
            </div>
            <div className="mt-1 h-1.5 w-full rounded-full bg-[#30395D]" />
          </div>
        </section>

        {/* Three feature cards */}
        <section className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs"
            >
              <h2 className="font-heading text-lg font-bold text-ink">{feature.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{feature.description}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
