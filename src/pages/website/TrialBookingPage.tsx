import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Calendar, Clock, CheckCircle2, Sparkles, ArrowLeft, Download } from 'lucide-react';
import { LumiMascot } from '../../components/LumiMascot';
import { useLumo } from '../../context/LumoContext';
import type { CourseType } from '../../types/lumo';

const TIMEZONES = [
  { label: 'UK (GMT)', value: 'Europe/London', offsetHours: 0 },
  { label: 'Dubai (GST +4)', value: 'Asia/Dubai', offsetHours: 4 },
  { label: 'India (IST +5:30)', value: 'Asia/Kolkata', offsetHours: 5.5 },
  { label: 'US East (EST -5)', value: 'America/New_York', offsetHours: -5 },
];

export const TrialBookingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { db, apiAction, utmParams, setActiveLearnerId, setRole, trackEvent } = useLumo();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [parentName, setParentName] = useState('Priya Shah');
  const [email, setEmail] = useState('priya@example.com');
  const [mobile, setMobile] = useState('+44 7700 900000');
  const [childFirstName, setChildFirstName] = useState('Rohan');
  const [ageOrYear, setAgeOrYear] = useState(searchParams.get('year') || 'Year 3 (age 7-8)');
  const [course, setCourse] = useState<CourseType>(
    searchParams.get('course') === 'english-eq' ? 'english-eq' : 'mental-maths'
  );
  const [timezone, setTimezone] = useState('Europe/London');
  const [privacyConsent, setPrivacyConsent] = useState(true);
  const [formError, setFormError] = useState('');

  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState<{
    day: string;
    timeUk: string;
    teacherId: string;
    teacherName: string;
  } | null>(null);
  const [holdSeconds, setHoldSeconds] = useState(0);
  const [bookingResult, setBookingResult] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [altRequested, setAltRequested] = useState(false);

  // 10-minute slot hold countdown
  useEffect(() => {
    if (holdSeconds <= 0) return;
    const t = setInterval(() => setHoldSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [holdSeconds]);

  // Compute live slots from teachers approved for the selected course
  const availableSlots = useMemo(() => {
    const teachers = db.staff.filter((s) => s.role === 'Teacher');
    const items: Array<{ day: string; timeUk: string; teacherId: string; teacherName: string }> = [];
    for (const t of teachers) {
      const okCourse =
        course === 'english-eq'
          ? t.coursesApproved.some((c) => c.includes('English'))
          : t.coursesApproved.some((c) => c.includes('Maths'));
      if (!okCourse) continue;
      for (const [day, times] of Object.entries(t.availability || {})) {
        for (const timeUk of times) {
          items.push({ day, timeUk, teacherId: t.id, teacherName: t.name });
        }
      }
    }
    return items;
  }, [db.staff, course]);

  const groupedByDay = useMemo(() => {
    const days = ['Mon', 'Wed', 'Thu', 'Sat'];
    return days.map((d) => ({
      day: d,
      slots: availableSlots.filter((s) => s.day === d),
    }));
  }, [availableSlots]);

  const formatSlotForTz = (timeUk: string) => {
    const tzObj = TIMEZONES.find((z) => z.value === timezone) || TIMEZONES[0];
    if (tzObj.offsetHours === 0) return `${timeUk} GMT`;
    const [h, m] = timeUk.split(':').map(Number);
    const totalMin = h * 60 + m + tzObj.offsetHours * 60;
    const nh = Math.floor(((totalMin % 1440) + 1440) % 1440 / 60);
    const nm = Math.floor(((totalMin % 60) + 60) % 60);
    return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
  };

  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentName.trim() || !email.includes('@') || !mobile.trim() || !childFirstName.trim() || !privacyConsent) {
      setFormError('Please fill in all fields and tick the privacy notice.');
      return;
    }
    setFormError('');
    setStep(2);
  };

  const handleSelectSlot = async (slot: NonNullable<typeof selectedSlot>) => {
    try {
      await apiAction('/api/trials/hold', 'POST', {
        slotId: `${slot.teacherId}-${slot.day}-${slot.timeUk}`,
        sessionKey: email || 'guest',
      });
    } catch {
      // Allow UI selection even if offline fallback
    }
    setSelectedSlot(slot);
    setHoldSeconds(600); // 10-minute hold
    trackEvent('web.trial.slot_held');
  };

  const handleConfirmBooking = async () => {
    if (!selectedSlot) return;
    setSubmitting(true);
    try {
      const slotLabel = `${selectedSlot.day} ${formatSlotForTz(selectedSlot.timeUk)} (${selectedSlot.teacherName})`;
      const result = await apiAction('/api/trials', 'POST', {
        parentName,
        email,
        mobile,
        childFirstName,
        ageOrYear,
        course,
        timezone,
        slotLabel,
        teacherId: selectedSlot.teacherId,
        teacherName: selectedSlot.teacherName,
        sourcePage: '/trial',
        campaign: utmParams.campaign || 'direct',
      });
      setBookingResult({ result, slotLabel });
      if (result?.learner?.id) {
        setActiveLearnerId(result.learner.id);
      }
      trackEvent('web.trial.booked');
      setStep(3);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAskAnotherTime = async () => {
    await apiAction('/api/leads', 'POST', {
      parentName,
      email,
      mobile,
      childName: childFirstName,
      childYear: ageOrYear,
      course,
      city: 'UK',
      message: 'Requested alternative trial time (no listed slot fit)',
      sourcePage: '/trial',
      campaign: utmParams.campaign || 'direct',
      stage: 'New',
      temperature: 'warm',
    });
    setAltRequested(true);
  };

  const downloadIcs = () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Lumo Education//Trial Booking//EN',
      'BEGIN:VEVENT',
      `SUMMARY:Lumo Free Trial — ${childFirstName} (${course === 'mental-maths' ? 'Mental Maths' : 'English + EQ'})`,
      'DESCRIPTION:Join via Lumo Learn -> My Classes 10 minutes before start.',
      'DTSTART:20261216T183000Z',
      'DTEND:20261216T190000Z',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lumo-trial-${childFirstName.toLowerCase()}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#151B3B]">Book a free trial</h1>
          <p className="text-sm text-slate-600">
            No card needed · Real live teacher slots · Auto-creates CRM lead & Lumo Learn account
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className={`px-3 py-1.5 rounded-full ${
                step === n
                  ? 'bg-[#151B3B] text-amber-300'
                  : step > n
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-200 text-slate-600'
              }`}
            >
              Step {n} of 3
            </span>
          ))}
        </div>
      </div>

      {/* 3-Column Visual Flow / Active Step */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* STEP 1 */}
        <form
          onSubmit={handleStep1Next}
          className={`lg:col-span-4 bg-white rounded-3xl p-6 border shadow-sm transition ${
            step === 1 ? 'border-amber-400 ring-2 ring-amber-300/40' : 'border-slate-200 opacity-85'
          }`}
        >
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Step 1 of 3
          </div>
          <h2 className="font-display text-xl font-bold text-[#151B3B] mt-0.5 mb-4">
            About you and your child
          </h2>

          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Parent name</label>
              <input
                type="text"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile (with country code)</label>
              <input
                type="text"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Child’s first name</label>
                <input
                  type="text"
                  value={childFirstName}
                  onChange={(e) => setChildFirstName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Age or school year</label>
                <select
                  value={ageOrYear}
                  onChange={(e) => setAgeOrYear(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-2.5 py-2 bg-white text-xs"
                >
                  <option>Year 1 (age 5-6)</option>
                  <option>Year 2 (age 6-7)</option>
                  <option>Year 3 (age 7-8)</option>
                  <option>Year 4 (age 8-9)</option>
                  <option>Year 5 (age 9-10)</option>
                  <option>Year 6+ (age 10+)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Course</label>
              <select
                value={course}
                onChange={(e) => {
                  setCourse(e.target.value as CourseType);
                  setSelectedSlot(null);
                }}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
              >
                <option value="mental-maths">Mental Maths</option>
                <option value="english-eq">English + EQ</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Your time zone</label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
              >
                {TIMEZONES.map((z) => (
                  <option key={z.value} value={z.value}>
                    {z.label}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-600 pt-1">
              <input
                type="checkbox"
                checked={privacyConsent}
                onChange={(e) => setPrivacyConsent(e.target.checked)}
                className="rounded border-slate-300"
              />
              I agree to the privacy notice
            </label>

            {formError && <p className="text-xs text-red-600 font-medium">{formError}</p>}

            {step === 1 && (
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#151B3B] text-white font-bold text-sm hover:bg-indigo-900 cursor-pointer"
              >
                Continue to pick a slot →
              </button>
            )}
          </div>
        </form>

        {/* STEP 2 */}
        <div
          className={`lg:col-span-4 bg-white rounded-3xl p-6 border shadow-sm flex flex-col justify-between transition ${
            step === 2 ? 'border-amber-400 ring-2 ring-amber-300/40' : 'border-slate-200 opacity-85'
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Step 2 of 3
              </span>
              {holdSeconds > 0 && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                  <Clock className="w-3 h-3" />
                  Held {Math.floor(holdSeconds / 60)}:{String(holdSeconds % 60).padStart(2, '0')}
                </span>
              )}
            </div>
            <h2 className="font-display text-xl font-bold text-[#151B3B] mt-0.5">
              Pick a live trial class
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Only times an approved teacher is free are shown, in your time zone.
            </p>

            <div className="flex items-center justify-between text-xs font-bold text-[#151B3B] mt-4 mb-3">
              <button
                type="button"
                onClick={() => setWeekOffset((w) => Math.max(0, w - 1))}
                className="text-indigo-700 hover:underline cursor-pointer disabled:opacity-40"
                disabled={weekOffset === 0}
              >
                ← Prev
              </button>
              <span>{weekOffset === 0 ? 'Week of 14 Dec' : `Week +${weekOffset}`}</span>
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w + 1)}
                className="text-indigo-700 hover:underline cursor-pointer"
              >
                Next →
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {groupedByDay.map((col) => (
                <div key={col.day} className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase text-slate-400">{col.day}</div>
                  {col.slots.length === 0 ? (
                    <div className="text-[11px] text-slate-400 py-1">No slots</div>
                  ) : (
                    col.slots.slice(0, 3).map((s) => {
                      const isPicked =
                        selectedSlot?.day === s.day &&
                        selectedSlot?.timeUk === s.timeUk &&
                        selectedSlot?.teacherId === s.teacherId;
                      return (
                        <button
                          key={`${s.teacherId}-${s.day}-${s.timeUk}`}
                          type="button"
                          disabled={step < 2}
                          onClick={() => handleSelectSlot(s)}
                          className={`w-full py-2 px-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                            isPicked
                              ? 'bg-[#151B3B] text-amber-300 border-[#151B3B]'
                              : 'bg-[#FAF6EE] hover:bg-amber-100 border-amber-900/10 text-[#151B3B]'
                          }`}
                        >
                          <div>{formatSlotForTz(s.timeUk)}</div>
                          <div className="text-[10px] opacity-75">{s.teacherName}</div>
                        </button>
                      );
                    })
                  )}
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-2">
              <div>
                Not sure of the level?{' '}
                <Link to="/placement" className="font-bold text-indigo-700 underline">
                  Take the 2-minute placement quiz
                </Link>
              </div>
              {!altRequested ? (
                <button
                  type="button"
                  onClick={handleAskAnotherTime}
                  className="text-amber-700 font-semibold hover:underline cursor-pointer"
                >
                  No slot fits? Ask us for another time
                </button>
              ) : (
                <p className="text-emerald-700 font-semibold">
                  ✓ Request logged! A counsellor will WhatsApp you shortly.
                </p>
              )}
            </div>
          </div>

          {step === 2 && (
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
              <button
                type="button"
                disabled={!selectedSlot || submitting}
                onClick={handleConfirmBooking}
                className="flex-1 py-2.5 rounded-xl bg-[#F5A623] hover:bg-amber-400 disabled:opacity-40 text-[#151B3B] font-bold text-sm cursor-pointer"
              >
                {submitting ? 'Confirming...' : 'Confirm free trial'}
              </button>
            </div>
          )}
        </div>

        {/* STEP 3 */}
        <div
          className={`lg:col-span-4 rounded-3xl p-6 shadow-xl flex flex-col justify-between transition ${
            step === 3
              ? 'bg-[#151B3B] text-white ring-2 ring-amber-400'
              : 'bg-[#151B3B]/90 text-indigo-200'
          }`}
        >
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Step 3 of 3
            </div>
            <h2 className="font-display text-2xl font-bold text-white mt-0.5">
              {step === 3 ? "You're booked!" : 'Confirmation'}
            </h2>

            <div className="my-5 flex justify-center">
              <LumiMascot size={76} mood={step === 3 ? 'cheering' : 'happy'} />
            </div>

            {step === 3 ? (
              <div className="space-y-3 text-sm">
                <div className="inline-flex items-center gap-1.5 text-emerald-300 font-bold">
                  <CheckCircle2 className="w-4 h-4" /> Trial confirmed!
                </div>
                <p className="text-indigo-100">
                  <strong className="text-white">{childFirstName}’s trial:</strong>{' '}
                  {bookingResult?.slotLabel}, {course === 'mental-maths' ? 'Mental Maths' : 'English + EQ'}.
                </p>
                <p className="text-xs text-indigo-200">
                  We’ve sent the Zoom details by email and WhatsApp. {childFirstName} can start practising in Glowwood today!
                </p>
              </div>
            ) : (
              <p className="text-xs text-indigo-200">
                Complete Steps 1 & 2 to receive your instant Zoom link, calendar invite, and Glow Buddy setup.
              </p>
            )}
          </div>

          {step === 3 && (
            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setRole('learner');
                  navigate('/learn/profiles');
                }}
                className="w-full py-3 rounded-xl bg-[#F5A623] hover:bg-amber-400 text-[#151B3B] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Set up {childFirstName}’s Glow Buddy
              </button>
              <button
                type="button"
                onClick={downloadIcs}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Add to calendar (.ics)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Behind the scenes indicator */}
      <div className="mt-6 rounded-2xl border border-dashed border-amber-700/40 bg-amber-50/70 px-4 py-3 text-xs text-slate-700">
        <span className="font-bold text-amber-800">Behind the scenes:</span> Booking creates a family, learner, live trial session, and a CRM lead at stage <em>“Trial booked”</em> assigned to a counsellor — visible immediately in <strong>Lumo HQ → CRM</strong>.
      </div>
    </div>
  );
};
