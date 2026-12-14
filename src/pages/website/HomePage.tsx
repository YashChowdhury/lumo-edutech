import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Sparkles, Star, ShieldCheck, PlayCircle } from 'lucide-react';
import { LumiMascot } from '../../components/LumiMascot';
import { useLumo } from '../../context/LumoContext';

const TRY_QUESTIONS = [
  { prompt: '3 + 4 = ?', options: [6, 7, 8], answer: 7 },
  { prompt: '9 - 5 + 4 = ?', options: [7, 8, 9], answer: 8 },
  { prompt: '12 + 8 - 5 = ?', options: [14, 15, 16], answer: 15 },
];

const LUMO_STEPS = [
  { num: 1, title: 'One story, two skills', desc: 'Every lesson builds a language skill and a feelings skill.' },
  { num: 2, title: 'Name it to tame it', desc: 'Guided emotional check-ins calm nerves before tricky problems.' },
  { num: 3, title: 'Small steps daily', desc: '12-minute Glowwood practice keeps momentum joyful.' },
  { num: 4, title: 'Practise for real', desc: 'Abacus, Mind, Flash, and Listening modes adapt to each child.' },
  { num: 5, title: 'Show the growth', desc: 'Live weekly Glow Reports & end-of-term portfolios.' },
  { num: 6, title: 'Bring the family in', desc: 'Parent Bridge prompts turn dinner-table chats into learning.' },
];

