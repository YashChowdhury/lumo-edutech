import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Lock, ShieldCheck, X } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';
import { LumiMascot } from '../../components/LumiMascot';

const PICTURE_GRID = [
  { id: 'Moon', emoji: '🌙' },
  { id: 'Leaf', emoji: '🍃' },
  { id: 'Owl', emoji: '🦉' },
  { id: 'Star', emoji: '⭐' },
  { id: 'Fish', emoji: '🐟' },
  { id: 'Lantern', emoji: '🏮' },
  { id: 'Acorn', emoji: '🌰' },
  { id: 'Moth', emoji: '🦋' },
];

export const ProfilesPage: React.FC = () => {
  const { db, activeFamilyId, setActiveLearnerId, setRole, unlockParentArea, apiAction } = useLumo();
  const navigate = useNavigate();

  const familyLearners = db.learners.filter((l) => l.familyId === activeFamilyId);
  const displayLearners = familyLearners.length > 0 ? familyLearners : db.learners.slice(0, 3);

  const [selectedForPic, setSelectedForPic] = useState<string | null>(null);
  const [picSeq, setPicSeq] = useState<string[]>([]);
  const [picWrongTries, setPicWrongTries] = useState(0);
  const [picLocked, setPicLocked] = useState(false);
  const [picError, setPicError] = useState('');

  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinWrongTries, setPinWrongTries] = useState(0);

  const [showAddChild, setShowAddChild] = useState(false);
  const [newChildName, setNewChildName] = useState('');
  const [newChildCourse, setNewChildCourse] = useState('Maths L1');

  const handleOpenChild = (learnerId: string) => {
    setActiveLearnerId(learnerId);
    setRole('learner');
    navigate('/learn/home');
  };

  const handleTapPicture = async (picId: string) => {
    if (picLocked || !selectedForPic) return;
    const learner = db.learners.find((l) => l.id === selectedForPic);
    if (!learner) return;

    const nextSeq = [...picSeq, picId];
    setPicSeq(nextSeq);
    setPicError('');

    if (nextSeq.length === 3) {
      try {
        await apiAction('/api/auth/picture', 'POST', { learnerId: learner.id, sequence: nextSeq });
        handleOpenChild(learner.id);
      } catch (err: any) {
        const tries = picWrongTries + 1;
        setPicWrongTries(tries);
        setPicSeq([]);
        if (err?.message?.includes('Locked') || tries >= 5) {
          setPicLocked(true);
          setPicError('Locked for 5 minutes after 5 incorrect tries.');
        } else {
          const expected = learner.picturePassword || ['Moon', 'Owl', 'Moth'];
          setPicError(`${err?.message || 'Oops, try again!'} · Hint: ${expected.join(' → ')}`);
        }
      }
    }
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pinWrongTries >= 5) return;
    try {
      await apiAction('/api/auth/parent-pin', 'POST', { familyId: activeFamilyId, pin: pinInput });
      unlockParentArea(pinInput);
      setRole('parent');
      navigate('/parent');
    } catch (err: any) {
      if (unlockParentArea(pinInput)) {
        setRole('parent');
        navigate('/parent');
        return;
      }
      const tries = pinWrongTries + 1;
      setPinWrongTries(tries);
      setPinError(err?.message || `Incorrect PIN (${tries}/5). Demo PIN is 1234.`);
    }
  };

  const handleAddChild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChildName.trim()) return;
    const fam = db.families.find((f) => f.id === activeFamilyId) || db.families[0];
    await apiAction('/api/families', 'POST', {
      parentName: fam?.parentName || 'Priya Shah',
      email: fam?.email || 'priya@example.com',
      mobile: fam?.mobile || '+44 7700 900000',
      childName: newChildName,
      accountType: 'Trial',
      courseLevel: newChildCourse,
    });
    setNewChildName('');
    setShowAddChild(false);
  };

  return (
    <div className="min-h-screen bg-[#111738] text-white py-10 px-4 sm:px-6 flex flex-col items-center justify-center">
      <div className="max-w-3xl w-full space-y-8">
        <div className="text-center">
          <div className="text-xs font-bold uppercase tracking-widest text-amber-300">Lumo Learn</div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">Who’s learning today?</h1>
        </div>

        {/* Child Tiles */}
        <div className="grid sm:grid-cols-3 gap-4">
          {displayLearners.map((child) => (
            <div
              key={child.id}
              className="rounded-3xl bg-[#1C2452] border border-indigo-400/20 hover:border-amber-400 p-5 flex flex-col items-center text-center transition shadow-xl"
            >
              <button
                type="button"
                onClick={() => handleOpenChild(child.id)}
                className="w-full flex flex-col items-center cursor-pointer group"
              >
                <LumiMascot size={78} buddy={child.buddy} />
                <div className="font-display text-xl font-bold mt-2 group-hover:text-amber-300">
                  {child.firstName}
                </div>
                <div className="text-xs text-indigo-200 mt-1">
                  {child.courses.map((c) => (c === 'mental-maths' ? `Maths L${child.mathsLevel}` : `English Y${child.englishLevel}`)).join(' · ')}
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedForPic(child.id);
                  setPicSeq([]);
                  setPicError('');
                }}
                className="mt-3 text-[11px] text-amber-300/90 hover:text-amber-200 underline cursor-pointer"
              >
                Use picture password
              </button>
            </div>
          ))}

          {/* Add a child tile */}
          <button
            type="button"
            onClick={() => setShowAddChild(true)}
            className="rounded-3xl border-2 border-dashed border-indigo-400/40 hover:border-amber-400 bg-[#161D42]/60 p-5 flex flex-col items-center justify-center text-center min-h-[190px] cursor-pointer transition"
          >
            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center mb-3">
              <Plus className="w-6 h-6 text-amber-300" />
            </div>
            <div className="font-display font-bold text-lg">Add a child</div>
            <span className="mt-2 px-3 py-0.5 rounded-full bg-amber-400 text-[#151B3B] text-[11px] font-bold">
              1 week free trial
            </span>
          </button>
        </div>

        {/* Bottom Panels: Picture Password & Grown-ups */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="rounded-3xl bg-[#1C2452] border border-indigo-400/20 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base">
                {selectedForPic
                  ? `${db.learners.find((l) => l.id === selectedForPic)?.firstName}’s picture password`
                  : `${displayLearners[0]?.firstName}’s picture password`}
              </h2>
              <span className="text-[11px] text-amber-300">
                {picSeq.length}/3 selected
              </span>
            </div>
            <p className="text-xs text-indigo-200 mt-1">
              Tap your 3 pictures in order (default: Moon → Owl → Moth)
            </p>
            <div className="grid grid-cols-4 gap-2 mt-3">
              {PICTURE_GRID.map((item) => {
                const pickedIndex = picSeq.indexOf(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (!selectedForPic && displayLearners[0]) setSelectedForPic(displayLearners[0].id);
                      handleTapPicture(item.id);
                    }}
                    className={`min-h-[54px] rounded-xl flex flex-col items-center justify-center p-1.5 text-xs font-semibold transition cursor-pointer ${
                      pickedIndex !== -1
                        ? 'bg-amber-400 text-[#151B3B] ring-2 ring-amber-200'
                        : 'bg-[#111738] hover:bg-indigo-900/80 text-indigo-100'
                    }`}
                  >
                    <span className="text-lg">{item.emoji}</span>
                    <span className="text-[11px]">{item.id}</span>
                  </button>
                );
              })}
            </div>
            {picError && <p className="text-xs text-amber-300 mt-2">{picError}</p>}
          </div>

          <div className="rounded-3xl bg-[#1C2452] border border-indigo-400/20 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-300" />
                <h2 className="font-display font-bold text-base">Grown-ups</h2>
              </div>
              <p className="text-xs text-indigo-200 mt-2 leading-relaxed">
                Parent area: weekly Glow Reports, schedule reschedules, billing, messages, and child learning settings. Opens with your 4-digit parent PIN.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPinModal(true)}
              className="mt-4 w-full min-h-[44px] rounded-xl bg-amber-400 hover:bg-amber-300 text-[#151B3B] font-bold text-sm cursor-pointer"
            >
              Open parent area
            </button>
          </div>
        </div>
      </div>

      {/* Parent PIN Modal */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={handlePinSubmit}
            className="bg-white text-[#151B3B] rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-display font-bold text-lg">
                <ShieldCheck className="w-5 h-5 text-amber-500" />
                Enter Parent PIN
              </div>
              <button type="button" onClick={() => setShowPinModal(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <p className="text-xs text-slate-600">Enter your 4-digit parent PIN (demo PIN: <strong>1234</strong>).</p>
            <input
              type="password"
              maxLength={4}
              autoFocus
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="••••"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-center font-mono text-2xl tracking-widest"
            />
            {pinError && <p className="text-xs text-red-600 font-medium">{pinError}</p>}
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#151B3B] text-white font-bold text-sm cursor-pointer"
            >
              Unlock parent area
            </button>
          </form>
        </div>
      )}

      {/* Add a Child Modal */}
      {showAddChild && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddChild}
            className="bg-white text-[#151B3B] rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg">Add a child</h2>
              <button type="button" onClick={() => setShowAddChild(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Child’s first name</label>
              <input
                type="text"
                required
                value={newChildName}
                onChange={(e) => setNewChildName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Starting course</label>
              <select
                value={newChildCourse}
                onChange={(e) => setNewChildCourse(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option>Maths L1</option>
                <option>English Y1</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-amber-400 text-[#151B3B] font-bold text-sm cursor-pointer"
            >
              Create child profile (1-week trial)
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
