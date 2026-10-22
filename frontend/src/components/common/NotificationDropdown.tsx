import React, { useState } from 'react';
import {
  Bell,
  AlertTriangle,
  Activity,
  ShieldCheck,
  Check,
} from 'lucide-react';

interface NotificationItem {
  id: number;
  type: 'alert' | 'inspection' | 'system';
  title: string;
  description: string;
  timestamp: string;
  isRead: boolean;
}

interface NotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
}

const initialNotifications: NotificationItem[] = [
  {
    id: 1,
    type: 'system',
    title: 'Device Online',
    description: 'SEIK-001 is connected and ready for vehicle inspection.',
    timestamp: 'Now',
    isRead: false,
  },
  {
    id: 2,
    type: 'inspection',
    title: 'Inspection System Ready',
    description: 'The system is ready to collect 20 standard samples.',
    timestamp: 'Now',
    isRead: false,
  },
  {
    id: 3,
    type: 'alert',
    title: 'Prototype System',
    description: 'Inspection results are model-based and are not an official PUC certificate.',
    timestamp: 'Today',
    isRead: true,
  },
];

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  isOpen,
  onClose,
}) => {
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(initialNotifications);

  if (!isOpen) return null;

  const markAllRead = () => {
    setNotifications((prev) =>
      prev.map((notification) => ({
        ...notification,
        isRead: true,
      }))
    );
  };

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'alert':
        return (
          <AlertTriangle className="w-4 h-4 text-amber-600" />
        );

      case 'inspection':
        return (
          <Activity className="w-4 h-4 text-blue-600" />
        );

      case 'system':
        return (
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
        );

      default:
        return (
          <Bell className="w-4 h-4 text-slate-600" />
        );
    }
  };

  return (
    <div className="absolute right-0 mt-2 w-80 md:w-96 bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100">

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-slate-700" />

          <h3 className="font-semibold text-xs text-slate-900 uppercase tracking-wider">
            Notifications
          </h3>
        </div>

        <button
          onClick={markAllRead}
          className="text-xs font-medium text-slate-600 hover:text-slate-900 flex items-center gap-1 transition-colors"
        >
          <Check className="w-3.5 h-3.5" />
          Mark all as read
        </button>
      </div>

      {/* Notifications */}
      <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
        {notifications.map((item) => (
          <div
            key={item.id}
            className={`p-3.5 hover:bg-slate-50 transition-colors flex gap-3 ${
              !item.isRead ? 'bg-blue-50/40' : ''
            }`}
          >
            <div className="mt-0.5 p-1.5 rounded-md bg-white border border-slate-200 shrink-0 shadow-2xs">
              {getIcon(item.type)}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p
                  className={`text-xs ${
                    !item.isRead
                      ? 'font-bold text-slate-900'
                      : 'font-semibold text-slate-800'
                  }`}
                >
                  {item.title}
                </p>

                <span className="text-[10px] text-slate-400 shrink-0">
                  {item.timestamp}
                </span>
              </div>

              <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="p-2 border-t border-slate-200 bg-slate-50 text-center">
        <button
          onClick={onClose}
          className="text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors"
        >
          Close Notifications
        </button>
      </div>
    </div>
  );
};