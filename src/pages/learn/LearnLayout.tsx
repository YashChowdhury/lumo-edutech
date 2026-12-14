import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Bell, Flame, Sparkles, ArrowLeftRight, PauseCircle } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';
import { LumiMascot } from '../../components/LumiMascot';

const NAV_LINKS = [
  { label: 'Home', to: '/learn/home' },
  { label: 'My Week', to: '/learn/week' },
  { label: 'My Reports', to: '/learn/reports' },
  { label: 'My Classes', to: '/learn/classes' },
  { label: 'Rewards', to: '/learn/rewards' },
  { label: 'Syllabus', to: '/learn/syllabus' },
  { label: 'Help', to: '/learn/help' },
];

export const LearnLayout: React.FC = () => {
  const { db, activeLearner, activeCourse, setActiveCourse, activeTheme, apiAction } = useLumo();
  const location = useLocation();
  const [bellOpen, setBellOpen] = useState(false);

  const isPausedOrEnded = activeLearner.status === 'Ended' || activeLearner.status === 'Paused';

  const statusColor =
    activeLearner.status === 'Active'
      ? 'bg-emerald-500 text-slate-950'
      : activeLearner.status === 'Trial'
      ? 'bg-sky-400 text-slate-950'
      : 'bg-rose-400 text-slate-950';

  return (
    <div
      className={`min-h-screen theme-${activeTheme} ${
        activeLearner.settings.dyslexiaFont ? 'dyslexia-font' : ''
      } ${activeLearner.settings.reduceMotion ? 'reduce-motion' : ''} flex flex-col text-white`}
      style={{ backgroundColor: 'var(--glow-bg, #111738)' }}
    >
      {/* Shared Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 backdrop-blur-md bg-[#0E1330]/90">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
            <Link to="/learn/profiles" className="font-display font-bold text-lg text-white flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              Lumo
            </Link>

            <nav className="flex items-center gap-1 overflow-x-auto">
              {NAV_LINKS.map((item) => {
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`px-3 py-2 min-h-[40px] inline-flex items-center rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
                      active
                        ? 'bg-[#F5A623] text-[#151B3B]'
                        : 'text-indigo-100 hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Course Switch */}
            <button
              type="button"
              onClick={() =>
                setActiveCourse(activeCourse === 'mental-maths' ? 'english-eq' : 'mental-maths')
              }
              className="px-3 py-1.5 min-h-[38px] rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              title="Switch active course"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-amber-300" />
              {activeCourse === 'mental-maths' ? 'Maths' : 'English'}
            </button>

            <span className="px-2.5 py-1.5 rounded-xl bg-amber-400/20 text-amber-300 text-xs font-bold inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              {activeLearner.glowPoints.toLocaleString()} Glow
            </span>

            <span className="px-2.5 py-1.5 rounded-xl bg-white/10 text-indigo-100 text-xs font-semibold inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              {activeLearner.streak}-day streak
            </span>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  const next = !bellOpen;
                  setBellOpen(next);
                  if (next) apiAction('/api/notifications/read-all', 'POST');
                }}
                className="px-2.5 py-1.5 min-h-[38px] rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5 text-amber-300" />
                <span>{db.notifications.filter((n) => !n.read).length}</span>
              </button>
              {bellOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#1C2452] border border-indigo-400/30 shadow-2xl p-3 z-50 space-y-2">
                  <div className="text-xs font-bold text-amber-300">Notifications</div>
                  {db.notifications.map((n) => (
                    <div key={n.id} className="p-2 rounded-xl bg-[#111738] text-xs">
                      <div className="font-semibold text-white">{n.title}</div>
                      <div className="text-indigo-200 text-[11px]">{n.body}</div>
                      <div className="text-[10px] text-indigo-400 mt-0.5">{n.time}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <span className={`px-2.5 py-1 rounded-xl text-xs font-bold ${statusColor}`}>
              {activeLearner.status}
            </span>
          </div>
        </div>
      </header>

      {/* Main Child Content or "Come back" screen if Paused/Ended */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5 pb-20">
        {isPausedOrEnded ? (
          <div className="max-w-lg mx-auto mt-10 rounded-3xl bg-[#1C2452] border border-amber-400/30 p-8 text-center space-y-4">
            <PauseCircle className="w-12 h-12 text-amber-300 mx-auto" />
            <LumiMascot size={80} className="mx-auto" />
            <h1 className="font-display text-2xl font-bold">Come back to Glowwood!</h1>
            <p className="text-sm text-indigo-100">
              {activeLearner.firstName}’s account is currently <strong>{activeLearner.status}</strong>. Ask a grown-up to reactivate in Parent Area → Billing to continue your streak!
            </p>
            <Link
              to="/parent/billing"
              className="inline-block px-6 py-3 rounded-xl bg-amber-400 text-[#151B3B] font-bold text-sm"
            >
              Go to Parent Billing
            </Link>
          </div>
        ) : (
          <Outlet />
        )}
      </main>
    </div>
  );
};
