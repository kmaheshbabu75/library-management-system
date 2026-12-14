const sampleBooks = [
  'Clean Code',
  'Introduction to Algorithms',
  'Discrete Mathematics',
  'The Alchemist',
];

export default function Loans() {
  function handleIssue(event) {
    event.preventDefault();
  }

  return (
    <div>
      <h1 className="font-heading text-3xl font-bold text-ink">Loans and charges</h1>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        {/* Issue a book card */}
        <section className="rounded-xl border border-slate-200/80 bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-ink">Issue a book</h2>

          <form onSubmit={handleIssue} className="mt-4 space-y-4">
            <div>
              <label htmlFor="memberEmail" className="mb-1.5 block text-sm font-medium text-ink">
                Member email
              </label>
              <input
                id="memberEmail"
                name="memberEmail"
                type="email"
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary"
              />
            </div>

            <div>
              <label htmlFor="bookSelect" className="mb-1.5 block text-sm font-medium text-ink">
                Book
              </label>
              <select
                id="bookSelect"
                name="book"
                defaultValue="Clean Code"
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary"
              >
                {sampleBooks.map((title) => (
                  <option key={title} value={title}>
                    {title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="issueDate" className="mb-1.5 block text-sm font-medium text-ink">
                Issue date
              </label>
              <input
                id="issueDate"
                name="issueDate"
                type="date"
                defaultValue="2026-12-14"
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary"
              />
            </div>

            <div>
              <label htmlFor="dueDate" className="mb-1.5 block text-sm font-medium text-ink">
                Due date
              </label>
              <input
                id="dueDate"
                name="dueDate"
                type="date"
                defaultValue="2026-12-28"
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary"
              />
            </div>

            <button
              type="submit"
              className="mt-1 w-full cursor-pointer rounded-lg bg-primary py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-95"
            >
              Issue book
            </button>
          </form>
        </section>

        {/* Return a book card */}
        <section className="rounded-xl border border-slate-200/80 bg-white p-6">
          <h2 className="font-heading text-lg font-bold text-ink">Return a book</h2>
          <p className="mt-1 text-sm text-slate-500">Clean Code, Sample Member A</p>

          <div className="mt-5 space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Issued</span>
              <span className="font-medium text-ink">26 Nov 2026</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Due</span>
              <span className="font-medium text-ink">10 Dec 2026</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Returning today</span>
              <span className="font-medium text-ink">14 Dec 2026</span>
            </div>
          </div>

          <hr className="my-4 border-slate-200" />

          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Rent: 18 days × ₹2</span>
              <span className="font-medium text-ink">₹36</span>
            </div>
            <div className="flex items-center justify-between text-overdue">
              <span>Late fine: 4 days × ₹5</span>
              <span className="font-medium">₹20</span>
            </div>
          </div>

          <hr className="my-4 border-slate-200" />

          <div className="flex items-center justify-between">
            <span className="text-lg font-medium text-ink">Total</span>
            <span className="font-heading text-2xl font-bold text-ink">₹56</span>
          </div>

          <button
            type="button"
            className="mt-5 w-full cursor-pointer rounded-lg bg-sidebar py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-95"
          >
            Confirm return
          </button>
        </section>
      </div>
    </div>
  );
}
