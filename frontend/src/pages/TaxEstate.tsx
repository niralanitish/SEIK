import React, { useEffect, useState } from 'react';
import { FileCheck2, ShieldCheck, HeartHandshake, ArrowRight, DollarSign, Calendar, Sparkles } from 'lucide-react';
import { getTaxAndEstateData } from '../services/api';
import { TaxOpportunity, EstateItem, PhilanthropyItem } from '../types';

export const TaxEstate: React.FC = () => {
  const [data, setData] = useState<{
    taxOpportunities: TaxOpportunity[];
    estateItems: EstateItem[];
    philanthropyItems: PhilanthropyItem[];
  } | null>(null);

  useEffect(() => {
    getTaxAndEstateData().then(setData);
  }, []);

  if (!data) return null;

  const { taxOpportunities, estateItems, philanthropyItems } = data;

  const formatCurrency = (val: number) => `$${val.toLocaleString()}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Tax, Estate & Philanthropy Workstation</h1>
          <p className="text-xs font-medium text-slate-500 mt-1">
            Identify tax-loss harvesting, wash-sale windows, Roth conversions, trust documents, and charitable giving.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 self-start sm:self-auto">
          <Sparkles className="w-3.5 h-3.5" /> Est. Total Tax Savings: $154,900
        </span>
      </div>

      {/* Section 1: Active Tax Opportunities */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-blue-700" />
            <h2 className="text-base font-bold text-slate-900">Tax Optimization Opportunities</h2>
          </div>
          <span className="text-xs font-semibold text-slate-500">4 Opportunities Identified</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {taxOpportunities.map((tax) => (
            <div key={tax.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:border-slate-300 transition-colors flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{tax.category}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                    {tax.status}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900">{tax.title}</h3>
                <p className="text-xs text-slate-600 mt-1">{tax.description}</p>
                <p className="text-xs font-semibold text-slate-500 mt-2">Client: {tax.clientName}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Estimated Tax Impact</span>
                  <span className="text-base font-black text-emerald-700">+{formatCurrency(tax.estimatedImpact)}</span>
                </div>
                <button className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 flex items-center gap-1">
                  Execute Opportunity <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Estate Planning & Trusts */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck className="w-5 h-5 text-slate-800" />
          <h2 className="text-base font-bold text-slate-900">Estate Planning & Fiduciary Governance</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {estateItems.map((est) => (
            <div key={est.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase">{est.category}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    est.status === 'Up to Date'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {est.status}
                </span>
              </div>
              <h3 className="text-xs font-bold text-slate-900 line-clamp-2">{est.title}</h3>
              <p className="text-[11px] text-slate-500 mt-1">Client: {est.clientName}</p>
              <p className="text-xs text-slate-600 mt-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">{est.details}</p>
              <span className="text-[10px] text-slate-400 mt-3 block">Last Reviewed: {est.lastUpdated}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Philanthropy & Charitable Giving */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <HeartHandshake className="w-5 h-5 text-rose-600" />
          <h2 className="text-base font-bold text-slate-900">Philanthropy & Donor-Advised Funds</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {philanthropyItems.map((phil) => (
            <div key={phil.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">{phil.category}</span>
                <h3 className="text-xs font-bold text-slate-900 mt-0.5">{phil.title}</h3>
                <p className="text-[11px] text-slate-500">{phil.clientName}</p>
                <div className="flex items-center gap-4 mt-2 text-xs font-semibold">
                  <span className="text-slate-900">Balance: {formatCurrency(phil.grantBalance)}</span>
                  <span className="text-emerald-700">Tax Deduction: {formatCurrency(phil.taxDeductionEst)}</span>
                </div>
              </div>
              <button className="px-3.5 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-200">
                Grant Details
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