export const HomePage: React.FC = () => {
  const { trackEvent, activeLearner } = useLumo();
  const [tryIdx, setTryIdx] = useState(0);
  const [tryFeedback, setTryFeedback] = useState<'idle' | 'right' | 'wrong' | 'done'>('idle');

  const currentQ = TRY_QUESTIONS[tryIdx];

  const handleTryAnswer = (choice: number) => {
    trackEvent('web.home.try_it_answered');
    if (choice === currentQ.answer) {
      if (tryIdx + 1 >= TRY_QUESTIONS.length) {
        setTryFeedback('done');
      } else {
        setTryFeedback('right');
        setTimeout(() => {
          setTryIdx((i) => i + 1);
          setTryFeedback('idle');
        }, 650);
      }
    } else {
      setTryFeedback('wrong');
    }
  };

  return (
    <div className="pb-12">
      {/* Hero Banner */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        <div className="rounded-3xl bg-[#151B3B] text-white p-6 sm:p-10 md:p-12 shadow-2xl relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-amber-400/10 blur-2xl pointer-events-none" />
          <div className="grid md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                Live Online · Ages 5–18 · UK Curriculum Aligned
              </span>
              <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
                Where learning lights up
              </h1>
              <p className="text-indigo-100/90 text-base sm:text-lg max-w-xl">
                Live English + EQ and Mental Maths classes for ages 5–18, with daily games in the glowing world of Glowwood.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/trial"
                  onClick={() => trackEvent('web.home.book_trial_clicked')}
                  className="px-6 py-3.5 rounded-2xl bg-[#F5A623] hover:bg-amber-400 text-[#151B3B] font-bold text-base shadow-lg transition inline-flex items-center gap-2"
                >
                  Book a free trial
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/placement"
                  className="text-sm sm:text-base font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-4"
                >
                  Take the 2-minute placement quiz
                </Link>
              </div>
            </div>

            {/* Lumi Hero Animation Card */}
            <div className="md:col-span-5">
              <div className="rounded-3xl bg-[#1E2654] border border-indigo-400/20 p-6 flex flex-col items-center justify-center text-center min-h-[240px] relative">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-300 absolute top-6 left-8 animate-firefly" />
                <div className="w-2 h-2 rounded-full bg-sky-300 absolute bottom-8 right-10 animate-firefly" />
                <LumiMascot size={120} animate={!activeLearner.settings.reduceMotion} mood="cheering" />
                <p className="mt-3 text-sm font-medium text-indigo-100">
                  Meet Lumi! Your child’s Glowwood guide for calm, confident thinking.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Course Cards + Interactive Try It Now */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-8">
        <div className="grid md:grid-cols-3 gap-5">
          {/* English + EQ Card */}
          <div className="bg-white rounded-3xl p-6 border border-amber-900/10 shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                Years 1–13
              </span>
              <h2 className="font-display text-2xl font-bold mt-3 text-[#151B3B]">English + EQ</h2>
              <p className="text-sm text-slate-600 mt-2">
                Every lesson builds a language skill and a feelings skill — from phonics & storytelling to persuasive writing and self-regulation.
              </p>
            </div>
            <Link
              to="/courses/english-eq"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#151B3B] hover:text-amber-600 underline underline-offset-4"
            >
              See the course <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Mental Maths Card */}
          <div className="bg-white rounded-3xl p-6 border border-amber-900/10 shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
                Ages 5–14
              </span>
              <h2 className="font-display text-2xl font-bold mt-3 text-[#151B3B]">Mental Maths</h2>
              <p className="text-sm text-slate-600 mt-2">
                From first beads on a virtual Soroban abacus to mental square roots — boosting speed, memory, and calm focus under timers.
              </p>
            </div>
            <Link
              to="/courses/mental-maths"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#151B3B] hover:text-amber-600 underline underline-offset-4"
            >
              See the course <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Try It Now 3-question playable sample */}
          <div className="bg-[#151B3B] text-white rounded-3xl p-6 shadow-lg flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Try it now
                </span>
                <span className="text-xs text-indigo-200">
                  {tryFeedback === 'done' ? '3 / 3' : `${tryIdx + 1} / ${TRY_QUESTIONS.length}`} · No sign-up
                </span>
              </div>

              {tryFeedback === 'done' ? (
                <div className="mt-4 space-y-3">
                  <div className="inline-flex items-center gap-2 text-emerald-300 font-bold text-lg">
                    <CheckCircle2 className="w-5 h-5" /> Glowing! 3 out of 3!
                  </div>
                  <p className="text-sm text-indigo-100">
                    Ready to see how Lumi teaches bead visualisation live?
                  </p>
                  <Link
                    to="/trial"
                    className="block w-full text-center py-2.5 rounded-xl bg-[#F5A623] text-[#151B3B] font-bold text-sm"
                  >
                    Book a free trial
                  </Link>
                </div>
              ) : (
                <>
                  <div className="font-display text-3xl font-bold text-amber-300 mt-3">
                    {currentQ.prompt}
                  </div>
                  <div className="grid grid-cols-3 gap-2.5 mt-4">
                    {currentQ.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleTryAnswer(opt)}
                        className="py-2.5 rounded-xl bg-white text-[#151B3B] font-bold text-lg hover:bg-amber-300 transition cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  <div className="h-5 mt-2 text-xs">
                    {tryFeedback === 'right' && <span className="text-emerald-300 font-semibold">Glowing! Next up...</span>}
                    {tryFeedback === 'wrong' && <span className="text-amber-300">Nearly! Try another number.</span>}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Lumo Method + Reviews + Pricing */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 mt-8">
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-amber-900/10 shadow-sm">
            <h2 className="font-display text-xl font-bold text-[#151B3B]">The Lumo Method, in 6 steps</h2>
            <div className="grid sm:grid-cols-2 gap-3.5 mt-4">
              {LUMO_STEPS.map((s) => (
                <div key={s.num} className="p-3 rounded-2xl bg-[#FAF6EE] border border-amber-900/5">
                  <div className="text-xs font-bold text-amber-700">
                    {s.num} · {s.title}
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div id="reviews" className="lg:col-span-4 bg-white rounded-3xl p-6 border border-amber-900/10 shadow-sm flex flex-col justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-[#151B3B]">Parents say</h2>
              <div className="flex gap-1 text-amber-400 mt-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <blockquote className="text-sm text-slate-700 mt-3 italic leading-relaxed">
                “Aarav used to freeze when timed sums popped up. Three months with Ms Okafor and Lumi, he calculates 4-row two-digit sums in his head and reminds me to breathe calmly!”
              </blockquote>
              <p className="text-xs font-semibold text-slate-500 mt-3">
                — Priya S., parent in Leicester (published with permission)
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-emerald-700 font-medium">
              <ShieldCheck className="w-4 h-4" />
              DBS-checked teachers · UK safeguarding standard
            </div>
          </div>

          <div id="pricing" className="lg:col-span-3 bg-white rounded-3xl p-6 border border-amber-900/10 shadow-sm flex flex-col justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-[#151B3B]">Simple pricing</h2>
              <div className="mt-3">
                <span className="font-display text-3xl font-bold text-[#151B3B]">£79</span>
                <span className="text-sm text-slate-500"> / month</span>
              </div>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Weekly live class + daily Glowwood app
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> 15% sibling & second-course discount
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Pause anytime · No card for free trial
                </li>
              </ul>
            </div>
            <Link
              to="/trial"
              className="mt-5 w-full text-center py-2.5 rounded-xl bg-[#151B3B] hover:bg-indigo-900 text-white font-bold text-sm transition"
            >
              Start 1-week free trial
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Demo Banner */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-8">
        <div className="rounded-2xl bg-amber-100/80 border border-amber-300 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <PlayCircle className="w-6 h-6 text-amber-700 shrink-0" />
            <div className="text-sm">
              <span className="font-bold text-[#151B3B]">Want to preview the interactive child & staff portals right away?</span>{' '}
              <span className="text-slate-700">Jump into Lumo Learn, Parent Area, Crew, or HQ anytime.</span>
            </div>
          </div>
          <Link
            to="/signin"
            className="px-4 py-2 rounded-xl bg-[#151B3B] text-white text-xs font-bold hover:bg-indigo-900"
          >
            Open Role Explorer
          </Link>
        </div>
      </section>
    </div>
  );
};
