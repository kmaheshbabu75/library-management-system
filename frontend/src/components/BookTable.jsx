export default function BookTable({ books, onEdit, onDelete }) {
  if (books.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200/80 bg-white p-8 text-center text-sm text-slate-500">
        No books match your search.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200/80 bg-white">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-slate-200 text-xs font-semibold text-ink">
          <tr>
            <th className="px-6 py-4">Title</th>
            <th className="px-6 py-4">Author</th>
            <th className="px-6 py-4">Price</th>
            <th className="px-6 py-4">Rent/day</th>
            <th className="px-6 py-4">Available</th>
            <th className="px-6 py-4">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-ink">
          {books.map((book) => (
            <tr key={book.id} className="hover:bg-slate-50/60">
              <td className="px-6 py-4 font-medium">{book.title}</td>
              <td className="px-6 py-4 text-slate-700">{book.author}</td>
              <td className="px-6 py-4">₹{book.price}</td>
              <td className="px-6 py-4">₹{book.rentPerDay}</td>
              <td className="px-6 py-4">
                {book.availableCopies} of {book.totalCopies}
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit?.(book)}
                    className="rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-ink transition-colors hover:bg-slate-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete?.(book)}
                    className="rounded-md border border-red-200 bg-white px-3 py-1 text-xs font-medium text-overdue transition-colors hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
