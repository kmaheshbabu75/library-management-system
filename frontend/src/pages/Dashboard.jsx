const sampleLoans = [
  {
    id: 1,
    member: 'Sample Member A',
    book: 'Clean Code',
    dueDate: '10 Dec 2026',
    status: 'Overdue',
  },
  {
    id: 2,
    member: 'Sample Member B',
    book: 'Introduction to Algorithms',
    dueDate: '18 Dec 2026',
    status: 'On time',
  },
];

export default function Dashboard() {
  return (
    <div>
      <h1 className="font-heading text-3xl font-bold text-ink">Dashboard</h1>
      <p className="mt-1 text-sm text-slate-500">Sample data for the design</p>

      {/* Summary cards */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200/80 bg-white p-5">
          <p className="text-sm text-slate-500">Book titles</p>
          <p className="mt-1 font-heading text-3xl font-bold text-ink">4</p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-5">
          <p className="text-sm text-slate-500">Books out now</p>
          <p className="mt-1 font-heading text-3xl font-bold text-ink">2</p>
        </div>

        <div className="rounded-xl border border-[#F3C6BE] bg-[#FDECE9] p-5">
          <p className="text-sm font-medium text-overdue">Overdue</p>
          <p className="mt-1 font-heading text-3xl font-bold text-overdue">1</p>
        </div>
      </div>

      {/* Due soon and overdue table */}
      <h2 className="mt-9 font-heading text-lg font-bold text-ink">Due soon and overdue</h2>

      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200/80 bg-white">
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
            {sampleLoans.map((loan) => (
              <tr key={loan.id}>
                <td className="px-6 py-4">{loan.member}</td>
                <td className="px-6 py-4">{loan.book}</td>
                <td className="px-6 py-4">{loan.dueDate}</td>
                <td className="px-6 py-4 font-semibold">
                  {loan.status === 'Overdue' ? (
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
    </div>
  );
}
