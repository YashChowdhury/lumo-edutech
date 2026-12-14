import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, ArrowRight, KeyRound } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';
import { LumiMascot } from '../../components/LumiMascot';
import type { AppRole } from '../../types/lumo';

const ROLE_CARDS: Array<{
  role: AppRole;
  title: string;
  user: string;
  dest: string;
  desc: string;
  twoFa?: boolean;
}> = [
  { role: 'learner', title: 'Learner (Child)', user: 'Aarav Shah · 10482', dest: '/learn/profiles', desc: 'Glowwood home, My Week, Abacus & Games' },
  { role: 'parent', title: 'Parent', user: 'Priya Shah (PIN: 1234)', dest: '/parent', desc: 'Weekly Glow Report, Schedule, Billing, Settings' },
  { role: 'teacher', title: 'Teacher (Lumo Crew)', user: 'Ms Okafor', dest: '/crew', desc: 'Today, Lobby, Review queue, In-session panel', twoFa: true },
  { role: 'coordinator', title: 'Coordinator (Lumo Crew)', user: 'Ms Shah', dest: '/crew/support', desc: 'Support inbox, Find a slot, Approvals, At-risk', twoFa: true },
  { role: 'admin', title: 'Admin (Lumo HQ)', user: 'Operations Admin', dest: '/hq/students', desc: 'Students, Batches, Themes, Policies, Audit log', twoFa: true },
  { role: 'content_editor', title: 'Content Editor (HQ)', user: 'Jo P.', dest: '/hq/content', desc: 'Content Studio, Curriculum tree & Generator', twoFa: true },
  { role: 'counsellor', title: 'Counsellor (HQ CRM)', user: 'Dan R.', dest: '/hq/crm', desc: 'Leads, Funnel, Trial outcomes & Follow-ups', twoFa: true },
];

export const SignInPage: React.FC = () => {
  const { setRole, unlockParentArea, apiAction } = useLumo();
  const navigate = useNavigate();
  const [email, setEmail] = useState('priya@example.com');
  const [password, setPassword] = useState('glowwood2026');
  const [twoFactorPrompt, setTwoFactorPrompt] = useState<{ role: AppRole; dest: string; title: string } | null>(null);
  const [otp, setOtp] = useState('482910');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiAction('/api/auth/login', 'POST', { email, password });
    if (res?.requires2fa) {
      const dest = res.role === 'admin' || res.role === 'content_editor' || res.role === 'counsellor' ? '/hq/students' : '/crew';
      setTwoFactorPrompt({ role: res.role, dest, title: res.staffName || res.role });
      return;
    }
    setRole(res?.role || 'learner');
    navigate('/learn/profiles');
  };

  const enterRole = (item: typeof ROLE_CARDS[number]) => {
    if (item.twoFa) {
      setTwoFactorPrompt({ role: item.role, dest: item.dest, title: item.title });
      return;
    }
    if (item.role === 'parent') unlockParentArea('1234');
    setRole(item.role);
    navigate(item.dest);
  };

  const confirm2FA = (e: React.FormEvent) => {
    e.preventDefault();
    if (!twoFactorPrompt) return;
    setRole(twoFactorPrompt.role);
    navigate(twoFactorPrompt.dest);
  };

  return (
    <div className="min-h-screen bg-[#FAF6EE] flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="max-w-4xl w-full mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="flex items-center gap-2.5">
            <LumiMascot size={40} />
            <span className="font-display font-bold text-2xl text-[#151B3B]">Lumo Education</span>
          </Link>
          <Link to="/" className="text-sm font-medium text-indigo-700 hover:underline">
            Back to website
          </Link>
        </div>

        <div className="grid md:grid-cols-5 gap-6">
          {/* Standard Sign-In Card */}
          <div className="md:col-span-2 bg-white rounded-3xl p-6 shadow-lg border border-amber-200/70">
            <h1 className="font-display text-2xl font-bold text-[#151B3B]">One sign-in</h1>
            <p className="text-sm text-slate-600 mt-1">
              Every role signs in here and goes straight to their app.
            </p>

            {!twoFactorPrompt ? (
              <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#151B3B] hover:bg-indigo-900 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  Sign in
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={confirm2FA} className="mt-6 space-y-4 bg-indigo-50 p-4 rounded-2xl border border-indigo-200">
                <div className="flex items-center gap-2 text-indigo-900 font-semibold text-sm">
                  <KeyRound className="w-4 h-4 text-amber-600" />
                  Two-factor verification ({twoFactorPrompt.title})
                </div>
                <p className="text-xs text-slate-600">
                  Staff accounts require 2FA (HQ-18). Enter your 6-digit authenticator code:
                </p>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full rounded-xl border border-indigo-300 bg-white px-3.5 py-2.5 text-center font-mono text-lg tracking-widest"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setTwoFactorPrompt(null)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-indigo-950 text-xs font-bold cursor-pointer"
                  >
                    Verify & Enter
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Instant Role Preview */}
          <div className="md:col-span-3 bg-[#151B3B] text-white rounded-3xl p-6 shadow-xl">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              Instant Sandbox Role Explorer
            </div>
            <h2 className="font-display text-xl font-bold mt-1">Test any Lumo app & role</h2>
            <p className="text-xs text-indigo-200 mt-1">
              Click any persona below to enter that app directly with live connected data.
            </p>

            <div className="grid sm:grid-cols-2 gap-2.5 mt-4">
              {ROLE_CARDS.map((item) => (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => enterRole(item)}
                  className="text-left p-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 hover:border-amber-400/60 transition cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-amber-300 group-hover:text-amber-200">
                      {item.title}
                    </span>
                    {item.twoFa && (
                      <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/40 text-indigo-200">
                        <ShieldCheck className="w-3 h-3" /> 2FA
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-white/90 font-medium mt-0.5">{item.user}</div>
                  <div className="text-[11px] text-indigo-200/80 mt-1">{item.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
