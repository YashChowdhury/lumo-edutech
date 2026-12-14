import React, { useMemo, useState } from 'react';
import { Download, Eye, Plus, MessageCircle } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';

export const StudentsRegistrationPage: React.FC = () => {
  const { db, apiAction } = useLumo();
  const [courseFilter, setCourseFilter] = useState<'both' | 'mental-maths' | 'english-eq'>('both');
  const [feeFilter, setFeeFilter] = useState('any');
  const [statusFilter, setStatusFilter] = useState('any');
  const [search, setSearch] = useState('');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [selectedLearnerId, setSelectedLearnerId] = useState(db.learners[0]?.id || 'lrn-aarav');

  // Register New Student Form
  const [regForm, setRegForm] = useState({
    parentName: 'Priya Shah',
    email: 'newfamily@example.com',
    mobile: '+44 7700 900111',
    childName: 'Kiran',
    dob: '2018-03-12',
    gender: 'Prefer not to say',
    city: 'Leicester',
    country: 'United Kingdom',
    accountType: 'Enrolled',
    courseLevel: 'Maths L3',
    coordinatorId: 'stf-shah',
    counsellorId: 'stf-dan',
    consent: true,
  });

  // New Batch Form
  const [showNewBatch, setShowNewBatch] = useState(false);
  const [batchName, setBatchName] = useState('Maths L1 · group C');
  const [batchSlot, setBatchSlot] = useState('Sat 11:00 am');

  const filteredLearners = useMemo(() => {
    return db.learners.filter((l) => {
      if (courseFilter !== 'both' && !l.courses.includes(courseFilter)) return false;
      if (feeFilter !== 'any' && l.feeStatus !== feeFilter) return false;
      if (statusFilter !== 'any' && l.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const fam = db.families.find((f) => f.id === l.familyId);
        const match =
          l.firstName.toLowerCase().includes(q) ||
          l.lastName.toLowerCase().includes(q) ||
          l.lumoId.includes(q) ||
          (fam?.email || '').toLowerCase().includes(q) ||
          (fam?.mobile || '').includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [db.learners, db.families, courseFilter, feeFilter, statusFilter, search]);

  const revealMobile = async (learnerId: string, lumoId: string) => {
    setRevealedIds((prev) => ({ ...prev, [learnerId]: true }));
    await apiAction('/api/audit', 'POST', {
      actorName: 'Admin',
      actorRole: 'Admin',
      action: `Revealed masked parent mobile for student ${lumoId}`,
      target: lumoId,
    });
  };

  const exportCsv = () => {
    const header = 'ID,Learner,City,Courses,Fee,Status,ValidTo\n';
    const rows = filteredLearners
      .map((l) => `${l.lumoId},"${l.firstName} ${l.lastName}",${l.city},"${l.courses.join(' ')}",${l.feeStatus},${l.status},${l.validTo}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lumo-students-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regForm.consent) return;
    await apiAction('/api/families', 'POST', regForm);
    setRegForm((f) => ({ ...f, childName: '', email: '' }));
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiAction('/api/batches', 'POST', {
      name: batchName,
      course: 'mental-maths',
      levelLabel: 'Level 1 First Beads',
      teacherId: 'stf-okafor',
      teacherName: 'Ms Okafor',
      slotLabel: batchSlot,
      capacity: 6,
    });
    setShowNewBatch(false);
  };

  const selectedLearner = db.learners.find((l) => l.id === selectedLearnerId) || db.learners[0];

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Registration report</h1>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Bulk export CSV
          </button>
          <a
            href="#register-form"
            className="px-4 py-2 rounded-xl bg-[#151B3B] text-white text-xs font-bold"
          >
            Register new student
          </a>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-2.5 text-xs">
        <div className="inline-flex rounded-full bg-slate-100 p-0.5">
          {[
            { id: 'both', label: 'Both' },
            { id: 'mental-maths', label: 'Maths' },
            { id: 'english-eq', label: 'English' },
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCourseFilter(c.id as any)}
              className={`px-3 py-1 rounded-full font-bold cursor-pointer ${
                courseFilter === c.id ? 'bg-[#151B3B] text-white' : 'text-slate-600'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <select
          value={feeFilter}
          onChange={(e) => setFeeFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-1.5 bg-white"
        >
          <option value="any">Fee status: any</option>
          <option value="Paid">Paid</option>
          <option value="Overdue">Overdue</option>
          <option value="Trial">Trial</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-1.5 bg-white"
        >
          <option value="any">Status: any</option>
          <option value="Active">Active</option>
          <option value="Trial">Trial</option>
          <option value="Paused">Paused</option>
        </select>

        <input
          type="text"
          placeholder="Search name, Lumo ID, email or phone"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[200px] rounded-xl border border-slate-300 px-3 py-1.5"
        />
      </div>

      {/* Dense Registration Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-sm">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Learner</th>
              <th className="p-3">City</th>
              <th className="p-3">Mobile</th>
              <th className="p-3">Course & level</th>
              <th className="p-3">Source</th>
              <th className="p-3">Fee</th>
              <th className="p-3">Valid to</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredLearners.map((l) => {
              const fam = db.families.find((f) => f.id === l.familyId);
              const mobile = fam?.mobile || '+44 7700 900000';
              const isRevealed = !!revealedIds[l.id];
              return (
                <tr
                  key={l.id}
                  onClick={() => setSelectedLearnerId(l.id)}
                  className={`border-b border-slate-100 hover:bg-amber-50/40 cursor-pointer ${
                    selectedLearnerId === l.id ? 'bg-amber-50/60' : ''
                  }`}
                >
                  <td className="p-3 font-mono font-bold">{l.lumoId}</td>
                  <td className="p-3 font-semibold">
                    {l.firstName} {l.lastName}
                  </td>
                  <td className="p-3">{l.city}</td>
                  <td className="p-3">
                    {isRevealed ? (
                      <span className="font-mono text-indigo-800">{mobile}</span>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          revealMobile(l.id, l.lumoId);
                        }}
                        className="inline-flex items-center gap-1 text-slate-600 hover:text-indigo-700 underline cursor-pointer"
                        title="Click to reveal (logged to audit)"
                      >
                        <Eye className="w-3 h-3" /> {mobile.slice(0, 8)}…
                      </button>
                    )}
                  </td>
                  <td className="p-3">
                    {l.courses.map((c) => (c === 'mental-maths' ? `Maths L${l.mathsLevel}` : `Eng Y${l.englishLevel}`)).join(', ')}
                  </td>
                  <td className="p-3">{l.source}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded font-bold ${
                        l.feeStatus === 'Paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : l.feeStatus === 'Overdue'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-sky-100 text-sky-800'
                      }`}
                    >
                      {l.feeStatus}
                    </span>
                  </td>
                  <td className="p-3">{l.validTo}</td>
                    <td className="p-3 flex gap-1.5">
                    {l.status === 'Trial' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          apiAction(`/api/trials/${l.id}/extend`, 'POST', { weeks: 1 });
                        }}
                        className="px-2 py-1 rounded border border-amber-300 bg-amber-50 text-amber-900 font-semibold cursor-pointer"
                      >
                        +1 wk trial
                      </button>
                    )}
                    <a
                      href={`https://wa.me/${mobile.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="px-2 py-1 rounded border border-slate-300 hover:bg-emerald-50 inline-flex items-center gap-1"
                    >
                      <MessageCircle className="w-3 h-3 text-emerald-600" /> WhatsApp
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Bottom Split: Register New Student + Batches & Timeline */}
      <div className="grid lg:grid-cols-12 gap-5">
        <form
          id="register-form"
          onSubmit={handleRegister}
          className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs"
        >
          <h2 className="font-display text-lg font-bold">Register new student</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            <label>
              <span className="font-semibold">Parent name</span>
              <input value={regForm.parentName} onChange={(e) => setRegForm({ ...regForm, parentName: e.target.value })} className="w-full mt-1 rounded-lg border border-slate-300 px-2.5 py-1.5" />
            </label>
            <label>
              <span className="font-semibold">Login email</span>
              <input value={regForm.email} onChange={(e) => setRegForm({ ...regForm, email: e.target.value })} className="w-full mt-1 rounded-lg border border-slate-300 px-2.5 py-1.5" />
            </label>
            <label>
              <span className="font-semibold">Mobile</span>
              <input value={regForm.mobile} onChange={(e) => setRegForm({ ...regForm, mobile: e.target.value })} className="w-full mt-1 rounded-lg border border-slate-300 px-2.5 py-1.5" />
            </label>
            <label>
              <span className="font-semibold">Child name</span>
              <input required value={regForm.childName} onChange={(e) => setRegForm({ ...regForm, childName: e.target.value })} className="w-full mt-1 rounded-lg border border-slate-300 px-2.5 py-1.5" />
            </label>
            <label>
              <span className="font-semibold">Date of birth</span>
              <input type="date" value={regForm.dob} onChange={(e) => setRegForm({ ...regForm, dob: e.target.value })} className="w-full mt-1 rounded-lg border border-slate-300 px-2.5 py-1.5" />
            </label>
            <label>
              <span className="font-semibold">Account type</span>
              <select value={regForm.accountType} onChange={(e) => setRegForm({ ...regForm, accountType: e.target.value })} className="w-full mt-1 rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white">
                <option>Enrolled</option>
                <option>Trial</option>
              </select>
            </label>
            <label>
              <span className="font-semibold">Course & start level</span>
              <select value={regForm.courseLevel} onChange={(e) => setRegForm({ ...regForm, courseLevel: e.target.value })} className="w-full mt-1 rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white">
                <option>Maths L1</option>
                <option>Maths L3</option>
                <option>English Y1</option>
              </select>
            </label>
            <label>
              <span className="font-semibold">City</span>
              <input value={regForm.city} onChange={(e) => setRegForm({ ...regForm, city: e.target.value })} className="w-full mt-1 rounded-lg border border-slate-300 px-2.5 py-1.5" />
            </label>
            <label>
              <span className="font-semibold">Country</span>
              <input value={regForm.country} onChange={(e) => setRegForm({ ...regForm, country: e.target.value })} className="w-full mt-1 rounded-lg border border-slate-300 px-2.5 py-1.5" />
            </label>
          </div>
          <label className="flex items-center gap-2 pt-1">
            <input type="checkbox" checked={regForm.consent} onChange={(e) => setRegForm({ ...regForm, consent: e.target.checked })} className="accent-indigo-700" />
            Parent consent recorded (UK GDPR)
          </label>
          <button type="submit" className="px-5 py-2 rounded-xl bg-[#151B3B] text-white font-bold cursor-pointer">
            Register
          </button>
        </form>

        <div className="lg:col-span-5 space-y-4 text-xs">
          {/* Batches */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold">Batches</h2>
              <button
                type="button"
                onClick={() => setShowNewBatch((v) => !v)}
                className="text-indigo-700 font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> New batch
              </button>
            </div>
            {db.batches.map((b) => (
              <div key={b.id} className="p-2.5 rounded-xl bg-slate-50 flex justify-between">
                <span>
                  <strong>{b.name}</strong> · {b.teacherName} · {b.slotLabel}
                </span>
                <span className="font-bold">
                  {b.learnerIds.length} of {b.capacity}
                </span>
              </div>
            ))}
            {showNewBatch && (
              <form onSubmit={handleCreateBatch} className="pt-2 flex gap-2">
                <input value={batchName} onChange={(e) => setBatchName(e.target.value)} className="flex-1 rounded-lg border px-2 py-1" />
                <input value={batchSlot} onChange={(e) => setBatchSlot(e.target.value)} className="w-28 rounded-lg border px-2 py-1" />
                <button type="submit" className="px-3 py-1 rounded-lg bg-[#151B3B] text-white font-bold cursor-pointer">Add</button>
              </form>
            )}
          </div>

          {/* Selected Learner Timeline */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
            <h2 className="font-display text-base font-bold">
              {selectedLearner?.firstName}’s timeline
            </h2>
            <div className="space-y-1.5 text-slate-700">
              <div>• 14 Dec · Day {selectedLearner?.currentDay} active · {selectedLearner?.glowPoints} Glow</div>
              <div>• 13 Dec · Practised Week {selectedLearner?.currentWeek}</div>
              <div>• 01 Dec · Payment received ({selectedLearner?.feeStatus})</div>
              <div>• 20 Oct · Registered ({selectedLearner?.source})</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
