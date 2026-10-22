import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Activity,
  History,
  FileText,
  Cpu,
  Settings,
  HelpCircle,
  LogOut,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface SidebarProps {
  isCollapsed: boolean;
  toggleCollapse: () => void;
  isMobileOpen: boolean;
  closeMobile: () => void;
}

interface NavGroup {
  groupName: string;
  items: {
    label: string;
    path: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  toggleCollapse,
  isMobileOpen,
  closeMobile,
}) => {
  const navGroups: NavGroup[] = [
    {
      groupName: 'OVERVIEW',
      items: [
        {
          label: 'Dashboard',
          path: '/dashboard',
          icon: LayoutDashboard,
        },
      ],
    },
    {
      groupName: 'INSPECTION',
      items: [
        {
          label: 'New Inspection',
          path: '/inspection/new',
          icon: Activity,
        },
        {
          label: 'Inspection History',
          path: '/history',
          icon: History,
        },
      ],
    },
    {
      groupName: 'REPORTS',
      items: [
        {
          label: 'Inspection Reports',
          path: '/reports',
          icon: FileText,
        },
      ],
    },
    {
      groupName: 'SYSTEM',
      items: [
        {
          label: 'Device Status',
          path: '/device',
          icon: Cpu,
        },
        {
          label: 'Settings',
          path: '/settings',
          icon: Settings,
        },
      ],
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0B2545] text-slate-100 select-none border-r border-slate-800">
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-8 h-8 rounded-md bg-linear-to-br from-blue-500 to-slate-900 flex items-center justify-center font-bold text-white shadow-md border border-blue-400/30 shrink-0">
            <ShieldCheck className="w-4 h-4 text-blue-300" />
          </div>

          {!isCollapsed && (
            <div className="truncate">
              <span className="font-bold text-sm tracking-wide text-white block leading-none">
                SEIK
              </span>
              <span className="text-[10px] tracking-widest text-slate-400 uppercase font-semibold">
                Emission Inspection
              </span>
            </div>
          )}
        </div>

        <button
          onClick={toggleCollapse}
          className="hidden md:flex p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5 scrollbar-thin scrollbar-thumb-slate-700">
        {navGroups.map((group, idx) => (
          <div key={idx}>
            {!isCollapsed && (
              <p className="px-2 mb-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {group.groupName}
              </p>
            )}

            <div className="space-y-0.5">
              {group.items.map((item) => {
                const IconComponent = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={closeMobile}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-2.5 py-2 rounded-md text-xs font-medium transition-all duration-150 group relative ${
                        isActive
                          ? 'bg-blue-600/90 text-white font-semibold shadow-2xs'
                          : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                      }`
                    }
                    title={isCollapsed ? item.label : undefined}
                  >
                    <IconComponent className="w-4 h-4 shrink-0" />

                    {!isCollapsed && (
                      <span className="truncate flex-1">
                        {item.label}
                      </span>
                    )}

                    {!isCollapsed && item.badge && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Sidebar Footer */}
      <div className="p-3 border-t border-slate-800 bg-[#081C36] shrink-0 space-y-1">
        <button className="w-full flex items-center gap-3 px-2.5 py-2 rounded-md text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
          <HelpCircle className="w-4 h-4 shrink-0" />

          {!isCollapsed && <span>Help & Documentation</span>}
        </button>

        <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-7 h-7 rounded-full bg-slate-700 font-semibold text-xs text-white flex items-center justify-center shrink-0 border border-slate-600">
              OP
            </div>

            {!isCollapsed && (
              <div className="truncate text-left">
                <p className="text-xs font-semibold text-white truncate">
                  OPR-001
                </p>

                <p className="text-[10px] text-slate-400 truncate">
                  Inspection Operator
                </p>
              </div>
            )}
          </div>

          {!isCollapsed && (
            <button
              className="p-1 rounded-md text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden md:block transition-all duration-200 shrink-0 ${
          isCollapsed ? 'w-16' : 'w-60'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={closeMobile}
          />

          <aside className="relative w-64 max-w-full bg-[#0B2545] h-full shadow-2xl z-10">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};