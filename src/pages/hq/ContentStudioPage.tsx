import React, { useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle, RefreshCw, Plus } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';
import { generateQuestionBatch } from '../../utils/abacusEngine';

export const ContentStudioPage: React.FC = () => {
  const { db, apiAction } = useLumo();
  const [selectedLessonId, setSelectedLessonId] = useState(db.contentLessons[0]?.id || 'MM-L2-T2-U4-D2');
  const lesson = db.contentLessons.find((l) => l.id === selectedLessonId) || db.contentLessons[0];
  const profile = db.generatorProfiles[0];

  const [genSettings, setGenSettings] = useState({
    operation: profile?.operation || 'add-sub',
    digits: profile?.digits || 1,
    rows: profile?.rows || 4,
    targetRule: profile?.targetRule || 'Big friends +7, +8, +9',
    noNegativeTotal: profile?.noNegativeTotal ?? true,
    timeLimitSec: profile?.timeLimitSec || 20,
  });

  const [previewBatch, setPreviewBatch] = useState(() => generateQuestionBatch(genSettings, 4));
  const [statusError, setStatusError] = useState('');

  const totalMinutes = useMemo(
    () => (lesson?.blocks || []).reduce((acc, b) => acc + Number(b.minutes || 0), 0),
    [lesson]
  );

  const handleBlockMinutesChange = async (blockId: string, newMin: number) => {
    if (!lesson) return;
    const updatedBlocks = lesson.blocks.map((b) =>
      b.id === blockId ? { ...b, minutes: Math.max(1, newMin) } : b
    );
    await apiAction(`/api/lessons/${lesson.id}`, 'PATCH', { blocks: updatedBlocks });
  };

  const handleAddBlock = async (typeName: string) => {
    if (!lesson) return;
    const newBlock = {
      id: `blk-${Date.now()}`,
      name: typeName,
      type: 'Practise' as const,
      minutes: 5,
      detail: `Added ${typeName} block`,
    };
    await apiAction(`/api/lessons/${lesson.id}`, 'PATCH', {
      blocks: [...lesson.blocks, newBlock],
    });
  };

  const handlePublishStatus = async (status: 'In Review' | 'Live') => {
    if (!lesson) return;
    setStatusError('');
    try {
      await apiAction(`/api/content/${lesson.id}/status`, 'PATCH', { status });
    } catch (err: any) {
      setStatusError(err?.message || 'Total must equal 50 minutes to publish.');
    }
  };

  const regeneratePreview = async () => {
    if (profile?.id) {
      try {
        await apiAction(`/api/generator-profiles/${profile.id}`, 'PUT', genSettings);
        const res = await apiAction(`/api/generator-profiles/${profile.id}/preview`, 'POST', {
          ...genSettings,
          count: 4,
        });
        if (res?.questions?.length) {
          setPreviewBatch(res.questions);
          return;
        }
      } catch {
        // fallback below
      }
    }
    setPreviewBatch(generateQuestionBatch(genSettings, 4));
  };

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Content Studio</h1>
          <p className="text-xs text-slate-500">
            Published curriculum syncs directly to the Website Syllabus & Lumo Learn
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-lg bg-slate-200 font-semibold">
            Draft v{lesson?.draftVersion}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-semibold">
            Live v{lesson?.liveVersion} ({lesson?.status})
          </span>
          <button
            type="button"
            onClick={() => handlePublishStatus('In Review')}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold cursor-pointer"
          >
            Send for review
          </button>
          <button
            type="button"
            onClick={() => handlePublishStatus('Live')}
            className="px-4 py-2 rounded-xl bg-[#151B3B] text-white font-bold cursor-pointer"
          >
            Publish v{lesson?.draftVersion}
          </button>
        </div>
      </div>

      {statusError && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-800 font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {statusError}
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Curriculum Tree */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between space-y-4 text-xs">
          <div className="space-y-2">
            <div className="font-display font-bold text-sm">Curriculum</div>
            {db.contentLessons.map((cl) => (
              <button
                key={cl.id}
                type="button"
                onClick={() => setSelectedLessonId(cl.id)}
                className={`w-full text-left p-2.5 rounded-xl transition cursor-pointer ${
                  selectedLessonId === cl.id
                    ? 'bg-[#151B3B] text-amber-300 font-bold'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                }`}
              >
                <div>{cl.id}</div>
                <div className="text-[11px] opacity-80">{cl.title}</div>
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-200 space-y-1 text-[11px] text-slate-600">
            <div className="font-bold text-[#151B3B]">Coverage</div>
            <div>Maths L1–4: 172 of 192 lessons</div>
            <div>English Y1–6: 201 of 288 lessons</div>
          </div>
        </div>

        {/* Lesson Editor */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 text-xs">
          <div>
            <h2 className="font-display text-lg font-bold">
              {lesson?.id} · {lesson?.title}
            </h2>
            <p className="text-slate-500">{lesson?.levelLabel}</p>
          </div>

          <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl">
            <div><strong>Abacus skill:</strong> {lesson?.skills}</div>
            <div><strong>EQ strand:</strong> {lesson?.mindsetOrEq}</div>
            <div><strong>NC ref:</strong> {lesson?.ncRef}</div>
            <div><strong>Parent prompt:</strong> {lesson?.parentPrompt}</div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between font-bold">
              <span>Timed blocks</span>
              <span className={totalMinutes === 50 ? 'text-emerald-700' : 'text-rose-600'}>
                Total {totalMinutes} of 50 minutes
              </span>
            </div>

            {(lesson?.blocks || []).map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
                <div>
                  <span className="font-bold">{b.name}</span>
                  <span className="ml-2 text-slate-500">{b.detail}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={b.minutes}
                    onChange={(e) => handleBlockMinutesChange(b.id, Number(e.target.value))}
                    className="w-12 rounded border border-slate-300 px-1.5 py-0.5 text-center font-bold bg-white"
                  />
                  <span>min</span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-200">
            <div className="font-bold mb-1.5">Add item from question bank or media library:</div>
            <div className="flex flex-wrap gap-1.5">
              {['Video', 'Story', 'Question', 'Writing prompt', 'Game', 'Feelings Lab'].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleAddBlock(item)}
                  className="px-2.5 py-1 rounded-lg bg-[#151B3B] text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Generator Profile & Live Preview */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 text-xs">
          <h2 className="font-display text-lg font-bold">Generator profile</h2>
          <div className="space-y-2">
            <label className="flex justify-between items-center">
              <span>Operation</span>
              <select
                value={genSettings.operation}
                onChange={(e) => setGenSettings({ ...genSettings, operation: e.target.value as any })}
                className="rounded border border-slate-300 px-2 py-1 bg-white"
              >
                <option value="add-sub">add-sub</option>
                <option value="add-only">add-only</option>
              </select>
            </label>
            <label className="flex justify-between items-center">
              <span>Digits</span>
              <select
                value={genSettings.digits}
                onChange={(e) => setGenSettings({ ...genSettings, digits: Number(e.target.value) })}
                className="rounded border border-slate-300 px-2 py-1 bg-white"
              >
                <option value={1}>1 digit</option>
                <option value={2}>2 digits</option>
              </select>
            </label>
            <label className="flex justify-between items-center">
              <span>Rows</span>
              <input
                type="number"
                min={3}
                max={6}
                value={genSettings.rows}
                onChange={(e) => setGenSettings({ ...genSettings, rows: Number(e.target.value) })}
                className="w-16 rounded border border-slate-300 px-2 py-1"
              />
            </label>
            <label className="flex justify-between items-center">
              <span>No negative total</span>
              <input
                type="checkbox"
                checked={genSettings.noNegativeTotal}
                onChange={(e) => setGenSettings({ ...genSettings, noNegativeTotal: e.target.checked })}
              />
            </label>
          </div>

          <div className="pt-3 border-t border-slate-200 space-y-2">
            <div className="flex items-center justify-between font-bold">
              <span>Live preview (validated)</span>
              <span className="text-emerald-700 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Rules OK
              </span>
            </div>
            <div className="space-y-1.5">
              {previewBatch.map((q) => (
                <div key={q.id} className="p-2 rounded-lg bg-[#FAF6EE] font-mono font-semibold flex justify-between">
                  <span>{q.expressionText}</span>
                  <span>= {q.answer}</span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={regeneratePreview}
              className="w-full py-2.5 rounded-xl bg-[#151B3B] text-white font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Generate more
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
