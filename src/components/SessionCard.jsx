import { ArrowUpRight, CalendarDays, CheckCircle2, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SessionCard({ session }) {
  const full = session.availableSeats === 0;
  return (
    <article className="group rounded-3xl border border-indigo-100 bg-white p-6 shadow-card transition hover:-translate-y-0.5 hover:border-indigo-200">
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
          <CalendarDays size={22} />
        </div>
        <span className={`status-pill ${full ? 'status-full' : 'status-open'}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${full ? 'bg-rose-500' : 'bg-emerald-500'}`} />
          {full ? 'Full' : 'Spots open'}
        </span>
      </div>
      <h2 className="mt-5 text-xl font-bold text-indigo-950">{session.title}</h2>
      <p className="mt-1 text-sm text-slate-500">{session.start}</p>
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
        <div className="flex items-center gap-2 text-slate-600">
          <UsersRound size={17} className="text-indigo-500" />
          <span>{session.bookingCount} of {session.capacity} booked</span>
        </div>
        <span className={`font-semibold ${full ? 'text-rose-600' : 'text-emerald-700'}`}>
          {session.availableSeats} left
        </span>
      </div>
      <Link to={`/sessions/${session.id}`} className="button-secondary mt-5 w-full">
        <span>View details</span>
        <ArrowUpRight size={17} />
      </Link>
      {!full && (
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-400">
          <CheckCircle2 size={14} /> Reserve your place in a couple of clicks
        </p>
      )}
    </article>
  );
}
