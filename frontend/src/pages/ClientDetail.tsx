import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldCheck,
  Building,
  Target,
  FileCheck2,
  FileText,
  MessageSquare,
  History,
  Mail,
  Phone,
  MapPin,
  ExternalLink,
  Plus,
} from 'lucide-react';
import { getClientById } from '../services/api';
import {
  Client,
  ClientAccount,
  Holding,
  Goal,
  TaxOpportunity,
  DocumentItem,
  ActivityItem,
} from '../types';

export const ClientDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<
    'Overview' | 'Accounts' | 'Holdings' | 'Goals' | 'Tax' | 'Documents' | 'Messages' | 'Activity'
  >('Overview');

  const [data, setData] = useState<{
    client: Client | undefined;
    accounts: ClientAccount[];
    holdings: Holding[];
    goals: Goal[];
    taxOpportunities: TaxOpportunity[];
    documents: DocumentItem[];
    activities: ActivityItem[];
  } | null>(null);

  useEffect(() => {
    if (id) {
      getClientById(id).then(setData);
    }
  }, [id]);

  if (!data || !data.client) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-slate-900 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold text-slate-500">Loading Client Workstation...</p>
        </div>
      </div>
    );
  }

  const { client, accounts, holdings, goals, taxOpportunities, documents, activities } = data;

  const formatCurrency = (val: number) => `$${val.toLocaleString()}`;
  const formatAUM = (val: number) => `$${(val / 1000000).toFixed(2)}M`;

  return (
    <div className="space-y-6">
      {/* Top Back Nav & Quick Actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/clients')}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Clients Directory
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/portfolio-tools')}
            className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
          >
            Run Rebalance Proposal
          </button>
          <button
            onClick={() => navigate('/messages')}
            className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors flex items-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5" /> Message Client
          </button>
        </div>
      </div>

      {/* Client Profile Header Card */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-slate-900 text-white font-black text-xl flex items-center justify-center shrink-0 border border-slate-800 shadow-sm">
              {client.name.split(' ').map((n) => n[0]).join('')}
            </div>

            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">{client.name}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {client.status} Client
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-600 mt-0.5">{client.household}</p>

              <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-500 font-medium">
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400" /> {client.email}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> {client.phone}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" /> {client.location}
                </span>
              </div>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 border-t lg:border-t-0 lg:border-l border-slate-200 pt-4 lg:pt-0 lg:pl-6">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total AUM</span>
              <span className="text-lg font-black text-slate-900 block">{formatAUM(client.aum)}</span>
              <span className="text-[10px] font-semibold text-emerald-700">+6.4% YTD</span>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Risk Profile</span>
              <span className="text-sm font-bold text-slate-900 block mt-0.5">{client.riskProfile}</span>
              <span className="text-[10px] text-slate-500 font-medium">Target Score 60/100</span>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Primary Advisor</span>
              <span className="text-xs font-bold text-slate-900 block mt-0.5">{client.primaryAdvisor}</span>
              <span className="text-[10px] text-slate-500 font-medium">Joined {client.joinedDate}</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 border-t border-slate-200 mt-6 pt-4 overflow-x-auto">
          {(
            [
              { name: 'Overview', icon: ShieldCheck },
              { name: 'Accounts', icon: Building },
              { name: 'Holdings', icon: ShieldCheck },
              { name: 'Goals', icon: Target },
              { name: 'Tax', icon: FileCheck2 },
              { name: 'Documents', icon: FileText },
              { name: 'Messages', icon: MessageSquare },
              { name: 'Activity', icon: History },
            ] as const
          ).map((tab) => {
            const IconComp = tab.icon;
            return (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === tab.name
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <IconComp className="w-3.5 h-3.5" />
                {tab.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content Display */}
      {activeTab === 'Overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            {/* Accounts Summary */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Custodial Accounts ({accounts.length})</h3>
                <button onClick={() => setActiveTab('Accounts')} className="text-xs font-semibold text-blue-700 hover:text-blue-900">
                  Manage Accounts
                </button>
              </div>
              <div className="space-y-3">
                {accounts.map((acc) => (
                  <div key={acc.id} className="p-3 rounded-lg border border-slate-100 bg-slate-50/50 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{acc.accountName}</h4>
                      <p className="text-[11px] text-slate-500">
                        {acc.accountType} • {acc.custodian} ({acc.accountNumber})
                      </p>
                    </div>
                    <span className="text-xs font-black text-slate-900">{formatCurrency(acc.balance)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Goals */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Linked Financial Goals</h3>
                <button onClick={() => setActiveTab('Goals')} className="text-xs font-semibold text-blue-700 hover:text-blue-900">
                  View Details
                </button>
              </div>
              <div className="space-y-3">
                {goals.map((g) => (
                  <div key={g.id} className="p-3 rounded-lg border border-slate-100 bg-slate-50/50">
                    <div className="flex justify-between items-center text-xs font-bold mb-1">
                      <span className="text-slate-900">{g.title}</span>
                      <span className="text-emerald-700">{Math.round((g.currentAmount / g.targetAmount) * 100)}% Funded</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mb-1">
                      <div className="h-full bg-slate-900" style={{ width: `${(g.currentAmount / g.targetAmount) * 100}%` }} />
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>Current: {formatCurrency(g.currentAmount)}</span>
                      <span>Target: {formatCurrency(g.targetAmount)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            {/* Tax Opportunities */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3">Active Tax Opportunities</h3>
              <div className="space-y-3">
                {taxOpportunities.map((t) => (
                  <div key={t.id} className="p-3 rounded-lg border border-amber-200 bg-amber-50/30">
                    <div className="flex justify-between items-start">
                      <h4 className="text-xs font-bold text-slate-900">{t.title}</h4>
                      <span className="text-xs font-black text-amber-700">+${t.estimatedImpact.toLocaleString()} Tax Savings</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1">{t.description}</p>
                    <span className="text-[10px] font-semibold text-slate-400 mt-2 block">Deadline: {t.deadline}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Timeline */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3">Client Log</h3>
              <div className="space-y-3">
                {activities.slice(0, 3).map((act) => (
                  <div key={act.id} className="text-xs border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                    <p className="font-bold text-slate-900">{act.title}</p>
                    <p className="text-slate-600 mt-0.5">{act.description}</p>
                    <span className="text-[10px] text-slate-400 block mt-1">{act.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Accounts */}
      {activeTab === 'Accounts' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
          <h2 className="text-sm font-bold text-slate-900 mb-4">Custodial & Advisory Accounts</h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                <th className="py-2.5 px-3">Account Name</th>
                <th className="py-2.5 px-3">Account Type</th>
                <th className="py-2.5 px-3">Custodian</th>
                <th className="py-2.5 px-3">Account Number</th>
                <th className="py-2.5 px-3 text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {accounts.map((acc) => (
                <tr key={acc.id} className="hover:bg-slate-50">
                  <td className="py-3 px-3 font-bold text-slate-900">{acc.accountName}</td>
                  <td className="py-3 px-3 text-slate-700">{acc.accountType}</td>
                  <td className="py-3 px-3 text-slate-700">{acc.custodian}</td>
                  <td className="py-3 px-3 text-slate-500 font-mono text-[11px]">{acc.accountNumber}</td>
                  <td className="py-3 px-3 text-right font-black text-slate-900">{formatCurrency(acc.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab: Holdings */}
      {activeTab === 'Holdings' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
          <h2 className="text-sm font-bold text-slate-900 mb-4">Current Asset Holdings & Positions</h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                <th className="py-2.5 px-3">Ticker</th>
                <th className="py-2.5 px-3">Security Name</th>
                <th className="py-2.5 px-3">Asset Class</th>
                <th className="py-2.5 px-3 text-right">Allocation %</th>
                <th className="py-2.5 px-3 text-right">Market Value</th>
                <th className="py-2.5 px-3 text-right">Unrealized Gain / Loss</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {holdings.map((h) => (
                <tr key={h.symbol} className="hover:bg-slate-50">
                  <td className="py-3 px-3 font-bold text-slate-900 font-mono">{h.symbol}</td>
                  <td className="py-3 px-3 text-slate-700 font-semibold">{h.name}</td>
                  <td className="py-3 px-3 text-slate-600">{h.assetClass}</td>
                  <td className="py-3 px-3 text-right font-bold text-slate-900">{h.allocationPct}%</td>
                  <td className="py-3 px-3 text-right font-black text-slate-900">{formatCurrency(h.value)}</td>
                  <td
                    className={`py-3 px-3 text-right font-bold ${
                      h.unrealizedGainLoss >= 0 ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {h.unrealizedGainLoss >= 0 ? '+' : ''}
                    {formatCurrency(h.unrealizedGainLoss)} ({h.gainPct}%)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab: Goals, Tax, Documents, Messages, Activity */}
      {['Goals', 'Tax', 'Documents', 'Messages', 'Activity'].includes(activeTab) && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs text-center py-12">
          <h3 className="text-sm font-bold text-slate-900">{activeTab} Details for {client.name}</h3>
          <p className="text-xs text-slate-500 mt-1">Consolidated records actively synced from custodian data feeds.</p>
          <button
            onClick={() => navigate(`/${activeTab.toLowerCase() === 'tax' ? 'tax-estate' : activeTab.toLowerCase()}`)}
            className="mt-4 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
          >
            Open Global {activeTab} Workstation
          </button>
        </div>
      )}
    </div>
  );
};
