import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lightbulb, Volume2, Play, PenTool, Eraser, CheckCircle2 } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';
import { VirtualAbacus } from '../../components/VirtualAbacus';
import { LumiMascot } from '../../components/LumiMascot';
import { generateQuestionBatch, type GeneratedQuestion } from '../../utils/abacusEngine';

type PracticeMode = 'abacus' | 'mind' | 'flash' | 'listening';

export const PracticeAbacusPage: React.FC = () => {
  const { setId } = useParams<{ setId: string }>();
  const [searchParams] = useSearchParams();
  const { db, activeLearner, speakText, apiAction, trackEvent } = useLumo();

  const initialMode = (searchParams.get('mode') as PracticeMode) || 'abacus';
  const [mode, setMode] = useState<PracticeMode>(initialMode);
  const [rodCount, setRodCount] = useState(7);
  const [hideAbacus, setHideAbacus] = useState(initialMode === 'mind');
  const [showWhiteboard, setShowWhiteboard] = useState(false);
  const [showIntro, setShowIntro] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const profile = db.generatorProfiles[0];
  const seenRef = useRef<Set<string>>(new Set());
  const [questions, setQuestions] = useState<GeneratedQuestion[]>(() =>
    generateQuestionBatch({ digits: activeLearner.mathsLevel >= 3 ? 2 : 1, rows: 4 }, 15, seenRef.current)
  );

  // Pull server-validated, non-repeating questions (or Review Mistakes set)
  useEffect(() => {
    const endpoint = setId === 'review-mistakes' ? '/api/practice-sets/review' : '/api/practice-sets/next';
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ learnerId: activeLearner.id, count: 12 }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.questions?.length) {
          setQuestions(data.questions);
          setQIdx(0);
        }
      })
      .catch(() => {});
  }, [setId, activeLearner.id]);
  const [qIdx, setQIdx] = useState(0);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [typedInput, setTypedInput] = useState('');
  const [retries, setRetries] = useState(0);
  const [feedbackState, setFeedbackState] = useState<'idle' | 'correct' | 'retry' | 'missed'>('idle');
  const [sessionStats, setSessionStats] = useState({ attempted: 0, correct: 0, totalTime: 0, mistakes: 0 });
  const [flashRowIdx, setFlashRowIdx] = useState<number | null>(null);

  // Bead replay animation state
  const [replaying, setReplaying] = useState(false);
  const [replayStepIdx, setReplayStepIdx] = useState(0);

  const wbCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const wbDrawingRef = useRef(false);

  const currentQ = questions[qIdx];

  useEffect(() => {
    setHideAbacus(mode === 'mind');
  }, [mode]);

  useEffect(() => {
    const t = setInterval(() => {
      if (feedbackState === 'idle' || feedbackState === 'retry') {
        setSecondsElapsed((s) => s + 1);
      }
    }, 1000);
    return () => clearInterval(t);
  }, [feedbackState]);

  // Flash mode sequential row animation
  useEffect(() => {
    if (mode !== 'flash' || !currentQ) {
      setFlashRowIdx(null);
      return;
    }
    setFlashRowIdx(0);
    let idx = 0;
    const t = setInterval(() => {
      idx++;
      if (idx >= currentQ.rows.length) {
        clearInterval(t);
        setFlashRowIdx(null);
      } else {
        setFlashRowIdx(idx);
      }
    }, 950);
    return () => clearInterval(t);
  }, [mode, qIdx, currentQ]);

  // Listening mode read-aloud
  useEffect(() => {
    if (mode === 'listening' && currentQ) {
      speakText(currentQ.rows.map((r, i) => (i === 0 ? `${r}` : r > 0 ? `plus ${r}` : `minus ${Math.abs(r)}`)).join(', '));
    }
  }, [mode, qIdx, currentQ, speakText]);

  const clearWhiteboard = () => {
    const c = wbCanvasRef.current;
    if (!c) return;
    c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
  };

  const advanceQuestion = () => {
    clearWhiteboard();
    setShowHint(false);
    setTypedInput('');
    setRetries(0);
    setFeedbackState('idle');
    setSecondsElapsed(0);
    setReplaying(false);
    if (qIdx + 1 >= questions.length) {
      setQuestions((prev) => [
        ...prev,
        ...generateQuestionBatch({ digits: activeLearner.mathsLevel >= 3 ? 2 : 1, rows: 4 }, 10, seenRef.current),
      ]);
    }
    setQIdx((i) => i + 1);
  };

  const submitAnswer = async (val: number) => {
    if (!currentQ || feedbackState === 'correct' || feedbackState === 'missed') return;
    const isRight = val === currentQ.answer;
    trackEvent('learn.practice.answer_submitted');

    if (isRight) {
      setFeedbackState('correct');
      setSessionStats((s) => ({
        ...s,
        attempted: s.attempted + 1,
        correct: s.correct + 1,
        totalTime: s.totalTime + secondsElapsed,
      }));
      await apiAction('/api/attempts', 'POST', {
        learnerId: activeLearner.id,
        setId: 'set-abacus-theory',
        day: activeLearner.currentDay,
        week: activeLearner.currentWeek,
        questionText: currentQ.expressionText,
        rows: currentQ.rows,
        expectedAnswer: currentQ.answer,
        givenAnswer: val,
        correct: true,
        retries,
        timeSeconds: secondsElapsed,
        mode,
      });
      setTimeout(advanceQuestion, 900);
    } else if (retries === 0) {
      setRetries(1);
      setFeedbackState('retry');
    } else {
      setFeedbackState('missed');
      setSessionStats((s) => ({
        ...s,
        attempted: s.attempted + 1,
        totalTime: s.totalTime + secondsElapsed,
        mistakes: s.mistakes + 1,
      }));
      await apiAction('/api/attempts', 'POST', {
        learnerId: activeLearner.id,
        setId: 'set-abacus-theory',
        day: activeLearner.currentDay,
        week: activeLearner.currentWeek,
        questionText: currentQ.expressionText,
        rows: currentQ.rows,
        expectedAnswer: currentQ.answer,
        givenAnswer: val,
        correct: false,
        retries: 1,
        timeSeconds: secondsElapsed,
        mode,
        ruleMissed: currentQ.hint,
      });
    }
  };

  const startBeadReplay = () => {
    if (!currentQ) return;
    setHideAbacus(false);
    setReplaying(true);
    setReplayStepIdx(0);
    let step = 0;
    const t = setInterval(() => {
      step++;
      if (step >= currentQ.steps.length) {
        clearInterval(t);
      } else {
        setReplayStepIdx(step);
      }
    }, 1150);
  };

  const accuracyPct = sessionStats.attempted
    ? Math.round((sessionStats.correct / sessionStats.attempted) * 100)
    : 91;

  const avgTime = sessionStats.attempted
    ? (sessionStats.totalTime / sessionStats.attempted).toFixed(1)
    : '8.2';

  const useTypedInput = activeLearner.age >= 9;

  return (
    <div className="space-y-4">
      {/* Top Practice Bar */}
      <div className="rounded-3xl bg-[#1C2452] border border-indigo-400/20 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/learn/week"
            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <div>
            <h1 className="font-display text-lg sm:text-xl font-bold">
              Abacus Theory · Two-Digit Rows
            </h1>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {(['abacus', 'mind', 'flash', 'listening'] as PracticeMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`px-3 py-1 rounded-full text-xs font-bold capitalize cursor-pointer ${
                    mode === m ? 'bg-[#F5A623] text-[#151B3B]' : 'bg-[#111738] text-indigo-200 hover:bg-white/10'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowIntro((v) => !v)}
            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 text-amber-300" /> Watch 1-min intro
          </button>
          <div className="font-mono text-xl font-bold text-amber-300 bg-[#111738] px-3 py-1.5 rounded-xl">
            00:{String(secondsElapsed).padStart(2, '0')}
          </div>
        </div>
      </div>

      {showIntro && (
        <div className="rounded-2xl bg-amber-400/15 border border-amber-400/40 px-4 py-3 text-xs text-amber-100 flex items-center justify-between">
          <span>▶ 1-Minute Intro: “Picture the heaven bead (5) and earth beads (1s) clearly before moving!”</span>
          <button type="button" onClick={() => setShowIntro(false)} className="underline cursor-pointer">
            Close
          </button>
        </div>
      )}

      {/* Main Grid: Workspace + Side Card */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-9 space-y-4">
          {/* Question & Answer Row */}
          <div className="grid md:grid-cols-12 gap-4 items-stretch">
            <div className="md:col-span-4 bg-white text-[#151B3B] rounded-3xl p-5 flex flex-col items-center justify-center shadow-lg min-h-[170px]">
              {mode === 'flash' && flashRowIdx !== null ? (
                <div className="font-display text-4xl font-bold text-indigo-900 animate-pulse">
                  {currentQ.rows[flashRowIdx] >= 0 && flashRowIdx > 0
                    ? `+ ${currentQ.rows[flashRowIdx]}`
                    : currentQ.rows[flashRowIdx]}
                </div>
              ) : mode === 'listening' ? (
                <button
                  type="button"
                  onClick={() => speakText(currentQ.expressionText)}
                  className="flex flex-col items-center gap-2 text-indigo-900 cursor-pointer"
                >
                  <Volume2 className="w-10 h-10 text-amber-500" />
                  <span className="text-xs font-bold">Tap to hear sum again</span>
                </button>
              ) : (
                <div className="font-display text-2xl sm:text-3xl font-bold text-right leading-tight">
                  {currentQ?.rows.map((r, i) => (
                    <div key={i}>{i === 0 ? r : r >= 0 ? `+ ${r}` : `- ${Math.abs(r)}`}</div>
                  ))}
                </div>
              )}
            </div>

            <div className="md:col-span-8 bg-[#1C2452] rounded-3xl p-5 border border-indigo-400/20 flex flex-col justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-indigo-200">
                {useTypedInput ? 'Type your answer & press Enter' : 'Pick the answer'}
              </div>

              {useTypedInput ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (typedInput.trim()) submitAnswer(Number(typedInput));
                  }}
                  className="flex gap-3 my-3"
                >
                  <input
                    type="number"
                    value={typedInput}
                    onChange={(e) => setTypedInput(e.target.value)}
                    placeholder="Answer..."
                    className="flex-1 rounded-2xl bg-white text-[#151B3B] px-4 py-3 font-display text-2xl font-bold"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-2xl bg-[#F5A623] text-[#151B3B] font-bold text-base cursor-pointer"
                  >
                    Submit
                  </button>
                </form>
              ) : (
                <div className="grid grid-cols-2 gap-3 my-3">
                  {currentQ?.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => submitAnswer(opt)}
                      className="min-h-[52px] rounded-2xl bg-[#F5A623] hover:bg-amber-300 text-[#151B3B] font-display font-bold text-2xl shadow transition cursor-pointer"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {/* Tools Strip */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowWhiteboard((v) => !v)}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <PenTool className="w-3.5 h-3.5" /> Whiteboard
                </button>
                <button
                  type="button"
                  onClick={() => setHideAbacus((v) => !v)}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  {hideAbacus ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {hideAbacus ? 'Show abacus' : 'Hide abacus'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowHint(true)}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-300" /> Hint
                </button>
                <button
                  type="button"
                  onClick={() => speakText(currentQ.expressionText)}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Read aloud
                </button>
              </div>
            </div>
          </div>

          {showHint && (
            <div className="rounded-2xl bg-amber-400/20 border border-amber-300/40 px-4 py-2.5 text-xs text-amber-100">
              <strong>Hint:</strong> {currentQ.hint}
            </div>
          )}

          {/* Whiteboard Scratchpad */}
          {showWhiteboard && (
            <div className="rounded-2xl bg-white text-[#151B3B] p-3">
              <div className="flex items-center justify-between text-xs font-semibold mb-1">
                <span>Scratch Whiteboard (clears every question)</span>
                <button type="button" onClick={clearWhiteboard} className="text-rose-600 inline-flex items-center gap-1 cursor-pointer">
                  <Eraser className="w-3.5 h-3.5" /> Clear
                </button>
              </div>
              <canvas
                ref={wbCanvasRef}
                width={600}
                height={130}
                onPointerDown={(e) => {
                  const ctx = wbCanvasRef.current?.getContext('2d');
                  if (!ctx || !wbCanvasRef.current) return;
                  const r = wbCanvasRef.current.getBoundingClientRect();
                  wbDrawingRef.current = true;
                  ctx.beginPath();
                  ctx.moveTo(e.clientX - r.left, e.clientY - r.top);
                }}
                onPointerMove={(e) => {
                  if (!wbDrawingRef.current || !wbCanvasRef.current) return;
                  const ctx = wbCanvasRef.current.getContext('2d');
                  const r = wbCanvasRef.current.getBoundingClientRect();
                  if (!ctx) return;
                  ctx.lineWidth = 3;
                  ctx.strokeStyle = '#151B3B';
                  ctx.lineTo(e.clientX - r.left, e.clientY - r.top);
                  ctx.stroke();
                }}
                onPointerUp={() => { wbDrawingRef.current = false; }}
                className="w-full h-32 rounded-xl bg-amber-50 border border-slate-200 touch-none cursor-crosshair"
              />
            </div>
          )}

          {/* Abacus + Mim Feedback / Bead Replay */}
          <div className="grid md:grid-cols-12 gap-4 items-start">
            {!hideAbacus && (
              <div className="md:col-span-7">
                <VirtualAbacus
                  rodCount={rodCount}
                  onRodCountChange={setRodCount}
                  controlledValue={
                    replaying && currentQ ? currentQ.steps[replayStepIdx]?.runningTotal ?? 0 : null
                  }
                />
              </div>
            )}

            <div className={hideAbacus ? 'md:col-span-12' : 'md:col-span-5'}>
              <div className="rounded-3xl bg-white text-[#151B3B] p-5 shadow-xl space-y-3">
                {feedbackState === 'idle' && (
                  <div className="flex items-start gap-3">
                    <LumiMascot size={48} buddy={activeLearner.buddy} />
                    <div className="text-xs sm:text-sm">
                      <div className="font-bold">Move beads or picture them!</div>
                      <p className="text-slate-600 mt-1">
                        Rule focus: {profile?.targetRule || 'Big friends +7, +8, +9'}.
                      </p>
                    </div>
                  </div>
                )}

                {feedbackState === 'correct' && (
                  <div className="text-emerald-700 space-y-1">
                    <div className="inline-flex items-center gap-1.5 font-display text-xl font-bold">
                      <CheckCircle2 className="w-6 h-6" /> Glowing!
                    </div>
                    <p className="text-xs">Answered in {secondsElapsed}s · +1 Glow</p>
                  </div>
                )}

                {feedbackState === 'retry' && (
                  <div className="space-y-2">
                    <div className="font-display text-lg font-bold text-amber-700">
                      Mim says: “Nearly! Try once more.”
                    </div>
                    <p className="text-xs text-slate-600">
                      Check the ones rod carefully. One retry left before bead replay.
                    </p>
                  </div>
                )}

                {feedbackState === 'missed' && (
                  <div className="space-y-3">
                    <div className="font-display text-lg font-bold text-[#151B3B]">
                      Nearly! Let’s look again.
                    </div>
                    <p className="text-xs text-slate-600">
                      Answer is <strong>{currentQ.answer}</strong>. {currentQ.hint}
                    </p>
                    <button
                      type="button"
                      onClick={startBeadReplay}
                      className="w-full py-2.5 rounded-xl bg-[#151B3B] text-white font-bold text-xs cursor-pointer"
                    >
                      Watch the bead replay
                    </button>
                    {replaying && currentQ.steps[replayStepIdx] && (
                      <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
                        Step {replayStepIdx + 1}/{currentQ.steps.length}:{' '}
                        <strong>{currentQ.steps[replayStepIdx].ruleExplanation}</strong> (Total:{' '}
                        {currentQ.steps[replayStepIdx].runningTotal})
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={advanceQuestion}
                      className="w-full py-2.5 rounded-xl bg-[#F5A623] text-[#151B3B] font-bold text-xs cursor-pointer"
                    >
                      Next question →
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side Progress Card */}
        <div className="lg:col-span-3 bg-white text-[#151B3B] rounded-3xl p-5 shadow-xl space-y-4">
          <div className="text-center border-b border-slate-100 pb-4">
            <LumiMascot size={64} buddy={activeLearner.buddy} className="mx-auto" />
            <div className="font-display text-xl font-bold mt-2">{activeLearner.firstName}</div>
            <div className="text-xs text-slate-500">
              Lumo ID {activeLearner.lumoId} · L{activeLearner.mathsLevel} · Week {activeLearner.currentWeek} · Day{' '}
              {activeLearner.currentDay}
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Today</span>
                <span>{22 + sessionStats.attempted} / 40</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-amber-400"
                  style={{ width: `${Math.min(100, ((22 + sessionStats.attempted) / 40) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Abacus Theory</span>
                <span>{10 + sessionStats.attempted} / 15</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-emerald-500"
                  style={{ width: `${Math.min(100, ((10 + sessionStats.attempted) / 15) * 100)}%` }}
                />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Accuracy</span>
                <span className="font-bold">{accuracyPct}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Average time</span>
                <span className="font-bold">{avgTime} s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Review Mistakes</span>
                <span className="font-bold text-rose-600">{3 + sessionStats.mistakes}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
