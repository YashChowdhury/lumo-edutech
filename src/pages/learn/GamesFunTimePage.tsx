import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Sparkles, HelpCircle, Activity } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';
import { LumiMascot } from '../../components/LumiMascot';
import { generateQuestionBatch } from '../../utils/abacusEngine';

const GAMES = [
  { id: 'lantern-train', name: 'Lantern Train' },
  { id: 'firefly-catch', name: 'Firefly Catch' },
  { id: 'bead-race', name: 'Bead Race' },
  { id: 'word-garden', name: 'Word Garden' },
];

const WORD_GARDEN_Q = [
  { prompt: 'Which word means "very happy and glowing"?', options: ['Radiant', 'Sleepy', 'Gloomy', 'Tiny'], answer: 'Radiant' },
  { prompt: 'Pick the feeling word for calming down:', options: ['Peaceful', 'Noisy', 'Rushed', 'Sharp'], answer: 'Peaceful' },
];

export const GamesFunTimePage: React.FC = () => {
  const { gameId } = useParams<{ gameId: string }>();
  const { activeLearner, apiAction } = useLumo();
  const [activeGame, setActiveGame] = useState(gameId || 'lantern-train');
  const [score, setScore] = useState(7);
  const [streak, setStreak] = useState(3);
  const [qIndex, setQIndex] = useState(0);
  const [timerSec, setTimerSec] = useState(21);
  const [questions] = useState(() => generateQuestionBatch({ digits: 1, rows: 4 }, 12));
  const [feedback, setFeedback] = useState('');

  // Fun time riddle
  const [riddleTimer, setRiddleTimer] = useState(117);
  const [showRiddleHint, setShowRiddleHint] = useState(false);
  const [showRiddleAnswer, setShowRiddleAnswer] = useState(false);

  // Move and play 1-min timer
  const [moveTimer, setMoveTimer] = useState(45);

  useEffect(() => {
    const t = setInterval(() => {
      setTimerSec((s) => s + 1);
      setRiddleTimer((s) => Math.max(0, s - 1));
      setMoveTimer((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const currentQ = questions[qIndex % questions.length];
  const currentWordQ = WORD_GARDEN_Q[qIndex % WORD_GARDEN_Q.length];

  const handlePickAnswer = async (val: number | string) => {
    const isCorrect =
      activeGame === 'word-garden' ? val === currentWordQ.answer : val === currentQ.answer;
    if (isCorrect) {
      setScore((s) => s + 1);
      setStreak((s) => s + 1);
      setFeedback('Glowing! +1');
      await apiAction('/api/attempts', 'POST', {
        learnerId: activeLearner.id,
        setId: `game-${activeGame}`,
        day: activeLearner.currentDay,
        week: activeLearner.currentWeek,
        questionText: activeGame === 'word-garden' ? currentWordQ.prompt : currentQ.expressionText,
        rows: currentQ.rows,
        expectedAnswer: currentQ.answer,
        givenAnswer: typeof val === 'number' ? val : 0,
        correct: true,
        retries: 0,
        timeSeconds: 5,
        mode: 'abacus',
      });
      setTimeout(() => {
        setFeedback('');
        setQIndex((i) => i + 1);
      }, 600);
    } else {
      setStreak(0);
      setFeedback('Oops — train kept moving! Try the next carriage.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-[#1C2452] border border-indigo-400/20 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/learn/week"
            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <h1 className="font-display text-xl sm:text-2xl font-bold">Games</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {GAMES.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveGame(g.id)}
              className={`px-4 py-2 min-h-[40px] rounded-full text-xs font-bold cursor-pointer ${
                activeGame === g.id ? 'bg-[#F5A623] text-[#151B3B]' : 'bg-[#111738] text-indigo-200'
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Main Game Canvas */}
        <div className="lg:col-span-8 rounded-3xl bg-[#111738] border border-indigo-400/20 p-6 flex flex-col justify-between min-h-[420px]">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="font-mono text-amber-300 text-base">
              0:{String(timerSec % 60).padStart(2, '0')}
            </span>
            <span className="text-indigo-200">
              Score {score} · {streak} in a row
            </span>
          </div>

          <div className="my-6 text-center space-y-4">
            <div className="inline-block bg-white text-[#151B3B] rounded-2xl px-8 py-4 shadow-xl font-display text-2xl sm:text-3xl font-bold">
              {activeGame === 'word-garden' ? currentWordQ.prompt : currentQ.expressionText}
            </div>
            <p className="text-xs text-indigo-200">
              {activeGame === 'lantern-train'
                ? 'Tap the lantern carriage with the answer before the train leaves!'
                : activeGame === 'firefly-catch'
                ? 'Tap the glowing firefly carrying the right answer!'
                : 'Tap the matching answer tile!'}
            </p>
            {feedback && (
              <div className="text-sm font-bold text-amber-300">{feedback}</div>
            )}
          </div>

          {/* Train / Game Carriages */}
          <div className="border-t-2 border-indigo-400/30 pt-4">
            <div className="flex flex-wrap items-end justify-center gap-3">
              {(activeGame === 'word-garden' ? currentWordQ.options : currentQ.options).map((opt) => (
                <button
                  key={String(opt)}
                  type="button"
                  onClick={() => handlePickAnswer(opt)}
                  className="min-w-[82px] min-h-[58px] px-4 py-3 rounded-2xl bg-[#F5A623] hover:bg-amber-300 text-[#151B3B] font-display font-bold text-xl shadow-lg transition hover:-translate-y-1 cursor-pointer"
                >
                  {opt}
                </button>
              ))}
              {activeGame === 'lantern-train' && (
                <div className="px-4 py-3 rounded-t-2xl rounded-b-lg bg-orange-600 text-white text-xs font-bold flex items-center gap-2 shadow-lg">
                  <LumiMascot size={28} animate={false} />
                  Lumi driving →
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Fun Time & Move and Play */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-3xl bg-white text-[#151B3B] p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-lg flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" /> Fun Time!
              </span>
              <span className="font-mono text-xs font-bold text-orange-600">
                {Math.floor(riddleTimer / 60)}:{String(riddleTimer % 60).padStart(2, '0')}
              </span>
            </div>
            <div className="text-xs font-semibold text-slate-500">🦉 Professor Hoot’s riddle</div>
            <p className="font-display font-bold text-base">What has a neck but no head?</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShowRiddleHint(true)}
                className="py-2 rounded-xl bg-[#151B3B] text-white text-xs font-bold cursor-pointer"
              >
                Show hint
              </button>
              <button
                type="button"
                onClick={() => setShowRiddleAnswer(true)}
                className="py-2 rounded-xl bg-[#F5A623] text-[#151B3B] text-xs font-bold cursor-pointer"
              >
                Show answer
              </button>
            </div>
            {showRiddleHint && (
              <p className="text-xs text-slate-600 bg-slate-100 p-2 rounded-lg">
                Hint: You can pour water out of it!
              </p>
            )}
            {showRiddleAnswer && (
              <p className="text-xs font-bold text-emerald-700 bg-emerald-50 p-2 rounded-lg">
                Answer: A bottle!
              </p>
            )}
          </div>

          <div className="rounded-3xl bg-[#1C2452] border border-indigo-400/20 p-5 space-y-2">
            <div className="flex items-center gap-2 font-display font-bold text-base text-white">
              <Activity className="w-4 h-4 text-amber-300" /> Move and Play
            </div>
            <p className="text-xs text-indigo-100 leading-relaxed">
              Stand up! Flap your arms like Lumi’s wings 5 times, then make an air-abacus: thumb up for 1, finger down for 5.
            </p>
            <div className="font-mono text-2xl font-bold text-amber-300 pt-1">
              0:{String(moveTimer).padStart(2, '0')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
