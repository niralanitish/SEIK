import React, { useEffect, useState } from 'react';
import { Target, Plus, ShieldCheck, GraduationCap, Home, Award, Calendar, X } from 'lucide-react';
import { getGoals } from '../services/api';
import { Goal } from '../types';

export const GoalsPlanning: React.FC = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Goal['category']>('Retirement');
  const [targetAmount, setTargetAmount] = useState('1000000');
  const [currentAmount, setCurrentAmount] = useState('450000');
  const [clientName, setClientName] = useState('Anderson Family Trust');
  const [expectedCompletion, setExpectedCompletion] = useState('2030 (4 Years)');

  useEffect(() => {
    getGoals().then(setGoals);
  }, []);

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    const newGoal: Goal = {
      id: `g-${Date.now()}`,
      title,
      category,
      targetAmount: parseFloat(targetAmount) || 500000,
      currentAmount: parseFloat(currentAmount) || 100000,
      expectedCompletion,
      status: 'On Track',
      clientName,
    };
    setGoals([newGoal, ...goals]);
    setIsAddModalOpen(false);
    setTitle('');
  };

  const getCategoryIcon = (cat: Goal['category']) => {
    switch (cat) {
      case 'Retirement':
        return <ShieldCheck className="w-5 h-5 text-blue-600" />;
      case 'Education':
        return <GraduationCap className="w-5 h-5 text-teal-600" />;
      case 'Home Purchase':
        return <Home className="w-5 h-5 text-amber-600" />;
      case 'Legacy':
        return <Award className="w-5 h-5 text-emerald-600" />;
      default:
        return <Target className="w-5 h-5 text-slate-600" />;
    }
  };

  const formatCurrency = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(2)}M`;
    return `$${(val / 1000).toFixed(0)}K`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Goals & Wealth Planning</h1>
          <p className="text-xs font-medium text-slate-500 mt-1">
            Track client life goals, target wealth reserves, funding progress, and projected completion dates.
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors shadow-2xs flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Create Financial Goal
        </button>
      </div>

      {/* Goal Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {goals.map((goal) => {
          const pct = Math.round((goal.currentAmount / goal.targetAmount) * 100);
          return (
            <div
              key={goal.id}
              className="bg-white p-6 rounded-xl border border-slate-200 shadow-2xs hover:border-slate-300 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-slate-100 border border-slate-200 shrink-0">
                      {getCategoryIcon(goal.category)}
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        {goal.category}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">{goal.title}</h3>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                      goal.status === 'On Track' || goal.status === 'Ahead of Plan'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {goal.status}
                  </span>
                </div>

                <p className="text-xs font-medium text-slate-500 mb-4">Client: {goal.clientName}</p>

                {/* Progress Visual */}
                <div className="space-y-2 bg-slate-50 p-4 rounded-lg border border-slate-100">
                  <div className="flex items-baseline justify-between text-xs font-bold">
                    <span className="text-slate-900">Current: {formatCurrency(goal.currentAmount)}</span>
                    <span className="text-slate-500 font-medium">Target: {formatCurrency(goal.targetAmount)}</span>
                  </div>

                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        pct >= 80 ? 'bg-emerald-600' : pct >= 50 ? 'bg-slate-900' : 'bg-amber-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600 pt-1">
                    <span>{pct}% Funded</span>
                    <span className="flex items-center gap-1 text-slate-500 text-[11px]">
                      <Calendar className="w-3.5 h-3.5" /> Target Horizon: {goal.expectedCompletion}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Monte Carlo Probability: <strong className="text-slate-900">89%</strong></span>
                <button className="font-semibold text-blue-700 hover:text-blue-900">Adjust Target</button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Goal Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
              <h3 className="font-bold text-slate-900 text-sm">Define New Financial Goal</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddGoal} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Goal Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Next-Gen Family Foundation Endowment"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-hidden"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                <select
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Goal['category'])}
                >
                  <option value="Retirement">Retirement</option>
                  <option value="Education">Education</option>
                  <option value="Home Purchase">Home Purchase</option>
                  <option value="Legacy">Legacy</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Target Amount ($)</label>
                  <input
                    type="number"
                    required
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Current Funded ($)</label>
                  <input
                    type="number"
                    required
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                    value={currentAmount}
                    onChange={(e) => setCurrentAmount(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Client Entity</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold">
                  Save Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
