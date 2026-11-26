import { BookOpenCheck, CalendarDays, UsersRound } from 'lucide-react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import SessionDetailsPage from './pages/SessionDetailsPage.jsx';
import BookingsPage from './pages/BookingsPage.jsx';

function Navigation() {
  return (
    <header className="border-b border-indigo-100 bg-white/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-indigo-950">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <BookOpenCheck size={21} />
          </span>
          StudySwap
        </Link>
        <nav className="flex items-center gap-2 sm:gap-5" aria-label="Main navigation">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}>
            <CalendarDays size={17} /> <span>Sessions</span>
          </NavLink>
          <NavLink to="/bookings" className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}>
            <UsersRound size={17} /> <span>My bookings</span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-[#f7f7ff] text-slate-800">
      <Navigation />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/sessions/:id" element={<SessionDetailsPage />} />
          <Route path="/bookings" element={<BookingsPage />} />
          <Route path="*" element={<div className="mx-auto max-w-6xl px-5 py-20 text-center">Page not found.</div>} />
        </Routes>
      </main>
      <footer className="mt-16 border-t border-indigo-100 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span className="font-semibold text-indigo-900">StudySwap</span>
          <span>Learn Together. Grow Together.</span>
        </div>
      </footer>
    </div>
  );
}
