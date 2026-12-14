import React, { useState } from 'react';
import { Download, CheckCircle2, UserPlus, Palette, ShieldCheck } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';
import type { GlowThemeId } from '../../types/lumo';

const THEME_SWATCHES: Array<{ id: GlowThemeId; label: string; color: string }> = [
  { id: 'default-glowwood', label: 'Default Glowwood', color: '#111738' },
  { id: 'glow-o-ween', label: 'Glow-o-ween', color: '#FB923C' },
  { id: 'winter-lights', label: 'Winter Lights', color: '#67E8F9' },
  { id: 'spring-bloom', label: 'Spring Bloom', color: '#4ADE80' },
  { id: 'diwali', label: 'Diwali', color: '#FBBF24' },
];

export const FullSchedulePayrollPage: React.FC = () => {
  const { db } = useLumo();
  const teachers = db.staff.filter((s) => s.role === 'Teacher');

  const exportPayrollCsv = () => {
    const header = 'Teacher,Classes,Trials,ZoomHours,RateSet,Adjust,TotalGBP\n';
    const rows = teachers
      .map((t) => `${t.name},${t.classesThisMonth},${t.trialsThisMonth},${t.zoomHours},${t.rateSet},${t.adjustmentLabel},${t.monthlyTotalGbp}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lumo-payroll-dec-2026.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Full schedule & payroll</h1>
        <span className="text-xs text-slate-500">Stored in UTC · shown in UK time</span>
      </div>

      {/* Week Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 overflow-x-auto text-xs">
        <h2 className="font-display text-base font-bold mb-3">Week grid (Clashes & leave in red)</h2>
        <table className="w-full text-left min-w-[700px]">
          <thead className="text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-2">Teacher</th>
              <th className="py-2">Mon</th>
              <th className="py-2">Tue</th>
              <th className="py-2">Wed</th>
              <th className="py-2">Thu</th>
              <th className="py-2">Fri</th>
              <th className="py-2">Sat</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-100">
              <td className="py-2.5 font-bold">Ms Okafor</td>
              <td><span className="px-2 py-1 rounded bg-indigo-100 text-indigo-900">5:00 Maths L1 grp</span></td>
              <td>—</td>
              <td>
                <div className="space-y-1">
                  <div className="px-2 py-1 rounded bg-indigo-100 text-indigo-900">6:30 Maths L3 grp A</div>
                  <div className="px-2 py-1 rounded bg-amber-100 text-amber-900">7:30 Trial</div>
                </div>
              </td>
              <td><span className="px-2 py-1 rounded bg-sky-100 text-sky-900">5:00 Maths L2 1:1</span></td>
              <td>—</td>
              <td><span className="px-2 py-1 rounded bg-emerald-100 text-emerald-900">10:00 make-up</span></td>
            </tr>
            <tr className="border-b border-slate-100">
              <td className="py-2.5 font-bold">Ms Ade</td>
              <td><span className="px-2 py-1 rounded bg-emerald-100 text-emerald-900">4:30 Eng Y1 grp</span></td>
              <td><span className="px-2 py-1 rounded bg-emerald-100 text-emerald-900">5:00 Eng Y3</span></td>
              <td><span className="px-2 py-1 rounded bg-emerald-100 text-emerald-900">4:30 Eng Y1 grp B</span></td>
              <td><span className="px-2 py-1 rounded bg-rose-100 text-rose-800 font-bold">5:00 clash: 2 classes</span></td>
              <td>—</td>
              <td>—</td>
            </tr>
            <tr>
              <td className="py-2.5 font-bold">Mr Lee</td>
              <td>—</td>
              <td><span className="px-2 py-1 rounded bg-indigo-100 text-indigo-900">6:00 Maths L5</span></td>
              <td><span className="px-2 py-1 rounded bg-emerald-100 text-emerald-900">7:00 Eng Y6 SATs</span></td>
              <td>—</td>
              <td><span className="px-2 py-1 rounded bg-amber-100 text-amber-900">5:30 Trial</span></td>
              <td><span className="px-2 py-1 rounded bg-rose-100 text-rose-800 font-bold">On leave</span></td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Payroll & Employees */}
      <div className="grid lg:grid-cols-12 gap-5 text-xs">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold">Payroll · December</h2>
            <button
              type="button"
              onClick={exportPayrollCsv}
              className="px-3 py-1.5 rounded-xl bg-[#151B3B] text-white font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export for payroll
            </button>
          </div>
          <table className="w-full text-left">
            <thead className="text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-2">Teacher</th>
                <th className="py-2">Classes</th>
                <th className="py-2">Trials</th>
                <th className="py-2">Zoom time</th>
                <th className="py-2">Rate set</th>
                <th className="py-2">Total</th>
              </tr>
            </thead>
            <tbody>
              {teachers.map((t) => (
                <tr key={t.id} className="border-b border-slate-100">
                  <td className="py-2 font-bold">{t.name}</td>
                  <td className="py-2">{t.classesThisMonth}</td>
                  <td className="py-2">{t.trialsThisMonth}</td>
                  <td className="py-2">{t.zoomHours} h</td>
                  <td className="py-2">{t.rateSet} ({t.adjustmentLabel})</td>
                  <td className="py-2 font-bold">£{t.monthlyTotalGbp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
            <h2 className="font-display text-base font-bold">Employees & compliance</h2>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-900">• Mr Lee · DBS check expires in 21 days</div>
            <div className="p-2 rounded-lg bg-rose-50 text-rose-900">• Ms Ade · right-to-work renewal check pending</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
            <h2 className="font-display text-base font-bold">Counsellor hand-offs</h2>
            <div>• Noah P. · trial booked → assign batch after trial</div>
            <div>• Kofi Mensah · converted → assign coordinator & batch</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const SettingsControlPage: React.FC = () => {
  const { db, apiAction } = useLumo();
  const [platformTheme, setPlatformTheme] = useState<GlowThemeId>(
    db.themes.find((t) => t.scope === 'platform')?.themeId || 'default-glowwood'
  );
  const [themesSaved, setThemesSaved] = useState(false);
  const [policies, setPolicies] = useState(db.policies);
  const [policiesSaved, setPoliciesSaved] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<'Teacher' | 'Coordinator' | 'Counsellor' | 'Content editor'>('Teacher');
  const [auditQuery, setAuditQuery] = useState('');

  const handleSaveThemes = async () => {
    const nextThemes = db.themes.map((t) =>
      t.scope === 'platform' ? { ...t, themeId: platformTheme } : t
    );
    await apiAction('/api/themes', 'PUT', { themes: nextThemes });
    setThemesSaved(true);
    setTimeout(() => setThemesSaved(false), 2500);
  };

  const handleSavePolicies = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiAction('/api/policies', 'PUT', policies);
    setPoliciesSaved(true);
    setTimeout(() => setPoliciesSaved(false), 2500);
  };

  const handleInviteStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim()) return;
    await apiAction('/api/staff', 'POST', {
      name: inviteName,
      role: inviteRole,
      coursesApproved: ['Maths L1-3'],
      qualifications: 'Invited via Lumo HQ',
      dbsValidTo: '12/2028',
      languages: 'English',
    });
    setInviteName('');
  };

  const filteredAudit = db.auditLog.filter(
    (a) =>
      !auditQuery.trim() ||
      a.actorName.toLowerCase().includes(auditQuery.toLowerCase()) ||
      a.action.toLowerCase().includes(auditQuery.toLowerCase()) ||
      (a.target || '').toLowerCase().includes(auditQuery.toLowerCase())
  );

  return (
    <div className="space-y-5 max-w-7xl">
      <h1 className="font-display text-2xl sm:text-3xl font-bold">Settings and control</h1>

      <div className="grid lg:grid-cols-12 gap-5 text-xs">
        {/* Themes */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-amber-500" /> Themes (Look of Lumo Learn)
            </h2>
            {themesSaved && (
              <span className="text-emerald-700 font-bold inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Live in Lumo Learn!
              </span>
            )}
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-28 font-semibold">Whole platform</span>
              <select
                value={platformTheme}
                onChange={(e) => setPlatformTheme(e.target.value as GlowThemeId)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 bg-white"
              >
                {THEME_SWATCHES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleSaveThemes}
                className="px-4 py-1.5 rounded-lg bg-[#151B3B] text-white font-bold cursor-pointer"
              >
                Save theme
              </button>
            </div>
            <div className="text-slate-500">
              Level override: Maths L1 → Diwali · Learner override: Mia Shah → Spring Bloom (Birthday)
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            {THEME_SWATCHES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setPlatformTheme(s.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border cursor-pointer ${
                  platformTheme === s.id ? 'border-[#151B3B] bg-amber-50 font-bold' : 'border-slate-200'
                }`}
              >
                <span className="w-3 h-3 rounded" style={{ backgroundColor: s.color }} />
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Billing Overview */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h2 className="font-display text-base font-bold">Billing overview</h2>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-xl bg-slate-50">
              <div className="font-display text-xl font-bold">£18,420</div>
              <div className="text-[11px] text-slate-500">MRR</div>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800">
              <div className="font-display text-xl font-bold">+14</div>
              <div className="text-[11px]">new</div>
            </div>
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-800">
              <div className="font-display text-xl font-bold">-2</div>
              <div className="text-[11px]">churned</div>
            </div>
          </div>
          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between">
              <span>Overdue accounts</span>
              <span className="font-bold">7</span>
            </div>
            <div className="flex justify-between">
              <span>Retries running</span>
              <span className="font-bold">3</span>
            </div>
            <div className="flex justify-between">
              <span>Trials without card</span>
              <span className="font-bold">{db.learners.filter((l) => l.status === 'Trial').length + 18}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 3 Panels: Users & Roles, Policies, Audit Log */}
      <div className="grid lg:grid-cols-3 gap-5 text-xs">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h2 className="font-display text-base font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" /> Users and roles
          </h2>
          <div className="space-y-1.5 max-h-44 overflow-y-auto">
            {db.staff.map((st) => (
              <div key={st.id} className="flex justify-between py-1 border-b border-slate-100">
                <span className="font-semibold">{st.name}</span>
                <span className="text-slate-500">{st.role}</span>
              </div>
            ))}
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold">
            Two-factor sign-in: Required for all staff
          </div>
          <form onSubmit={handleInviteStaff} className="flex gap-1.5 pt-1">
            <input
              type="text"
              placeholder="Staff name"
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as any)}
              className="rounded-lg border border-slate-300 px-2 py-1.5 bg-white"
            >
              <option>Teacher</option>
              <option>Coordinator</option>
              <option>Counsellor</option>
              <option>Content editor</option>
            </select>
            <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#151B3B] text-white font-bold inline-flex items-center gap-1 cursor-pointer">
              <UserPlus className="w-3.5 h-3.5" /> Invite
            </button>
          </form>
        </div>

        {/* Policies */}
        <form onSubmit={handleSavePolicies} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold">Policies</h2>
            {policiesSaved && <span className="text-emerald-700 font-bold">Saved ✓</span>}
          </div>
          <label className="flex justify-between items-center">
            <span>Reschedule notice (hours)</span>
            <input
              type="number"
              value={policies.rescheduleNoticeHours}
              onChange={(e) => setPolicies({ ...policies, rescheduleNoticeHours: Number(e.target.value) })}
              className="w-16 rounded border border-slate-300 px-2 py-1 text-right"
            />
          </label>
          <label className="flex justify-between items-center">
            <span>Reschedules a month</span>
            <input
              type="number"
              value={policies.reschedulesPerMonth}
              onChange={(e) => setPolicies({ ...policies, reschedulesPerMonth: Number(e.target.value) })}
              className="w-16 rounded border border-slate-300 px-2 py-1 text-right"
            />
          </label>
          <label className="flex justify-between items-center">
            <span>Parent self-service reschedule</span>
            <input
              type="checkbox"
              checked={policies.parentSelfServiceReschedule}
              onChange={(e) => setPolicies({ ...policies, parentSelfServiceReschedule: e.target.checked })}
              className="accent-indigo-700 w-4 h-4"
            />
          </label>
          <label className="flex justify-between items-center">
            <span>Join window (minutes before)</span>
            <input
              type="number"
              value={policies.joinWindowMinutes}
              onChange={(e) => setPolicies({ ...policies, joinWindowMinutes: Number(e.target.value) })}
              className="w-16 rounded border border-slate-300 px-2 py-1 text-right"
            />
          </label>
          <label className="flex justify-between items-center">
            <span>Group size</span>
            <input
              type="number"
              value={policies.groupSize}
              onChange={(e) => setPolicies({ ...policies, groupSize: Number(e.target.value) })}
              className="w-16 rounded border border-slate-300 px-2 py-1 text-right"
            />
          </label>
          <button type="submit" className="w-full py-2 rounded-xl bg-[#151B3B] text-white font-bold cursor-pointer">
            Save policies
          </button>
        </form>

        {/* Audit Log */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
          <h2 className="font-display text-base font-bold">Audit log</h2>
          <input
            type="text"
            placeholder="Filter by person, learner, or action..."
            value={auditQuery}
            onChange={(e) => setAuditQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
          />
          <div className="space-y-1.5 max-h-52 overflow-y-auto text-[11px]">
            {filteredAudit.map((entry) => (
              <div key={entry.id} className="py-1 border-b border-slate-100">
                <span className="text-slate-400">{entry.timestamp}</span> ·{' '}
                <strong>{entry.actorName}:</strong> {entry.action}
              </div>
            ))}
          </div>
          <p className="text-[10px] text-slate-400">
            Every admin action and every staff view of a child’s data is logged here.
          </p>
        </div>
      </div>
    </div>
  );
};
