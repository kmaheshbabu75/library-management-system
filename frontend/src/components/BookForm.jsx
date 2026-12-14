import { useEffect, useState } from 'react';

export default function BookForm({
  book,
  categories,
  onSave,
  onCancel,
  saving,
  serverError,
}) {
  const [title, setTitle] = useState(book?.title ?? '');
  const [author, setAuthor] = useState(book?.author ?? '');
  const [isbn, setIsbn] = useState(book?.isbn ?? '');
  const [categoryId, setCategoryId] = useState(
    book?.category_id ? String(book.category_id) : String(categories[0]?.id ?? '')
  );
  const [price, setPrice] = useState(
    book?.price !== undefined ? String(Number(book.price)) : ''
  );
  const [rentPerDay, setRentPerDay] = useState(
    book?.rent_per_day !== undefined ? String(Number(book.rent_per_day)) : '2'
  );
  const [totalCopies, setTotalCopies] = useState(
    book?.total_copies !== undefined ? String(book.total_copies) : '1'
  );
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (!categoryId && categories.length > 0) {
      setCategoryId(String(categories[0].id));
    }
  }, [categories, categoryId]);

  const copiesOut = book ? book.total_copies - book.available_copies : 0;

  function handleSubmit(event) {
    event.preventDefault();
    setValidationError('');

    const cleanTitle = title.trim();
    const cleanAuthor = author.trim();
    const cleanIsbn = isbn.trim();

    if (!cleanTitle) {
      setValidationError('Title is required');
      return;
    }
    if (!cleanAuthor) {
      setValidationError('Author is required');
      return;
    }
    if (!categoryId) {
      setValidationError('Please select a category');
      return;
    }

    const parsedPrice = price.trim() === '' ? NaN : Number(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setValidationError('Price must be 0 or higher');
      return;
    }

    const parsedRent = rentPerDay.trim() === '' ? NaN : Number(rentPerDay);
    if (!Number.isFinite(parsedRent) || parsedRent < 0) {
      setValidationError('Rent per day must be 0 or higher');
      return;
    }

    const parsedCopies = Number(totalCopies);
    if (!/^\d+$/.test(totalCopies.trim()) || !Number.isInteger(parsedCopies) || parsedCopies < 1) {
      setValidationError('Total copies must be a whole number of at least 1');
      return;
    }

    if (book && parsedCopies < copiesOut) {
      setValidationError(
        `Total copies cannot be less than copies currently out (${copiesOut})`
      );
      return;
    }

    onSave({
      title: cleanTitle,
      author: cleanAuthor,
      isbn: cleanIsbn,
      category_id: Number(categoryId),
      price: parsedPrice,
      rent_per_day: parsedRent,
      total_copies: parsedCopies,
    });
  }

  const displayError = validationError || serverError;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-sidebar/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-form-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
        <div className="flex items-center justify-between">
          <h2 id="book-form-title" className="font-heading text-xl font-bold text-ink">
            {book ? 'Edit book' : 'Add book'}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            aria-label="Close modal"
            className="rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 hover:text-ink disabled:opacity-50"
          >
            ✕
          </button>
        </div>

        {displayError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-[#F3C6BE] bg-[#FDECE9] px-3.5 py-2.5 text-sm text-overdue"
          >
            {displayError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label htmlFor="bookTitle" className="mb-1.5 block text-sm font-medium text-ink">
              Title
            </label>
            <input
              id="bookTitle"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={saving}
              maxLength={200}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bookAuthor" className="mb-1.5 block text-sm font-medium text-ink">
                Author
              </label>
              <input
                id="bookAuthor"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                disabled={saving}
                maxLength={150}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-primary"
              />
            </div>

            <div>
              <label htmlFor="bookIsbn" className="mb-1.5 block text-sm font-medium text-ink">
                ISBN (optional)
              </label>
              <input
                id="bookIsbn"
                type="text"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                disabled={saving}
                maxLength={20}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label htmlFor="bookCategory" className="mb-1.5 block text-sm font-medium text-ink">
              Category
            </label>
            <select
              id="bookCategory"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              disabled={saving || categories.length === 0}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-primary"
            >
              {categories.length === 0 ? (
                <option value="">Loading categories...</option>
              ) : (
                categories.map((cat) => (
                  <option key={cat.id} value={String(cat.id)}>
                    {cat.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="bookPrice" className="mb-1.5 block text-sm font-medium text-ink">
                Price (₹)
              </label>
              <input
                id="bookPrice"
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                disabled={saving}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-primary"
              />
            </div>

            <div>
              <label htmlFor="bookRent" className="mb-1.5 block text-sm font-medium text-ink">
                Rent/day (₹)
              </label>
              <input
                id="bookRent"
                type="number"
                min="0"
                step="0.01"
                value={rentPerDay}
                onChange={(e) => setRentPerDay(e.target.value)}
                disabled={saving}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-primary"
              />
            </div>

            <div>
              <label htmlFor="bookCopies" className="mb-1.5 block text-sm font-medium text-ink">
                Total copies
              </label>
              <input
                id="bookCopies"
                type="number"
                min={Math.max(1, copiesOut)}
                step="1"
                value={totalCopies}
                onChange={(e) => setTotalCopies(e.target.value)}
                disabled={saving}
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-primary"
              />
              {book && copiesOut > 0 && (
                <p className="mt-1 text-xs text-slate-500">Currently out: {copiesOut}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Saving...' : book ? 'Save changes' : 'Add book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
