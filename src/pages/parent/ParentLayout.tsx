import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Users, BarChart3, Calendar, CreditCard, MessageSquare, Settings, ArrowLeft } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';

const MENU = [
  { label: 'Family', to: '/parent', icon: Users },
  { label: 'Reports', to: '/parent/reports', icon: BarChart3 },
  { label: 'Schedule', to: '/parent/schedule', icon: Calendar },
  { label: 'Billing', to: '/parent/billing', icon: CreditCard },
  { label: 'Messages', to: '/parent/messages', icon: MessageSquare },
  { label: 'Settings', to: '/parent/settings', icon: Settings },
];

export const ParentLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { lockParentArea, setRole } = useLumo();

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#151B3B] flex flex-col md:flex-row">
      {/* Dark Indigo Left Menu */}
      <aside className="md:w-56 bg-[#151B3B] text-white p-4 flex flex-col justify-between shrink-0">
        <div>
          <div className="px-2 py-2 mb-4">
            <div className="font-display font-bold text-lg text-white leading-tight">
              Lumo for parents
            </div>
            <div className="text-[11px] text-indigo-300 mt-0.5">PIN protected · 15m idle guard</div>
          </div>

          <nav className="flex md:flex-col gap-1 overflow-x-auto">
            {MENU.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
                    active ? 'bg-[#F5A623] text-[#151B3B]' : 'text-indigo-100 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={() => {
            lockParentArea();
            setRole('learner');
            navigate('/learn/profiles');
          }}
          className="mt-4 hidden md:inline-flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-amber-300 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to child view
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-8 pb-20 max-w-6xl">
        <Outlet />
      </main>
    </div>
  );
};
