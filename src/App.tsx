import React, { useState } from 'react';
import Desktop from './components/Desktop';
import Splash from './components/Splash';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import { ActivityState } from './types';

export default function App() {
  const [appStage, setAppStage] = useState<'DESKTOP' | 'SPLASH' | 'WORKSPACE'>('DESKTOP');
  const [activeTab, setActiveTab] = useState('chat'); // Start with the chat tab first!
  const [systemActivity, setSystemActivity] = useState<ActivityState>(ActivityState.IDLE);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);

  return (
    <main className="w-screen h-screen overflow-hidden bg-slate-950 text-slate-100 flex font-sans select-none" id="rowan_application_root">
      
      {/* 1. Simulated Windows Desktop */}
      {appStage === 'DESKTOP' && (
        <Desktop onLaunchRowan={() => setAppStage('SPLASH')} />
      )}

      {/* 2. Telemetry Splash Screen */}
      {appStage === 'SPLASH' && (
        <Splash onComplete={() => setAppStage('WORKSPACE')} />
      )}

      {/* 3. Rowan Main AI Platform Workspace */}
      {appStage === 'WORKSPACE' && (
        <div className="flex-1 flex h-full overflow-hidden animate-fade-in" id="workspace_container">
          {/* Left Navigation Rail */}
          <Sidebar 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
            activity={systemActivity} 
            collapsed={sidebarCollapsed}
            setCollapsed={setSidebarCollapsed}
          />

          {/* Central Workspace + Right Context Drawer */}
          <Dashboard 
            activity={systemActivity} 
            setActivity={setSystemActivity} 
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            sidebarCollapsed={sidebarCollapsed}
            setSidebarCollapsed={setSidebarCollapsed}
          />
        </div>
      )}
    </main>
  );
}
