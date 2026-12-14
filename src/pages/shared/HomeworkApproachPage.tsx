import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SITTINGS = [
  { hwDay: 1, col: 0, label: '4:40 pm · 40 Qs · 88% · 11 min', tone: 'bg-emerald-100 text-emerald-900', late: false },
  { hwDay: 2, col: 1, label: '5:10 pm · 40 Qs · 61% · 14 min', tone: 'bg-amber-100 text-amber-900', late: false },
  { hwDay: 3, col: 2, label: '4:30 pm · 20 Qs · 60% · 7:45 pm · 12 Qs · 55%', tone: 'bg-amber-100 text-amber-900', late: false },
  { hwDay: 4, col: 4, label: '4:50 pm · 28 Qs · 52% · done a day late', tone: 'bg-rose-100 text-rose-900', late: true },
  { hwDay: 5, col: 4, label: '6:05 pm · 40 Qs · 63%', tone: 'bg-amber-100 text-amber-900', late: false },
  { hwDay: 6, col: 5, label: '10:20 am · 36 Qs · 60%', tone: 'bg-amber-100 text-amber-900', late: false },
];

export const HomeworkApproachPage: React.FC<{ viewMode: 'parent' | 'staff' }> = ({ viewMode }) => {
  const { week, id } = useParams<{ week?: string; id?: string }>();
  const navigate = useNavigate();
  const { db, activeLearner, apiAction } = useLumo();
  const learner = db.learners.find((l) => l.id === id) || activeLearner;

  const [selectedSitting, setSelectedSitting] = useState<typeof SITTINGS[number] | null>(null);
  const [decisionNote, setDecisionNote] = useState('');

  const handleDecision = async (decision: string) => {
    const mode = decision.includes('repeat') ? 'repeat' : decision.includes('Revision') ? 'revision' : 'continue';
    await apiAction(`/api/weeks/${learner.id}/repeat`, 'POST', {
      decision: mode,
      reason: decision,
    });
    setDecisionNote(`Saved decision: ${decision}`);
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer text-[#151B3B]"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <h1 className="font-display text-2xl font-bold text-[#151B3B]">
            How {learner.firstName} approached Week {week || learner.currentWeek} homework
          </h1>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#151B3B] text-amber-300 text-xs font-bold capitalize">
          Viewing as {viewMode}
        </span>
      </div>

      {/* Sitting Grid */}
      <div className="bg-white text-[#151B3B] rounded-3xl p-5 border border-slate-200 shadow-sm overflow-x-auto">
        <h2 className="font-display font-bold text-base mb-3">Every sitting, by the day it happened</h2>
        <table className="w-full text-xs border-collapse min-w-[680px]">
          <thead>
            <tr className="text-slate-500 border-b border-slate-200">
              <th className="p-2 text-left w-20">Homework</th>
              {DAYS_OF_WEEK.map((d) => (
                <th key={d} className="p-2 text-center">{d}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4, 5, 6].map((hwDay) => {
              const sitting = SITTINGS.find((s) => s.hwDay === hwDay);
              return (
                <tr key={hwDay} className="border-b border-slate-100">
                  <td className="p-2 font-bold">Day {hwDay}</td>
                  {DAYS_OF_WEEK.map((d, colIdx) => (
                    <td key={d} className="p-1.5">
                      {sitting && sitting.col === colIdx && (
                        <button
                          type="button"
                          onClick={() => setSelectedSitting(sitting)}
                          className={`w-full text-left p-2 rounded-xl text-[11px] font-semibold cursor-pointer hover:ring-2 hover:ring-indigo-400 ${sitting.tone}`}
                        >
                          {sitting.label}
                        </button>
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="text-[11px] text-slate-500 mt-2">
          Tap a sitting to inspect every question: answer, time taken, retries, and whether it went to Review Mistakes.
        </p>

        {selectedSitting && (
          <div className="mt-3 p-3.5 rounded-2xl bg-[#FAF6EE] border border-amber-300 text-xs space-y-1">
            <div className="font-bold">Day {selectedSitting.hwDay} sitting detail:</div>
            <div>• 45 + 36 - 28 + 17 = 70 (Answered 70 · 8.1s · ✓)</div>
            <div>• 53 - 6 + 14 - 7 = 54 (Answered 56 → retried → Review Mistakes · 19.4s)</div>
          </div>
        )}
      </div>

      {/* Pattern Summary & Staff Repeat Week Decision */}
      <div className="grid md:grid-cols-2 gap-5">
        <div className="bg-white text-[#151B3B] rounded-3xl p-5 border border-slate-200 shadow-sm space-y-2 text-xs">
          <h3 className="font-display text-base font-bold">Pattern summary</h3>
          <p className="font-semibold">Practised regularly: 5 of 6 days on their own day, Day 4 one day late</p>
          <p className="text-slate-600">7 sittings on 5 dates · Average time 24 s (target 20 s) · Review Mistakes: 2 of 3 sets done</p>
          {viewMode === 'staff' && (
            <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900">
              <strong>Staff note (hidden from parents):</strong> Compare Ivy T. Week 9 — skipped Mon–Fri, crammed all 6 days on Saturday.
            </div>
          )}
        </div>

        <div className="bg-white text-[#151B3B] rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3 text-xs">
          <h3 className="font-display text-base font-bold">Repeat week: teacher & coordinator decide</h3>
          <p className="text-slate-700">
            <strong>Ms Okafor (teacher):</strong> “Mixed friends still shaky after a full week of effort. Suggest revision class first or repeat Week 4.”
          </p>
          {viewMode === 'staff' ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleDecision('Agree: repeat Week 4')}
                className="px-3.5 py-2 rounded-xl bg-[#151B3B] text-white font-bold cursor-pointer"
              >
                Agree: repeat Week 4
              </button>
              <button
                type="button"
                onClick={() => handleDecision('Revision class instead')}
                className="px-3.5 py-2 rounded-xl bg-[#F5A623] text-[#151B3B] font-bold cursor-pointer"
              >
                Revision class instead
              </button>
              <button
                type="button"
                onClick={() => handleDecision('Continue to Week 5')}
                className="px-3.5 py-2 rounded-xl border border-slate-300 font-bold cursor-pointer"
              >
                Continue to Week 5
              </button>
            </div>
          ) : (
            <p className="text-slate-500">Your teacher and coordinator review this pattern with you before any repeat week.</p>
          )}
          {decisionNote && (
            <div className="text-emerald-700 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> {decisionNote}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
