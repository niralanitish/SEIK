import React, { useEffect, useState } from 'react';
import { Building2, Users, TrendingUp, AlertTriangle, CheckCircle, ExternalLink } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { getRetirementPlans } from '../services/api';
import { RetirementPlan } from '../types';

export const RetirementPlans: React.FC = () => {
  const [plans, setPlans] = useState<RetirementPlan[]>([]);

  useEffect(() => {
    getRetirementPlans().then(setPlans);
  }, []);

  const totalAssets = plans.reduce((acc, p) => acc + p.totalAssets, 0);
  const totalParticipants = plans.reduce((acc, p) => acc + p.participantsCount, 0);

  const chartData = plans.map((p) => ({
    name: p.planName.split(' ')[0],
    assets: p.totalAssets / 1000000,
    participation: p.participationRatePct,
  }));

  const formatCurrency = (val: number) => `$${(val / 1000000).toFixed(1)}M`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Institutional Retirement Plans</h1>
          <p className="text-xs font-medium text-slate-500 mt-1">
            Fiduciary Plan Sponsor Workstation, 401(k)/403(b) Asset Aggregation & ERISA Compliance.
          </p>
        </div>
        <button className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors shadow-2xs">
          + Add Retirement Plan
        </button>
      </div>

      {/* Top KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Institutional Assets</span>
          <span className="text-2xl font-black text-slate-900 block mt-1">{formatCurrency(totalAssets)}</span>
          <span className="text-[11px] font-semibold text-emerald-700 mt-0.5 block">+9.2% YTD Plan Asset Growth</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Active Plan Participants</span>
          <span className="text-2xl font-black text-slate-900 block mt-1">{totalParticipants}</span>
          <span className="text-[11px] font-semibold text-slate-500 mt-0.5 block">Across 3 Corporate Sponsors</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Avg Participation Rate</span>
          <span className="text-2xl font-black text-slate-900 block mt-1">91.2%</span>
          <span className="text-[11px] font-semibold text-emerald-700 mt-0.5 block">+2.4% vs Industry Benchmark</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Avg Deferral Contribution</span>
          <span className="text-2xl font-black text-slate-900 block mt-1">10.4%</span>
          <span className="text-[11px] font-semibold text-slate-500 mt-0.5 block">Includes Employer Match</span>
        </div>
      </div>

      {/* Analytics Chart */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-2xs">
        <h2 className="text-base font-bold text-slate-900 mb-4">Plan Asset Comparison ($ Millions)</h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
              <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}M`} />
              <Tooltip formatter={(value: any) => [`$${value || 0}M`, 'Plan Assets']} />
              <Bar dataKey="assets" fill="#0B2545" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Plan Sponsor Directory Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Institutional Sponsor Plans</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                <th className="py-3 px-4">Plan Name</th>
                <th className="py-3 px-4">Sponsor Entity</th>
                <th className="py-3 px-4 text-right">Total Assets</th>
                <th className="py-3 px-4 text-right">Participants</th>
                <th className="py-3 px-4 text-right">Participation Rate</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Last Review</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {plans.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-bold text-slate-900">{p.planName}</td>
                  <td className="py-3.5 px-4 text-slate-700">{p.sponsorName}</td>
                  <td className="py-3.5 px-4 text-right font-black text-slate-900">${(p.totalAssets / 1000000).toFixed(2)}M</td>
                  <td className="py-3.5 px-4 text-right font-bold text-slate-900">{p.participantsCount}</td>
                  <td className="py-3.5 px-4 text-right font-bold text-emerald-700">{p.participationRatePct}%</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        p.status === 'Compliant'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">{p.lastReviewDate}</td>
                  <td className="py-3.5 px-4 text-right">
                    <button className="text-xs font-semibold text-blue-700 hover:text-blue-900">Fiduciary Review</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
