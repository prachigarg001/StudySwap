import { CalendarDays, RefreshCw, TicketCheck, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  async function loadBookings() {
    setLoading(true);
    setError('');
    try {
      setBookings(await api.bookings());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  async function cancelBooking(id) {
    setCancellingId(id);
    setMessage('');
    setError('');
    try {
      await api.cancelBooking(id);
      setMessage(`Booking #${id} cancelled. The seat is available again.`);
      await loadBookings();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-violet-600">Your study plans</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-indigo-950">Booking management</h1>
          <p className="mt-2 text-slate-500">Review confirmed reservations or cancel a seat you no longer need.</p>
        </div>
        <button type="button" onClick={loadBookings} disabled={loading} className="button-secondary self-start sm:self-auto">
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>
      {message && <div className="alert-success mt-6" role="status">{message}</div>}
      {error && <div className="alert-error mt-6" role="alert">{error}</div>}
      {loading ? (
        <div className="mt-8 rounded-3xl border border-indigo-100 bg-white p-10 text-center text-slate-500">Loading bookings…</div>
      ) : bookings.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-indigo-100 bg-white px-6 py-14 text-center shadow-card">
          <TicketCheck size={34} className="mx-auto text-violet-500" />
          <h2 className="mt-4 text-lg font-bold text-indigo-950">No bookings yet</h2>
          <p className="mt-2 text-sm text-slate-500">Find a session and save your first seat.</p>
          <Link to="/" className="button-primary mt-5 inline-flex">Browse sessions</Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {bookings.map((booking) => (
            <article key={booking.id} className="flex flex-col gap-5 rounded-3xl border border-indigo-100 bg-white p-5 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                  <TicketCheck size={20} />
                </div>
                <div>
                  <h2 className="font-bold text-indigo-950">{booking.sessionTitle}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><CalendarDays size={15} />{booking.sessionStart}</p>
                  <p className="mt-1 text-sm text-slate-600">Alias: <span className="font-semibold">{booking.alias}</span> · Booking #{booking.id}</p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <span className={`status-pill ${booking.status === 'confirmed' ? 'status-open' : 'status-cancelled'}`}>
                  {booking.status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
                </span>
                {booking.status === 'confirmed' && (
                  <button
                    type="button"
                    onClick={() => cancelBooking(booking.id)}
                    disabled={cancellingId === booking.id}
                    className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
                  >
                    <XCircle size={16} /> {cancellingId === booking.id ? 'Cancelling…' : 'Cancel'}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
