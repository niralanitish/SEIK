import React, { useEffect, useState } from 'react';
import { UserCheck, BookOpen, Shield, TrendingUp, Award, CheckCircle2, ChevronRight } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';
import { getParticipants } from '../services/api';
import { Participant } from '../types';

export const Participants: React.FC = () => {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null);

  useEffect(() => {
    getParticipants().then((res) => {
      setParticipants(res);
      if (res.length > 0) setSelectedParticipant(res[0]);
    });
  }, []);

  if (!selectedParticipant) return null;

  const projectionData = [
    { age: 46, balance: 348500 },
    { age: 50, balance: 520000 },
    { age: 55, balance: 840000 },
    { age: 60, balance: 1350000 },
    { age: 65, balance: 2150000 },
  ];

  const formatCurrency = (val: number) => `$${val.toLocaleString()}`;

  return (
    <div className="space-y-6">
      {/* Header & Participant Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Retirement Participant Portal</h1>
          <p className="text-xs font-medium text-slate-500 mt-1">
            Personalized 401(k) balance projection, contribution rates, and financial education resources.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Participant View:</span>
          <select
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-900 bg-white"
            value={selectedParticipant.id}
            onChange={(e) => {
              const p = participants.find((x) => x.id === e.target.value);
              if (p) setSelectedParticipant(p);
            }}
          >
            {participants.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.planName.split(' ')[0]})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Participant Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Account Balance</span>
          <span className="text-2xl font-black text-slate-900 block mt-1">{formatCurrency(selectedParticipant.accountBalance)}</span>
          <span className="text-[11px] font-semibold text-emerald-700 mt-0.5 block">+11.4% 1-Year Growth</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Contribution Rate</span>
          <span className="text-2xl font-black text-slate-900 block mt-1">{selectedParticipant.contributionRatePct}%</span>
          <span className="text-[11px] font-semibold text-slate-500 mt-0.5 block">Pre-tax Payroll Deferral</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Employer Match</span>
          <span className="text-2xl font-black text-slate-900 block mt-1">{selectedParticipant.employerMatchPct}%</span>
          <span className="text-[11px] font-semibold text-emerald-700 mt-0.5 block">100% Match Maximized</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Retirement Readiness</span>
          <span className="text-2xl font-black text-emerald-700 block mt-1">{selectedParticipant.retirementReadinessScore}/100</span>
          <span className="text-[11px] font-semibold text-slate-500 mt-0.5 block">On Track for Age 65</span>
        </div>
      </div>

      {/* Projection Chart & Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-slate-200 shadow-2xs">
          <h2 className="text-base font-bold text-slate-900 mb-1">Projected Retirement Wealth at Age 65</h2>
          <p className="text-xs text-slate-500 mb-4">Assuming 7% annual return & current payroll contribution rate</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={projectionData}>
                <XAxis dataKey="age" stroke="#94A3B8" fontSize={11} tickFormatter={(v) => `Age ${v}`} />
                <YAxis stroke="#94A3B8" fontSize={11} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(value: any) => [`$${(value || 0).toLocaleString()}`, 'Projected Balance']} />
                <Line type="monotone" dataKey="balance" stroke="#0B2545" strokeWidth={3} dot={{ r: 4, fill: '#0B2545' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Personalized Recommendations */}
        <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 mb-4">Personalized Recommendations</h2>
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-slate-900">Increase Contribution by +1%</h4>
                  <p className="text-slate-600 mt-0.5">Boost your projected age 65 balance by +$145,000 with zero impact on lifestyle.</p>
                </div>
              </div>

              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-slate-900">Auto-Rebalance Enabled</h4>
                  <p className="text-slate-600 mt-0.5">Your target-date fund automatically adjusts asset allocation as you near retirement.</p>
                </div>
              </div>
            </div>
          </div>

          <button className="w-full mt-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800">
            Adjust Contribution Rate
          </button>
        </div>
      </div>

      {/* Financial Education Cards */}
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-3">Participant Education & Guides</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: 'Retirement Basics 101', desc: 'Understanding pre-tax vs Roth 401(k) contributions.', icon: BookOpen },
            { title: 'Understanding Asset Allocation', desc: 'How risk and return balance across stocks & bonds.', icon: Shield },
            { title: 'Social Security Integration', desc: 'Maximizing your monthly benefit claiming strategy.', icon: Award },
            { title: 'Healthcare & HSA Planning', desc: 'Covering medical expenses tax-free in retirement.', icon: TrendingUp },
          ].map((card, i) => {
            const IconComponent = card.icon;
            return (
              <div key={i} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:border-slate-300 transition-colors">
                <div className="p-2 w-fit rounded-lg bg-slate-100 mb-3">
                  <IconComponent className="w-4 h-4 text-slate-800" />
                </div>
                <h3 className="text-xs font-bold text-slate-900">{card.title}</h3>
                <p className="text-[11px] text-slate-500 mt-1">{card.desc}</p>
                <button className="mt-3 text-xs font-semibold text-blue-700 hover:text-blue-900 flex items-center gap-1">
                  Read Article <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
