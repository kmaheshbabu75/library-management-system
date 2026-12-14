import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../services/api.js';

function getTodayIST() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

function addDays(dateStr, days) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day + days));
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toISOString().slice(0, 10);
}

function formatDisplayDate(dateStr) {
  if (!dateStr) return '—';
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

function formatRupees(value) {
  if (value === null || value === undefined || value === '') return '—';
  const num = Number(value);
  if (!Number.isFinite(num)) return `₹${value}`;
  return Number.isInteger(num) ? `₹${num}` : `₹${num.toFixed(2)}`;
}

export default function Loans() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const todayIST = getTodayIST();

  const [loans, setLoans] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  // Admin issue form state
  const [memberEmail, setMemberEmail] = useState('');
  const [selectedBookId, setSelectedBookId] = useState('');
  const [issueDate, setIssueDate] = useState(todayIST);
  const [issuing, setIssuing] = useState(false);

  // Admin return card state
  const [selectedLoanId, setSelectedLoanId] = useState('');
  const [chargePreview, setChargePreview] = useState(null);
  const [chargeLoading, setChargeLoading] = useState(false);
  const [chargeError, setChargeError] = useState('');
  const [returning, setReturning] = useState(false);

  const dueDate = addDays(issueDate, 14);
  const openLoans = loans.filter((loan) => !loan.return_date);

  useEffect(() => {
    let ignore = false;

    async function loadData() {
      setLoading(true);
      setError('');
      try {
        if (isAdmin) {
          const [loansData, booksData] = await Promise.all([api.getLoans(), api.getBooks()]);
          if (ignore) return;
          const loadedLoans = loansData.loans ?? [];
          const loadedBooks = booksData.books ?? [];
          setLoans(loadedLoans);
          setBooks(loadedBooks);

          setSelectedBookId((prev) => {
            if (prev && loadedBooks.some((b) => String(b.id) === prev)) return prev;
            const firstAvailable = loadedBooks.find((b) => b.available_copies > 0) ?? loadedBooks[0];
            return firstAvailable ? String(firstAvailable.id) : '';
          });

          const activeLoans = loadedLoans.filter((l) => !l.return_date);
          setSelectedLoanId((prev) => {
            if (prev && activeLoans.some((l) => String(l.id) === prev)) return prev;
            return activeLoans[0] ? String(activeLoans[0].id) : '';
          });
        } else {
          const loansData = await api.getLoans();
          if (ignore) return;
          setLoans(loansData.loans ?? []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Failed to load loans');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadData();
    return () => {
      ignore = true;
    };
  }, [isAdmin, reloadTick]);

  useEffect(() => {
    if (!isAdmin || !selectedLoanId) {
      setChargePreview(null);
      setChargeError('');
      return;
    }

    let ignore = false;

    async function loadCharge() {
      setChargeLoading(true);
      setChargeError('');
      try {
        const data = await api.getLoanCharge(selectedLoanId);
        if (!ignore) {
          setChargePreview(data.charge ?? null);
        }
      } catch (err) {
        if (!ignore) {
          setChargePreview(null);
          setChargeError(err.message || 'Could not load charge preview');
        }
      } finally {
        if (!ignore) {
          setChargeLoading(false);
        }
      }
    }

    loadCharge();
    return () => {
      ignore = true;
    };
  }, [isAdmin, selectedLoanId, reloadTick]);

  async function handleIssue(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    const cleanEmail = memberEmail.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Please enter a member email');
      return;
    }
    if (!selectedBookId) {
      setError('Please select a book');
      return;
    }
    if (!issueDate || issueDate > getTodayIST()) {
      setError('Please choose a valid issue date (today or earlier)');
      return;
    }

    setIssuing(true);
    try {
      const data = await api.issueLoan({
        member_email: cleanEmail,
        book_id: Number(selectedBookId),
        issue_date: issueDate,
      });
      setSuccess(`Issued "${data.loan.book_title}" to ${data.loan.member_name}`);
      setMemberEmail('');
      setSelectedLoanId(String(data.loan.id));
      setReloadTick((t) => t + 1);
    } catch (err) {
      setError(err.message || 'Could not issue book');
    } finally {
      setIssuing(false);
    }
  }

  async function handleConfirmReturn() {
    if (!selectedLoanId) return;
    setReturning(true);
    setError('');
    setSuccess('');

    try {
      const data = await api.returnLoan(selectedLoanId);
      setSuccess(
        `Returned "${data.loan.book_title}" — total charge ${formatRupees(data.loan.total_charge)}`
      );
      const nextOpen = openLoans.find((loan) => String(loan.id) !== selectedLoanId);
      setSelectedLoanId(nextOpen ? String(nextOpen.id) : '');
      setReloadTick((t) => t + 1);
    } catch (err) {
      setError(err.message || 'Could not return book');
    } finally {
      setReturning(false);
    }
  }

  return (
    <div>
      <h1 className="font-heading text-3xl font-bold text-ink">
        {isAdmin ? 'Loans and charges' : 'My loans'}
      </h1>
      {!isAdmin && (
        <p className="mt-1 text-sm text-slate-500">
          Books you have borrowed, due dates, and charges
        </p>
      )}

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

      {isAdmin && (
        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
          {/* Issue a book card */}
          <section className="rounded-xl border border-slate-200/80 bg-white p-6">
            <h2 className="font-heading text-lg font-bold text-ink">Issue a book</h2>

            <form onSubmit={handleIssue} noValidate className="mt-4 space-y-4">
              <div>
                <label htmlFor="memberEmail" className="mb-1.5 block text-sm font-medium text-ink">
                  Member email
                </label>
                <input
                  id="memberEmail"
                  name="memberEmail"
                  type="email"
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  disabled={issuing}
                  placeholder="member@example.com"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary disabled:opacity-60"
                />
              </div>

              <div>
                <label htmlFor="bookSelect" className="mb-1.5 block text-sm font-medium text-ink">
                  Book
                </label>
                <select
                  id="bookSelect"
                  name="book"
                  value={selectedBookId}
                  onChange={(e) => setSelectedBookId(e.target.value)}
                  disabled={issuing || books.length === 0}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary disabled:opacity-60"
                >
                  {books.length === 0 ? (
                    <option value="">No active books available</option>
                  ) : (
                    books.map((book) => (
                      <option key={book.id} value={String(book.id)}>
                        {book.title} ({book.available_copies} of {book.total_copies} free)
                      </option>
                    ))
                  )}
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
                  value={issueDate}
                  max={todayIST}
                  onChange={(e) => setIssueDate(e.target.value)}
                  disabled={issuing}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary disabled:opacity-60"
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
                  value={dueDate}
                  readOnly
                  className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600 outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={issuing || books.length === 0}
                className="mt-1 w-full cursor-pointer rounded-lg bg-primary py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {issuing ? 'Issuing...' : 'Issue book'}
              </button>
            </form>
          </section>

          {/* Return a book card */}
          <section className="rounded-xl border border-slate-200/80 bg-white p-6">
            <h2 className="font-heading text-lg font-bold text-ink">Return a book</h2>

            {openLoans.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                No books are currently out on loan.
              </p>
            ) : (
              <>
                <div className="mt-4">
                  <label htmlFor="activeLoan" className="mb-1.5 block text-sm font-medium text-ink">
                    Active loan
                  </label>
                  <select
                    id="activeLoan"
                    value={selectedLoanId}
                    onChange={(e) => setSelectedLoanId(e.target.value)}
                    disabled={returning}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary"
                  >
                    {openLoans.map((loan) => (
                      <option key={loan.id} value={String(loan.id)}>
                        {loan.book_title} — {loan.member_name} (due{' '}
                        {formatDisplayDate(loan.due_date)})
                      </option>
                    ))}
                  </select>
                </div>

                {chargeLoading && (
                  <p className="mt-4 text-sm text-slate-500">Calculating charges...</p>
                )}

                {chargeError && (
                  <div
                    role="alert"
                    className="mt-4 rounded-lg border border-[#F3C6BE] bg-[#FDECE9] px-3.5 py-2.5 text-sm text-overdue"
                  >
                    {chargeError}
                  </div>
                )}

                {!chargeLoading && chargePreview && (
                  <>
                    <p className="mt-4 text-sm text-slate-500">
                      {chargePreview.book_title}, {chargePreview.member_name}
                    </p>

                    <div className="mt-4 space-y-2.5 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-600">Issued</span>
                        <span className="font-medium text-ink">
                          {formatDisplayDate(chargePreview.issue_date)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-600">Due</span>
                        <span className="font-medium text-ink">
                          {formatDisplayDate(chargePreview.due_date)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-600">Returning today</span>
                        <span className="font-medium text-ink">
                          {formatDisplayDate(chargePreview.returning_date)}
                        </span>
                      </div>
                    </div>

                    <hr className="my-4 border-slate-200" />

                    <div className="space-y-2.5 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-600">
                          Rent: {chargePreview.days_kept}{' '}
                          {chargePreview.days_kept === 1 ? 'day' : 'days'} ×{' '}
                          {formatRupees(chargePreview.rent_per_day)}
                        </span>
                        <span className="font-medium text-ink">
                          {formatRupees(chargePreview.rent_amount)}
                        </span>
                      </div>
                      <div
                        className={`flex items-center justify-between ${
                          chargePreview.late_days > 0 ? 'text-overdue' : 'text-slate-600'
                        }`}
                      >
                        <span>
                          Late fine: {chargePreview.late_days}{' '}
                          {chargePreview.late_days === 1 ? 'day' : 'days'} ×{' '}
                          {formatRupees(chargePreview.fine_per_day)}
                        </span>
                        <span className="font-medium">
                          {formatRupees(chargePreview.fine_amount)}
                        </span>
                      </div>
                    </div>

                    <hr className="my-4 border-slate-200" />

                    <div className="flex items-center justify-between">
                      <span className="text-lg font-medium text-ink">Total</span>
                      <span className="font-heading text-2xl font-bold text-ink">
                        {formatRupees(chargePreview.total_charge)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleConfirmReturn}
                      disabled={returning || chargeLoading}
                      className="mt-5 w-full cursor-pointer rounded-lg bg-sidebar py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {returning ? 'Confirming...' : 'Confirm return'}
                    </button>
                  </>
                )}
              </>
            )}
          </section>
        </div>
      )}

      {/* Loans history table */}
      <section className={isAdmin ? 'mt-9' : 'mt-6'}>
        {isAdmin && <h2 className="mb-4 font-heading text-lg font-bold text-ink">All loans</h2>}

        {loading ? (
          <div className="rounded-xl border border-slate-200/80 bg-white p-8 text-center text-sm text-slate-500">
            Loading loans...
          </div>
        ) : loans.length === 0 ? (
          <div className="rounded-xl border border-slate-200/80 bg-white p-8 text-center text-sm text-slate-500">
            {isAdmin ? 'No loans recorded yet.' : 'You have not borrowed any books yet.'}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200/80 bg-white">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-slate-200 text-xs font-semibold text-ink">
                <tr>
                  {isAdmin && <th className="px-6 py-4">Member</th>}
                  <th className="px-6 py-4">Book</th>
                  <th className="px-6 py-4">Issued</th>
                  <th className="px-6 py-4">Due date</th>
                  <th className="px-6 py-4">Returned</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Total</th>
                  {isAdmin && <th className="px-6 py-4">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-ink">
                {loans.map((loan) => {
                  const isSelected = String(loan.id) === selectedLoanId;
                  return (
                    <tr key={loan.id} className="hover:bg-slate-50/60">
                      {isAdmin && (
                        <td className="px-6 py-4">
                          <div className="font-medium">{loan.member_name}</div>
                          <div className="text-xs text-slate-500">{loan.member_email}</div>
                        </td>
                      )}
                      <td className="px-6 py-4 font-medium">{loan.book_title}</td>
                      <td className="px-6 py-4 text-slate-700">
                        {formatDisplayDate(loan.issue_date)}
                      </td>
                      <td className="px-6 py-4 text-slate-700">
                        {formatDisplayDate(loan.due_date)}
                      </td>
                      <td className="px-6 py-4 text-slate-700">
                        {formatDisplayDate(loan.return_date)}
                      </td>
                      <td className="px-6 py-4 font-semibold">
                        {loan.return_date ? (
                          <span className="text-slate-500">Returned</span>
                        ) : loan.is_overdue ? (
                          <span className="text-overdue">Overdue</span>
                        ) : (
                          <span className="text-[#0E7C66]">On time</span>
                        )}
                      </td>
                      <td className="px-6 py-4 font-medium">{formatRupees(loan.total_charge)}</td>
                      {isAdmin && (
                        <td className="px-6 py-4">
                          {!loan.return_date ? (
                            <button
                              type="button"
                              onClick={() => setSelectedLoanId(String(loan.id))}
                              className={`cursor-pointer rounded-md border px-3 py-1 text-xs font-medium transition-colors ${
                                isSelected
                                  ? 'border-primary bg-primary text-white'
                                  : 'border-slate-200 bg-white text-ink hover:bg-slate-50'
                              }`}
                            >
                              {isSelected ? 'Selected' : 'Select'}
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
