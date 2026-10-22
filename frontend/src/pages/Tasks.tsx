import React, { useEffect, useState } from 'react';
import { CheckSquare, Filter, Plus, CheckCircle2, Circle, AlertCircle } from 'lucide-react';
import { getTasks, updateTaskStatus } from '../services/api';
import { TaskItem, TaskStatus, Priority } from '../types';

export const Tasks: React.FC = () => {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [filter, setFilter] = useState<'All' | 'High Priority' | 'Due Today' | 'Overdue' | 'Completed'>('All');

  useEffect(() => {
    getTasks().then(setTasks);
  }, []);

  const handleToggleTask = (task: TaskItem) => {
    const nextStatus: TaskStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    updateTaskStatus(task.id, nextStatus).then(setTasks);
  };

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'High Priority') return t.priority === 'High';
    if (filter === 'Due Today') return t.dueDate.toLowerCase().includes('today');
    if (filter === 'Completed') return t.status === 'Completed';
    if (filter === 'Overdue') return t.status === 'Overdue';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Tasks & Action Center</h1>
          <p className="text-xs font-medium text-slate-500 mt-1">
            Fiduciary task tracking, advisory action items, and compliance due dates.
          </p>
        </div>
        <button className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors shadow-2xs flex items-center gap-2 self-start sm:self-auto">
          <Plus className="w-4 h-4" /> Create New Task
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex items-center gap-2 overflow-x-auto">
        {(['All', 'High Priority', 'Due Today', 'Overdue', 'Completed'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              filter === tab ? 'bg-slate-900 text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Task Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                <th className="py-3 px-4 w-10">Done</th>
                <th className="py-3 px-4">Task Description</th>
                <th className="py-3 px-4">Client / Entity</th>
                <th className="py-3 px-4">Assigned Owner</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredTasks.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => handleToggleTask(t)}
                      className="p-1 text-slate-400 hover:text-slate-900 transition-colors"
                    >
                      {t.status === 'Completed' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300" />
                      )}
                    </button>
                  </td>
                  <td
                    className={`py-3.5 px-4 font-bold ${
                      t.status === 'Completed' ? 'line-through text-slate-400' : 'text-slate-900'
                    }`}
                  >
                    {t.title}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 font-semibold">{t.clientName}</td>
                  <td className="py-3.5 px-4 text-slate-600">{t.owner}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                        t.priority === 'High'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {t.priority}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 font-semibold">{t.dueDate}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        t.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : t.status === 'In Progress'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {t.status}
                    </span>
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
