import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, CheckCircle2 } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';

export const SupportCoordinatingPage: React.FC = () => {
  const { db, apiAction } = useLumo();
  const [queueFilter, setQueueFilter] = useState<'all' | 'teachers' | 'coordinators'>('all');
  const [selectedThreadId, setSelectedThreadId] = useState(db.threads[0]?.id || 'thr-priya');
  const [replyText, setReplyText] = useState('');
  const [resLinkSent, setResLinkSent] = useState(false);

  const [qualityScores, setQualityScores] = useState({ plan: 4, engagement: 5, timing: 3 });
  const [qualitySaved, setQualitySaved] = useState(false);
  const [callLogged, setCallLogged] = useState(false);

  const filteredThreads = db.threads.filter((t) =>
    queueFilter === 'all' ? true : t.queue === queueFilter
  );
  const activeThread = db.threads.find((t) => t.id === selectedThreadId) || filteredThreads[0];

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeThread) return;
    await apiAction('/api/messages', 'POST', {
      threadId: activeThread.id,
      senderRole: 'coordinator',
      senderName: 'Ms Shah',
      text: replyText,
    });
    setReplyText('');
  };

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Support & Coordinating
        </h1>
        <span className="text-xs text-slate-400">New messages appear live · UK time</span>
      </div>

      {/* Inbox */}
      <div className="bg-[#151B36] rounded-2xl border border-white/10 p-5 grid lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 space-y-3 border-r border-white/10 pr-3">
          <div className="flex flex-wrap gap-1.5 text-xs">
            {[
              { id: 'all', label: `All open (${db.threads.length})` },
              { id: 'teachers', label: `For teachers (${db.threads.filter((t) => t.queue === 'teachers').length})` },
              { id: 'coordinators', label: `Coordinators (${db.threads.filter((t) => t.queue === 'coordinators').length})` },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setQueueFilter(f.id as any)}
                className={`px-2.5 py-1 rounded-full font-bold cursor-pointer ${
                  queueFilter === f.id ? 'bg-[#F5A623] text-[#151B3B]' : 'bg-white/10 text-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {filteredThreads.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedThreadId(t.id)}
                className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                  activeThread?.id === t.id
                    ? 'bg-[#1F2852] border-amber-400'
                    : 'bg-[#0B1024] border-white/5 hover:border-white/20'
                }`}
              >
                <div className="font-bold text-xs text-white">{t.title}</div>
                <div className="text-[11px] text-slate-300 truncate">{t.subtitle}</div>
                <div className="text-[10px] text-slate-400 mt-1">
                  {t.updatedAt} · {t.assignee}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2 text-xs">
            <span className="font-bold text-base">{activeThread?.title}</span>
            <span className="px-2.5 py-1 rounded-lg bg-white/10">Assign: {activeThread?.assignee}</span>
          </div>

          <div className="space-y-2 max-h-52 overflow-y-auto py-2">
            {(activeThread?.messages || []).map((m) => (
              <div
                key={m.id}
                className={`p-3 rounded-xl text-xs max-w-[85%] ${
                  m.senderRole === 'coordinator' || m.senderRole === 'teacher'
                    ? 'ml-auto bg-[#F5A623] text-[#151B3B] font-semibold'
                    : 'bg-[#0B1024] text-slate-100'
                }`}
              >
                <div className="text-[10px] opacity-75 mb-0.5">{m.senderName} · {m.timestamp}</div>
                {m.text}
              </div>
            ))}
          </div>

          <form onSubmit={handleSendReply} className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
            <input
              type="text"
              placeholder="Reply..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              className="flex-1 rounded-xl bg-[#0B1024] border border-white/15 px-3 py-2 text-xs text-white"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#F5A623] text-[#151B3B] font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Send
            </button>
            <button
              type="button"
              onClick={async () => {
                if (activeThread) {
                  await apiAction('/api/reschedules/link', 'POST', { threadId: activeThread.id });
                }
                setResLinkSent(true);
              }}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
            >
              {resLinkSent ? '✓ 72h link sent' : 'Send reschedule link'}
            </button>
          </form>
        </div>
      </div>

      {/* Bottom 6 Operational Cards */}
      <div className="grid md:grid-cols-3 gap-4 text-xs">
        {/* Reschedule requests */}
        <div className="bg-[#151B36] rounded-2xl border border-white/10 p-4 space-y-2.5">
          <div className="flex justify-between items-center">
            <h3 className="font-display font-bold text-sm">Reschedule requests</h3>
            <Link to="/crew/reschedule/find" className="text-amber-300 underline text-[11px]">
              Find a slot
            </Link>
          </div>
          {db.reschedules.slice(0, 2).map((r) => (
            <div key={r.id} className="p-2.5 rounded-xl bg-[#0B1024] space-y-1.5">
              <div className="font-semibold">
                {r.learnerName} · {r.currentSlotLabel} → {r.proposedSlots[0]}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => apiAction(`/api/reschedules/${r.id}`, 'PATCH', { status: 'approved', approvedSlot: r.proposedSlots[0] })}
                  className="px-2.5 py-1 rounded bg-[#F5A623] text-[#151B3B] font-bold cursor-pointer"
                >
                  {r.status === 'approved' ? 'Approved ✓' : 'Accept'}
                </button>
                <button
                  type="button"
                  onClick={() => apiAction(`/api/reschedules/${r.id}`, 'PATCH', { status: 'alternative_offered' })}
                  className="px-2.5 py-1 rounded bg-white/10 cursor-pointer"
                >
                  Suggest another
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Approvals */}
        <div className="bg-[#151B36] rounded-2xl border border-white/10 p-4 space-y-2.5">
          <h3 className="font-display font-bold text-sm">Approvals</h3>
          {db.approvals.map((a) => (
            <div key={a.id} className="p-2 rounded-xl bg-[#0B1024] flex items-center justify-between gap-2">
              <div>
                <div className="font-semibold">{a.title}</div>
                <div className="text-[10px] text-slate-400">{a.detail}</div>
              </div>
              {a.status === 'pending' ? (
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => apiAction(`/api/approvals/${a.id}`, 'PATCH', { status: 'approved' })}
                    className="px-2 py-1 rounded bg-amber-400 text-[#151B3B] font-bold cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => apiAction(`/api/approvals/${a.id}`, 'PATCH', { status: 'declined' })}
                    className="px-2 py-1 rounded bg-white/10 cursor-pointer"
                  >
                    Decline
                  </button>
                </div>
              ) : (
                <span className="text-[11px] capitalize text-emerald-300 font-bold">{a.status}</span>
              )}
            </div>
          ))}
        </div>

        {/* Birthdays */}
        <div className="bg-[#151B36] rounded-2xl border border-white/10 p-4 space-y-2">
          <h3 className="font-display font-bold text-sm">Birthdays</h3>
          <p><strong>This week:</strong> Ivy T. turns 8 (20 Dec)</p>
          <p className="text-slate-300"><strong>Next 30 days:</strong> Zara K. 19 Dec, Mia S. 14 Dec</p>
          <p className="text-[11px] text-amber-300">Birthday theme switches on automatically in Lumo Learn.</p>
        </div>

        {/* Parent meetings */}
        <div className="bg-[#151B36] rounded-2xl border border-white/10 p-4 space-y-2">
          <h3 className="font-display font-bold text-sm">Parent meetings</h3>
          <p>Tom R. · Ms Okafor · rating 2 of 5</p>
          <span className="inline-block px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-semibold">
            Low rating: coordinator & admin alerted
          </span>
        </div>

        {/* Class quality */}
        <div className="bg-[#151B36] rounded-2xl border border-white/10 p-4 space-y-2">
          <h3 className="font-display font-bold text-sm">Class quality</h3>
          <p className="text-slate-300">Random review: Maths L3 group A</p>
          <div className="grid grid-cols-3 gap-1.5 text-[11px]">
            {(['plan', 'engagement', 'timing'] as const).map((k) => (
              <label key={k} className="capitalize">
                {k}
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={qualityScores[k]}
                  onChange={(e) => setQualityScores((q) => ({ ...q, [k]: Number(e.target.value) }))}
                  className="w-full mt-0.5 rounded bg-[#0B1024] border border-white/15 px-2 py-1"
                />
              </label>
            ))}
          </div>
          <button
            type="button"
            onClick={async () => {
              await apiAction('/api/quality-reviews', 'POST', {
                batchName: 'Maths L3 group A',
                ...qualityScores,
              });
              setQualitySaved(true);
            }}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-semibold cursor-pointer"
          >
            {qualitySaved ? '✓ Review saved' : 'Submit review'}
          </button>
        </div>

        {/* At-risk families */}
        <div className="bg-[#151B36] rounded-2xl border border-white/10 p-4 space-y-2">
          <h3 className="font-display font-bold text-sm">At-risk families</h3>
          <p>Leo M.: practice down 60%, late twice</p>
          <p className="text-slate-300">Suggested: call parent, lighter pace for 2 weeks</p>
          <button
            type="button"
            onClick={async () => {
              await apiAction('/api/contact-log', 'POST', {
                learnerId: 'lrn-leo',
                learnerName: 'Leo Marsh',
                actorName: 'Ms Shah',
                note: 'At-risk call logged; suggested lighter pace for 2 weeks',
              });
              setCallLogged(true);
            }}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            {callLogged ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" /> Call logged
              </>
            ) : (
              'Log a call'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export const FindSlotPage: React.FC = () => {
  const { db, apiAction } = useLumo();
  const [selectedTeacher, setSelectedTeacher] = useState('stf-okafor');
  const [selectedSlot, setSelectedSlot] = useState('Sat 10:00');
  const [confirmedParent, setConfirmedParent] = useState(true);
  const [channel, setChannel] = useState('by WhatsApp');
  const [note, setNote] = useState('Priya agreed at 7:10 pm');
  const [assignedMsg, setAssignedMsg] = useState('');

  const teachers = db.staff.filter((s) => s.role === 'Teacher');

  const handleAssignSlot = async () => {
    await apiAction('/api/sessions/ses-aarav-next/move', 'POST', {
      teacherId: selectedTeacher,
      teacherName: teachers.find((t) => t.id === selectedTeacher)?.name || 'Ms Okafor',
      newTime: selectedSlot.split(' ')[1] || '10:00',
      slotLabel: selectedSlot,
    });
    setAssignedMsg(`Moved session to ${selectedSlot} and notified parent, teacher, and learner!`);
  };

  return (
    <div className="space-y-5 max-w-6xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Find a slot</h1>
        <p className="text-xs text-slate-300">
          For Aarav S. · Maths L3 · parent asked to move Wed 6:30 pm
        </p>
      </div>

      {/* Availability Grid */}
      <div className="bg-[#151B36] rounded-2xl border border-white/10 p-5 overflow-x-auto space-y-4">
        <table className="w-full text-xs text-left">
          <thead className="text-slate-400 border-b border-white/10">
            <tr>
              <th className="py-2">Teacher</th>
              <th className="py-2">Thu</th>
              <th className="py-2">Fri</th>
              <th className="py-2">Sat</th>
              <th className="py-2">Rating</th>
            </tr>
          </thead>
          <tbody>
            {teachers.map((t) => (
              <tr key={t.id} className="border-b border-white/5">
                <td className="py-3 font-semibold">{t.name}</td>
                {['Thu', 'Fri', 'Sat'].map((d) => (
                  <td key={d} className="py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {(t.availability[d] || []).length === 0 ? (
                        <span className="text-slate-500">—</span>
                      ) : (
                        (t.availability[d] || []).map((time) => {
                          const label = `${d} ${time}`;
                          const picked = selectedTeacher === t.id && selectedSlot === label;
                          return (
                            <button
                              key={time}
                              type="button"
                              onClick={() => {
                                setSelectedTeacher(t.id);
                                setSelectedSlot(label);
                              }}
                              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                                picked ? 'bg-[#F5A623] text-[#151B3B]' : 'bg-emerald-500/20 text-emerald-300'
                              }`}
                            >
                              {time}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </td>
                ))}
                <td className="py-3 font-bold text-amber-300">{t.rating}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="p-4 rounded-xl bg-[#0B1024] border border-amber-400/30 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5 font-semibold">
              <input
                type="checkbox"
                checked={confirmedParent}
                onChange={(e) => setConfirmedParent(e.target.checked)}
                className="accent-amber-400"
              />
              Confirmed with parent
            </label>
            <input
              type="text"
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              className="rounded-lg bg-[#151B36] border border-white/15 px-2.5 py-1.5"
            />
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="rounded-lg bg-[#151B36] border border-white/15 px-2.5 py-1.5 w-48"
            />
          </div>
          <button
            type="button"
            disabled={!confirmedParent}
            onClick={handleAssignSlot}
            className="px-4 py-2 rounded-xl bg-[#F5A623] disabled:opacity-40 text-[#151B3B] font-bold cursor-pointer"
          >
            Assign {selectedSlot}
          </button>
        </div>

        {assignedMsg && (
          <div className="text-xs text-emerald-300 font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> {assignedMsg}
          </div>
        )}
      </div>
    </div>
  );
};
