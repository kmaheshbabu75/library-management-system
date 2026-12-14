import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { formatDisplayDate } from '../utils/format.js';

export default function Members() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadMembers() {
      setLoading(true);
      setError('');
      try {
        const data = await api.getMembers();
        if (!ignore) {
          setMembers(data.members ?? []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Failed to load members');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadMembers();
    return () => {
      ignore = true;
    };
  }, [reloadTick]);

  return (
    <div>
      <h1 className="font-heading text-3xl font-bold text-ink">Members</h1>
      <p className="mt-1 text-sm text-slate-500">Registered library users</p>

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

      <div className="mt-6">
        {loading ? (
          <div className="rounded-xl border border-slate-200/80 bg-white p-8 text-center text-sm text-slate-500">
            Loading members...
          </div>
        ) : members.length === 0 ? (
          <div className="rounded-xl border border-slate-200/80 bg-white p-8 text-center text-sm text-slate-500">
            No registered users yet.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200/80 bg-white">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead className="border-b border-slate-200 text-xs font-semibold text-ink">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-ink">
                {members.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-4 font-medium">{member.name}</td>
                    <td className="px-6 py-4 text-slate-700">{member.email}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          member.role === 'admin'
                            ? 'bg-highlight/20 text-ink'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {member.role === 'admin' ? 'Admin' : 'Member'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {formatDisplayDate(member.created_at)}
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
