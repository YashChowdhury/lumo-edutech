import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Video, Calendar, Inbox, Search, Users, ClipboardCheck, Shield } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';

export const CrewLayout: React.FC = () => {
  const location = useLocation();
  const { db, role } = useLumo();
  const reviewCount = db.submissions.filter((s) => s.status === 'to_review').length;

  const teachingLinks = [
    { label: 'Teacher home', to: '/crew', icon: Users },
    { label: 'Today', to: '/crew/today', icon: Calendar },
    { label: `Review queue (${reviewCount})`, to: '/crew/today#review-queue', icon: ClipboardCheck },
    { label: 'Zoom Lobby', to: '/crew/lobby', icon: Video },
  ];

  const coordLinks = [
    { label: 'Support & ops', to: '/crew/support', icon: Inbox },
    { label: 'Find a slot', to: '/crew/reschedule/find', icon: Search },
  ];

  const adminLinks = [
    { label: 'Full schedule & payroll', to: '/hq/schedule', icon: Shield },
    { label: 'Lumo HQ Back Office', to: '/hq/students', icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-[#0B1024] text-slate-100 flex flex-col md:flex-row">
      {/* Dark Work Sidebar */}
      <aside className="md:w-56 bg-[#111733] border-r border-white/10 p-4 flex flex-col justify-between shrink-0">
        <div className="space-y-5">
          <div>
            <div className="font-display font-bold text-lg text-white">Lumo Crew</div>
            <div className="text-[11px] text-indigo-300 capitalize">Role: {role} · 2FA Active</div>
          </div>

          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1.5">
              Teaching
            </div>
            <nav className="space-y-1">
              {teachingLinks.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                      active ? 'bg-[#F5A623] text-[#151B3B]' : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1.5">
              Coordinating
            </div>
            <nav className="space-y-1">
              {coordLinks.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                      active ? 'bg-[#F5A623] text-[#151B3B]' : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1.5">
              Admin
            </div>
            <nav className="space-y-1">
              {adminLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-white/10"
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <Link
          to="/crew/lobby"
          className="mt-4 w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs text-center inline-flex items-center justify-center gap-1.5"
        >
          <Video className="w-4 h-4" /> Join Zoom
        </Link>
      </aside>

      <main className="flex-1 p-4 sm:p-6 pb-20 overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
};
