const sampleMembers = [
  {
    id: 1,
    name: 'Librarian',
    email: 'admin@shelfwise.local',
    role: 'Admin',
    joined: '01 Dec 2026',
  },
  {
    id: 2,
    name: 'Sample Member A',
    email: 'member.a@example.com',
    role: 'Member',
    joined: '05 Dec 2026',
  },
  {
    id: 3,
    name: 'Sample Member B',
    email: 'member.b@example.com',
    role: 'Member',
    joined: '08 Dec 2026',
  },
];

export default function Members() {
  return (
    <div>
      <h1 className="font-heading text-3xl font-bold text-ink">Members</h1>
      <p className="mt-1 text-sm text-slate-500">Sample data for the design</p>

      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200/80 bg-white">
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
            {sampleMembers.map((member) => (
              <tr key={member.id} className="hover:bg-slate-50/60">
                <td className="px-6 py-4 font-medium">{member.name}</td>
                <td className="px-6 py-4 text-slate-700">{member.email}</td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      member.role === 'Admin'
                        ? 'bg-highlight/20 text-ink'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {member.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-600">{member.joined}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
