import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Unlock, CheckCircle2, Sparkles } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';

export const TodayClassViewPage: React.FC = () => {
  const { db, apiAction } = useLumo();
  const [selectedSessionId, setSelectedSessionId] = useState(db.sessions[0]?.id || 'ses-aarav-next');
  const [feedbackComment, setFeedbackComment] = useState('Great big friends work today!');
  const [quickSent, setQuickSent] = useState(false);

  const [rubric, setRubric] = useState({ structure: 3, accuracy: 2, expression: 3 });
  const [reviewComment, setReviewComment] = useState('Lovely sentence! Remember to spell "because" carefully.');

  const [unlockDone, setUnlockDone] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leaveDates, setLeaveDates] = useState('18–20 Dec');
  const [leaveReason, setLeaveReason] = useState('Family wedding');

  const rosterLearners = db.learners.slice(0, 4);
  const reviewQueue = db.submissions.filter((s) => s.status === 'to_review');
  const leo = db.learners.find((l) => l.id === 'lrn-leo') || db.learners[0];

  const handleAttendance = async (sesId: string, attendance: string) => {
    await apiAction(`/api/sessions/${sesId}/attendance`, 'POST', { attendance });
  };

  const handleUnlockDay4 = async () => {
    await apiAction(`/api/weeks/${leo.id}/unlock`, 'POST', { day: 4, actorName: 'Ms Okafor' });
    setUnlockDone(true);
  };

  const handleSendSubmissionFeedback = async (subId: string) => {
    await apiAction(`/api/submissions/${subId}`, 'PATCH', {
      status: 'reviewed',
      feedback: {
        ...rubric,
        comment: reviewComment,
        teacherName: 'Ms Okafor',
        reviewedAt: 'Just now',
      },
    });
  };

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Today · Live Teaching View
          </h1>
          <p className="text-xs text-slate-400">UK time · Connected live to Zoom & Lumo Learn</p>
        </div>
        <button
          type="button"
          onClick={() => setShowLeaveModal(true)}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
        >
          Request leave
        </button>
      </div>

      {/* Classes Table */}
      <div className="bg-[#151B36] rounded-2xl border border-white/10 p-5">
        <h2 className="font-display font-bold text-base mb-3">Classes</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="text-slate-400 border-b border-white/10">
              <tr>
                <th className="py-2">Time</th>
                <th className="py-2">Class</th>
                <th className="py-2">Lesson</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {db.sessions.slice(0, 4).map((ses) => (
                <tr
                  key={ses.id}
                  onClick={() => setSelectedSessionId(ses.id)}
                  className={`border-b border-white/5 cursor-pointer ${
                    selectedSessionId === ses.id ? 'bg-white/5' : ''
                  }`}
                >
                  <td className="py-2.5 font-semibold">{ses.startTimeUk}</td>
                  <td className="py-2.5">{ses.batchName || ses.levelLabel}</td>
                  <td className="py-2.5 font-mono text-slate-300">{ses.lessonCode}</td>
                  <td className="py-2.5 flex gap-2">
                    <Link
                      to={`/crew/sessions/${ses.id}`}
                      className="px-3 py-1.5 rounded-lg bg-[#F5A623] text-[#151B3B] font-bold"
                    >
                      Start class
                    </Link>
                    <Link
                      to={`/crew/sessions/${ses.id}/feedback`}
                      className="px-3 py-1.5 rounded-lg bg-white/10 text-white font-semibold"
                    >
                      Post-class form
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Roster + Right Column (Review Queue & Insights) */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-[#151B36] rounded-2xl border border-white/10 p-5 space-y-3">
            <h2 className="font-display font-bold text-base">Maths L3 · group A Roster</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-slate-400 border-b border-white/10">
                  <tr>
                    <th className="py-2">Learner</th>
                    <th className="py-2">Streak</th>
                    <th className="py-2">Last week</th>
                    <th className="py-2">Flag</th>
                    <th className="py-2">Attendance</th>
                  </tr>
                </thead>
                <tbody>
                  {rosterLearners.map((l) => (
                    <tr key={l.id} className="border-b border-white/5">
                      <td className="py-2 font-semibold">{l.firstName} {l.lastName[0]}.</td>
                      <td className="py-2">{l.streak}</td>
                      <td className="py-2">92%</td>
                      <td className="py-2">
                        {l.flags[0] ? (
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">{l.flags[0]}</span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-2">
                        <select
                          defaultValue="Present"
                          onChange={(e) => handleAttendance(selectedSessionId, e.target.value)}
                          className="rounded-lg bg-[#0B1024] border border-white/20 px-2 py-1 text-white"
                        >
                          <option>Present</option>
                          <option>Late</option>
                          <option>Absent</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pt-3 border-t border-white/10 space-y-2 text-xs">
              <div className="font-bold">Quick class feedback for parents</div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  className="flex-1 rounded-lg bg-[#0B1024] border border-white/15 px-3 py-2 text-white"
                />
                <button
                  type="button"
                  onClick={() => setQuickSent(true)}
                  className="px-4 py-2 rounded-lg bg-[#F5A623] text-[#151B3B] font-bold cursor-pointer"
                >
                  Save
                </button>
              </div>
              {quickSent && <p className="text-emerald-300 font-semibold">✓ Saved to parent feed.</p>}
            </div>
          </div>
        </div>

        {/* Review Queue + Learner Insight */}
        <div className="lg:col-span-5 space-y-4">
          <div id="review-queue" className="bg-[#151B36] rounded-2xl border border-white/10 p-5 space-y-3">
            <h2 className="font-display font-bold text-base">
              Review queue ({reviewQueue.length})
            </h2>
            {reviewQueue.length === 0 ? (
              <p className="text-xs text-slate-400">All submissions reviewed! Submit one in Lumo Learn → Lesson Player to see it here live.</p>
            ) : (
              reviewQueue.map((sub) => (
                <div key={sub.id} className="p-3 rounded-xl bg-[#0B1024] border border-white/10 space-y-2 text-xs">
                  <div className="font-bold text-amber-300">
                    {sub.learnerName} · {sub.lessonTitle} · {sub.createdAt}
                  </div>
                  <div className="italic text-slate-200">“{sub.sentence}”</div>
                  <div className="grid grid-cols-3 gap-2">
                    {(['structure', 'accuracy', 'expression'] as const).map((k) => (
                      <label key={k} className="capitalize text-[11px]">
                        {k} (1-4)
                        <input
                          type="number"
                          min={1}
                          max={4}
                          value={rubric[k]}
                          onChange={(e) => setRubric((r) => ({ ...r, [k]: Number(e.target.value) }))}
                          className="w-full mt-0.5 rounded bg-[#151B36] border border-white/20 px-2 py-1"
                        />
                      </label>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full rounded-lg bg-[#151B36] border border-white/15 px-2.5 py-1.5"
                  />
                  <button
                    type="button"
                    onClick={() => handleSendSubmissionFeedback(sub.id)}
                    className="w-full py-2 rounded-lg bg-[#F5A623] text-[#151B3B] font-bold cursor-pointer"
                  >
                    Send feedback
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="bg-[#151B36] rounded-2xl border border-white/10 p-5 space-y-3 text-xs">
            <h2 className="font-display font-bold text-base flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-300" /> {leo.firstName}’s insight
            </h2>
            <p className="text-slate-300">
              Most errors: <strong className="text-white">-6 = -10 + 5 - 1</strong> (mixed friend) · 7 of 12 wrong
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                to={`/crew/learners/${leo.id}/homework/${leo.currentWeek}`}
                className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 font-semibold"
              >
                Open homework approach
              </Link>
              <button
                type="button"
                onClick={handleUnlockDay4}
                className="px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Unlock className="w-3.5 h-3.5" /> Unlock Day 4 early
              </button>
            </div>
            {unlockDone && (
              <div className="text-emerald-300 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Day 4 unlocked in {leo.firstName}’s Lumo Learn!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Request Leave Modal */}
      {showLeaveModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#151B36] border border-white/20 rounded-2xl p-6 max-w-sm w-full space-y-3 text-xs">
            <h3 className="font-display text-lg font-bold">Request leave</h3>
            <input
              type="text"
              value={leaveDates}
              onChange={(e) => setLeaveDates(e.target.value)}
              className="w-full rounded-lg bg-[#0B1024] border border-white/15 px-3 py-2"
              placeholder="Dates"
            />
            <input
              type="text"
              value={leaveReason}
              onChange={(e) => setLeaveReason(e.target.value)}
              className="w-full rounded-lg bg-[#0B1024] border border-white/15 px-3 py-2"
              placeholder="Reason"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowLeaveModal(false)}
                className="flex-1 py-2 rounded-lg border border-white/20 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await apiAction('/api/leave', 'POST', {
                    staffName: 'Ms Okafor',
                    dates: leaveDates,
                    reason: leaveReason,
                  });
                  setShowLeaveModal(false);
                }}
                className="flex-1 py-2 rounded-lg bg-[#F5A623] text-[#151B3B] font-bold cursor-pointer"
              >
                Submit leave
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
