import React from 'react';
import { 
  Home, 
  MessageSquare, 
  Search, 
  Calendar, 
  CheckSquare, 
  Database, 
  Settings,
  ShieldAlert,
  Activity,
  ChevronLeft,
  ChevronRight,
  Menu
} from 'lucide-react';
import { ActivityState } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  activity: ActivityState;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  activity,
  collapsed,
  setCollapsed
}: SidebarProps) {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'research', label: 'Research', icon: Search },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'memory', label: 'Memory', icon: Database },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Helper to draw state badge style based on active background activity
  const getActivityStyle = () => {
    switch (activity) {
      case ActivityState.TOOL_CALL:
        return { bg: 'bg-blue-500/10 text-blue-400 border-blue-500/20', label: 'Tool Active', color: 'bg-blue-400' };
      case ActivityState.MEMORY_READ:
        return { bg: 'bg-teal-500/10 text-teal-400 border-teal-500/20', label: 'Memory Read', color: 'bg-teal-400' };
      case ActivityState.MEMORY_WRITE:
        return { bg: 'bg-purple-500/10 text-purple-400 border-purple-500/20', label: 'Memory Saved', color: 'bg-purple-400' };
      case ActivityState.EXTERNAL:
        return { bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20', label: 'External Link (L3/L4)', color: 'bg-amber-400' };
      case ActivityState.ERROR:
        return { bg: 'bg-rose-500/10 text-rose-400 border-rose-500/20', label: 'Degraded State', color: 'bg-rose-500' };
      case ActivityState.IDLE:
      default:
        return { bg: 'bg-slate-800/50 text-slate-400 border-slate-700/50', label: 'Offline Ready', color: 'bg-slate-500' };
    }
  };

  const actStyle = getActivityStyle();

  return (
    <aside 
      className={`bg-slate-950 border-r border-slate-900 flex flex-col justify-between h-full py-6 select-none transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[width] overflow-hidden ${
        collapsed ? 'w-16' : 'w-64'
      }`} 
      id="sidebar_rail"
    >
      {/* Brand Header / Hamburger Toggle */}
      <div className={collapsed ? 'px-0 flex justify-center' : 'px-5 flex items-center justify-between'}>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 bg-slate-900/40 hover:bg-slate-900 text-slate-400 hover:text-slate-100 rounded-xl border border-slate-800/80 hover:border-slate-700 transition-all flex items-center justify-center w-11 h-11 shadow-md active:scale-95 cursor-pointer"
            title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            <Menu className="w-5 h-5 text-cyan-400" />
          </button>
          {!collapsed && (
            <div className="animate-fade-in whitespace-nowrap overflow-hidden">
              <h1 className="text-sm font-semibold text-slate-100 tracking-wide font-sans leading-none">
                Rowan
              </h1>
              <p className="text-[9px] text-slate-500 tracking-wider font-mono mt-0.5">
                WORKSPACE AI
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Icons */}
      <div className={`flex-1 mt-8 flex flex-col gap-1 ${collapsed ? 'px-2' : 'px-4'}`}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              id={`nav_btn_${item.id}`}
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              title={collapsed ? item.label : undefined}
              className={`flex items-center rounded-xl text-xs font-medium tracking-wide transition-all duration-200 ${
                collapsed 
                  ? 'justify-center p-3 h-11 w-11 mx-auto' 
                  : 'gap-3.5 px-4 py-3 h-11'
              } ${
                isActive
                  ? 'bg-slate-900 text-cyan-400 border-l-2 border-cyan-400 shadow-sm font-semibold'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/50'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'} flex-shrink-0`} />
              {!collapsed && (
                <span className="animate-fade-in whitespace-nowrap overflow-hidden text-ellipsis">
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Operations / Live System Activity Status */}
      <div className={collapsed ? 'px-2' : 'px-4'}>
        {collapsed ? (
          <div 
            title={`System Activity: ${actStyle.label}`}
            className={`p-3 rounded-xl border ${actStyle.bg} flex items-center justify-center transition-all duration-300 w-11 h-11 mx-auto cursor-help`}
          >
            <span className="flex h-2.5 w-2.5 relative">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${actStyle.color}`} />
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${actStyle.color}`} />
            </span>
          </div>
        ) : (
          <div className={`p-4 rounded-2xl border ${actStyle.bg} flex flex-col gap-2 transition-all`}>
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-mono tracking-wider font-bold">
                System Activity
              </span>
              <span className="flex h-2 w-2 relative">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${actStyle.color}`} />
                <span className={`relative inline-flex rounded-full h-2 w-2 ${actStyle.color}`} />
              </span>
            </div>

            <div className="flex items-center gap-2 mt-1">
              <Activity className="w-3.5 h-3.5" />
              <span className="text-xs font-mono font-medium truncate">
                {actStyle.label}
              </span>
            </div>

            <div className="text-[10px] font-mono text-slate-500 truncate">
              {activity === ActivityState.EXTERNAL ? (
                <span className="text-amber-500">Amber pip: leaving client</span>
              ) : activity === ActivityState.MEMORY_WRITE ? (
                <span className="text-purple-400">Written to SQLite DB</span>
              ) : activity === ActivityState.MEMORY_READ ? (
                <span className="text-teal-400">Recalled vector memory</span>
              ) : (
                <span>Ollama Resident: hot</span>
              )}
            </div>
          </div>
        )}
      </div>


    </aside>
  );
}
