import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { LumiMascot } from '../../components/LumiMascot';

const QUIZ_STEPS = [
  {
    q: 'How old is your child?',
    options: [
      { label: 'Ages 5–6 (Year 1)', score: 1, year: 'Year 1 (age 5-6)' },
      { label: 'Ages 7–8 (Year 2–3)', score: 2, year: 'Year 3 (age 7-8)' },
      { label: 'Ages 9–11 (Year 4–6)', score: 3, year: 'Year 5 (age 9-10)' },
      { label: 'Ages 12–18 (KS3+)', score: 4, year: 'Year 7+ (age 11+)' },
    ],
  },
  {
    q: 'Which course excites you most?',
    options: [
      { label: 'Mental Maths (Abacus)', score: 0, course: 'mental-maths' as const },
      { label: 'English + EQ', score: 0, course: 'english-eq' as const },
    ],
  },
  {
    q: 'Quick check: 14 + 9 - 5 = ?',
    options: [
      { label: '16', score: 0 },
      { label: '18', score: 2 },
      { label: '20', score: 0 },
      { label: 'Not sure yet', score: 0 },
    ],
  },
];

export const PlacementQuizPage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [ageYear, setAgeYear] = useState('Year 3 (age 7-8)');
  const [course, setCourse] = useState<'mental-maths' | 'english-eq'>('mental-maths');
  const [totalScore, setTotalScore] = useState(0);
  const [done, setDone] = useState(false);

  const handleSelect = (opt: any) => {
    if (opt.year) setAgeYear(opt.year);
    if (opt.course) setCourse(opt.course);
    setTotalScore((s) => s + (opt.score || 0));

    if (step + 1 >= QUIZ_STEPS.length) {
      setDone(true);
    } else {
      setStep((s) => s + 1);
    }
  };

  const suggestedLevel =
    course === 'english-eq'
      ? ageYear.split(' ')[0] + ' ' + ageYear.split(' ')[1]
      : totalScore >= 5
      ? 'Level 3 · Mind Abacus'
      : totalScore >= 3
      ? 'Level 2 · Big Friends'
      : 'Level 1 · First Beads';

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="bg-[#151B3B] text-white rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <LumiMascot size={52} />
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
              2-Minute Placement Quiz
            </span>
            <h1 className="font-display text-2xl font-bold">Find the right starting level</h1>
          </div>
        </div>

        {!done ? (
          <div className="space-y-4">
            <div className="text-xs text-indigo-200">
              Question {step + 1} of {QUIZ_STEPS.length}
            </div>
            <h2 className="font-display text-xl font-semibold text-amber-200">
              {QUIZ_STEPS[step].q}
            </h2>
            <div className="grid gap-3 pt-2">
              {QUIZ_STEPS[step].options.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => handleSelect(opt)}
                  className="w-full text-left px-4 py-3.5 rounded-2xl bg-white/10 hover:bg-amber-400 hover:text-[#151B3B] font-semibold text-sm transition cursor-pointer"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-[#1E2654] rounded-2xl p-6 border border-amber-400/40 space-y-4">
            <div className="inline-flex items-center gap-2 text-amber-300 text-xs font-bold uppercase">
              <Sparkles className="w-4 h-4" /> Suggested Starting Level
            </div>
            <div className="font-display text-3xl font-bold text-white">{suggestedLevel}</div>
            <p className="text-sm text-indigo-100">
              Great match for {ageYear} in {course === 'mental-maths' ? 'Mental Maths' : 'English + EQ'}. We’ll pre-fill this in your free trial booking!
            </p>
            <button
              type="button"
              onClick={() =>
                navigate(
                  `/trial?course=${course}&year=${encodeURIComponent(ageYear)}&level=${encodeURIComponent(
                    suggestedLevel
                  )}`
                )
              }
              className="w-full py-3.5 rounded-xl bg-[#F5A623] hover:bg-amber-400 text-[#151B3B] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              Book free trial with this level
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
