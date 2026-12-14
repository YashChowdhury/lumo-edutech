import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Compass, RotateCcw, Server, ShieldAlert, ChevronUp, ChevronDown } from 'lucide-react';
import { useLumo } from '../context/LumoContext';

export const AppSwitcherBar: React.FC = () => {
  const { apiConnected, role, setRole, viewingAsStaff, setViewingAsStaff, resetDemo, activeLearner } = useLumo();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const currentApp = location.pathname.startsWith('/learn')
    ? 'Lumo Learn'
    : location.pathname.startsWith('/parent')
    ? 'Parent Area'
    : location.pathname.startsWith('/crew')
    ? 'Lumo Crew'
    : location.pathname.startsWith('/hq')
    ? 'Lumo HQ'
    : 'Website';

  const jumpApp = (target: string, newRole: typeof role) => {
    setRole(newRole);
    setViewingAsStaff(null);
    navigate(target);
  };

  return (
    <div className="fixed bottom-3 left-3 z-50 flex flex-col items-start gap-2">
      {viewingAsStaff && (
        <div className="rounded-xl bg-amber-400 text-indigo-950 px-3.5 py-2 shadow-xl border border-amber-500 flex items-center gap-3 text-xs font-semibold">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>Viewing as {viewingAsStaff} (Read-only · Audited)</span>
          <button
            type="button"
            onClick={() => {
              setViewingAsStaff(null);
              navigate('/crew');
            }}
            className="px-2 py-0.5 rounded bg-indigo-950 text-amber-200 hover:bg-indigo-900 cursor-pointer"
          >
            Exit view
          </button>
        </div>
      )}

      <div className="rounded-2xl bg-[#0F1429]/95 backdrop-blur-md text-slate-100 border border-indigo-400/30 shadow-2xl overflow-hidden max-w-[94vw]">
        <div className="px-3 py-1.5 flex items-center gap-3 text-xs">
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="flex items-center gap-1.5 font-semibold text-amber-300 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Demo Switcher · {currentApp}</span>
            {collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] ${
              apiConnected ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
            }`}
            title={apiConnected ? 'Express JSON backend connected' : 'Using browser fallback state'}
          >
            <Server className="w-3 h-3" />
            {apiConnected ? 'API Live' : 'Local Mode'}
          </span>

          <button
            type="button"
            onClick={() => resetDemo()}
            className="ml-auto inline-flex items-center gap-1 text-slate-300 hover:text-amber-300 cursor-pointer"
            title="Reset all demo data to initial seed"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>

        {!collapsed && (
          <div className="px-2.5 pb-2 pt-1 border-t border-white/10 flex flex-wrap gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => jumpApp('/', 'visitor')}
              className={`px-2.5 py-1 rounded-lg font-medium transition cursor-pointer ${
                currentApp === 'Website' ? 'bg-amber-400 text-indigo-950' : 'bg-white/10 hover:bg-white/20 text-slate-200'
              }`}
            >
              1. Website
            </button>
            <button
              type="button"
              onClick={() => jumpApp('/learn/profiles', 'learner')}
              className={`px-2.5 py-1 rounded-lg font-medium transition cursor-pointer ${
                currentApp === 'Lumo Learn' ? 'bg-amber-400 text-indigo-950' : 'bg-white/10 hover:bg-white/20 text-slate-200'
              }`}
            >
              2. Lumo Learn ({activeLearner.firstName})
            </button>
            <button
              type="button"
              onClick={() => jumpApp('/parent', 'parent')}
              className={`px-2.5 py-1 rounded-lg font-medium transition cursor-pointer ${
                currentApp === 'Parent Area' ? 'bg-amber-400 text-indigo-950' : 'bg-white/10 hover:bg-white/20 text-slate-200'
              }`}
            >
              3. Parent Area
            </button>
            <button
              type="button"
              onClick={() => jumpApp('/crew', 'teacher')}
              className={`px-2.5 py-1 rounded-lg font-medium transition cursor-pointer ${
                currentApp === 'Lumo Crew' ? 'bg-amber-400 text-indigo-950' : 'bg-white/10 hover:bg-white/20 text-slate-200'
              }`}
            >
              4. Lumo Crew
            </button>
            <button
              type="button"
              onClick={() => jumpApp('/hq/students', 'admin')}
              className={`px-2.5 py-1 rounded-lg font-medium transition cursor-pointer ${
                currentApp === 'Lumo HQ' ? 'bg-amber-400 text-indigo-950' : 'bg-white/10 hover:bg-white/20 text-slate-200'
              }`}
            >
              5. Lumo HQ
            </button>
            <Link
              to="/signin"
              className="px-2.5 py-1 rounded-lg bg-indigo-500/30 hover:bg-indigo-500/50 text-indigo-100 font-medium"
            >
              Sign in / Roles
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
