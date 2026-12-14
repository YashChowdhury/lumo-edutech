import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  Users,
  Layers,
  Target,
  BookOpen,
  Palette,
  CreditCard,
  ShieldCheck,
  FileText,
  Calendar,
  Sliders,
} from 'lucide-react';

const HQ_MENU = [
  { label: 'Students', to: '/hq/students', icon: Users },
  { label: 'Batches', to: '/hq/batches', icon: Layers },
  { label: 'CRM', to: '/hq/crm', icon: Target },
  { label: 'Content Studio', to: '/hq/content', icon: BookOpen },
  { label: 'Schedule & Payroll', to: '/hq/schedule', icon: Calendar },
  { label: 'Themes', to: '/hq/themes', icon: Palette },
  { label: 'Billing', to: '/hq/billing', icon: CreditCard },
  { label: 'Users and roles', to: '/hq/users', icon: ShieldCheck },
  { label: 'Policies', to: '/hq/policies', icon: Sliders },
  { label: 'Audit log', to: '/hq/audit', icon: FileText },
];

export const HqLayout: React.FC = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-[#151B3B] flex flex-col md:flex-row">
      <aside className="md:w-56 bg-[#151B3B] text-white p-4 shrink-0 flex flex-col justify-between">
        <div>
          <div className="px-2 py-2 mb-4">
            <div className="font-display font-bold text-lg text-white">Lumo HQ</div>
            <div className="text-[11px] text-indigo-300">Back office · Every change audited</div>
          </div>
          <nav className="flex md:flex-col gap-1 overflow-x-auto">
            {HQ_MENU.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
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

        <Link
          to="/crew"
          className="mt-4 hidden md:block text-center py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-amber-300"
        >
          Switch to Lumo Crew →
        </Link>
      </aside>

      <main className="flex-1 p-4 sm:p-6 pb-20 overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
};
