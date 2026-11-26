import { ArrowDown, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import SessionCard from '../components/SessionCard.jsx';

export default function HomePage() {
  const [sessions, setSessions] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    api.sessions()
      .then((data) => {
        setSessions(data);
        setStatus('ready');
      })
      .catch((requestError) => {
        setError(requestError.message);
        setStatus('error');
      });
  }, []);

  return (
    <>
      <section className="hero-gradient">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.25fr_0.75fr] md:items-center md:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/50 bg-white/70 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-indigo-700">
              <Sparkles size={14} /> Your next study session starts here
            </span>
            <h1 className="mt-6 max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-indigo-950 sm:text-5xl">
              Learn Together.<br /><span className="text-violet-600">Grow Together.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
              Meet your learning community, share what you know, and make progress side by side.
              Pick a session and save your seat.
            </p>
            <a href="#sessions" className="button-primary mt-7 inline-flex">
              Explore sessions <ArrowDown size={17} />
            </a>
          </div>
          <div className="hidden justify-center md:flex" aria-hidden="true">
            <div className="relative flex h-64 w-64 items-center justify-center rounded-[3rem] bg-white/60 shadow-xl shadow-indigo-200/50">
              <div className="absolute inset-5 rounded-[2.4rem] border border-indigo-200/80" />
              <div className="flex h-32 w-32 items-center justify-center rounded-[2rem] bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg shadow-indigo-300">
                <Sparkles size={58} strokeWidth={1.4} />
              </div>
              <span className="absolute -right-4 top-8 rounded-2xl bg-white px-4 py-2 text-sm font-bold text-indigo-800 shadow-card">Study smarter</span>
              <span className="absolute -bottom-3 left-0 rounded-2xl bg-white px-4 py-2 text-sm font-bold text-violet-700 shadow-card">Grow together</span>
            </div>
          </div>
        </div>
      </section>

      <section id="sessions" className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-violet-600">Find your people</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-indigo-950">Upcoming sessions</h2>
          </div>
          {status === 'ready' && <p className="text-sm text-slate-500">{sessions.length} sessions to explore</p>}
        </div>
        {status === 'loading' && (
          <div className="rounded-3xl border border-indigo-100 bg-white p-10 text-center text-slate-500" role="status">
            Loading study sessions…
          </div>
        )}
        {status === 'error' && (
          <div className="alert-error" role="alert">{error} Make sure the StudySwap server is running.</div>
        )}
        {status === 'ready' && sessions.length === 0 && (
          <div className="rounded-3xl border border-indigo-100 bg-white p-10 text-center text-slate-500">
            No sessions are available right now. Please check back soon.
          </div>
        )}
        {status === 'ready' && sessions.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {sessions.map((session) => <SessionCard key={session.id} session={session} />)}
          </div>
        )}
      </section>
    </>
  );
}
