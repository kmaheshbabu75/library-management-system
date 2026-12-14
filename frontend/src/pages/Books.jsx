import { useEffect, useState } from 'react';
import BookForm from '../components/BookForm.jsx';
import BookTable from '../components/BookTable.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../services/api.js';

export default function Books() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [bookToDelete, setBookToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let ignore = false;

    async function loadBooks() {
      setLoading(true);
      setError('');
      try {
        const data = await api.getBooks(debouncedSearch);
        if (!ignore) {
          setBooks(data.books ?? []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Failed to load books');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadBooks();
    return () => {
      ignore = true;
    };
  }, [debouncedSearch, reloadTick]);

  useEffect(() => {
    if (!isAdmin) return;
    let ignore = false;

    async function loadCategories() {
      try {
        const data = await api.getCategories();
        if (!ignore) {
          setCategories(data.categories ?? []);
        }
      } catch (err) {
        if (!ignore) {
          setError((prev) => prev || err.message || 'Failed to load categories');
        }
      }
    }

    loadCategories();
    return () => {
      ignore = true;
    };
  }, [isAdmin]);

  function openAddForm() {
    setSuccess('');
    setFormError('');
    setEditingBook(null);
    setFormOpen(true);
  }

  function openEditForm(book) {
    setSuccess('');
    setFormError('');
    setEditingBook(book);
    setFormOpen(true);
  }

  function closeForm() {
    if (saving) return;
    setFormOpen(false);
    setEditingBook(null);
    setFormError('');
  }

  async function handleSaveBook(payload) {
    setSaving(true);
    setFormError('');
    setError('');
    setSuccess('');

    try {
      if (editingBook) {
        await api.updateBook(editingBook.id, payload);
        setSuccess('Book updated');
      } else {
        await api.createBook(payload);
        setSuccess('Book added');
      }
      setFormOpen(false);
      setEditingBook(null);
      setReloadTick((t) => t + 1);
    } catch (err) {
      setFormError(err.message || 'Could not save book');
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!bookToDelete) return;
    setDeleting(true);
    setError('');
    setSuccess('');

    try {
      await api.deleteBook(bookToDelete.id);
      setSuccess(`Deleted "${bookToDelete.title}"`);
      setBookToDelete(null);
      setReloadTick((t) => t + 1);
    } catch (err) {
      setError(err.message || 'Could not delete book');
      setBookToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-3xl font-bold text-ink">Books</h1>
        {isAdmin && (
          <button
            type="button"
            onClick={openAddForm}
            className="cursor-pointer rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-95"
          >
            Add book
          </button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-[#F3C6BE] bg-[#FDECE9] px-4 py-3 text-sm text-overdue"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {success}
        </div>
      )}

      <div className="mt-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title or author"
          aria-label="Search by title or author"
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-ink placeholder:text-slate-400 outline-none focus:border-primary"
        />
      </div>

      <div className="mt-5">
        {loading ? (
          <div className="rounded-xl border border-slate-200/80 bg-white p-8 text-center text-sm text-slate-500">
            Loading books...
          </div>
        ) : (
          <BookTable
            books={books}
            isAdmin={isAdmin}
            searchQuery={debouncedSearch}
            onEdit={openEditForm}
            onDelete={(book) => {
              setError('');
              setSuccess('');
              setBookToDelete(book);
            }}
          />
        )}
      </div>

      {formOpen && (
        <BookForm
          book={editingBook}
          categories={categories}
          onSave={handleSaveBook}
          onCancel={closeForm}
          saving={saving}
          serverError={formError}
        />
      )}

      {bookToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-sidebar/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-book-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h2 id="delete-book-title" className="font-heading text-lg font-bold text-ink">
              Delete &ldquo;{bookToDelete.title}&rdquo;?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              This hides the book from the catalogue while keeping past loan records.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setBookToDelete(null)}
                disabled={deleting}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="cursor-pointer rounded-lg bg-overdue px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
