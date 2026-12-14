import React, { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Volume2, Captions, Mic, PenTool, Type, CheckCircle2, Send, Save, Eraser } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';

const BLOCKS = [
  { id: 'feel', name: 'Feel', min: 5, status: 'done' },
  { id: 'learn', name: 'Learn', min: 10, status: 'done' },
  { id: 'practise', name: 'Practise', min: 15, status: 'done' },
  { id: 'move', name: 'Move', min: 5, status: 'done' },
  { id: 'create', name: 'Create', min: 10, status: 'now' },
  { id: 'reflect', name: 'Reflect', min: 5, status: 'next' },
];

export const LessonPlayerPage: React.FC = () => {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { activeLearner, speakText, apiAction } = useLumo();
  const [activeBlock, setActiveBlock] = useState('create');
  const [captionsOn, setCaptionsOn] = useState(true);
  const [toolTab, setToolTab] = useState<'type' | 'draw' | 'voice'>('draw');
  const [sentence, setSentence] = useState('Lumi is sad becos her glow is dim.');
  const [checklist, setChecklist] = useState({
    capitalLetter: true,
    fullStop: true,
    feelingWord: false,
  });
  const [recording, setRecording] = useState(false);
  const [voiceSaved, setVoiceSaved] = useState(false);
  const [reflectionFeeling, setReflectionFeeling] = useState('Proud');
  const [reflectionNote, setReflectionNote] = useState('');
  const [feelingsChoice, setFeelingsChoice] = useState<string | null>(null);
  const [submittedState, setSubmittedState] = useState<'idle' | 'draft' | 'sent'>('idle');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#151B3B';
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const endDraw = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleSubmit = async (status: 'draft' | 'to_review') => {
    const drawingDataUrl = canvasRef.current?.toDataURL('image/png');
    await apiAction('/api/submissions', 'POST', {
      learnerId: activeLearner.id,
      learnerName: `${activeLearner.firstName} ${activeLearner.lastName[0] || ''}.`,
      lessonId: lessonId || 'EQE-L1-Y01-T1-U1-D4',
      lessonTitle: 'Sounds and Feelings · Create',
      sentence,
      drawingDataUrl,
      voiceNoteLabel: voiceSaved ? 'Voice recording (14s)' : undefined,
      checklist,
      reflectionFeeling,
      reflectionNote,
      status,
    });
    setSubmittedState(status === 'to_review' ? 'sent' : 'draft');
  };

  const instructionText = "Draw Lumi's face. Then write one sentence: how does Lumi feel, and why?";

  return (
    <div className="space-y-4">
      {/* Header + Block Bar */}
      <div className="rounded-3xl bg-[#1C2452] border border-indigo-400/20 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Link
              to="/learn/week"
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </Link>
            <h1 className="font-display text-lg sm:text-2xl font-bold">
              Sounds and Feelings · Day 4: Create
            </h1>
          </div>
          <span className="text-xs font-mono text-indigo-200">{lessonId || 'EQE-L1-Y01-T1-U1-D4'}</span>
        </div>

        {/* Timed Block Bar (50 min total) */}
        <div className="grid grid-cols-6 gap-1.5">
          {BLOCKS.map((b) => {
            const isNow = activeBlock === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setActiveBlock(b.id)}
                className={`p-2 rounded-xl text-left transition cursor-pointer ${
                  isNow
                    ? 'bg-[#F5A623] text-[#151B3B] font-bold'
                    : b.status === 'done'
                    ? 'bg-emerald-700/80 text-white'
                    : 'bg-[#111738] text-indigo-200'
                }`}
              >
                <div className="text-xs font-bold">{b.name}</div>
                <div className="text-[10px] opacity-85">{b.min} min</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Workspace + Right EQ Sidebar */}
      <div className="grid lg:grid-cols-12 gap-5">
        {/* Main Light Canvas Card */}
        <div className="lg:col-span-8 bg-[#FFFDF8] text-[#151B3B] rounded-3xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speakText(instructionText)}
                className="px-3 py-2 min-h-[40px] rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" /> Read aloud
              </button>
              <button
                type="button"
                onClick={() => setCaptionsOn((v) => !v)}
                className={`px-3 py-2 min-h-[40px] rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  captionsOn ? 'bg-amber-100 text-amber-900' : 'bg-slate-100 text-slate-600'
                }`}
              >
                <Captions className="w-4 h-4" /> Captions {captionsOn ? 'on' : 'off'}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {[
                { id: 'type', label: 'Type', icon: Type },
                { id: 'draw', label: 'Draw', icon: PenTool },
                { id: 'voice', label: 'Record voice', icon: Mic },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setToolTab(t.id as any)}
                    className={`px-3 py-2 min-h-[40px] rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                      toolTab === t.id ? 'bg-[#151B3B] text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" /> {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold">Make a feelings card for Lumi</h2>
            {captionsOn && <p className="text-sm text-slate-600 mt-0.5">{instructionText}</p>}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {/* Drawing Space */}
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-2 flex flex-col">
              <div className="flex items-center justify-between px-2 py-1 text-xs text-slate-500">
                <span>Drawing space (draw with mouse or finger)</span>
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="inline-flex items-center gap-1 text-rose-600 font-semibold cursor-pointer"
                >
                  <Eraser className="w-3.5 h-3.5" /> Clear
                </button>
              </div>
              <canvas
                ref={canvasRef}
                width={320}
                height={240}
                onPointerDown={startDraw}
                onPointerMove={moveDraw}
                onPointerUp={endDraw}
                onPointerLeave={endDraw}
                className="w-full h-56 rounded-xl bg-amber-50/40 touch-none cursor-crosshair"
              />
            </div>

            {/* Sentence + Voice + Checklist */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">My sentence</label>
                <textarea
                  rows={4}
                  value={sentence}
                  onChange={(e) => setSentence(e.target.value)}
                  className="w-full rounded-2xl border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              {toolTab === 'voice' && (
                <div className="rounded-xl bg-indigo-50 p-3 flex items-center justify-between text-xs">
                  <span>{recording ? 'Recording voice note (max 2 min)...' : voiceSaved ? '✓ Voice note attached (14s)' : 'Record a quick voice reading'}</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (recording) {
                        setRecording(false);
                        setVoiceSaved(true);
                      } else {
                        setRecording(true);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                      recording ? 'bg-rose-600 text-white' : 'bg-[#151B3B] text-white'
                    }`}
                  >
                    {recording ? 'Stop' : 'Record'}
                  </button>
                </div>
              )}

              <div>
                <div className="text-xs font-bold text-slate-600 mb-1.5">My checklist</div>
                <div className="space-y-1.5 text-xs">
                  {[
                    { key: 'capitalLetter', label: 'Capital letter at the start' },
                    { key: 'fullStop', label: 'Full stop at the end' },
                    { key: 'feelingWord', label: 'A feeling word' },
                  ].map((item) => (
                    <label key={item.key} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checklist[item.key as keyof typeof checklist]}
                        onChange={(e) =>
                          setChecklist((c) => ({ ...c, [item.key]: e.target.checked }))
                        }
                        className="rounded border-slate-300 w-4 h-4 accent-indigo-700"
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleSubmit('to_review')}
                  className="px-5 py-3 min-h-[44px] rounded-xl bg-[#F5A623] hover:bg-amber-400 text-[#151B3B] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" /> Send to my teacher
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmit('draft')}
                  className="px-4 py-3 min-h-[44px] rounded-xl border border-slate-300 hover:bg-slate-50 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" /> Save for later
                </button>
              </div>

              {submittedState === 'sent' && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Sent to your teacher’s review queue! +15 Glow earned.
                </div>
              )}
              {submittedState === 'draft' && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                  Draft saved on your device & server.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Reflect + Feelings Lab */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-3xl bg-[#1C2452] border border-indigo-400/20 p-5 space-y-3">
            <h3 className="font-display font-bold text-lg">Next: Reflect</h3>
            <p className="text-xs text-indigo-200">How did I feel?</p>
            <div className="grid grid-cols-4 gap-2">
              {['Happy', 'Proud', 'Okay', 'Stuck'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setReflectionFeeling(f)}
                  className={`py-2.5 min-h-[44px] rounded-xl text-xs font-bold transition cursor-pointer ${
                    reflectionFeeling === f
                      ? 'bg-amber-400 text-[#151B3B]'
                      : 'bg-white text-[#151B3B]/80 hover:bg-amber-100'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="What did I learn? (optional note)"
              value={reflectionNote}
              onChange={(e) => setReflectionNote(e.target.value)}
              className="w-full rounded-xl bg-[#111738] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-indigo-300"
            />
          </div>

          <div className="rounded-3xl bg-[#1C2452] border border-indigo-400/20 p-5 space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Feelings Lab · EQ Scenario
            </span>
            <p className="text-sm text-indigo-100">
              Mim’s friend took the last swing. What could Mim say?
            </p>
            <div className="space-y-2">
              {[
                { id: 'turn', text: '“Can I have a turn next?”', feedback: 'Kind and assertive! Saved to your EQ journal (never scored right or wrong).' },
                { id: 'fair', text: '“That’s not fair!”', feedback: 'Honest feeling! Next we can practise asking calmly for a turn.' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFeelingsChoice(opt.feedback)}
                  className="w-full text-left px-4 py-3 min-h-[44px] rounded-xl bg-white text-[#151B3B] hover:bg-amber-100 font-semibold text-xs cursor-pointer"
                >
                  {opt.text}
                </button>
              ))}
            </div>
            {feelingsChoice && (
              <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/40 p-3 text-xs text-emerald-200">
                {feelingsChoice}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
