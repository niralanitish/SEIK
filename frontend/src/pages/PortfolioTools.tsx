import React, { useEffect, useState } from 'react';
import { Wrench, Play, CheckCircle2, AlertTriangle, ShieldCheck, Download, Check, Sparkles, RefreshCw } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { getPortfolioToolsData } from '../services/api';

export const PortfolioTools: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [proposalApproved, setProposalApproved] = useState(false);

  useEffect(() => {
    getPortfolioToolsData().then(setData);
  }, []);

  const handleRunAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
    }, 800);
  };

  if (!data) return null;

  const { rebalancingProposal, monteCarlo, esgScore } = data;

  const formatCurrency = (val: number) => `$${val.toLocaleString()}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Advisor Portfolio Workstation</h1>
          <p className="text-xs font-medium text-slate-500 mt-1">
            Algorithmic Portfolio Rebalancing, Tax-Aware Execution, Monte Carlo Simulations, and ESG Risk Analytics.
          </p>
        </div>

        <button
          onClick={handleRunAnalysis}
          disabled={isAnalyzing}
          className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-all shadow-md flex items-center gap-2 self-start sm:self-auto"
        >
          {isAnalyzing ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-blue-400" /> Computing Rebalancing Engine...
            </>
          ) : (
            <>
              <Play className="w-4 h-4 text-emerald-400 fill-emerald-400" /> Run Full Rebalance & Monte Carlo Analysis
            </>
          )}
        </button>
      </div>

      {/* Top Workstation Status Banner */}
      <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-400 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Active Rebalancing Proposal Ready</h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Client: <strong className="text-white">{rebalancingProposal.clientName}</strong> ({rebalancingProposal.accountName})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 text-xs border-t md:border-t-0 border-slate-800 pt-3 md:pt-0">
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Estimated Tax Impact</span>
            <span className="text-amber-400 font-black text-sm">{formatCurrency(rebalancingProposal.estimatedTaxImpact)}</span>
          </div>
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Risk Change</span>
            <span className="text-emerald-400 font-black text-sm">{rebalancingProposal.estimatedRiskChange}</span>
          </div>
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">ESG Sustainability</span>
            <span className="text-blue-300 font-black text-sm">{esgScore}/100</span>
          </div>
        </div>
      </div>

      {/* Rebalancing Proposal Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Tax-Aware Rebalancing Proposal Table
          </h2>
          <span className="text-xs font-semibold text-slate-500">Target Model: Moderate Growth 70/30</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-500 font-bold uppercase">
                <th className="py-3 px-4">Asset Class</th>
                <th className="py-3 px-4 text-right">Current Allocation</th>
                <th className="py-3 px-4 text-right">Target Allocation</th>
                <th className="py-3 px-4 text-right">Deviation</th>
                <th className="py-3 px-4">Recommended Action</th>
                <th className="py-3 px-4 text-right">Est. Tax Impact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {rebalancingProposal.currentAllocation.map((row: any) => (
                <tr key={row.Category} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-bold text-slate-900">{row.Category}</td>
                  <td className="py-3.5 px-4 text-right font-bold text-slate-900">{row.CurrentPct}%</td>
                  <td className="py-3.5 px-4 text-right text-slate-600 font-semibold">{row.TargetPct}%</td>
                  <td className={`py-3.5 px-4 text-right font-bold ${row.DeviationPct > 0 ? 'text-amber-700' : 'text-slate-600'}`}>
                    {row.DeviationPct > 0 ? `+${row.DeviationPct}%` : `${row.DeviationPct}%`}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        row.Action === 'REDUCE'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : row.Action === 'INCREASE'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {row.Action}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-slate-900">
                    {row.EstTaxImpact > 0 ? formatCurrency(row.EstTaxImpact) : '$0'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Trades generated consider wash-sale rules and client capital gains budget.
          </p>

          <div className="flex items-center gap-2">
            <button className="px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-100 flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Export Trade Blotter
            </button>
            <button
              onClick={() => setProposalApproved(true)}
              disabled={proposalApproved}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                proposalApproved
                  ? 'bg-emerald-600 text-white cursor-default'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              {proposalApproved ? (
                <>
                  <Check className="w-4 h-4" /> Proposal Approved & Sent to Custodian
                </>
              ) : (
                'Approve & Execute Rebalance'
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Monte Carlo Analysis Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white p-6 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Monte Carlo Wealth Projection (10,000 Simulations)</h2>
              <p className="text-xs text-slate-500">Percentile distribution of terminal wealth at horizon</p>
            </div>

            <div className="text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Probability of Success</span>
              <span className="text-xl font-black text-emerald-700">82%</span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monteCarlo} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <XAxis dataKey="percentile" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v / 1000000).toFixed(1)}M`} />
                <Tooltip formatter={(value: any) => [`$${((value || 0) / 1000000).toFixed(2)}M`, 'Projected Wealth']} />
                <Bar dataKey="portfolioValue" fill="#0B2545" radius={[6, 6, 0, 0]}>
                  {monteCarlo.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={index === 2 ? '#0B2545' : index > 2 ? '#1E7A45' : '#64748B'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ESG & Risk Diagnostics (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">ESG & Sustainability Score</h3>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-slate-900">82 / 100</span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">Leader (AAA)</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Low carbon intensity & strong corporate governance rating.</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Projected Retirement Income</h3>
            <span className="text-2xl font-black text-slate-900 block">$186,000 / yr</span>
            <p className="text-[11px] text-slate-500 mt-1">Inflation-adjusted annual sustainable withdrawal rate (4.0%).</p>
          </div>
        </div>
      </div>
    </div>
  );
};
