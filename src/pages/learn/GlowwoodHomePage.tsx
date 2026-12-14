import React from 'react';
import { Link } from 'react-router-dom';
import { Volume2, Video, MapPin, Lock } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';
import { LumiMascot } from '../../components/LumiMascot';

const ZONES_MATHS = [
  { level: 1, name: 'L1 Pebble Meadow', x: '10%', y: '72%' },
  { level: 2, name: 'L2 Friendly Falls', x: '29%', y: '60%' },
  { level: 3, name: 'L3 Mushroom Hollow', x: '48%', y: '44%' },
  { level: 4, name: 'L4 Multiply Marsh', x: '68%', y: '34%' },
  { level: 5, name: 'L5-8 Star Peak trail', x: '84%', y: '20%' },
];

const ZONES_ENGLISH = [
  { level: 1, name: 'Y1 Whisper Woods', x: '10%', y: '72%' },
  { level: 2, name: 'Y2 Story Stream', x: '29%', y: '60%' },
  { level: 3, name: 'Y3 Empathy Ridge', x: '48%', y: '44%' },
  { level: 4, name: 'Y4 Debate Valley', x: '68%', y: '34%' },
  { level: 5, name: 'Y5+ Beacon Summit', x: '84%', y: '20%' },
];

export const GlowwoodHomePage: React.FC = () => {
  const { db, activeLearner, activeCourse, speakText, activeTheme } = useLumo();
  const currentLevel = activeCourse === 'mental-maths' ? activeLearner.mathsLevel : activeLearner.englishLevel;
  const zones = activeCourse === 'mental-maths' ? ZONES_MATHS : ZONES_ENGLISH;

  const nextSession = db.sessions.find(
    (s) => s.learnerId === activeLearner.id && (s.status === 'live' || s.status === 'upcoming')
  );

  const dailyMsg = `${activeLearner.firstName}! Two more days and Mushroom Hollow’s lanterns all glow. Ready?`;
  const isTodayLocked = !activeLearner.unlockedDays.includes(activeLearner.currentDay);

  return (
    <div className="space-y-5">
      <div
        className="rounded-3xl border border-indigo-400/20 p-5 sm:p-8 relative overflow-hidden min-h-[520px] flex flex-col justify-between shadow-2xl"
        style={{ backgroundColor: 'var(--glow-card, #1C2452)' }}
      >
        {/* Decorative Moon & Fireflies */}
        <div className="absolute right-8 top-8 w-16 h-16 rounded-full bg-amber-100/90 shadow-[0_0_40px_rgba(254,240,138,0.65)] pointer-events-none" />
        <div className="w-2 h-2 rounded-full bg-amber-300 absolute top-28 left-1/3 animate-firefly" />
        <div className="w-2.5 h-2.5 rounded-full bg-emerald-300 absolute top-40 right-1/3 animate-firefly" />

        {/* Header + Lumi Daily Message */}
        <div className="relative z-10 max-w-xl space-y-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
              {activeCourse === 'mental-maths' ? 'Bead Mountain' : 'Story Summit'}
            </h1>
            <p className="text-xs sm:text-sm text-indigo-200 mt-1">
              {activeCourse === 'mental-maths' ? 'Mental Maths' : 'English + EQ'} · Level {currentLevel} · Week{' '}
              {activeLearner.currentWeek} · Day {activeLearner.currentDay} · Theme:{' '}
              <span className="capitalize text-amber-300">{activeTheme.replace(/-/g, ' ')}</span>
            </p>
          </div>

          <div className="bg-white text-[#151B3B] rounded-2xl p-4 shadow-xl flex items-start gap-3 max-w-md">
            <LumiMascot size={46} buddy={activeLearner.buddy} className="shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold leading-snug">Lumi: “{dailyMsg}”</p>
              <button
                type="button"
                onClick={() => speakText(dailyMsg)}
                className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:underline cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" /> Read aloud
              </button>
            </div>
          </div>
        </div>

        {/* Map Trail SVG + Interactive Zone Nodes */}
        <div className="relative h-64 sm:h-72 my-4">
          <svg viewBox="0 0 800 260" className="w-full h-full overflow-visible" preserveAspectRatio="none">
            <path
              d="M 80 200 Q 220 180 260 150 T 410 110 T 560 80 T 700 45"
              fill="none"
              stroke="#F5A623"
              strokeWidth="4"
              strokeDasharray="8 10"
              strokeOpacity="0.65"
            />
          </svg>

          {zones.map((z) => {
            const isPast = z.level < currentLevel;
            const isCurrent = z.level === currentLevel;
            return (
              <Link
                key={z.level}
                to="/learn/week"
                style={{ left: z.x, top: z.y }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group"
              >
                <div
                  className={`rounded-full flex items-center justify-center transition ${
                    isCurrent
                      ? 'w-14 h-14 bg-[#F5A623] ring-4 ring-amber-300/50 animate-glow-pulse'
                      : isPast
                      ? 'w-10 h-10 bg-amber-400 shadow-lg'
                      : 'w-10 h-10 bg-indigo-900/80 border border-indigo-400/40 opacity-65'
                  }`}
                >
                  {isCurrent && <MapPin className="w-6 h-6 text-[#151B3B]" />}
                </div>
                <span className="mt-1.5 text-[11px] sm:text-xs font-bold text-center whitespace-nowrap bg-[#0E1330]/80 px-2 py-0.5 rounded-lg">
                  {z.name}
                </span>
                {isCurrent && (
                  <span className="text-[10px] font-bold text-amber-300">You are here</span>
                )}
              </Link>
            );
          })}

          {/* Primary Today CTA */}
          <div className="absolute left-1/2 bottom-2 -translate-x-1/2 text-center">
            {isTodayLocked ? (
              <div className="px-6 py-3 rounded-full bg-slate-700 text-slate-300 font-bold text-sm inline-flex items-center gap-2">
                <Lock className="w-4 h-4" /> Day {activeLearner.currentDay} opens on schedule
              </div>
            ) : (
              <Link
                to="/learn/week"
                className="inline-flex flex-col items-center justify-center px-10 py-3.5 min-h-[52px] rounded-full bg-[#F5A623] hover:bg-amber-300 text-[#151B3B] font-display font-bold text-2xl shadow-2xl transition hover:scale-105"
              >
                Today
              </Link>
            )}
            <div className="text-xs text-indigo-200 mt-1.5 font-medium">
              Day {activeLearner.currentDay} · about 12 minutes
            </div>
          </div>
        </div>

        {/* Next Live Class Footer Strip */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
          <div className="text-xs sm:text-sm text-indigo-100">
            {nextSession ? (
              <>
                <span className="font-semibold text-amber-300">Next live class:</span>{' '}
                {nextSession.lessonTitle} · {nextSession.startTimeUk} UK time with {nextSession.teacherName}
              </>
            ) : (
              'No classes today. Check My Classes for your next scheduled live class.'
            )}
          </div>
          {nextSession && (
            <Link
              to="/learn/classes"
              className="px-4 py-2 min-h-[40px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5"
            >
              <Video className="w-4 h-4" />
              {nextSession.status === 'live' ? 'Join class now' : 'View class'}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
