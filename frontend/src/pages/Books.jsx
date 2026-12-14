import { useState } from 'react';
import BookTable from '../components/BookTable.jsx';

const sampleBooks = [
  {
    id: 1,
    title: 'Clean Code',
    author: 'Robert C. Martin',
    price: 450,
    rentPerDay: 2,
    availableCopies: 1,
    totalCopies: 2,
  },
  {
    id: 2,
    title: 'Introduction to Algorithms',
    author: 'Cormen et al.',
    price: 900,
    rentPerDay: 3,
    availableCopies: 2,
    totalCopies: 3,
  },
  {
    id: 3,
    title: 'Discrete Mathematics',
    author: 'Kenneth H. Rosen',
    price: 700,
    rentPerDay: 2,
    availableCopies: 4,
    totalCopies: 4,
  },
  {
    id: 4,
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    price: 350,
    rentPerDay: 2,
    availableCopies: 2,
    totalCopies: 2,
  },
];

export default function Books() {
  const [search, setSearch] = useState('');

  const query = search.trim().toLowerCase();
  const filteredBooks = query
    ? sampleBooks.filter(
        (book) =>
          book.title.toLowerCase().includes(query) || book.author.toLowerCase().includes(query)
      )
    : sampleBooks;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-3xl font-bold text-ink">Books</h1>
        <button
          type="button"
          className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-95"
        >
          Add book
        </button>
      </div>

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
        <BookTable books={filteredBooks} />
      </div>
    </div>
  );
}
