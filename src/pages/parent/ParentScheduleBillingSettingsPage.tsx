import React, { useState } from 'react';
import { Calendar, CreditCard, Download, CheckCircle2, Copy, Star } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';

export const ParentScheduleBillingSettingsPage: React.FC<{ section: 'schedule' | 'billing' | 'settings' }> = ({
  section,
}) => {
  const { db, activeFamilyId, activeLearner, apiAction } = useLumo();
  const family = db.families.find((f) => f.id === activeFamilyId) || db.families[0];
  const children = db.learners.filter((l) => l.familyId === family?.id);

  // Schedule state
  const [rescheduleTargetSessionId, setRescheduleTargetSessionId] = useState<string | null>(null);
  const [pickedAltSlot, setPickedAltSlot] = useState('Sat 10:00');
  const [ptmSlot, setPtmSlot] = useState<string | null>(null);
  const [ptmBookingId, setPtmBookingId] = useState<string | null>(null);
  const [ptmRating, setPtmRating] = useState<number>(5);

  // Billing state
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('Taking a holiday break');
  const [copiedReferral, setCopiedReferral] = useState(false);

  // Settings state
  const [deleteRequested, setDeleteRequested] = useState(false);
  const [newPinInput, setNewPinInput] = useState('');
  const [pinSavedMsg, setPinSavedMsg] = useState('');

  const upcomingSessions = db.sessions.filter(
    (s) => children.some((c) => c.id === s.learnerId) && (s.status === 'live' || s.status === 'upcoming' || s.status === 'rescheduled')
  );
  const familyReschedules = db.reschedules.filter((r) => children.some((c) => c.id === r.learnerId));
  const subs = db.subscriptions.filter((s) => s.familyId === family?.id);
  const invoices = db.invoices.filter((i) => i.familyId === family?.id);

  const handleRequestReschedule = async () => {
    const ses = upcomingSessions.find((s) => s.id === rescheduleTargetSessionId);
    if (!ses) return;
    await apiAction('/api/reschedules', 'POST', {
      sessionId: ses.id,
      learnerId: ses.learnerId,
      learnerName: ses.learnerName,
      requestedBy: 'parent',
      teacherId: ses.teacherId,
      teacherName: ses.teacherName,
      currentSlotLabel: `${ses.dateIso} ${ses.startTimeUk}`,
      proposedSlots: [pickedAltSlot],
      reason: 'Parent requested slot move',
    });
    setRescheduleTargetSessionId(null);
  };

  const handleUpdateSetting = async (patch: Partial<typeof activeLearner.settings>) => {
    await apiAction(`/api/learners/${activeLearner.id}/settings`, 'PATCH', patch);
  };

  const downloadFamilyData = async () => {
    let payload: unknown = { family, children, invoices, subscriptions: subs };
    try {
      const res = await fetch(`/api/families/${family?.id || 'fam-shah'}/export`);
      if (res.ok) payload = await res.json();
    } catch {
      // fallback to local payload
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lumo-family-data-${family?.id || 'export'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBookPtm = async (slot: string) => {
    setPtmSlot(slot);
    const created = await apiAction('/api/sessions/ptm', 'POST', {
      familyId: family?.id || 'fam-shah',
      learnerName: activeLearner.firstName,
      teacherName: 'Ms Okafor',
      slotLabel: slot,
    });
    if (created?.id) setPtmBookingId(created.id);
  };

  const handleRatePtm = async (score: number) => {
    setPtmRating(score);
    if (ptmBookingId) {
      await apiAction(`/api/sessions/ptm/${ptmBookingId}/rating`, 'PATCH', { rating: score });
    }
  };

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(newPinInput)) {
      setPinSavedMsg('Enter 4 digits');
      return;
    }
    await apiAction(`/api/families/${family?.id || 'fam-shah'}/pin`, 'PATCH', { newPin: newPinInput });
    setNewPinInput('');
    setPinSavedMsg('PIN updated ✓');
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold text-[#151B3B] capitalize">
        {section === 'schedule' ? 'Schedule' : section === 'billing' ? 'Billing & Plans' : 'Settings'}
      </h1>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* SCHEDULE PANEL */}
        <div className={`bg-white rounded-3xl p-5 border shadow-sm space-y-4 ${section === 'schedule' ? 'lg:col-span-2 border-amber-400' : 'border-amber-900/10'}`}>
          <div className="flex items-center gap-2 font-display font-bold text-lg">
            <Calendar className="w-5 h-5 text-amber-500" /> Schedule
          </div>

          <div className="space-y-2.5">
            {upcomingSessions.map((ses) => (
              <div key={ses.id} className="p-3 rounded-2xl bg-[#FAF6EE] flex items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-bold">
                    {ses.dateIso} {ses.startTimeUk} · {ses.learnerName}
                  </div>
                  <div className="text-slate-600">{ses.levelLabel} · {ses.teacherName}</div>
                </div>
                {db.policies.parentSelfServiceReschedule ? (
                  <button
                    type="button"
                    onClick={() => setRescheduleTargetSessionId(ses.id)}
                    className="px-3 py-1.5 rounded-xl bg-[#151B3B] text-white font-bold cursor-pointer"
                  >
                    Reschedule
                  </button>
                ) : (
                  <span className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 font-semibold">
                    Ask coordinator to reschedule
                  </span>
                )}
              </div>
            ))}
          </div>

          {rescheduleTargetSessionId && (
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-3 text-xs">
              <div className="font-bold text-[#151B3B]">Move class to:</div>
              <div className="flex gap-2">
                {['Thu 5:30', 'Sat 10:00', 'Sat 11:30'].map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setPickedAltSlot(slot)}
                    className={`px-3 py-2 rounded-xl font-bold cursor-pointer ${
                      pickedAltSlot === slot ? 'bg-[#151B3B] text-amber-300' : 'bg-white border border-slate-300'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
              <div className="text-[11px] text-slate-500">
                Free slots only · {db.policies.rescheduleNoticeHours}h notice · {db.policies.reschedulesPerMonth} reschedules/month limit
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleRequestReschedule}
                  className="px-4 py-2 rounded-xl bg-[#151B3B] text-white font-bold cursor-pointer"
                >
                  Request this slot
                </button>
                <button
                  type="button"
                  onClick={() => setRescheduleTargetSessionId(null)}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {familyReschedules.length > 0 && (
            <div className="text-xs text-slate-600 space-y-1">
              {familyReschedules.map((r) => (
                <div key={r.id} className="p-2 rounded-xl bg-amber-50 border border-amber-200">
                  <strong>Request status:</strong> {r.proposedSlots.join(', ')} —{' '}
                  <span className="capitalize font-semibold">{r.status.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
            <div className="font-bold">Parent-teacher meeting (15 min with Ms Okafor)</div>
            <div className="flex flex-wrap gap-2">
              {['Mon 7:00', 'Tue 7:30'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleBookPtm(s)}
                  className={`px-3 py-1.5 rounded-xl font-semibold cursor-pointer ${
                    ptmSlot === s ? 'bg-emerald-600 text-white' : 'bg-[#FAF6EE] border border-slate-200'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            {ptmSlot && (
              <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-4 h-4" /> Booked {ptmSlot} · Rate meeting:
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => handleRatePtm(n)}
                    className={`p-0.5 cursor-pointer ${ptmRating >= n ? 'text-amber-500' : 'text-slate-300'}`}
                  >
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* BILLING PANEL */}
        <div className={`bg-white rounded-3xl p-5 border shadow-sm space-y-4 ${section === 'billing' ? 'lg:col-span-2 border-amber-400' : 'border-amber-900/10'}`}>
          <div className="flex items-center gap-2 font-display font-bold text-lg">
            <CreditCard className="w-5 h-5 text-amber-500" /> Billing
          </div>

          <div className="space-y-2 text-xs">
            {subs.map((sub) => (
              <div key={sub.id} className="flex justify-between items-center py-1.5 border-b border-slate-100">
                <div>
                  <span className="font-bold">{sub.learnerName}</span> · {sub.courseLabel}
                  <span className={`ml-2 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    sub.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
                  }`}>
                    {sub.status}
                  </span>
                </div>
                <span className="font-bold">£{sub.monthlyPriceGbp}/mo</span>
              </div>
            ))}
            <div className="flex justify-between text-emerald-700 font-semibold pt-1">
              <span>Sibling & second-course discount</span>
              <span>-15%</span>
            </div>
            <div className="flex justify-between font-bold text-sm pt-1">
              <span>Next payment 1 Jan</span>
              <span>£201.45</span>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF6EE] text-xs">
            <span className="font-semibold">{family?.paymentMethodLabel}</span>
            <button
              type="button"
              onClick={() => alert('Opens Stripe hosted payment method updater (Lumo never sees card numbers).')}
              className="text-indigo-700 font-bold hover:underline cursor-pointer"
            >
              Update
            </button>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="font-bold">Invoices</div>
            {invoices.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between py-1">
                <span>
                  {inv.dateLabel} · £{inv.amountGbp.toFixed(2)} · <strong>{inv.status}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="text-indigo-700 font-bold hover:underline cursor-pointer"
                >
                  PDF
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => subs[0] && apiAction(`/api/subscriptions/${subs[0].id}/status`, 'POST', { status: 'Paused' })}
              className="flex-1 py-2 rounded-xl border border-slate-300 text-xs font-bold hover:bg-slate-50 cursor-pointer"
            >
              Pause for holidays
            </button>
            <button
              type="button"
              onClick={() => setShowCancelModal(true)}
              className="flex-1 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-50 cursor-pointer"
            >
              Cancel plan
            </button>
          </div>

          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs flex items-center justify-between gap-2">
            <div>
              <strong>Refer a friend:</strong> code <span className="font-mono font-bold">{family?.referralCode}</span> gives both families a free week
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(family?.referralCode || 'PRIYA-GLOW');
                setCopiedReferral(true);
              }}
              className="px-2.5 py-1 rounded-lg bg-amber-400 text-[#151B3B] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Copy className="w-3 h-3" /> {copiedReferral ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>

        {/* SETTINGS PANEL */}
        <div className={`bg-white rounded-3xl p-5 border shadow-sm space-y-4 ${section === 'settings' ? 'lg:col-span-2 border-amber-400' : 'border-amber-900/10'}`}>
          <h2 className="font-display font-bold text-lg">{activeLearner.firstName}’s Settings</h2>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Pace (takes effect next week)</span>
              <select
                value={activeLearner.settings.pace}
                onChange={(e) => handleUpdateSetting({ pace: e.target.value as any })}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
              >
                <option>Gentle</option>
                <option>Standard</option>
                <option>Fast</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-semibold">Daily practice reminder</span>
              <input
                type="time"
                value={activeLearner.settings.reminderTime}
                onChange={(e) => handleUpdateSetting({ reminderTime: e.target.value })}
                className="rounded-lg border border-slate-300 px-2 py-1"
              />
            </div>

            {[
              { key: 'dyslexiaFont', label: 'Dyslexia-friendly font (Lexend)' },
              { key: 'soundEnabled', label: 'Sounds & read-aloud voice' },
              { key: 'reduceMotion', label: 'Reduce motion' },
              { key: 'showOnLeaderboards', label: 'Show on leaderboards' },
            ].map((item) => (
              <label key={item.key} className="flex items-center gap-2.5 cursor-pointer py-1">
                <input
                  type="checkbox"
                  checked={Boolean(activeLearner.settings[item.key as keyof typeof activeLearner.settings])}
                  onChange={(e) => handleUpdateSetting({ [item.key]: e.target.checked })}
                  className="w-4 h-4 accent-indigo-700 rounded"
                />
                <span className="font-medium">{item.label}</span>
              </label>
            ))}

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Messages by</span>
                <span className="font-semibold">{family?.channels.join(', ')}</span>
              </div>
              <form onSubmit={handleChangePin} className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Parent PIN</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="password"
                    maxLength={4}
                    placeholder="New PIN"
                    value={newPinInput}
                    onChange={(e) => setNewPinInput(e.target.value)}
                    className="w-20 rounded-lg border border-slate-300 px-2 py-1 text-center font-mono"
                  />
                  <button type="submit" className="px-2.5 py-1 rounded-lg bg-[#151B3B] text-white font-bold cursor-pointer">
                    Save
                  </button>
                  {pinSavedMsg && <span className="text-emerald-700 font-semibold">{pinSavedMsg}</span>}
                </div>
              </form>
              <button
                type="button"
                onClick={downloadFamilyData}
                className="inline-flex items-center gap-1.5 text-indigo-700 font-bold hover:underline cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download our data (JSON)
              </button>
              <div>
                <button
                  type="button"
                  onClick={async () => {
                    await apiAction(`/api/families/${family?.id || 'fam-shah'}/delete-request`, 'POST');
                    setDeleteRequested(true);
                  }}
                  className="text-rose-600 font-semibold hover:underline cursor-pointer"
                >
                  {deleteRequested ? '✓ Delete request emailed (handled within 30 days)' : 'Ask to delete our account'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Save Offer Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4">
            <h3 className="font-display text-xl font-bold">Before you go...</h3>
            <p className="text-xs text-slate-600">
              Pause for 4 weeks free instead of cancelling and keep {activeLearner.firstName}’s {activeLearner.streak}-day streak!
            </p>
            <select
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
            >
              <option>Taking a holiday break</option>
              <option>Too busy this term</option>
              <option>Price</option>
            </select>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-amber-400 font-bold text-xs cursor-pointer"
              >
                Take 4-week free pause
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (subs[0]) await apiAction(`/api/subscriptions/${subs[0].id}/status`, 'POST', { status: 'Cancelled' });
                  setShowCancelModal(false);
                }}
                className="px-4 py-2.5 rounded-xl border border-rose-300 text-rose-700 font-bold text-xs cursor-pointer"
              >
                Confirm cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
