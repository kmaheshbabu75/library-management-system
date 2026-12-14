import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { formatDisplayDate } from '../utils/format.js';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadStats() {
      setLoading(true);
      setError('');
      try {
        const data = await api.getStats();
        if (!ignore) {
          setStats(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Failed to load dashboard');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadStats();
    return () => {
      ignore = true;
    };
  }, [reloadTick]);

  const dueLoans = stats?.due_loans ?? [];

  return (
    <div>
      <h1 className="font-heading text-3xl font-bold text-ink">Dashboard</h1>

      {error && (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#F3C6BE] bg-[#FDECE9] px-4 py-3 text-sm text-overdue"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setReloadTick((t) => t + 1)}
            className="cursor-pointer rounded-md border border-[#F3C6BE] bg-white px-3 py-1 text-xs font-medium text-overdue hover:bg-red-50"
          >
            Try again
          </button>
        </div>
      )}

      {/* Summary cards */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200/80 bg-white p-5">
          <p className="text-sm text-slate-500">Book titles</p>
          <p className="mt-1 font-heading text-3xl font-bold text-ink">
            {loading ? '—' : (stats?.total_books ?? 0)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-5">
          <p className="text-sm text-slate-500">Books out now</p>
          <p className="mt-1 font-heading text-3xl font-bold text-ink">
            {loading ? '—' : (stats?.books_out ?? 0)}
          </p>
        </div>

        <div className="rounded-xl border border-[#F3C6BE] bg-[#FDECE9] p-5">
          <p className="text-sm font-medium text-overdue">Overdue</p>
          <p className="mt-1 font-heading text-3xl font-bold text-overdue">
            {loading ? '—' : (stats?.overdue_count ?? 0)}
          </p>
        </div>
      </div>

      {/* Due soon and overdue table */}
      <h2 className="mt-9 font-heading text-lg font-bold text-ink">Due soon and overdue</h2>

      <div className="mt-4">
        {loading ? (
          <div className="rounded-xl border border-slate-200/80 bg-white p-8 text-center text-sm text-slate-500">
            Loading dashboard...
          </div>
        ) : dueLoans.length === 0 ? (
          <div className="rounded-xl border border-slate-200/80 bg-white p-8 text-center text-sm text-slate-500">
            No books are currently out on loan.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200/80 bg-white">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead className="border-b border-slate-200 text-xs font-semibold text-ink">
                <tr>
                  <th className="px-6 py-4">Member</th>
                  <th className="px-6 py-4">Book</th>
                  <th className="px-6 py-4">Due date</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-ink">
                {dueLoans.map((loan) => (
                  <tr key={loan.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-4 font-medium">{loan.member_name}</td>
                    <td className="px-6 py-4 text-slate-700">{loan.book_title}</td>
                    <td className="px-6 py-4">{formatDisplayDate(loan.due_date)}</td>
                    <td className="px-6 py-4 font-semibold">
                      {loan.is_overdue ? (
                        <span className="text-overdue">Overdue</span>
                      ) : (
                        <span className="text-[#0E7C66]">On time</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
