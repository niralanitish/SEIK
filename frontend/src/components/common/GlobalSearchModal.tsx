import React, { useState } from 'react';
import { Search, X, User, FileText, Target, CheckSquare, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  if (!isOpen) return null;

  const mockSearchResults = [
    { type: 'Client', title: 'John Anderson', subtitle: 'Anderson Family Trust • $3.42M AUM', link: '/clients/cli-1', icon: User },
    { type: 'Client', title: 'Sarah & Marcus Vance', subtitle: 'Vance Household • $5.18M AUM', link: '/clients/cli-2', icon: User },
    { type: 'Goal', title: 'Retirement Wealth Reserve', subtitle: '$4.2M target • 78% funded', link: '/goals', icon: Target },
    { type: 'Task', title: 'Review portfolio rebalancing proposal', subtitle: 'High Priority • Due Today', link: '/tasks', icon: CheckSquare },
    { type: 'Document', title: 'Q2 2026 Consolidated Portfolio Statement.pdf', subtitle: 'Statements • 2.4 MB', link: '/documents', icon: FileText },
  ].filter(
    (item) =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(query.toLowerCase()) ||
      item.type.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (link: string) => {
    navigate(link);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="relative flex items-center border-b border-slate-200 px-4 py-3">
          <Search className="w-5 h-5 text-slate-400 mr-3 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Search clients, households, holdings, goals, documents, tasks..."
            className="w-full text-slate-900 placeholder:text-slate-400 text-sm font-medium bg-transparent focus:outline-hidden"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 rounded-md text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {mockSearchResults.length > 0 ? (
            mockSearchResults.map((result, idx) => {
              const IconComp = result.icon;
              return (
                <button
                  key={idx}
                  onClick={() => handleSelect(result.link)}
                  className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors text-left group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-100 text-slate-700 group-hover:bg-slate-900 group-hover:text-white transition-colors">
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                          {result.type}
                        </span>
                        <span className="text-sm font-semibold text-slate-900">{result.title}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{result.subtitle}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-all" />
                </button>
              );
            })
          ) : (
            <div className="py-8 text-center text-slate-500 text-sm">No matching wealth records found.</div>
          )}
        </div>

        <div className="bg-slate-50 px-4 py-2.5 border-t border-slate-200 text-xs text-slate-500 flex justify-between items-center">
          <span>Navigate with click or arrow keys</span>
          <span className="font-mono text-[11px] bg-slate-200 px-1.5 py-0.5 rounded-sm">ESC to close</span>
        </div>
      </div>
    </div>
  );
};
