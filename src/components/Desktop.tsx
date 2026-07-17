import React, { useState, useEffect } from 'react';
import { Shield, Monitor, HardDrive, Trash2, FolderClosed, Terminal } from 'lucide-react';

interface DesktopProps {
  onLaunchRowan: () => void;
}

export default function Desktop({ onLaunchRowan }: DesktopProps) {
  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setTimeStr(d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setDateStr(d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div 
      className="relative w-screen h-screen bg-[#07091B] text-slate-100 overflow-hidden font-sans select-none"
      id="windows_desktop_environment"
      style={{
        backgroundImage: 'radial-gradient(circle at 80% 20%, rgba(0, 217, 255, 0.08), transparent 50%), radial-gradient(circle at 15% 85%, rgba(135, 100, 184, 0.08), transparent 60%)'
      }}
    >
      {/* Desktop Grid of Icons */}
      <div className="absolute top-6 left-6 grid grid-flow-row auto-rows-max gap-6 z-10">
        
        {/* Rowan Executive Trigger */}
        <div 
          onClick={onLaunchRowan}
          className="group flex flex-col items-center justify-center p-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-cyan-500/20 cursor-pointer w-24 text-center transition-all duration-200"
          id="rowan_desktop_shortcut"
          title="Double Click to Boot Rowan System"
        >
          <div className="relative w-12 h-12 bg-slate-900/60 rounded-2xl flex items-center justify-center border border-slate-800 shadow-md group-hover:shadow-cyan-500/20 group-hover:scale-105 transition-all duration-300">
            {/* Pulsing glow behind core logo */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-cyan-400 to-violet-500 blur opacity-0 group-hover:opacity-45 transition-opacity" />
            <svg className="w-6 h-6 text-cyan-400 z-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
            </svg>
          </div>
          <span className="text-[11px] text-slate-200 font-medium tracking-wide mt-2 drop-shadow-md group-hover:text-cyan-300">
            Rowan.exe
          </span>
          <span className="text-[9px] text-cyan-400/80 font-mono scale-95 opacity-0 group-hover:opacity-100 transition-opacity">
            Autonomous
          </span>
        </div>

        {/* Standard System Shortcuts */}
        <div className="group flex flex-col items-center justify-center p-3 rounded-xl hover:bg-white/5 border border-transparent w-24 text-center transition-all">
          <div className="w-12 h-12 bg-slate-900/30 rounded-2xl flex items-center justify-center border border-slate-900">
            <Monitor className="w-5 h-5 text-slate-400 group-hover:text-slate-200 transition-colors" />
          </div>
          <span className="text-[11px] text-slate-400 mt-2 drop-shadow-md">
            This PC
          </span>
        </div>

        <div className="group flex flex-col items-center justify-center p-3 rounded-xl hover:bg-white/5 border border-transparent w-24 text-center transition-all">
          <div className="w-12 h-12 bg-slate-900/30 rounded-2xl flex items-center justify-center border border-slate-900">
            <FolderClosed className="w-5 h-5 text-slate-400 group-hover:text-slate-200 transition-colors" />
          </div>
          <span className="text-[11px] text-slate-400 mt-2 drop-shadow-md">
            Local Dockets
          </span>
        </div>

        <div className="group flex flex-col items-center justify-center p-3 rounded-xl hover:bg-white/5 border border-transparent w-24 text-center transition-all">
          <div className="w-12 h-12 bg-slate-900/30 rounded-2xl flex items-center justify-center border border-slate-900">
            <Trash2 className="w-5 h-5 text-slate-400 group-hover:text-slate-200 transition-colors" />
          </div>
          <span className="text-[11px] text-slate-400 mt-2 drop-shadow-md">
            Recycle Bin
          </span>
        </div>
      </div>

      {/* Centered Welcome prompt to draw interest */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 pointer-events-none">
        <div className="bg-slate-950/20 p-8 rounded-3xl border border-slate-900/40 backdrop-blur-md max-w-sm">
          <h2 className="text-xl font-light tracking-wide text-slate-300 font-sans">
            Aligned Workstation
          </h2>
          <p className="text-xs text-slate-500 mt-2">
            Windows 10 Pro Hyper-Virtual Instance. All neural agents co-reside locally inside local container constraints.
          </p>
          <div className="mt-5 pointer-events-auto">
            <button 
              onClick={onLaunchRowan}
              className="px-5 py-2 bg-slate-900/80 hover:bg-cyan-500/10 text-cyan-400 hover:text-cyan-300 border border-slate-800 hover:border-cyan-500/30 rounded-lg text-xs font-mono tracking-wider transition-all"
            >
              LAUNCH ROWAN CORE
            </button>
          </div>
        </div>
      </div>

      {/* Taskbar at Bottom */}
      <div 
        className="absolute bottom-0 inset-x-0 h-12 bg-slate-950/85 border-t border-slate-900/95 backdrop-blur-lg flex items-center justify-between px-4 z-20"
        id="desktop_taskbar"
      >
        {/* Left Side: Windows Start & Shortcut indicators */}
        <div className="flex items-center gap-1">
          {/* Start Button */}
          <button 
            onClick={onLaunchRowan}
            className="p-2 hover:bg-white/5 rounded-lg text-cyan-400 transition"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M0 0h11.2v11.2H0zm12.8 0H24v11.2H12.8zM0 12.8h11.2V24H0zm12.8 0H24V24H12.8z" />
            </svg>
          </button>
          
          <button 
            onClick={onLaunchRowan}
            className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-slate-100 transition"
            title="Warming Rowan Autonomous Client"
          >
            <Terminal className="w-4 h-4" />
          </button>
        </div>

        {/* Right Side: Tray Icons, WiFi, Sound, Battery, Live UTC Clock */}
        <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span className="text-[10px] uppercase text-emerald-400 font-bold tracking-wider hidden sm:inline">
              Shield Locked
            </span>
          </div>

          <div className="flex flex-col text-right select-text">
            <span className="text-slate-300 text-[11px] font-semibold">{timeStr}</span>
            <span className="text-[9px] text-slate-500 scale-95 mt-0.5">{dateStr}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
