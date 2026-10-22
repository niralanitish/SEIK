import React, { useEffect, useState } from 'react';
import { Search, Plus, ExternalLink, UserPlus, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getClients } from '../services/api';
import { Client, RiskProfile, ClientStatus } from '../types';

export const Clients: React.FC = () => {
  const navigate = useNavigate();
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Client Form State
  const [newClientName, setNewClientName] = useState('');
  const [newHousehold, setNewHousehold] = useState('');
  const [newAum, setNewAum] = useState('2500000');
  const [newRisk, setNewRisk] = useState<RiskProfile>('Moderate');

  useEffect(() => {
    getClients().then(setClients);
  }, []);

  const filteredClients = clients.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.household.toLowerCase().includes(search.toLowerCase()) ||
      c.primaryAdvisor.toLowerCase().includes(search.toLowerCase());
    const matchesRisk = riskFilter === 'ALL' || c.riskProfile === riskFilter;
    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
    return matchesSearch && matchesRisk && matchesStatus;
  });

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName) return;
    const created: Client = {
      id: `cli-${Date.now()}`,
      name: newClientName,
      household: newHousehold || `${newClientName} Household`,
      aum: parseFloat(newAum) || 1000000,
      riskProfile: newRisk,
      primaryAdvisor: 'Sarah Mitchell, CFP',
      lastActivity: 'Just Now',
      status: 'Active',
      email: `${newClientName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
      phone: '+1 (555) 000-1122',
      joinedDate: new Date().toISOString().split('T')[0],
      location: 'New York, NY',
    };
    setClients([created, ...clients]);
    setIsAddModalOpen(false);
    setNewClientName('');
    setNewHousehold('');
  };

  const formatAUM = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(2)}M`;
    return `$${(val / 1000).toFixed(0)}K`;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Clients & Households Directory</h1>
          <p className="text-xs font-medium text-slate-500 mt-1">
            Manage high-net-worth individual client profiles, total household AUM, and advisory status.
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors shadow-2xs flex items-center gap-2 self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" /> Add New Client
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by client name, household, or advisor..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-slate-400 bg-slate-50/50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-3">
          {/* Risk Profile Filter */}
          <select
            className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 bg-white focus:outline-hidden"
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
          >
            <option value="ALL">All Risk Profiles</option>
            <option value="Conservative">Conservative</option>
            <option value="Moderate">Moderate</option>
            <option value="Growth">Growth</option>
            <option value="Aggressive Growth">Aggressive Growth</option>
          </select>

          {/* Status Filter */}
          <select
            className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 bg-white focus:outline-hidden"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Onboarding">Onboarding</option>
            <option value="Review Needed">Review Needed</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Clients Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Client Name</th>
                <th className="py-3 px-4">Household</th>
                <th className="py-3 px-4 text-right">Total AUM</th>
                <th className="py-3 px-4">Risk Profile</th>
                <th className="py-3 px-4">Primary Advisor</th>
                <th className="py-3 px-4">Last Activity</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredClients.map((client) => (
                <tr
                  key={client.id}
                  onClick={() => navigate(`/clients/${client.id}`)}
                  className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                >
                  <td className="py-3.5 px-4 font-bold text-slate-900 flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {client.name.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <span>{client.name}</span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 font-semibold">{client.household}</td>
                  <td className="py-3.5 px-4 text-right font-black text-slate-900">{formatAUM(client.aum)}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                      {client.riskProfile}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">{client.primaryAdvisor}</td>
                  <td className="py-3.5 px-4 text-slate-500">{client.lastActivity}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        client.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : client.status === 'Review Needed'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}
                    >
                      {client.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/clients/${client.id}`);
                      }}
                      className="p-1.5 rounded-md hover:bg-slate-200/80 text-slate-600 hover:text-slate-900 transition-colors inline-flex items-center gap-1 font-semibold text-[11px]"
                    >
                      Open Workstation <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Client Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
              <h3 className="font-bold text-slate-900 text-sm">Add New Wealth Management Client</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddClient} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Client Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jonathan Vance"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-hidden focus:border-slate-400"
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Household / Entity Name</label>
                <input
                  type="text"
                  placeholder="e.g. Vance Family Trust"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-hidden focus:border-slate-400"
                  value={newHousehold}
                  onChange={(e) => setNewHousehold(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Initial AUM ($USD)</label>
                  <input
                    type="number"
                    required
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-hidden focus:border-slate-400"
                    value={newAum}
                    onChange={(e) => setNewAum(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Risk Profile</label>
                  <select
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold focus:outline-hidden"
                    value={newRisk}
                    onChange={(e) => setNewRisk(e.target.value as RiskProfile)}
                  >
                    <option value="Conservative">Conservative</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Growth">Growth</option>
                    <option value="Aggressive Growth">Aggressive Growth</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                >
                  Save Client
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
