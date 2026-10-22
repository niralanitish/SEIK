import React, { useEffect, useState } from 'react';
import { BarChart3, Download, Filter, FileText, Plus, CheckCircle2, X } from 'lucide-react';
import { getReports } from '../services/api';
import { ReportItem } from '../types';

export const Reports: React.FC = () => {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [dateFilter, setDateFilter] = useState('All Dates');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [genSuccess, setGenSuccess] = useState(false);

  useEffect(() => {
    getReports().then(setReports);
  }, []);

  const handleGenerateReport = (e: React.FormEvent) => {
    e.preventDefault();
    setGenSuccess(true);
    setTimeout(() => {
      setGenSuccess(false);
      setIsGenerateModalOpen(false);
    }, 1000);
  };

  const filteredReports = reports.filter((r) => {
    if (categoryFilter !== 'All Categories' && r.category !== categoryFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Institutional Reports & Audit Center</h1>
          <p className="text-xs font-medium text-slate-500 mt-1">
            Automated PDF performance statements, tax loss harvest summaries, and ERISA fiduciary audits.
          </p>
        </div>
        <button
          onClick={() => setIsGenerateModalOpen(true)}
          className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors shadow-2xs flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Generate Custom Report
        </button>
      </div>

      {/* Report Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { name: 'Portfolio Performance Review', desc: 'Attribution, benchmark relative return & fee analysis.' },
          { name: 'Household Wealth Summary', desc: 'Consolidated balance sheet across all family accounts.' },
          { name: 'Tax Loss Harvesting & Gain Audit', desc: 'Harvesting log, wash-sale audit, and capital gain budget.' },
          { name: 'Retirement Plan Fiduciary Governance', desc: 'ERISA compliance, participation rates, and fund performance.' },
          { name: 'Beneficiary & Estate Disclosure', desc: 'Primary/contingent trust allocation matrix.' },
          { name: 'Advisor Activity & Billable AUM', desc: 'Advisory fee breakdown and compliance logs.' },
        ].map((card, i) => (
          <div key={i} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:border-slate-300 transition-colors flex flex-col justify-between">
            <div>
              <FileText className="w-5 h-5 text-blue-600 mb-2" />
              <h3 className="text-xs font-bold text-slate-900">{card.name}</h3>
              <p className="text-[11px] text-slate-500 mt-1">{card.desc}</p>
            </div>
            <button
              onClick={() => setIsGenerateModalOpen(true)}
              className="mt-4 w-full py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-200"
            >
              Generate Report
            </button>
          </div>
        ))}
      </div>

      {/* Filter Bar & Generated Reports Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Recent Generated Reports Archive</h2>

          <div className="flex items-center gap-3">
            <select
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All Categories">All Report Types</option>
              <option value="Portfolio Performance">Portfolio Performance</option>
              <option value="Tax Report">Tax Report</option>
              <option value="Retirement Plan Report">Retirement Plan Report</option>
            </select>
          </div>
        </div>

        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-500 font-bold uppercase">
              <th className="py-3 px-4">Report Name</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Client / Entity</th>
              <th className="py-3 px-4">Generated Date</th>
              <th className="py-3 px-4">Format</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {filteredReports.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50">
                <td className="py-3.5 px-4 font-bold text-slate-900">{r.reportName}</td>
                <td className="py-3.5 px-4 text-slate-600 font-semibold">{r.category}</td>
                <td className="py-3.5 px-4 text-slate-700">{r.clientOrHousehold}</td>
                <td className="py-3.5 px-4 text-slate-500">{r.generatedDate}</td>
                <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600">{r.format} ({r.fileSize})</td>
                <td className="py-3.5 px-4 text-right">
                  <button className="text-xs font-semibold text-blue-700 hover:text-blue-900 flex items-center justify-end gap-1 ml-auto">
                    <Download className="w-3.5 h-3.5" /> Download
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Generate Report Modal */}
      {isGenerateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-md p-5">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-900 text-sm">Generate Financial Report</h3>
              <button onClick={() => setIsGenerateModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            {genSuccess ? (
              <div className="py-8 text-center text-emerald-700 font-bold text-xs flex flex-col items-center gap-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600" /> Report Generated & Added to Archive!
              </div>
            ) : (
              <form onSubmit={handleGenerateReport} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Select Client or Household</label>
                  <select className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold">
                    <option>Anderson Family Trust ($3.42M)</option>
                    <option>Sarah & Marcus Vance ($5.18M)</option>
                    <option>Apex Technology 401(k) Plan ($48.5M)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Timeframe / Period</label>
                  <select className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold">
                    <option>Q2 2026 Consolidated</option>
                    <option>2026 YTD (Jan - Aug)</option>
                    <option>Full Year 2025 Audit</option>
                  </select>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button type="button" onClick={() => setIsGenerateModalOpen(false)} className="px-3 py-2 border rounded-lg text-xs">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold">
                    Compile & Export PDF
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
