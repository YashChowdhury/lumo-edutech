import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Video, CheckCircle2, ArrowRight } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';
import { VirtualAbacus } from '../../components/VirtualAbacus';

export const LobbyPage: React.FC = () => {
  const [movedIds, setMovedIds] = useState<string[]>([]);
  const waiting = [
    { id: 'w1', label: 'Aarav S. · 10482', detail: 'waiting 2 min · your 6:30 student', mine: true },
    { id: 'w2', label: 'Zara K. · 10377', detail: 'waiting 1 min · Mr Lee’s student', mine: false },
    { id: 'w3', label: 'Ivy T. · 10391', detail: 'not joined yet', mine: false },
  ];

  return (
    <div className="space-y-5 max-w-5xl">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
        Joining a class · Live Zoom Lobby
      </h1>

      <div className="grid md:grid-cols-3 gap-4 text-xs">
        <div className="bg-[#151B36] rounded-2xl border border-white/10 p-5 space-y-2">
          <div className="font-bold text-amber-300">1. Child taps Join class</div>
          <p className="text-slate-300">Opens Zoom 10 minutes before start as “Aarav · 10482”.</p>
        </div>

        <div className="bg-[#151B36] rounded-2xl border border-amber-400/40 p-5 space-y-3">
          <div className="font-bold text-amber-300">2. Lobby: waiting now</div>
          {waiting.map((w) => (
            <div key={w.id} className="p-2.5 rounded-xl bg-[#0B1024] flex items-center justify-between gap-2">
              <div>
                <div className="font-bold">{w.label}</div>
                <div className="text-[11px] text-slate-400">{w.detail}</div>
              </div>
              {w.mine && (
                <button
                  type="button"
                  onClick={() => setMovedIds((ids) => [...ids, w.id])}
                  className="px-2.5 py-1.5 rounded-lg bg-[#F5A623] text-[#151B3B] font-bold cursor-pointer shrink-0"
                >
                  {movedIds.includes(w.id) ? 'In Room 4 ✓' : 'Move to my room'}
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="bg-[#151B36] rounded-2xl border border-white/10 p-5 space-y-3">
          <div className="font-bold text-amber-300">3. Breakout Room 4</div>
          <p className="text-slate-300">Teacher shares the in-session panel & child’s virtual abacus.</p>
          <Link
            to="/crew/sessions/ses-aarav-next"
            className="w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-center inline-flex items-center justify-center gap-1.5"
          >
            <Video className="w-4 h-4" /> Open In-session panel
          </Link>
        </div>
      </div>
    </div>
  );
};

export const InSessionPanelPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { db, apiAction } = useLumo();
  const session = db.sessions.find((s) => s.id === id) || db.sessions[0];
  const [tab, setTab] = useState<'last' | 'this' | 'abacus'>('last');
  const [decision, setDecision] = useState('');

  const recordOutcome = async (outcome: string) => {
    setDecision(outcome);
    if (session?.id) {
      await apiAction(`/api/sessions/${session.id}/outcome`, 'POST', { outcome });
    }
  };

  const dayTiles = [
    { day: 1, acc: '88%', qs: '40/40 · same day', bg: 'bg-emerald-900/60 border-emerald-500/40' },
    { day: 2, acc: '61%', qs: '40/40 · same day', bg: 'bg-amber-900/50 border-amber-500/40' },
    { day: 3, acc: '58%', qs: '32/40 · 2 sittings', bg: 'bg-amber-900/50 border-amber-500/40' },
    { day: 4, acc: '52%', qs: '28/40 · next day', bg: 'bg-rose-900/50 border-rose-500/40' },
    { day: 5, acc: '63%', qs: '40/40 · same day', bg: 'bg-amber-900/50 border-amber-500/40' },
    { day: 6, acc: '60%', qs: '36/40 · same day', bg: 'bg-amber-900/50 border-amber-500/40' },
  ];

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            Session · {session?.learnerName} · {session?.levelLabel}
          </h1>
          <div className="flex flex-wrap gap-2 mt-2">
            {[
              { id: 'last', label: "Last week's homework" },
              { id: 'this', label: "This week's work" },
              { id: 'abacus', label: 'Abacus (shared with child)' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as any)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                  tab === t.id ? 'bg-[#F5A623] text-[#151B3B]' : 'bg-white/10 text-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <Link
          to={`/crew/sessions/${session?.id || 'ses-aarav-next'}/feedback`}
          className="px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5"
        >
          Send post-class feedback <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {tab === 'abacus' ? (
        <div className="max-w-2xl">
          <VirtualAbacus rodCount={7} />
        </div>
      ) : (
        <>
          <div className="bg-[#151B36] rounded-2xl border border-white/10 p-5 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold">Homework, Week 4: practised 5 of 6 days on time · 64% accuracy</span>
              <Link
                to={`/crew/learners/${session?.learnerId || 'lrn-leo'}/homework/4`}
                className="text-amber-300 underline"
              >
                Open full homework approach →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
              {dayTiles.map((d) => (
                <div key={d.day} className={`p-3 rounded-xl border text-xs ${d.bg}`}>
                  <div className="text-[11px] opacity-80">Day {d.day}</div>
                  <div className="font-display text-xl font-bold">{d.acc}</div>
                  <div className="text-[10px] opacity-80 mt-0.5">{d.qs}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 text-xs">
            <div className="bg-[#151B36] rounded-2xl border border-white/10 p-5 space-y-2">
              <div className="font-bold text-sm">Where {session?.learnerName} struggles</div>
              <p>-6 = -10 + 5 - 1 (mixed friend, taking away) · 9 of 14 wrong</p>
              <p>+7 = +10 - 5 + 2 (mixed friend, adding) · 5 of 12 wrong</p>
              <p className="text-amber-300">Two-digit 4 rows · average 31 s (target 20 s)</p>
            </div>
            <div className="bg-[#151B36] rounded-2xl border border-white/10 p-5 space-y-2">
              <div className="font-bold text-sm">Teacher notes from last class</div>
              <p className="italic text-slate-200">
                “Confident on big friends. Mixed friends still slow; practise -6 and -7.”
              </p>
              <p className="text-slate-400">Ms Okafor · last week</p>
            </div>
          </div>

          <div className="bg-[#151B36] rounded-2xl border border-white/10 p-5 space-y-3 text-xs">
            <div className="font-bold text-sm">Today’s decision</div>
            <div className="grid md:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => recordOutcome('Continue Week 5')}
                className="p-4 rounded-xl bg-[#0B1024] border border-white/10 hover:border-amber-400 text-left cursor-pointer"
              >
                <div className="font-bold text-sm">Continue Week 5</div>
                <p className="text-slate-400 mt-1">Homework on track. Start next week’s work.</p>
              </button>
              <button
                type="button"
                onClick={() => recordOutcome('Add 15-min revision class')}
                className="p-4 rounded-xl bg-[#0B1024] border border-amber-400/40 hover:border-amber-400 text-left cursor-pointer"
              >
                <div className="font-bold text-sm text-amber-300">Add revision (few mistakes)</div>
                <p className="text-slate-400 mt-1">15-20 min straight after, built from Review Mistakes.</p>
              </button>
              <button
                type="button"
                onClick={() => recordOutcome('Suggested repeat week to coordinator')}
                className="p-4 rounded-xl bg-[#0B1024] border border-white/10 hover:border-amber-400 text-left cursor-pointer"
              >
                <div className="font-bold text-sm">Suggest repeat week</div>
                <p className="text-slate-400 mt-1">You and the coordinator decide together.</p>
              </button>
            </div>
            {decision && (
              <div className="text-emerald-300 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Decision recorded: {decision}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export const PostClassFeedbackPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { db, apiAction } = useLumo();
  const session = db.sessions.find((s) => s.id === id) || db.sessions[0];

  const [attendance, setAttendance] = useState('Present, joined 6:29');
  const [covered, setCovered] = useState('Maths Level 3 Week 4, mixed friends');
  const [homeworkReview, setHomeworkReview] = useState('All 6 days attempted, 64%. Mixed friends (-6, -7) main mistakes.');
  const [wentWell, setWentWell] = useState('Kept trying after slow rounds; big friends are now confident.');
  const [focusNext, setFocusNext] = useState('-6 = -10 +5 -1 and -7 = -10 +5 -2. 10 minutes of Mind Abacus daily.');
  const [effort, setEffort] = useState(4);
  const [outcome, setOutcome] = useState<'Continue next week' | 'Revision added' | 'Repeat week recommended'>('Revision added');
  const [privateNote, setPrivateNote] = useState('Dad mentioned Leo is tired on Wednesdays; maybe a weekend slot.');
  const [sent, setSent] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiAction('/api/feedback', 'POST', {
      sessionId: session?.id,
      attendance: 'Present',
      feedbackSummary: { covered, homeworkReview, wentWell, focusNext, effort, outcome, privateNote },
    });
    setSent(true);
  };

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-bold text-white">
          Class feedback · {session?.learnerName}
        </h1>
        {!sent && (
          <span className="px-3 py-1 rounded-full bg-amber-900/60 border border-amber-400/50 text-amber-200 text-xs font-bold">
            Needed to close this session · due within 2 hours
          </span>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <form onSubmit={handleSend} className="lg:col-span-7 bg-[#151B36] rounded-2xl border border-white/10 p-5 space-y-3 text-xs">
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-slate-400">Attendance</span>
              <input value={attendance} onChange={(e) => setAttendance(e.target.value)} className="w-full mt-1 rounded-lg bg-[#0B1024] border border-white/15 px-3 py-2" />
            </label>
            <label className="block">
              <span className="text-slate-400">Covered</span>
              <input value={covered} onChange={(e) => setCovered(e.target.value)} className="w-full mt-1 rounded-lg bg-[#0B1024] border border-white/15 px-3 py-2" />
            </label>
          </div>
          <label className="block">
            <span className="text-slate-400">Homework review</span>
            <input value={homeworkReview} onChange={(e) => setHomeworkReview(e.target.value)} className="w-full mt-1 rounded-lg bg-[#0B1024] border border-white/15 px-3 py-2" />
          </label>
          <label className="block">
            <span className="text-slate-400">What went well</span>
            <input value={wentWell} onChange={(e) => setWentWell(e.target.value)} className="w-full mt-1 rounded-lg bg-[#0B1024] border border-white/15 px-3 py-2" />
          </label>
          <label className="block">
            <span className="text-slate-400">Focus for next time</span>
            <input value={focusNext} onChange={(e) => setFocusNext(e.target.value)} className="w-full mt-1 rounded-lg bg-[#0B1024] border border-white/15 px-3 py-2" />
          </label>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <div>
              <div className="text-slate-400 mb-1">Effort</div>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setEffort(n)}
                    className={`w-8 h-8 rounded-lg font-bold cursor-pointer ${
                      effort === n ? 'bg-[#F5A623] text-[#151B3B]' : 'bg-[#0B1024] border border-white/15'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-slate-400 mb-1">Outcome</div>
              <div className="flex flex-wrap gap-1.5">
                {(['Continue next week', 'Revision added', 'Repeat week recommended'] as const).map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => setOutcome(o)}
                    className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                      outcome === o ? 'bg-[#F5A623] text-[#151B3B]' : 'bg-[#0B1024] border border-white/15'
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <label className="block">
            <span className="text-slate-400">Private note to coordinator (not sent to parent)</span>
            <input value={privateNote} onChange={(e) => setPrivateNote(e.target.value)} className="w-full mt-1 rounded-lg bg-[#0B1024] border border-white/15 px-3 py-2" />
          </label>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#F5A623] text-[#151B3B] font-bold cursor-pointer"
          >
            {sent ? '✓ Feedback sent!' : 'Send feedback'}
          </button>
        </form>

        {/* Live Parent Email Preview */}
        <div className="lg:col-span-5 bg-white text-[#151B3B] rounded-2xl p-5 shadow-xl space-y-3 text-xs">
          <div className="text-[11px] font-bold uppercase text-slate-400">
            What the parent and coordinator receive
          </div>
          <div className="border-b border-slate-200 pb-2 text-[11px] text-slate-500">
            From: Lumo Education · Subject: {session?.learnerName}’s class today: what went well and what’s next
          </div>
          <div className="font-display text-lg font-bold">Lumi · Class summary</div>
          <p><strong>Attended:</strong> {attendance}</p>
          <p><strong>Covered:</strong> {covered}</p>
          <p><strong>Homework:</strong> {homeworkReview}</p>
          <p><strong>Went well:</strong> {wentWell}</p>
          <p><strong>Next:</strong> {focusNext} ({outcome})</p>
          <p><strong>Effort:</strong> {effort} of 5</p>

          <div className="mt-4 p-3 rounded-xl bg-[#151B3B] text-indigo-100 text-[11px]">
            <strong>Coordinator’s copy also includes private note:</strong> “{privateNote}” (never emailed to parents).
          </div>
        </div>
      </div>
    </div>
  );
};
