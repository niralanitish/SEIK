import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Menu,
  ChevronDown,
  ShieldCheck,
  User,
  Settings,
  LogOut,
  Wifi,
  Cpu,
  HelpCircle,
} from 'lucide-react';

interface TopHeaderProps {
  onOpenMobileSidebar: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  onOpenMobileSidebar,
}) => {
  const location = useLocation();
  const navigate = useNavigate();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const getPageInfo = (path: string) => {
    if (path === '/dashboard') {
      return {
        title: 'Inspection Dashboard',
        subtitle: 'Smart Vehicle Emission Inspection Kit',
      };
    }

    if (path === '/inspection/new') {
      return {
        title: 'New Inspection',
        subtitle: 'Enter vehicle details and start an inspection',
      };
    }

    if (path.startsWith('/inspection/')) {
      return {
        title: 'Vehicle Inspection',
        subtitle: 'Real-time emission inspection process',
      };
    }

    if (path === '/history') {
      return {
        title: 'Inspection History',
        subtitle: 'View previous vehicle inspections',
      };
    }

    if (path === '/reports') {
      return {
        title: 'Inspection Reports',
        subtitle: 'View and download inspection reports',
      };
    }

    if (path === '/device') {
      return {
        title: 'Device Status',
        subtitle: 'ESP32 and sensor connectivity',
      };
    }

    if (path === '/settings') {
      return {
        title: 'System Settings',
        subtitle: 'Configure inspection system preferences',
      };
    }

    return {
      title: 'SEIK',
      subtitle: 'Smart Vehicle Emission Inspection Kit',
    };
  };

  const pageInfo = getPageInfo(location.pathname);

  return (
    <header className="h-16 shrink-0 bg-white border-b border-slate-200 px-4 md:px-6 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
      {/* Left Section */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Mobile Menu */}
        <button
          onClick={onOpenMobileSidebar}
          className="md:hidden p-2 rounded-md text-slate-600 hover:bg-slate-100 transition-colors"
          title="Open navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Page Title */}
        <div className="min-w-0">
          <h1 className="text-base font-bold text-slate-900 leading-tight truncate">
            {pageInfo.title}
          </h1>

          <p className="text-[11px] text-slate-500 hidden sm:block truncate">
            {pageInfo.subtitle}
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Device Status */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
          <div className="relative flex items-center justify-center">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="absolute w-2 h-2 rounded-full bg-emerald-500 animate-ping opacity-40" />
          </div>

          <div className="hidden md:block leading-tight">
            <p className="text-[10px] font-semibold text-slate-800">
              SEIK-001
            </p>
            <p className="text-[9px] text-emerald-600 font-medium">
              Device Online
            </p>
          </div>

          <Cpu className="w-3.5 h-3.5 text-slate-500" />
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setIsNotifOpen((prev) => !prev);
              setIsProfileOpen(false);
            }}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors relative"
            title="System notifications"
          >
            <Bell className="w-4 h-4" />

            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white" />
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl border border-slate-200 shadow-xl z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100">
                <p className="text-xs font-bold text-slate-900">
                  System Notifications
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  SEIK system and device updates
                </p>
              </div>

              <div className="px-4 py-4">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                    <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      Device connected
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      SEIK-001 is online and ready.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Help */}
        <button
          className="hidden sm:flex p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          title="Help & Documentation"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        <div className="h-6 w-px bg-slate-200 mx-1" />

        {/* Operator Profile */}
        <div className="relative">
          <button
            onClick={() => {
              setIsProfileOpen((prev) => !prev);
              setIsNotifOpen(false);
            }}
            className="flex items-center gap-2 p-1 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-[#0B2545] text-white flex items-center justify-center border border-slate-700 shadow-2xs">
              <ShieldCheck className="w-4 h-4" />
            </div>

            <div className="hidden lg:block text-left">
              <span className="text-xs font-semibold text-slate-900 block leading-tight">
                OPR-001
              </span>

              <span className="text-[10px] text-slate-500 block leading-tight">
                Inspection Operator
              </span>
            </div>

            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          </button>

          {/* Profile Dropdown */}
          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden py-1">
              {/* Operator Info */}
              <div className="px-4 py-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#0B2545] text-white flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900">
                      OPR-001
                    </p>

                    <p className="text-[10px] text-slate-500">
                      Inspection Operator
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 mt-2 text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Active
                </span>
              </div>

              {/* Profile */}
              <button
                onClick={() => {
                  setIsProfileOpen(false);
                  navigate('/settings');
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-700 hover:bg-slate-50 transition-colors text-left"
              >
                <User className="w-4 h-4 text-slate-400" />
                Operator Profile
              </button>

              {/* Settings */}
              <button
                onClick={() => {
                  setIsProfileOpen(false);
                  navigate('/settings');
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-700 hover:bg-slate-50 transition-colors text-left"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                System Settings
              </button>

              {/* Device */}
              <button
                onClick={() => {
                  setIsProfileOpen(false);
                  navigate('/device');
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-700 hover:bg-slate-50 transition-colors text-left"
              >
                <Cpu className="w-4 h-4 text-slate-400" />
                Device Status
              </button>

              {/* Logout */}
              <div className="border-t border-slate-100 mt-1 pt-1">
                <button
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-rose-600 hover:bg-rose-50 transition-colors text-left font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopHeader;