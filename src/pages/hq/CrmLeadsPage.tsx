import React, { useMemo, useState } from 'react';
import { AlertTriangle, MessageCircle, CheckCircle2 } from 'lucide-react';
import { useLumo } from '../../context/LumoContext';
import type { Lead } from '../../types/lumo';

const STAGES: Lead['stage'][] = ['New', 'Contacted', 'Trial booked', 'Trial done', 'Joined', 'Lost'];

export const CrmLeadsPage: React.FC = () => {
  const { db, apiAction } = useLumo();
  const [tab, setTab] = useState<'Enquiries' | 'Funnel' | 'Trial times' | 'Follow-ups'>('Enquiries');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [onlyOverdue, setOnlyOverdue] = useState(false);
  const [sentFollowUps, setSentFollowUps] = useState<string[]>([]);

  const overdueCount = db.leads.filter((l) => l.stage === 'New' && l.overdue1h).length;

  const filteredLeads = useMemo(() => {
    return db.leads.filter((l) => {
      if (onlyOverdue && !(l.stage === 'New' && l.overdue1h)) return false;
      if (stageFilter !== 'all' && l.stage !== stageFilter) return false;
      return true;
    });
  }, [db.leads, stageFilter, onlyOverdue]);

  const kofiLead = db.leads.find((l) => l.stage === 'Trial done') || db.leads[0];

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Leads</h1>
          <div className="inline-flex rounded-full bg-white border border-slate-200 p-1 text-xs">
            {(['Enquiries', 'Funnel', 'Trial times', 'Follow-ups'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`px-3 py-1 rounded-full font-bold cursor-pointer ${
                  tab === t ? 'bg-[#151B3B] text-white' : 'text-slate-600'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {overdueCount > 0 && (
          <button
            type="button"
            onClick={() => {
              setOnlyOverdue((v) => !v);
              setStageFilter('all');
            }}
            className="px-3.5 py-2 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
            {overdueCount} new lead(s) not contacted for over 1 hour
          </button>
        )}
      </div>

      {/* Stage Counters */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {STAGES.map((st) => {
          const count = db.leads.filter((l) => l.stage === st).length;
          const active = stageFilter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => {
                setOnlyOverdue(false);
                setStageFilter(active ? 'all' : st);
              }}
              className={`bg-white rounded-2xl border p-3 text-left transition cursor-pointer ${
                active ? 'border-amber-500 ring-2 ring-amber-300/40' : 'border-slate-200'
              }`}
            >
              <div className="font-display text-2xl font-bold">{count}</div>
              <div className="text-xs text-slate-500">{st}</div>
            </button>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-5">
          {/* Enquiries Table */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 overflow-x-auto">
            <h2 className="font-display text-base font-bold mb-3">Enquiries ({filteredLeads.length})</h2>
            <table className="w-full text-xs text-left">
              <thead className="text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2">Enquiry</th>
                  <th className="py-2">Came from</th>
                  <th className="py-2">Stage</th>
                  <th className="py-2">Owner</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((l) => (
                  <tr key={l.id} className="border-b border-slate-100">
                    <td className="py-2.5">
                      <div className="font-bold flex items-center gap-1.5">
                        {l.parentName}
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] ${
                            l.temperature === 'hot'
                              ? 'bg-amber-100 text-amber-800'
                              : l.temperature === 'warm'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {l.temperature}
                        </span>
                        {l.matchedLearnerId && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px]">
                            matched
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {l.childName} ({l.childYear}) · {l.course} · {l.city}
                      </div>
                    </td>
                    <td className="py-2.5 text-[11px] text-slate-600">
                      <div>{l.sourcePage}</div>
                      <div>{l.campaign}</div>
                    </td>
                    <td className="py-2.5">
                      <select
                        value={l.stage}
                        onChange={(e) => apiAction(`/api/leads/${l.id}`, 'PATCH', { stage: e.target.value })}
                        className="rounded-lg border border-slate-300 px-2 py-1 bg-white"
                      >
                        {STAGES.map((st) => (
                          <option key={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5">{l.owner}</td>
                    <td className="py-2.5">
                      <a
                        href={`https://wa.me/${l.mobile.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-emerald-500 text-white font-bold inline-flex items-center gap-1"
                      >
                        <MessageCircle className="w-3 h-3" /> WhatsApp
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Funnel by Landing Page */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 text-xs">
            <h2 className="font-display text-base font-bold mb-3">Funnel by landing page · last 30 days</h2>
            <table className="w-full text-left">
              <thead className="text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-1.5">Group</th>
                  <th className="py-1.5">Enquiries</th>
                  <th className="py-1.5">Trials</th>
                  <th className="py-1.5">Students</th>
                  <th className="py-1.5">Rate</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="py-2 font-semibold">/online-abacus-classes-uk</td>
                  <td className="py-2">35</td>
                  <td className="py-2">14</td>
                  <td className="py-2">4</td>
                  <td className="py-2 font-bold">11%</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2 font-semibold">/courses/english-eq</td>
                  <td className="py-2">18</td>
                  <td className="py-2">7</td>
                  <td className="py-2">2</td>
                  <td className="py-2 font-bold">11%</td>
                </tr>
                <tr>
                  <td className="py-2 font-semibold">Direct</td>
                  <td className="py-2">12</td>
                  <td className="py-2">4</td>
                  <td className="py-2">1</td>
                  <td className="py-2 font-bold">8%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Trial Outcome & Follow-ups */}
        <div className="lg:col-span-5 space-y-5 text-xs">
          {kofiLead && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h2 className="font-display text-base font-bold">Trial outcome · {kofiLead.parentName}</h2>
              <p className="text-slate-600">{kofiLead.trialSlotLabel || kofiLead.message}</p>
              <p>{kofiLead.note}</p>
              <button
                type="button"
                onClick={() => apiAction(`/api/leads/${kofiLead.id}/convert`, 'POST')}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold cursor-pointer"
              >
                {kofiLead.stage === 'Joined' ? '✓ Converted to paid' : 'Convert to paid'}
              </button>
              <p className="text-[11px] text-slate-500">
                Creates student & plan, sends payment link, assigns coordinator and batch, moves lead to Joined.
              </p>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h2 className="font-display text-base font-bold">Follow-ups (Win back · Referral · Review)</h2>
            <div className="p-3 rounded-xl bg-[#FAF6EE] space-y-2">
              <div className="font-bold">Tom Hill · asked about a trial 6 weeks ago</div>
              <p className="italic text-slate-700">
                “Hi Tom, Lumi here from Lumo! We’d love to give Ella a free week in Glowwood...”
              </p>
              <div className="flex gap-2">
                <a
                  href="https://wa.me/447733445566"
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
                >
                  Open WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => setSentFollowUps((s) => [...s, 'tom-hill'])}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold cursor-pointer inline-flex items-center gap-1"
                >
                  {sentFollowUps.includes('tom-hill') ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Sent
                    </>
                  ) : (
                    'Mark as sent'
                  )}
                </button>
              </div>
              <p className="text-[10px] text-slate-500">Nothing is sent without a person pressing send.</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-1.5">
            <h2 className="font-display text-base font-bold">Activity & referrals</h2>
            <div>• 24 Nov · Call with Sara · no answer</div>
            <div>• Referral code <strong>PRIYA-GLOW</strong> · 1 family joined</div>
          </div>
        </div>
      </div>
    </div>
  );
};
