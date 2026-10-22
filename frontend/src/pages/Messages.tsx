import React, { useEffect, useState } from 'react';
import { Send, Paperclip, Calendar, User, Search, ShieldCheck } from 'lucide-react';
import { getConversations } from '../services/api';
import { Conversation, MessageItem } from '../types';

export const Messages: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string>('conv-1');
  const [inputText, setInputText] = useState('');

  useEffect(() => {
    getConversations().then(setConversations);
  }, []);

  const activeConv = conversations.find((c) => c.id === activeConvId) || conversations[0];

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConv) return;

    const newMsg: MessageItem = {
      id: `m-${Date.now()}`,
      senderName: 'Alex Morgan, CFP',
      senderRole: 'Advisor',
      avatar: 'AM',
      content: inputText,
      timestamp: 'Just now',
    };

    setConversations((prev) =>
      prev.map((c) => (c.id === activeConv.id ? { ...c, messages: [...c.messages, newMsg], lastMessage: inputText } : c))
    );
    setInputText('');
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="pb-2 border-b border-slate-200">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Secure Advisor / Client Messaging</h1>
        <p className="text-xs font-medium text-slate-500 mt-1">
          256-bit Encrypted Client Communication & Advisory Action Trail.
        </p>
      </div>

      {/* Messaging Layout Container */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden h-[calc(100vh-230px)] min-h-[500px] grid grid-cols-1 md:grid-cols-12">
        {/* Left Conversations List (4 Cols) */}
        <div className="md:col-span-4 border-r border-slate-200 flex flex-col bg-slate-50/50">
          <div className="p-3 border-b border-slate-200">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search conversations..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white focus:outline-hidden"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {conversations.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveConvId(c.id)}
                className={`w-full p-3.5 text-left transition-colors flex items-start gap-3 ${
                  c.id === activeConvId ? 'bg-white border-l-4 border-slate-900 shadow-2xs' : 'hover:bg-slate-100/70'
                }`}
              >
                <div className="w-9 h-9 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                  {c.clientAvatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline">
                    <h4 className="text-xs font-bold text-slate-900 truncate">{c.clientName}</h4>
                    <span className="text-[10px] text-slate-400 shrink-0">{c.lastTimestamp}</span>
                  </div>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{c.lastMessage}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Active Message Pane (8 Cols) */}
        {activeConv ? (
          <div className="md:col-span-8 flex flex-col h-full bg-white">
            {/* Conversation Header */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                  {activeConv.clientAvatar}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900">{activeConv.clientName}</h3>
                  <span className="text-[10px] font-semibold text-emerald-700 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Secure Client Line
                  </span>
                </div>
              </div>

              <button className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" /> Schedule Advisory Call
              </button>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30">
              {activeConv.messages.map((m) => {
                const isAdvisor = m.senderRole === 'Advisor';
                return (
                  <div key={m.id} className={`flex flex-col ${isAdvisor ? 'items-end' : 'items-start'}`}>
                    <div className="flex items-center gap-2 mb-1 text-[10px] font-bold text-slate-400">
                      <span>{m.senderName}</span>
                      <span>•</span>
                      <span>{m.timestamp}</span>
                    </div>
                    <div
                      className={`max-w-lg p-3.5 rounded-xl text-xs ${
                        isAdvisor
                          ? 'bg-slate-900 text-white rounded-br-none shadow-2xs'
                          : 'bg-white border border-slate-200 text-slate-900 rounded-bl-none shadow-2xs'
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Message Input Box */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 bg-white flex items-center gap-2">
              <button type="button" className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100">
                <Paperclip className="w-4 h-4" />
              </button>
              <input
                type="text"
                placeholder="Type secure client message..."
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-hidden"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 flex items-center gap-1">
                <Send className="w-3.5 h-3.5" /> Send
              </button>
            </form>
          </div>
        ) : null}
      </div>
    </div>
  );
};
