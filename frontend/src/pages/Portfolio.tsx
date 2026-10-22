import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts';
import { ArrowUpRight, ShieldCheck, Download, RefreshCw } from 'lucide-react';
import { getDashboardData } from '../services/api';
import { useNavigate } from 'react-router-dom';

export const Portfolio: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [timeframe, setTimeframe] = useState<'1M' | '3M' | '6M' | 'YTD' | '1Y' | '5Y'>('YTD');

  useEffect(() => {
    getDashboardData().then(setData);
  }, []);

  if (!data) return null;

  const currentChartData = data.performanceChart[timeframe] || data.performanceChart['YTD'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Portfolio Analytics & Asset Allocation</h1>
          <p className="text-xs font-medium text-slate-500 mt-1">
            Consolidated Multi-Custodial Portfolio Performance, Benchmark Relative Return, and Asset Spread.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/portfolio-tools')}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors shadow-2xs flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Rebalance Engine
          </button>
          <button className="px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" /> Export Analytics
          </button>
        </div>
      </div>

      {/* Main Chart */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Consolidated Value</span>
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-black text-slate-900">$12,840,000</span>
              <span className="inline-flex items-center text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                <ArrowUpRight className="w-3.5 h-3.5" /> +8.6% YTD vs Benchmark +7.5%
              </span>
            </div>
          </div>

          <div className="flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200 shrink-0">
            {(['1M', '3M', '6M', 'YTD', '1Y', '5Y'] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                  timeframe === tf ? 'bg-slate-900 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={currentChartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="pGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0B2545" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0B2545" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={{ stroke: '#E2E8F0' }} />
              <YAxis
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `$${(v / 1000000).toFixed(1)}M`}
              />
              <Tooltip
                contentStyle={{ backgroundColor: '#0F172A', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                formatter={(value: any) => [`$${((value || 0) / 1000000).toFixed(3)}M`, 'Value']}
              />
              <Area type="monotone" dataKey="portfolio" name="Portfolio Value" stroke="#0B2545" strokeWidth={2.5} fill="url(#pGrad)" />
              <Area type="monotone" dataKey="benchmark" name="Benchmark" stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="4 4" fill="none" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Asset Spread & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 mb-1">Asset Allocation Spread</h2>
            <p className="text-xs text-slate-500 mb-4">Tactical target vs current holding distribution</p>
          </div>

          <div className="h-60 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.assetAllocation} cx="50%" cy="50%" innerRadius={60} outerRadius={85} paddingAngle={4} dataKey="value">
                  {data.assetAllocation.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => [`$${((value || 0) / 1000000).toFixed(2)}M`, 'Value']} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-black text-slate-900">$12.84M</span>
              <span className="text-[10px] font-bold text-slate-400">100% ALLOCATED</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-slate-200 shadow-2xs">
          <h2 className="text-base font-bold text-slate-900 mb-4">Detailed Asset Class Breakdown</h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                <th className="py-2.5 px-3">Asset Class</th>
                <th className="py-2.5 px-3 text-right">Target %</th>
                <th className="py-2.5 px-3 text-right">Current %</th>
                <th className="py-2.5 px-3 text-right">Market Value</th>
                <th className="py-2.5 px-3 text-right">Variance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {data.assetAllocation.map((item: any) => {
                const targetPct = item.name === 'Equities' ? 52 : item.name === 'Fixed Income' ? 25 : item.name === 'Alternatives' ? 10 : item.name === 'Cash' ? 8 : 5;
                const variance = item.pct - targetPct;
                return (
                  <tr key={item.name} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-bold text-slate-900 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      {item.name}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-600 font-semibold">{targetPct}%</td>
                    <td className="py-3 px-3 text-right font-bold text-slate-900">{item.pct}%</td>
                    <td className="py-3 px-3 text-right font-black text-slate-900">${(item.value / 1000000).toFixed(2)}M</td>
                    <td className={`py-3 px-3 text-right font-bold ${variance > 0 ? 'text-amber-700' : 'text-slate-600'}`}>
                      {variance > 0 ? `+${variance.toFixed(1)}%` : `${variance.toFixed(1)}%`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
