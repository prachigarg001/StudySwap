import { ArrowLeft, Check, Clock3, UsersRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';

export default function SessionDetailsPage() {
  const { id } = useParams();
  const [session, setSession] = useState(null);
  const [alias, setAlias] = useState('');
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function loadSession() {
    setLoading(true);
    try {
      const data = await api.session(id);
      setSession(data);
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
      setSession(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSession();
  }, [id]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setNotice(null);
    try {
      const booking = await api.createBooking(id, alias);
      setNotice({ type: 'success', text: `You're booked! Your booking ID is ${booking.id}.` });
      setAlias('');
      await loadSession();
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="mx-auto max-w-6xl px-5 py-16 text-center text-slate-500">Loading session details…</div>;
  }
  if (!session) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16">
        <div className="alert-error" role="alert">{notice?.text || 'Session not found.'}</div>
        <Link to="/" className="button-secondary mt-5 inline-flex"><ArrowLeft size={17} /> Back to sessions</Link>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:text-violet-700">
        <ArrowLeft size={17} /> All sessions
      </Link>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-3xl border border-indigo-100 bg-white p-6 shadow-card sm:p-9">
          <span className="rounded-full bg-violet-100 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-violet-700">Study session</span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-indigo-950 sm:text-4xl">{session.title}</h1>
          <p className="mt-3 flex items-center gap-2 text-slate-500"><Clock3 size={18} className="text-indigo-500" />{session.start}</p>
          <div className="mt-8 grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-indigo-50 p-4">
              <p className="text-xs font-semibold uppercase text-indigo-500">Capacity</p>
              <p className="mt-1 text-2xl font-extrabold text-indigo-950">{session.capacity}</p>
            </div>
            <div className="rounded-2xl bg-violet-50 p-4">
              <p className="text-xs font-semibold uppercase text-violet-600">Confirmed</p>
              <p className="mt-1 text-2xl font-extrabold text-indigo-950">{session.bookingCount}</p>
            </div>
            <div className="rounded-2xl bg-emerald-50 p-4">
              <p className="text-xs font-semibold uppercase text-emerald-700">Available</p>
              <p className="mt-1 text-2xl font-extrabold text-indigo-950">{session.availableSeats}</p>
            </div>
          </div>
          <div className="mt-8 border-t border-slate-100 pt-6">
            <h2 className="flex items-center gap-2 font-bold text-indigo-950">
              <UsersRound size={19} className="text-violet-600" /> Study buddies
            </h2>
            {session.bookedAliases.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {session.bookedAliases.map((bookedAlias, index) => (
                  <li key={`${bookedAlias}-${index}`} className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-sm text-slate-700">
                    <Check size={14} className="text-emerald-600" /> {bookedAlias}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-500">No one has booked this session yet. Be the first!</p>
            )}
          </div>
        </div>

        <aside className="h-fit rounded-3xl border border-indigo-100 bg-white p-6 shadow-card sm:p-8">
          <h2 className="text-xl font-extrabold text-indigo-950">Save your seat</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">Choose a fictional nickname to join this session. No account needed.</p>
          {notice && (
            <div className={notice.type === 'success' ? 'alert-success mt-5' : 'alert-error mt-5'} role={notice.type === 'error' ? 'alert' : 'status'}>
              {notice.text}
            </div>
          )}
          <form onSubmit={handleSubmit} className="mt-6">
            <label htmlFor="alias" className="mb-2 block text-sm font-semibold text-slate-700">Your fictional alias</label>
            <input
              id="alias"
              name="alias"
              value={alias}
              onChange={(event) => setAlias(event.target.value)}
              maxLength={40}
              required
              placeholder="e.g. CuriousOwl"
              className="field"
            />
            <p className="mt-2 text-xs text-slate-400">Use a made-up name, up to 40 characters.</p>
            <button type="submit" disabled={submitting || session.availableSeats === 0} className="button-primary mt-5 w-full disabled:cursor-not-allowed disabled:opacity-50">
              {submitting ? 'Booking…' : session.availableSeats === 0 ? 'Session is full' : 'Book this session'}
            </button>
          </form>
          <p className="mt-4 text-center text-xs text-slate-400">One active booking per alias for this session.</p>
        </aside>
      </div>
    </section>
  );
}
