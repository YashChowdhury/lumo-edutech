import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Video, Eye, CheckCircle2 } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';

export const TeacherHomePage: React.FC = () => {
  const { db, setActiveLearnerId, setViewingAsStaff, apiAction } = useLumo();
  const navigate = useNavigate();
  const teacher = db.staff.find((s) => s.id === 'stf-okafor') || db.staff[0];
  const teacherSessions = db.sessions.filter((s) => s.teacherId === teacher?.id);
  const teacherLearners = db.learners.filter((l) => l.teacherId === teacher?.id);

  const [resReason, setResReason] = useState('Teacher unwell');
  const [resSlots, setResSlots] = useState('Thu 26 Nov 6:00 pm; Sat 28 Nov 11:00 am');
  const [resNote, setResNote] = useState("Leo's parent prefers weekends");
  const [resSent, setResSent] = useState(false);

  const [editingAvail, setEditingAvail] = useState(false);

  const toggleAvailabilitySlot = async (day: string, slot: string) => {
    if (!teacher) return;
    const current = teacher.availability?.[day] || [];
    const nextDaySlots = current.includes(slot)
      ? current.filter((s) => s !== slot)
      : [...current, slot].sort();
    await apiAction(`/api/availability/${teacher.id}`, 'PUT', {
      availability: { ...teacher.availability, [day]: nextDaySlots },
    });
  };

  const openStudentView = async (learnerId: string, lumoId: string) => {
    await apiAction('/api/audit', 'POST', {
      actorName: teacher?.name || 'Ms Okafor',
      actorRole: 'Teacher',
      action: `Opened Student View (read-only) for ${lumoId}`,
      target: lumoId,
    });
    setActiveLearnerId(learnerId);
    setViewingAsStaff(teacher?.name || 'Ms Okafor');
    navigate('/learn/home');
  };

  const handleTeacherReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetSes = teacherSessions[0];
    await apiAction('/api/reschedules', 'POST', {
      sessionId: targetSes?.id || 'ses-leo-next',
      learnerId: targetSes?.learnerId || 'lrn-leo',
      learnerName: targetSes?.learnerName || 'Leo M.',
      requestedBy: 'teacher',
      teacherId: teacher?.id,
      teacherName: teacher?.name,
      currentSlotLabel: 'Wed 8:15 pm',
      proposedSlots: resSlots.split(';').map((s) => s.trim()),
      reason: resReason,
      note: resNote,
    });
    setResSent(true);
  };

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Good evening, {teacher?.name}
          </h1>
          <p className="text-xs text-slate-400">Stored in UTC · shown in UK time</p>
        </div>
        <Link
          to="/crew/lobby"
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Video className="w-4 h-4 text-amber-300" /> Join Lumo Zoom
        </Link>
      </div>

      {/* Top Grid: Today's classes + Availability */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#151B36] rounded-2xl border border-white/10 p-5">
          <h2 className="font-display font-bold text-base mb-3">Today’s classes</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-slate-400 border-b border-white/10">
                <tr>
                  <th className="py-2">Time</th>
                  <th className="py-2">Student</th>
                  <th className="py-2">Course</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {teacherSessions.slice(0, 4).map((ses) => (
                  <tr key={ses.id} className="border-b border-white/5">
                    <td className="py-2.5 font-semibold">{ses.startTimeUk}</td>
                    <td className="py-2.5">{ses.learnerName}</td>
                    <td className="py-2.5 text-slate-300">{ses.levelLabel}</td>
                    <td className="py-2.5">
                      <Link
                        to={`/crew/sessions/${ses.id}`}
                        className={`px-3 py-1.5 rounded-lg font-bold inline-block ${
                          ses.type === 'trial'
                            ? 'bg-white/10 text-white'
                            : 'bg-[#F5A623] text-[#151B3B]'
                        }`}
                      >
                        {ses.type === 'trial' ? 'Prepare' : 'Open session'}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#151B36] rounded-2xl border border-white/10 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base">My availability this week</h2>
            <button
              type="button"
              onClick={() => setEditingAvail((v) => !v)}
              className="px-3 py-1 rounded-lg bg-white/10 text-xs font-semibold cursor-pointer"
            >
              {editingAvail ? 'Done' : 'Edit availability'}
            </button>
          </div>
          <div className="grid grid-cols-6 gap-1.5 text-center text-[11px]">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => {
              const slots = teacher?.availability?.[d] || [];
              return (
                <div key={d} className="space-y-1">
                  <div className="text-slate-400 font-semibold">{d}</div>
                  <div
                    className={`py-2 px-1 rounded-lg font-bold ${
                      slots.length > 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/5 text-slate-500'
                    }`}
                  >
                    {slots.length > 0 ? `${slots.length} free` : 'off'}
                  </div>
                </div>
              );
            })}
          </div>
          {editingAvail && (
            <div className="pt-2 border-t border-white/10 space-y-2 text-[11px]">
              <div className="text-amber-300 font-semibold">
                Click slots to toggle (syncs live to Website Trial Booking & Find-a-slot):
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {['Mon', 'Wed', 'Thu', 'Sat'].map((day) => (
                  <div key={day} className="space-y-1">
                    <div className="text-slate-400 font-bold">{day}</div>
                    {['10:00', '17:00', '18:30'].map((slot) => {
                      const on = (teacher?.availability?.[day] || []).includes(slot);
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => toggleAvailabilitySlot(day, slot)}
                          className={`w-full py-1 rounded font-semibold cursor-pointer ${
                            on ? 'bg-emerald-500 text-slate-950' : 'bg-[#0B1024] text-slate-400 border border-white/10'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Grid: My Students + Profile & Request Reschedule */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#151B36] rounded-2xl border border-white/10 p-5 space-y-3">
          <h2 className="font-display font-bold text-base">My students ({teacherLearners.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-slate-400 border-b border-white/10">
                <tr>
                  <th className="py-2">Student</th>
                  <th className="py-2">Course · level</th>
                  <th className="py-2">Week</th>
                  <th className="py-2">Flags</th>
                  <th className="py-2">View</th>
                </tr>
              </thead>
              <tbody>
                {teacherLearners.map((l) => (
                  <tr key={l.id} className="border-b border-white/5">
                    <td className="py-2.5 font-semibold">
                      {l.firstName} {l.lastName[0]}.
                    </td>
                    <td className="py-2.5">Maths L{l.mathsLevel}</td>
                    <td className="py-2.5">{l.currentWeek}</td>
                    <td className="py-2.5">
                      {l.flags.length > 0 ? (
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold">
                          {l.flags[0]}
                        </span>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>
                    <td className="py-2.5">
                      <button
                        type="button"
                        onClick={() => openStudentView(l.id, l.lumoId)}
                        className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" /> Student view
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-slate-400">
            Student view opens the child’s Lumo Learn read-only; each view is written to the audit log.
          </p>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#151B36] rounded-2xl border border-white/10 p-5 text-xs space-y-1.5">
            <h2 className="font-display font-bold text-base text-white">My profile</h2>
            <p className="text-slate-300 font-semibold">{teacher?.coursesApproved.join(' · ')}</p>
            <p className="text-slate-400">{teacher?.qualifications}</p>
            <p className="text-slate-400">
              DBS: valid to {teacher?.dbsValidTo} · Languages: {teacher?.languages}
            </p>
          </div>

          <form
            onSubmit={handleTeacherReschedule}
            className="bg-[#151B36] rounded-2xl border border-white/10 p-5 text-xs space-y-3"
          >
            <h2 className="font-display font-bold text-base">Request reschedule · Leo M.</h2>
            <div>
              <label className="block text-slate-400 mb-1">Reason</label>
              <select
                value={resReason}
                onChange={(e) => setResReason(e.target.value)}
                className="w-full rounded-lg bg-[#0B1024] border border-white/15 px-3 py-2 text-white"
              >
                <option>Teacher unwell</option>
                <option>Family emergency</option>
                <option>Schedule clash</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Proposed slots (from my free time)</label>
              <input
                type="text"
                value={resSlots}
                onChange={(e) => setResSlots(e.target.value)}
                className="w-full rounded-lg bg-[#0B1024] border border-white/15 px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Note for coordinator</label>
              <input
                type="text"
                value={resNote}
                onChange={(e) => setResNote(e.target.value)}
                className="w-full rounded-lg bg-[#0B1024] border border-white/15 px-3 py-2 text-white"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#F5A623] text-[#151B3B] font-bold cursor-pointer"
              >
                Send to coordinator
              </button>
              {resSent && (
                <span className="text-emerald-300 font-semibold inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Status: waiting for approval
                </span>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
