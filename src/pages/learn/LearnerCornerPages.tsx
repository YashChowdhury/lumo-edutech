import React, { useState } from 'react';
import { Video, Send, Award, Sparkles, BookOpen } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';
import { LumiMascot } from '../../components/LumiMascot';

const REPORT_ROWS = [
  { day: 1, date: '23 Nov', questions: 40, attempted: 40, correct: 38, wrong: 2, accuracy: '95%', totalTime: '11:20', avgTime: '17 s' },
  { day: 2, date: '24 Nov', questions: 40, attempted: 40, correct: 35, wrong: 5, accuracy: '88%', totalTime: '12:05', avgTime: '18 s' },
  { day: 3, date: '25 Nov', questions: 40, attempted: 40, correct: 37, wrong: 3, accuracy: '93%', totalTime: '10:42', avgTime: '16 s' },
  { day: 4, date: '26 Nov', questions: 40, attempted: 12, correct: 11, wrong: 1, accuracy: '92%', totalTime: '03:10', avgTime: '15 s' },
];

export const LearnerCornerPage: React.FC<{ defaultFocus?: 'reports' | 'classes' | 'rewards' | 'syllabus' | 'help' }> = () => {
  const { db, activeLearner, apiAction } = useLumo();
  const [reportTab, setReportTab] = useState<'Day' | 'Week' | 'Level'>('Day');
  const [expandedDay, setExpandedDay] = useState<number | null>(null);
  const [joinedZoom, setJoinedZoom] = useState(false);

  const [helpInput, setHelpInput] = useState('');

  const learnerSessions = db.sessions.filter((s) => s.learnerId === activeLearner.id);
  const learnerAttempts = db.attempts.filter((a) => a.learnerId === activeLearner.id);
  const learnerThread =
    db.threads.find((t) => t.learnerId === activeLearner.id) || db.threads[0];

  const leaderboard = [...db.learners]
    .filter((l) => l.settings.showOnLeaderboards)
    .sort((a, b) => b.glowPoints - a.glowPoints)
    .slice(0, 5);

  const updateBuddy = async (patch: Partial<typeof activeLearner.buddy>) => {
    await apiAction(`/api/learners/${activeLearner.id}/buddy`, 'PATCH', patch);
  };

  const updateGlowWheel = async (key: keyof typeof activeLearner.glowWheel, val: number) => {
    await apiAction(`/api/learners/${activeLearner.id}/glow-wheel`, 'PATCH', { [key]: val });
  };

  const handleSendHelp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!helpInput.trim()) return;
    await apiAction('/api/messages', 'POST', {
      threadId: learnerThread?.id,
      senderRole: 'learner',
      senderName: activeLearner.firstName,
      text: helpInput,
    });
    setHelpInput('');
  };

  // Pentagon points for My Glow Wheel SVG
  const wheelScores = [
    activeLearner.glowWheel.selfAware,
    activeLearner.glowWheel.calm,
    activeLearner.glowWheel.motivation,
    activeLearner.glowWheel.empathy,
    activeLearner.glowWheel.social,
  ];
  const labels = ['Self-aware', 'Calm', 'Motivation', 'Empathy', 'Social'];
  const polyPoints = wheelScores
    .map((score, idx) => {
      const angle = (Math.PI * 2 * idx) / 5 - Math.PI / 2;
      const r = (score / 5) * 62;
      return `${90 + Math.cos(angle) * r},${90 + Math.sin(angle) * r}`;
    })
    .join(' ');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold text-white">
          {activeLearner.firstName}’s corner
        </h1>
        <a
          href="#help-box"
          className="px-4 py-2.5 rounded-full bg-[#F5A623] text-[#151B3B] font-bold text-xs"
        >
          Help: message my coordinator
        </a>
      </div>

      {/* Top Row: My Reports + My Classes */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white text-[#151B3B] rounded-3xl p-5 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 className="font-display text-lg font-bold">My Reports</h2>
            <div className="flex gap-1.5">
              {(['Day', 'Week', 'Level'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setReportTab(t)}
                  className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                    reportTab === t ? 'bg-[#151B3B] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#151B3B] text-white">
                <tr>
                  <th className="p-2 rounded-tl-xl">Day</th>
                  <th className="p-2">Date</th>
                  <th className="p-2">Questions</th>
                  <th className="p-2">Attempted</th>
                  <th className="p-2">Correct</th>
                  <th className="p-2">Wrong</th>
                  <th className="p-2">Accuracy</th>
                  <th className="p-2 rounded-tr-xl">Avg time</th>
                </tr>
              </thead>
              <tbody>
                {REPORT_ROWS.map((r) => (
                  <React.Fragment key={r.day}>
                    <tr
                      onClick={() => setExpandedDay(expandedDay === r.day ? null : r.day)}
                      className="border-b border-slate-100 hover:bg-amber-50/70 cursor-pointer"
                    >
                      <td className="p-2 font-bold">{r.day}</td>
                      <td className="p-2">{r.date}</td>
                      <td className="p-2">{r.questions}</td>
                      <td className="p-2">{r.attempted}</td>
                      <td className="p-2 text-emerald-700 font-semibold">{r.correct}</td>
                      <td className="p-2 text-rose-600 font-semibold">{r.wrong}</td>
                      <td className="p-2 font-bold">{r.accuracy}</td>
                      <td className="p-2">{r.avgTime}</td>
                    </tr>
                    {expandedDay === r.day && (
                      <tr className="bg-amber-50/60">
                        <td colSpan={8} className="p-2.5 text-[11px] text-slate-700">
                          <div className="font-semibold mb-1">Question log for Day {r.day}:</div>
                          {learnerAttempts.filter((a) => a.day === r.day).length > 0 ? (
                            learnerAttempts
                              .filter((a) => a.day === r.day)
                              .slice(0, 5)
                              .map((a) => (
                                <div key={a.id}>
                                  • {a.questionText} = {a.expectedAnswer} (Answered {a.givenAnswer ?? '—'} · {a.timeSeconds}s · {a.correct ? '✓' : '✗'})
                                </div>
                              ))
                          ) : (
                            <div>• 24 + 17 - 12 + 8 = 37 (✓ 7.4s) · 45 + 36 - 28 + 17 = 70 (✗ retried)</div>
                          )}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Tap a row to inspect every question.</p>
        </div>

        {/* My Classes */}
        <div className="lg:col-span-5 bg-white text-[#151B3B] rounded-3xl p-5 shadow-xl space-y-3">
          <h2 className="font-display text-lg font-bold">My Classes</h2>
          {learnerSessions.map((ses) => (
            <div key={ses.id} className="p-3 rounded-2xl bg-[#FAF6EE] border border-amber-900/10 flex items-center justify-between gap-3">
              <div className="text-xs">
                <div className="font-bold">
                  {ses.dateIso} · {ses.startTimeUk} UK · {ses.status === 'completed' ? 'Present' : ses.status}
                </div>
                <div className="text-slate-600">
                  {ses.levelLabel} · {ses.teacherName}
                </div>
                {ses.feedbackSummary && (
                  <div className="text-emerald-700 italic mt-0.5">“{ses.feedbackSummary.wentWell}”</div>
                )}
              </div>
              {(ses.status === 'live' || ses.status === 'upcoming') && (
                <button
                  type="button"
                  onClick={() => setJoinedZoom(true)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Video className="w-3.5 h-3.5" /> Join
                </button>
              )}
            </div>
          ))}
          {joinedZoom && (
            <div className="p-3 rounded-2xl bg-[#151B3B] text-white text-xs space-y-1">
              <div className="font-bold text-amber-300">Joined Shared Lumo Zoom Lobby</div>
              <p>Display name: “{activeLearner.firstName} · {activeLearner.lumoId}”. Waiting for {learnerSessions[0]?.teacherName || 'teacher'} to move you to breakout room!</p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Rewards + Glow Wheel + Portfolio/Syllabus */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Rewards & Glow Buddy Wardrobe */}
        <div className="bg-white text-[#151B3B] rounded-3xl p-5 shadow-xl space-y-3">
          <h2 className="font-display text-lg font-bold flex items-center gap-1.5">
            <Award className="w-5 h-5 text-amber-500" /> Rewards & Glow Buddy
          </h2>
          <div className="text-xs font-semibold text-slate-600">
            Glow Jar: {activeLearner.fireflies} fireflies
          </div>
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: Math.min(12, Math.max(6, activeLearner.fireflies)) }).map((_, i) => (
              <span
                key={i}
                className={`w-4 h-4 rounded-full ${
                  i < activeLearner.fireflies ? 'bg-amber-400 shadow-[0_0_8px_#F5A623]' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>

          <div className="p-3 rounded-2xl bg-[#151B3B] text-white flex items-center gap-3">
            <LumiMascot size={56} buddy={activeLearner.buddy} />
            <div className="flex-1 space-y-1.5 text-xs">
              <div className="font-bold text-amber-300">Wardrobe</div>
              <div className="flex flex-wrap gap-1.5">
                {['None', 'Crown', 'Wizard', 'Cap'].map((hat) => (
                  <button
                    key={hat}
                    type="button"
                    onClick={() => updateBuddy({ hat })}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                      activeLearner.buddy.hat === hat ? 'bg-amber-400 text-[#151B3B]' : 'bg-white/10'
                    }`}
                  >
                    {hat}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['#F5A623', '#4ADE80', '#38BDF8', '#C084FC'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => updateBuddy({ color: c })}
                    className="w-4 h-4 rounded-full border border-white cursor-pointer"
                    style={{ backgroundColor: c }}
                    aria-label={`Color ${c}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="text-xs font-bold pt-1">This week’s leaderboard</div>
          <div className="space-y-1 text-xs">
            {leaderboard.map((l, idx) => (
              <div
                key={l.id}
                className={`flex justify-between px-2.5 py-1.5 rounded-lg ${
                  l.id === activeLearner.id ? 'bg-amber-100 font-bold' : 'bg-slate-50'
                }`}
              >
                <span>
                  {idx + 1}. {l.firstName} {l.lastName[0]}. {l.id === activeLearner.id ? '(you)' : ''}
                </span>
                <span>{l.glowPoints}</span>
              </div>
            ))}
          </div>
        </div>

        {/* My Glow Wheel */}
        <div className="bg-white text-[#151B3B] rounded-3xl p-5 shadow-xl flex flex-col items-center justify-between">
          <div className="w-full">
            <h2 className="font-display text-lg font-bold">My Glow Wheel</h2>
            <p className="text-[11px] text-slate-500">Five-strand EQ self-rating ({activeLearner.glowWheel.lastUpdated})</p>
          </div>

          <svg width="180" height="180" viewBox="0 0 180 180" className="my-2">
            <polygon points="90,28 149,71 126,140 54,140 31,71" fill="#F8FAFC" stroke="#CBD5E1" />
            <polygon points="90,53 125,79 112,120 68,120 55,79" fill="none" stroke="#E2E8F0" />
            <polygon points={polyPoints} fill="#F5A623" fillOpacity="0.45" stroke="#D97706" strokeWidth="2" />
            {labels.map((lbl, idx) => {
              const angle = (Math.PI * 2 * idx) / 5 - Math.PI / 2;
              const x = 90 + Math.cos(angle) * 76;
              const y = 90 + Math.sin(angle) * 76;
              return (
                <text key={lbl} x={x} y={y} textAnchor="middle" fontSize="9" fill="#334155" fontWeight="600">
                  {lbl}
                </text>
              );
            })}
          </svg>

          <div className="w-full grid grid-cols-5 gap-1 text-center text-[10px]">
            {(['selfAware', 'calm', 'motivation', 'empathy', 'social'] as const).map((k, idx) => (
              <button
                key={k}
                type="button"
                onClick={() => updateGlowWheel(k, (activeLearner.glowWheel[k] % 5) + 1)}
                className="p-1 rounded bg-slate-100 hover:bg-amber-100 font-semibold cursor-pointer"
                title="Tap to adjust self-rating"
              >
                {labels[idx].slice(0, 4)}: {activeLearner.glowWheel[k]}/5
              </button>
            ))}
          </div>
        </div>

        {/* Portfolio, Syllabus & Coordinator Help */}
        <div id="help-box" className="bg-white text-[#151B3B] rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4">
          <div className="space-y-2.5">
            <h2 className="font-display text-lg font-bold flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-indigo-700" /> Portfolio & Syllabus
            </h2>
            <div className="p-2.5 rounded-xl bg-[#FAF6EE] text-xs">
              <strong>Saved work:</strong> {db.submissions.filter((s) => s.learnerId === activeLearner.id).length} items · Feelings card for Lumi
            </div>
            <div className="p-2.5 rounded-xl bg-[#FAF6EE] text-xs">
              <strong>Best time:</strong> 2-digit, 4 rows · 14.2 s
            </div>
            <div className="p-2.5 rounded-xl bg-[#151B3B] text-white text-xs font-semibold">
              Syllabus: you are at L{activeLearner.mathsLevel} · Unit 2 Two-Digit Rows
            </div>
          </div>

          <div className="border-t border-slate-200 pt-3 space-y-2">
            <div className="text-xs font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Message coordinator ({learnerThread?.assignee || 'Ms Shah'})
            </div>
            <div className="max-h-24 overflow-y-auto space-y-1 text-[11px] bg-slate-50 p-2 rounded-xl">
              {(learnerThread?.messages || []).slice(-3).map((m) => (
                <div key={m.id}>
                  <strong>{m.senderName}:</strong> {m.text}
                </div>
              ))}
            </div>
            <form onSubmit={handleSendHelp} className="flex gap-1.5">
              <input
                type="text"
                placeholder="Ask Ms Shah..."
                value={helpInput}
                onChange={(e) => setHelpInput(e.target.value)}
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-xl bg-[#151B3B] text-white text-xs font-bold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
