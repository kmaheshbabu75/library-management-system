function formatRupees(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return `₹${value}`;
  return Number.isInteger(num) ? `₹${num}` : `₹${num.toFixed(2)}`;
}

export default function BookTable({ books, isAdmin, searchQuery, onEdit, onDelete }) {
  if (books.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200/80 bg-white p-8 text-center text-sm text-slate-500">
        {searchQuery ? 'No books match your search.' : 'No books in the library yet.'}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200/80 bg-white">
      <table className="w-full min-w-[600px] text-left text-sm">
        <thead className="border-b border-slate-200 text-xs font-semibold text-ink">
          <tr>
            <th className="px-6 py-4">Title</th>
            <th className="px-6 py-4">Author</th>
            <th className="px-6 py-4">Price</th>
            <th className="px-6 py-4">Rent/day</th>
            <th className="px-6 py-4">Available</th>
            {isAdmin && <th className="px-6 py-4">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-ink">
          {books.map((book) => (
            <tr key={book.id} className="hover:bg-slate-50/60">
              <td className="px-6 py-4 font-medium">{book.title}</td>
              <td className="px-6 py-4 text-slate-700">{book.author}</td>
              <td className="px-6 py-4">{formatRupees(book.price)}</td>
              <td className="px-6 py-4">{formatRupees(book.rent_per_day)}</td>
              <td className="px-6 py-4">
                {book.available_copies} of {book.total_copies}
              </td>
              {isAdmin && (
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit?.(book)}
                      className="cursor-pointer rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-ink transition-colors hover:bg-slate-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete?.(book)}
                      className="cursor-pointer rounded-md border border-red-200 bg-white px-3 py-1 text-xs font-medium text-overdue transition-colors hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
