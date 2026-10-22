import React, { useEffect, useState } from 'react';
import { Layers, CheckCircle2, RefreshCw, Power } from 'lucide-react';
import { getIntegrations } from '../services/api';
import { IntegrationItem } from '../types';

export const Integrations: React.FC = () => {
  const [integrations, setIntegrations] = useState<IntegrationItem[]>([]);

  useEffect(() => {
    getIntegrations().then(setIntegrations);
  }, []);

  const toggleConnection = (id: string) => {
    setIntegrations((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isConnected: !item.isConnected } : item))
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Financial SaaS Integrations Hub</h1>
          <p className="text-xs font-medium text-slate-500 mt-1">
            Custodial API Data Feeds, CRM Synchronization, e-Signature, and Institutional Recordkeepers.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 self-start sm:self-auto">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 5 Active Data Connectors
        </span>
      </div>

      {/* Integrations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {integrations.map((item) => (
          <div
            key={item.id}
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:border-slate-300 transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-slate-900 text-white font-black text-xs flex items-center justify-center tracking-wider">
                  {item.logoText}
                </div>

                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    item.isConnected
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                  }`}
                >
                  {item.isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>

              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{item.category}</span>
              <h3 className="text-sm font-bold text-slate-900 mt-0.5">{item.providerName}</h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{item.description}</p>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[10px] text-slate-400 font-semibold">
                {item.isConnected ? `Last sync: ${item.lastSync}` : 'Not configured'}
              </span>

              <button
                onClick={() => toggleConnection(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                  item.isConnected
                    ? 'bg-slate-100 text-slate-800 border border-slate-200 hover:bg-slate-200'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                {item.isConnected ? 'Manage' : 'Connect API'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
