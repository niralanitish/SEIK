import React, { useState } from 'react';
import { Settings as SettingsIcon, User, Shield, Bell, Users, Database, Save, Check } from 'lucide-react';

export const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'Profile' | 'Preferences' | 'Notifications' | 'Team' | 'Data Sources'>('Profile');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-2 border-b border-slate-200">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Platform & Advisory Settings</h1>
        <p className="text-xs font-medium text-slate-500 mt-1">
          Configure advisor profile, firm security preferences, notification alerts, team permissions, and REST API connectors.
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="flex border-b border-slate-200 bg-slate-50 overflow-x-auto">
          {(
            [
              { name: 'Profile', icon: User },
              { name: 'Preferences', icon: SettingsIcon },
              { name: 'Notifications', icon: Bell },
              { name: 'Team', icon: Users },
              { name: 'Data Sources', icon: Database },
            ] as const
          ).map((tab) => {
            const IconComp = tab.icon;
            return (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                className={`px-5 py-3 text-xs font-bold transition-all flex items-center gap-2 border-b-2 whitespace-nowrap ${
                  activeTab === tab.name
                    ? 'border-slate-900 text-slate-900 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <IconComp className="w-4 h-4" /> {tab.name}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          <form onSubmit={handleSave} className="space-y-6 max-w-2xl">
            {activeTab === 'Profile' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900">Advisor Profile Information</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">First Name</label>
                    <input
                      type="text"
                      defaultValue="Alex"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Last Name</label>
                    <input
                      type="text"
                      defaultValue="Morgan"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Professional Title & Credentials</label>
                  <input
                    type="text"
                    defaultValue="Senior Wealth Advisor, CFP®"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Work Email</label>
                  <input
                    type="email"
                    defaultValue="alex.morgan@nexgile.com"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium bg-slate-50"
                    disabled
                  />
                </div>
              </div>
            )}

            {activeTab === 'Preferences' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900">Firm Advisory Preferences</h3>
                <div className="space-y-3">
                  <label className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-slate-50">
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Default Currency</span>
                      <span className="text-[11px] text-slate-500">Display all client valuations in USD ($)</span>
                    </div>
                    <select className="px-2 py-1 text-xs border rounded-md font-bold">
                      <option>USD ($)</option>
                      <option>EUR (€)</option>
                      <option>GBP (£)</option>
                    </select>
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-slate-50">
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Rebalancing Drift Threshold</span>
                      <span className="text-[11px] text-slate-500">Trigger alert when asset class strays from model</span>
                    </div>
                    <select className="px-2 py-1 text-xs border rounded-md font-bold">
                      <option>±3.0% Deviation</option>
                      <option>±5.0% Deviation</option>
                    </select>
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'Notifications' && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Compliance & Alert Preferences</h3>
                {['Rebalancing Drift Thresholds', 'RMD Deadlines Approaching', 'Tax-Loss Harvesting Opportunities', 'Client Direct Messages'].map((label, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-lg border border-slate-100">
                    <span className="text-xs font-semibold text-slate-900">{label}</span>
                    <input type="checkbox" defaultChecked className="w-4 h-4 accent-slate-900 rounded-sm" />
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'Team' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900">Advisory Team & Access Control</h3>
                <div className="space-y-2">
                  {[
                    { name: 'Sarah Mitchell, CFP', role: 'Senior Partner', access: 'Full Admin' },
                    { name: 'David Ross, CFA', role: 'Portfolio Manager', access: 'Advisor Access' },
                    { name: 'Operations Desk', role: 'Trade Execution', access: 'Operations' },
                  ].map((t, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 rounded-lg border border-slate-200">
                      <div>
                        <span className="text-xs font-bold text-slate-900 block">{t.name}</span>
                        <span className="text-[11px] text-slate-500">{t.role}</span>
                      </div>
                      <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded">{t.access}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'Data Sources' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900">Python REST API Integration Gateway</h3>
                <p className="text-xs text-slate-500">
                  Target Backend Endpoint: <code className="bg-slate-100 px-2 py-1 rounded text-slate-800 font-mono">http://localhost:8000/api/v1</code>
                </p>
                <div className="p-4 rounded-lg bg-slate-900 text-white font-mono text-xs space-y-1">
                  <p className="text-emerald-400">STATUS: READY FOR FASTAPI / FLASK REST BACKEND</p>
                  <p className="text-slate-400">All UI components consume src/services/api.ts abstraction layer.</p>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-200 flex items-center gap-3">
              <button
                type="submit"
                className="px-5 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-lg hover:bg-slate-800 flex items-center gap-2"
              >
                {saved ? <Check className="w-4 h-4 text-emerald-400" /> : <Save className="w-4 h-4" />}
                {saved ? 'Preferences Saved!' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
