import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Printer, Send, FileText, X } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';

export const ParentDashboardPage: React.FC = () => {
  const { db, activeFamilyId, setActiveLearnerId, apiAction } = useLumo();
  const family = db.families.find((f) => f.id === activeFamilyId) || db.families[0];
  const children = db.learners.filter((l) => l.familyId === family?.id);
  const primaryChild = children[0] || db.learners[0];

  const [msgText, setMsgText] = useState('');
  const [showGrowthModal, setShowGrowthModal] = useState(false);

  const thread = db.threads.find((t) => t.id === 'thr-priya') || db.threads[0];
  const sessions = db.sessions.filter((s) => children.some((c) => c.id === s.learnerId));

  const sendParentMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    await apiAction('/api/messages', 'POST', {
      threadId: thread?.id || 'thr-priya',
      senderRole: 'parent',
      senderName: family?.parentName || 'Priya Shah',
      text: msgText,
    });
    setMsgText('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-3xl font-bold text-[#151B3B]">
          Hello {family?.parentName.split(' ')[0] || 'Priya'}
        </h1>
        <span className="text-xs font-semibold text-slate-500">Week of 14 Dec · UK time</span>
      </div>

      {/* Child Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        {children.map((child) => {
          const nextClass = db.sessions.find(
            (s) => s.learnerId === child.id && (s.status === 'live' || s.status === 'upcoming')
          );
          return (
            <div
              key={child.id}
              onClick={() => setActiveLearnerId(child.id)}
              className="bg-white rounded-3xl p-5 border border-amber-900/10 shadow-sm hover:border-amber-400 transition cursor-pointer space-y-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-display text-xl font-bold text-[#151B3B]">{child.firstName}</span>
                  <span className="ml-2 text-xs text-slate-500">
                    {child.courses.map((c) => (c === 'mental-maths' ? `Maths L${child.mathsLevel}` : `English Y${child.englishLevel}`)).join(' · ')}
                  </span>
                </div>
                <Link
                  to={`/parent/homework/${child.currentWeek}`}
                  onClick={() => setActiveLearnerId(child.id)}
                  className="text-xs font-bold text-indigo-700 hover:underline"
                >
                  Homework approach →
                </Link>
              </div>

              {/* Lantern mini bars */}
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5, 6].map((d) => (
                  <span
                    key={d}
                    className={`w-6 h-8 rounded-lg border ${
                      child.completedDays.includes(d)
                        ? 'bg-amber-400 border-amber-500'
                        : child.unlockedDays.includes(d)
                        ? 'bg-amber-100 border-amber-300'
                        : 'bg-slate-100 border-slate-200'
                    }`}
                    title={`Day ${d}`}
                  />
                ))}
              </div>

              <div className="grid grid-cols-4 gap-2 pt-1 text-center sm:text-left">
                <div>
                  <div className="font-display font-bold text-lg">{child.id === 'lrn-aarav' ? '34 min' : '9 min'}</div>
                  <div className="text-[11px] text-slate-500">practice</div>
                </div>
                <div>
                  <div className="font-display font-bold text-lg">{child.id === 'lrn-aarav' ? '92%' : '—'}</div>
                  <div className="text-[11px] text-slate-500">accuracy</div>
                </div>
                <div>
                  <div className="font-display font-bold text-lg">{child.streak}</div>
                  <div className="text-[11px] text-slate-500">day streak</div>
                </div>
                <div>
                  <div className="font-display font-bold text-sm pt-1">
                    {nextClass ? `${nextClass.startTimeUk}` : 'Thu 17:00'}
                  </div>
                  <div className="text-[11px] text-slate-500">next class</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Weekly Glow Report + Classes & Messages */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-3xl p-5 border border-amber-900/10 shadow-sm space-y-3">
            <h2 className="font-display text-lg font-bold">
              {primaryChild.firstName}’s weekly Glow Report
            </h2>
            <p className="text-xs sm:text-sm text-slate-700">
              <strong>Highlight:</strong> mastered big-friend sums this week, 37 of 40 right on Wednesday.
            </p>
            <p className="text-xs sm:text-sm text-slate-700">
              <strong>Praise this:</strong> kept going after a slow round and beat his best time.
            </p>
            <div className="rounded-2xl bg-[#FAF6EE] border border-amber-200 p-3 text-xs text-slate-800">
              <strong>Parent Bridge:</strong> at the shop, ask {primaryChild.firstName} to add 3 prices in his head. Which bead moves did he picture?
            </div>

            <div className="rounded-2xl bg-[#151B3B] text-white px-4 py-3 flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-bold">Term Growth Report ready</span>
              <button
                type="button"
                onClick={() => setShowGrowthModal(true)}
                className="px-3.5 py-1.5 rounded-lg bg-[#F5A623] text-[#151B3B] font-bold text-xs cursor-pointer"
              >
                Open
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              Growth Report: writing sample then and now, Glow Wheel before and after, maths speed trend, 3 teacher comments.
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          {/* Classes and Feedback */}
          <div className="bg-white rounded-3xl p-5 border border-amber-900/10 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Classes and feedback</h2>
              <Link
                to={`/parent/homework/${primaryChild.currentWeek}`}
                className="text-xs font-bold text-indigo-700 hover:underline"
              >
                View homework approach
              </Link>
            </div>
            <div className="space-y-2 text-xs">
              {sessions.slice(0, 4).map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100 last:border-0">
                  <div>
                    <span className="font-bold">{s.dateIso}</span> · {s.course === 'mental-maths' ? 'Maths' : 'English'} ·{' '}
                    <span className={s.status === 'rescheduled' ? 'text-amber-700 font-semibold' : 'text-emerald-700 font-semibold'}>
                      {s.attendance || s.status}
                    </span>
                  </div>
                  <span className="text-slate-600 italic truncate max-w-[200px]">
                    {s.feedbackSummary?.wentWell || s.lessonTitle}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Live Messages */}
          <div className="bg-white rounded-3xl p-5 border border-amber-900/10 shadow-sm space-y-3">
            <h2 className="font-display text-lg font-bold">Messages</h2>
            <div className="max-h-40 overflow-y-auto space-y-2 bg-[#FAF6EE] p-3 rounded-2xl text-xs">
              {(thread?.messages || []).map((m) => (
                <div key={m.id} className={m.senderRole === 'parent' ? 'text-right' : 'text-left'}>
                  <span className="font-bold text-[#151B3B]">{m.senderName}: </span>
                  <span className="text-slate-700">{m.text}</span>
                  <span className="ml-1.5 text-[10px] text-slate-400">{m.timestamp}</span>
                </div>
              ))}
            </div>
            <form onSubmit={sendParentMessage} className="flex gap-2">
              <input
                type="text"
                placeholder="Type a message to coordinator..."
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#151B3B] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Send
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Printable Term Growth Report Modal */}
      {showGrowthModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white text-[#151B3B] rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2 font-display text-xl font-bold">
                <FileText className="w-5 h-5 text-amber-500" />
                Term Growth Report · {primaryChild.firstName} {primaryChild.lastName}
              </div>
              <button type="button" onClick={() => setShowGrowthModal(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-[#FAF6EE]">
                <div className="font-bold text-sm mb-1">Maths Speed Trend</div>
                <p>Term Start: 18.4 s/question → Now: 8.2 s/question (55% faster!)</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#FAF6EE]">
                <div className="font-bold text-sm mb-1">Glow Wheel (EQ)</div>
                <p>Self-awareness 3→4 · Calm 3→4 · Motivation 4→5 · Empathy 4→4</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#FAF6EE] sm:col-span-2">
                <div className="font-bold text-sm mb-1">Writing Sample: Then & Now</div>
                <p className="text-slate-600">
                  Week 1: “lumi is happy.” → Week 10: “Lumi felt nervous before the big-friends round, so she took three slow breaths and shone brightly.”
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-indigo-50 sm:col-span-2">
                <div className="font-bold text-sm mb-1">Teacher Comments (Ms Okafor)</div>
                <p>“{primaryChild.firstName} approaches tricky problems with remarkable calm and celebrates classmates’ wins.”</p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-[#151B3B] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
