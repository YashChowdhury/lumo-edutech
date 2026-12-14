import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, CheckCircle2, Sparkles, ArrowRight, RotateCcw } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';

const DAYS = [1, 2, 3, 4, 5, 6];
const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const MyWeekPage: React.FC = () => {
  const { activeLearner, activeCourse, apiAction } = useLumo();
  const navigate = useNavigate();
  const [selectedDay, setSelectedDay] = useState(activeLearner.currentDay);
  const [viewingPrevWeek, setViewingPrevWeek] = useState(false);
  const [showGlowTodayModal, setShowGlowTodayModal] = useState(false);

  const handleCompleteDayDemo = async () => {
    await apiAction(`/api/weeks/${activeLearner.id}/complete-day`, 'POST', {
      day: selectedDay,
      glowEarned: 52,
    });
    setShowGlowTodayModal(true);
  };

  const mathsBubbles = [
    {
      id: 'set-abacus-theory',
      title: 'Abacus Theory',
      subtitle: 'Sums on your abacus',
      done: 10,
      total: 15,
      to: `/learn/practice/set-abacus-theory?mode=abacus`,
    },
    {
      id: 'set-mind-abacus',
      title: 'Mind Abacus',
      subtitle: 'Picture the beads',
      done: 0,
      total: 10,
      to: `/learn/practice/set-mind-abacus?mode=mind`,
    },
    {
      id: 'set-number-sense',
      title: 'Number Sense',
      subtitle: 'Tables of 3 and 4',
      done: 0,
      total: 5,
      to: `/learn/practice/set-number-sense?mode=flash`,
    },
    {
      id: 'game-lantern-train',
      title: 'Brain Teaser',
      subtitle: 'Lantern Train game',
      done: 0,
      total: 1,
      to: `/learn/play/lantern-train`,
      isPlay: true,
    },
  ];

  const englishBubbles = [
    {
      id: 'EQE-L1-Y01-T1-U1-D4',
      title: 'Sounds & Feelings Lesson',
      subtitle: 'Feel · Learn · Practise · Create',
      done: 4,
      total: 6,
      to: `/learn/lesson/EQE-L1-Y01-T1-U1-D4`,
    },
    {
      id: 'word-garden',
      title: 'Lumo Moment · Word Garden',
      subtitle: 'Feeling words & spelling game',
      done: 0,
      total: 1,
      to: `/learn/play/word-garden`,
      isPlay: true,
    },
  ];

  const bubbles = activeCourse === 'mental-maths' ? mathsBubbles : englishBubbles;

  return (
    <div className="space-y-6">
      <div
        className="rounded-3xl border border-indigo-400/20 p-5 sm:p-8 shadow-2xl space-y-6"
        style={{ backgroundColor: 'var(--glow-card, #1C2452)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">
              My Week · {viewingPrevWeek ? `Week ${Math.max(1, activeLearner.currentWeek - 1)} (Previous)` : `Week ${activeLearner.currentWeek}`}
            </h1>
            <p className="text-xs sm:text-sm text-indigo-200 mt-1">
              Light all 6 lanterns to fill your Glow Jar and earn this week’s firefly badge!
            </p>
          </div>

          <button
            type="button"
            onClick={() => setViewingPrevWeek((v) => !v)}
            className="px-4 py-2 min-h-[40px] rounded-xl bg-white/10 hover:bg-white/20 text-amber-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {viewingPrevWeek ? 'Back to current week' : 'Previous week'}
          </button>
        </div>

        {/* 6 Lanterns Trail */}
        <div className="rounded-2xl bg-[#111738]/70 border border-white/10 p-5">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
            {DAYS.map((day, idx) => {
              const isDone = viewingPrevWeek || activeLearner.completedDays.includes(day);
              const isUnlocked = viewingPrevWeek || activeLearner.unlockedDays.includes(day);
              const isSelected = selectedDay === day;

              return (
                <button
                  key={day}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => setSelectedDay(day)}
                  className={`flex flex-col items-center p-3 rounded-2xl transition min-h-[110px] justify-center cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-800/70 ring-2 ring-amber-400'
                      : isUnlocked
                      ? 'hover:bg-white/5'
                      : 'opacity-50 cursor-not-allowed'
                  }`}
                >
                  {/* Lantern graphic */}
                  <div
                    className={`w-11 h-14 rounded-xl border-2 flex items-center justify-center relative ${
                      isDone
                        ? 'bg-amber-400 border-amber-200 text-[#151B3B] shadow-[0_0_24px_rgba(245,166,35,0.75)]'
                        : isUnlocked
                        ? 'bg-[#1C2452] border-amber-300 text-amber-300 animate-glow-pulse'
                        : 'bg-slate-800/60 border-slate-600 text-slate-400'
                    }`}
                  >
                    {isDone ? (
                      <Sparkles className="w-5 h-5" />
                    ) : !isUnlocked ? (
                      <Lock className="w-4 h-4" />
                    ) : (
                      <div className="w-3 h-3 rounded-full bg-amber-300" />
                    )}
                  </div>
                  <span className="mt-2 text-xs font-bold">
                    Day {day} · {isDone ? 'lit' : isUnlocked ? 'open now' : DAY_LABELS[idx]}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-indigo-200/90 mt-4">
            Locked days open automatically on <strong>{activeLearner.settings.pace}</strong> pace — your teacher can also unlock a day early in Lumo Crew.
          </p>
        </div>

        {/* Topic Bubbles for Selected Day */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 className="font-display text-xl font-bold text-white">
              Day {selectedDay}: pick a bubble
            </h2>
            <button
              type="button"
              onClick={handleCompleteDayDemo}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              Finish Day {selectedDay} & see “Your Glow Today”
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {bubbles.map((b) => {
              const pct = Math.round((b.done / b.total) * 100);
              return (
                <Link
                  key={b.id}
                  to={b.to}
                  className="rounded-2xl bg-[#111738] hover:bg-[#161E4A] border border-indigo-400/20 hover:border-amber-400 p-4 flex flex-col justify-between min-h-[130px] transition group"
                >
                  <div>
                    <h3 className="font-display font-bold text-lg text-white group-hover:text-amber-300">
                      {b.title}
                    </h3>
                    <p className="text-xs text-indigo-200 mt-0.5">{b.subtitle}</p>
                  </div>

                  <div className="mt-4 space-y-1.5">
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-emerald-400 rounded-full"
                        style={{ width: `${b.isPlay ? 100 : Math.max(8, pct)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-indigo-200 font-semibold">
                      <span>{b.isPlay ? 'Play' : `${b.done} of ${b.total}`}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2.7 Your Glow Today Celebration Modal */}
      {showGlowTodayModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-white text-[#151B3B] rounded-3xl max-w-lg w-full p-6 sm:p-8 text-center shadow-2xl space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto animate-glow-pulse">
              <Sparkles className="w-9 h-9" />
            </div>
            <div>
              <h2 className="font-display text-3xl font-bold">Day {selectedDay} lantern lit!</h2>
              <p className="text-xs text-slate-500 mt-1">Your Glow Today</p>
            </div>

            <div className="grid grid-cols-5 gap-2 text-center">
              {[
                { val: '40', lbl: 'questions', bg: 'bg-slate-100' },
                { val: '37', lbl: 'correct', bg: 'bg-emerald-50 text-emerald-700' },
                { val: '3', lbl: 'to review', bg: 'bg-rose-50 text-rose-700' },
                { val: '93%', lbl: 'accuracy', bg: 'bg-sky-50 text-sky-700' },
                { val: '4.1 s', lbl: 'best time', bg: 'bg-amber-50 text-amber-700' },
              ].map((t) => (
                <div key={t.lbl} className={`rounded-xl p-2 ${t.bg}`}>
                  <div className="font-display font-bold text-lg">{t.val}</div>
                  <div className="text-[10px]">{t.lbl}</div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-[#151B3B] text-white px-4 py-3 text-xs sm:text-sm">
              <strong className="text-amber-300 text-base mr-2">+52 Glow</strong>
              37 answers · lantern lit +10 · new personal best +5 · {activeLearner.streak}-day streak
            </div>

            <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900 flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              New badge: Rule Master, Big Friends
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowGlowTodayModal(false);
                  navigate('/learn/practice/review-mistakes?mode=abacus');
                }}
                className="flex-1 py-3 rounded-xl bg-[#151B3B] text-white font-bold text-sm cursor-pointer"
              >
                Review Mistakes (3)
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowGlowTodayModal(false);
                  navigate('/learn/home');
                }}
                className="flex-1 py-3 rounded-xl bg-[#F5A623] text-[#151B3B] font-bold text-sm cursor-pointer"
              >
                Keep Glowing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
