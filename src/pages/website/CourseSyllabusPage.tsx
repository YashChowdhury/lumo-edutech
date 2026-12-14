import React, { useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ChevronDown, ChevronUp, Play, Captions, CheckCircle2, BookOpen } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';
import type { CourseType } from '../../types/lumo';

export const CourseSyllabusPage: React.FC = () => {
  const { courseSlug } = useParams<{ courseSlug?: string }>();
  const location = useLocation();
  const { db, utmParams } = useLumo();

  const isLanding = location.pathname.includes('online-abacus-classes-uk') || Boolean(utmParams.campaign);
  const initialCourse: CourseType =
    courseSlug === 'english-eq' ? 'english-eq' : 'mental-maths';
  const [selectedCourse, setSelectedCourse] = useState<CourseType>(initialCourse);
  const [openLevelIds, setOpenLevelIds] = useState<Record<string, boolean>>({ 'syl-mm-1': true, 'syl-eng-1': true });
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);

  const levels = useMemo(
    () => db.syllabus.filter((l) => l.course === selectedCourse),
    [db.syllabus, selectedCourse]
  );

  const toggleLevel = (id: string) => {
    setOpenLevelIds((prev) => {
      // On narrow mobile screens keep only one open at a time (per spec)
      if (typeof window !== 'undefined' && window.innerWidth < 768) {
        return { [id]: !prev[id] };
      }
      return { ...prev, [id]: !prev[id] };
    });
  };

  const courseMeta =
    selectedCourse === 'mental-maths'
      ? {
          title: 'Mental Maths',
          desc: 'For ages 5–14. Children learn on a physical or virtual Soroban abacus, then picture it in their minds to calculate fast and with confidence.',
          chips: ['8 levels', '48 lessons a level', 'Live classes + daily practice'],
          outcomes: [
            'Add and subtract in their head at speed',
            'Know every table to 12 × 12',
            'Stay calm under a timer',
          ],
          captionText:
            'Ms Okafor: "Picture the heaven bead coming down for 5, and two earth beads rising for +2 — that makes 7!"',
        }
      : {
          title: 'English + EQ',
          desc: 'For Years 1–13. Every lesson pairs UK curriculum reading, grammar, and expressive writing with Emotional Intelligence skills.',
          chips: ['Years 1–13', '48 lessons a year', 'Live classes + Feelings Lab'],
          outcomes: [
            'Write clear, expressive sentences and stories',
            'Name feelings and regulate nerves under pressure',
            'Speak and listen with confidence in small groups',
          ],
          captionText:
            'Ms Ade: "Before we write Lumi’s story, let’s name how Lumi feels and pick one vivid feeling word!"',
        };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-12 space-y-6">
      {/* Campaign Banner */}
      {isLanding && (
        <div className="rounded-2xl bg-amber-400 text-[#151B3B] px-4 py-2.5 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2">
          <span>
            UK Online Abacus Campaign · Special 1-Week Free Trial + Glowwood Access
          </span>
          <Link to="/trial" className="underline">
            Claim free trial →
          </Link>
        </div>
      )}

      {/* Course Header + Video Demo */}
      <div className="grid lg:grid-cols-12 gap-6 bg-white rounded-3xl p-6 sm:p-8 border border-amber-900/10 shadow-sm">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
              Published Curriculum · Synced with Content Studio
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#151B3B]">
            {courseMeta.title}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base">{courseMeta.desc}</p>

          <div className="flex flex-wrap gap-2">
            {courseMeta.chips.map((chip) => (
              <span
                key={chip}
                className="px-3 py-1 rounded-full bg-[#FAF6EE] border border-amber-900/15 text-xs font-semibold text-[#151B3B]"
              >
                {chip}
              </span>
            ))}
          </div>

          <div className="pt-2">
            <h2 className="text-sm font-bold text-[#151B3B]">What your child will be able to do</h2>
            <ul className="mt-2 space-y-1.5">
              {courseMeta.outcomes.map((o) => (
                <li key={o} className="flex items-center gap-2 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  {o}
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to={`/trial?course=${selectedCourse}`}
              className="px-5 py-2.5 rounded-xl bg-[#F5A623] hover:bg-amber-400 text-[#151B3B] font-bold text-sm"
            >
              Book a free {courseMeta.title} trial
            </Link>
            <Link
              to="/placement"
              className="px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-sm font-semibold"
            >
              Take placement quiz
            </Link>
          </div>
        </div>

        {/* Sample Lesson Video */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div className="rounded-2xl bg-[#151B3B] text-white p-5 flex flex-col justify-between min-h-[240px] relative overflow-hidden">
            <div className="flex items-center justify-between text-xs text-indigo-200">
              <span>Sample lesson video (2 min)</span>
              <button
                type="button"
                onClick={() => setCaptionsOn((v) => !v)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] cursor-pointer ${
                  captionsOn ? 'bg-amber-400 text-[#151B3B] border-amber-400 font-bold' : 'border-white/20 text-indigo-100'
                }`}
              >
                <Captions className="w-3.5 h-3.5" />
                CC {captionsOn ? 'On' : 'Off'}
              </button>
            </div>

            <div className="my-auto flex flex-col items-center text-center py-4">
              {!videoPlaying ? (
                <button
                  type="button"
                  onClick={() => setVideoPlaying(true)}
                  className="w-16 h-16 rounded-full bg-[#F5A623] hover:bg-amber-400 text-[#151B3B] flex items-center justify-center shadow-xl transition hover:scale-105 cursor-pointer"
                  aria-label="Play sample lesson video"
                >
                  <Play className="w-7 h-7 fill-current ml-0.5" />
                </button>
              ) : (
                <div className="space-y-3 w-full">
                  <div className="h-24 rounded-xl bg-[#1E2654] border border-amber-400/30 flex items-center justify-center px-4 text-sm text-amber-200 font-medium">
                    ▶ Live Class Clip Playing — Interactive Abacus & Story Board
                  </div>
                  <button
                    type="button"
                    onClick={() => setVideoPlaying(false)}
                    className="text-xs text-indigo-300 underline cursor-pointer"
                  >
                    Pause preview
                  </button>
                </div>
              )}
            </div>

            {captionsOn && (
              <div className="rounded-xl bg-black/50 px-3 py-2 text-xs text-amber-100">
                {courseMeta.captionText}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Syllabus Section with Live Switch */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-900/10 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#151B3B]">Syllabus</h2>
            <p className="text-xs text-slate-500">
              Switch courses without reloading — reads directly from published Content Studio levels.
            </p>
          </div>
          <div className="inline-flex rounded-full bg-[#FAF6EE] p-1 border border-amber-900/10">
            <button
              type="button"
              onClick={() => setSelectedCourse('english-eq')}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                selectedCourse === 'english-eq'
                  ? 'bg-[#151B3B] text-white'
                  : 'text-slate-700 hover:text-[#151B3B]'
              }`}
            >
              English + EQ
            </button>
            <button
              type="button"
              onClick={() => setSelectedCourse('mental-maths')}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                selectedCourse === 'mental-maths'
                  ? 'bg-[#151B3B] text-white'
                  : 'text-slate-700 hover:text-[#151B3B]'
              }`}
            >
              Mental Maths
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {levels.map((lvl) => {
            const isOpen = !!openLevelIds[lvl.id];
            return (
              <div
                key={lvl.id}
                className="rounded-2xl border border-slate-200 overflow-hidden bg-[#FFFDF9]"
              >
                <button
                  type="button"
                  onClick={() => toggleLevel(lvl.id)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-amber-50/50 cursor-pointer"
                >
                  <div>
                    <span className="font-display font-bold text-base sm:text-lg text-[#151B3B]">
                      {lvl.title}
                    </span>
                    <span className="ml-2 text-xs sm:text-sm text-slate-500">· {lvl.subtitle}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700">
                    {isOpen ? 'Close' : 'Open'}
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 border-t border-slate-100 grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {lvl.units.map((u) => (
                      <div
                        key={u.code}
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200/80 text-xs sm:text-sm text-slate-700 flex items-center gap-2"
                      >
                        <span className="font-bold text-amber-700">{u.code}</span>
                        <span>{u.title}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Parents' Hub Strip */}
      <div className="rounded-2xl bg-[#151B3B] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BookOpen className="w-5 h-5 text-amber-300 shrink-0" />
          <div className="text-sm">
            <span className="font-bold text-amber-300">Parents’ hub:</span>{' '}
            <span className="text-indigo-100">
              Why picturing an abacus helps working memory · 5 calm-down games for test week
            </span>
          </div>
        </div>
        <Link to="/trial" className="text-xs font-bold text-amber-300 hover:underline">
          Book a free trial →
        </Link>
      </div>
    </div>
  );
};
