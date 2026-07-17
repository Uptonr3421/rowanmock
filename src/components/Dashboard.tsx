import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  VoiceState, 
  Message, 
  ActivityState, 
  Appointment, 
  ContextCard 
} from '../types';
import VoiceAvatar from './VoiceAvatar';
import ContextPanel from './ContextPanel';
import { 
  Bot, 
  User, 
  Sparkles, 
  Send, 
  Calendar as CalendarIcon, 
  ShieldCheck, 
  HelpCircle, 
  Plus, 
  Database, 
  Trash2, 
  ArrowRight,
  Activity,
  Globe,
  Settings as SettingsIcon,
  Search,
  BookOpen,
  Menu,
  Volume2,
  Mic,
  CheckSquare,
  MessageSquare,
  Home,
  X
} from 'lucide-react';

// Robust Phonetic Wake Word & Transcript Repair Engine
const WAKE_PHRASES = [
  "wake work rown",
  "wake work rowan",
  "work rown",
  "work rowan",
  "hey rowan",
  "hey roan",
  "hey rown",
  "hey rowen",
  "hey rowin",
  "hey rowon",
  "wake rown",
  "wake rowan",
  "wake up",
  "rowan",
  "rown",
  "rowen",
  "rowin",
  "rowon",
  "roan"
];

function checkAndExtractWakeWord(transcript: string): { 
  hasWakeWord: boolean; 
  cleanedTranscript: string; 
  matchedPhrase: string;
} {
  const normalized = transcript.toLowerCase().trim();
  
  for (const phrase of WAKE_PHRASES) {
    const escapedPhrase = phrase.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedPhrase}\\b`, 'i');
    
    if (regex.test(normalized)) {
      let cleaned = normalized.replace(regex, '').trim();
      cleaned = cleaned.replace(/^[\s,;\-\?\!\.]*/, '');
      cleaned = cleaned.replace(/[\s,;\-\?\!\.]*$/, '');
      
      return {
        hasWakeWord: true,
        cleanedTranscript: cleaned,
        matchedPhrase: phrase
      };
    }
  }

  return {
    hasWakeWord: false,
    cleanedTranscript: normalized,
    matchedPhrase: ""
  };
}

function repairPhoneticTranscriptions(text: string): { repairedText: string; isRepaired: boolean } {
  let repaired = text;
  let isRepaired = false;

  const repairs = [
    { pattern: /\b(rown|rowen|rowin|rowon|roan|roane|rowand|ronan|rowahn|rowing|row land)\b/gi, replacement: "Rowan" },
    { pattern: /\b(doctor lee|dr\.lee|drlee|dr\. lee)\b/gi, replacement: "Dr. Lee" },
    { pattern: /\b(medicare part d|medicare d)\b/gi, replacement: "Medicare Part D" },
    { pattern: /\b(senate bill s\.2847|senate bill s 2847|s 2847|s\.2847|senator bill s 2847)\b/gi, replacement: "Senate Bill S.2847" },
    { pattern: /\b(fda rules|fda rule)\b/gi, replacement: "FDA rules" }
  ];

  for (const item of repairs) {
    if (item.pattern.test(repaired)) {
      repaired = repaired.replace(item.pattern, item.replacement);
      isRepaired = true;
    }
  }

  return { repairedText: repaired, isRepaired };
}

interface DashboardProps {
  activity: ActivityState;
  setActivity: (act: ActivityState) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

export default function Dashboard({ 
  activity, 
  setActivity, 
  activeTab, 
  setActiveTab,
  sidebarCollapsed,
  setSidebarCollapsed
}: DashboardProps) {
  // Voice & Animation states
  const [voiceState, setVoiceState] = useState<VoiceState>(VoiceState.IDLE);
  const [userVol, setUserVol] = useState(0);
  const [assistantVol, setAssistantVol] = useState(0);
  const speechIntervalRef = useRef<number | null>(null);

  // Core Data Stores
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg-init',
      sender: 'assistant',
      text: "Rowan aligned intelligence is online. I am optimized for voice-first operations. You can type or use the voice activator below. Try saying: 'Schedule a meeting with Dr. Lee' or 'Search the latest rules on Medicare.'",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [appointments, setAppointments] = useState<Appointment[]>([
    { id: '1', title: 'Caregiver Daily Briefing', time: 'Tomorrow, 09:30 AM', type: 'general' },
    { id: '2', title: 'Senate Committee Hearing Review', time: 'Monday, 02:00 PM', type: 'legislative' }
  ]);
  const [tasks, setTasks] = useState([
    { id: '1', text: 'Verify Medicare part D compliance metrics', completed: false },
    { id: '2', text: 'De-duplicate memory index clusters', completed: true },
    { id: '3', text: 'Draft email to Sarah regarding clinic visits', completed: false }
  ]);
  const [facts, setFacts] = useState([
    { id: 'f1', text: 'User prefers C# desktop configurations over web-wrappers.', confidence: 95, pinned: true, category: 'personal' },
    { id: 'f2', text: 'Dr. Lee resides at Westside Neurology and holds checkups on Thursdays.', confidence: 88, pinned: false, category: 'medical' },
    { id: 'f3', text: 'Senate Bill S.2847 focuses heavily on state funding grants.', confidence: 92, pinned: false, category: 'legislative' }
  ]);

  // Context Panel Cards State
  const [contextCards, setContextCards] = useState<ContextCard[]>([]);
  const [pinnedCardIds, setPinnedCardIds] = useState<string[]>([]);
  const [contextPanelOpen, setContextPanelOpen] = useState(true);
  const [expandedSettingSection, setExpandedSettingSection] = useState<string | null>('api');
  const [textChatOpen, setTextChatOpen] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const [isSimulatingVision, setIsSimulatingVision] = useState(false);
  const [isMicActive, setIsMicActive] = useState(false);
  const [workspaceSettingsOpen, setWorkspaceSettingsOpen] = useState(false);

  // Auto scroll to bottom of chat when new message arrives or text chat toggled
  useEffect(() => {
    const timer = setTimeout(() => {
      if (chatEndRef.current) {
        chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [messages, textChatOpen]);

  // Diagnostics Logs
  const [logs, setLogs] = useState<string[]>([
    'System Boot Successful.',
    'SQLite dynamic memory connected. 3,842 index units parsed.',
    'Kokoro-82M primary pack "am_michael" compiled. Ready.',
    'VAD frame filter running at <0.8% CPU threshold.'
  ]);

  // Web search queries cached
  const [searchHistory, setSearchHistory] = useState([
    { query: 'FDA fast-track neurological treatments 2026', timestamp: '1 hour ago', results: 4 },
    { query: 'Senate Bill S.2847 full text PDF legislative docket', timestamp: '3 hours ago', results: 12 }
  ]);

  // System Settings State
  const [geminiKey, setGeminiKey] = useState('Local Simulated Mode');
  const [speechSpeed, setSpeechSpeed] = useState(1.0);
  const [noiseFilterEnabled, setNoiseFilterEnabled] = useState(true);

  const addLog = (log: string) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${log}`, ...prev.slice(0, 40)]);
  };

  const runVisionSimulation = () => {
    if (isSimulatingVision) return;
    setIsSimulatingVision(true);
    
    // 1. Instantly open the side drawer to ready the stage
    setContextPanelOpen(true);
    
    // 2. Set avatar to listening to simulate user saying "Hey Rowan, show me my clinical vision goals"
    setVoiceState(VoiceState.LISTENING);
    addLog("[Vision Demo] Simulating ambient acoustic capture: 'Rowan, display the voice-first dream note'...");
    
    // 3. Transition to Thinking
    setTimeout(() => {
      setVoiceState(VoiceState.THINKING);
      setActivity(ActivityState.TOOL_CALL);
      addLog("[Vision Demo] Processing semantic intent and generating flyout window...");
    }, 2500);

    // 4. Ingest flyout and Speak response
    setTimeout(() => {
      const demoCardId = `card-vision-demo-${Date.now()}`;
      const demoCard: ContextCard = {
        id: demoCardId,
        type: 'memory',
        title: 'Voice-First Vision Target',
        subtitle: 'Acoustic Intent Node • Active Topic',
        content: 'This window materialized dynamically through voice command. It uses spring-loaded display transitions, and will automatically retract once the speaker moves to another topic.'
      };
      
      setContextCards(prev => [demoCard, ...prev]);
      addLog("[Vision Demo] Materializing dynamic flyout with spring fade-in.");
      
      // Speak the description of the dream
      speakResponse("Simulating voice first content orchestration. The flyout window has materialized on the right. When the topic is no longer relevant, watch the card fade out and the side drawer retract automatically.");
      
      // 5. Fade out and retract drawer after a few seconds of talking
      setTimeout(() => {
        addLog("[Vision Demo] Topic drifted. Initiating card fade-out and drawer retraction...");
        
        // Remove the demo card (framer motion handles exit animation)
        setContextCards(prev => prev.filter(c => c.id !== demoCardId));
        
        // Retract panel
        setTimeout(() => {
          setContextPanelOpen(false);
          setIsSimulatingVision(false);
          setVoiceState(VoiceState.IDLE);
          addLog("[Vision Demo] Drawer retracted. Workspace pristine.");
        }, 1000); // minor delay for card fade-out to complete first
        
      }, 10500);

    }, 4500);
  };

  // Real-time EventSource Stream Listener for Background Daemons
  useEffect(() => {
    addLog('Establishing EventStream listener for background daemon...');
    
    // Create EventSource to listen to /api/daemon/stream
    const eventSource = new EventSource('/api/daemon/stream');

    eventSource.onopen = () => {
      addLog('Live Daemon SSE Tunnel: Connected successfully.');
    };

    eventSource.onerror = (err) => {
      console.warn('Live Daemon SSE Tunnel connection lost. Retrying...', err);
      // EventSource auto-reconnects natively, but let's notify telemetry
    };

    eventSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === 'handshake') {
          addLog('Live Daemon handshake verified. Pipeline ready.');
          return;
        }

        addLog(`Daemon Command Received: ${payload.type}`);

        // Handle card triggers
        if (payload.type === 'context_card' && payload.card) {
          const newCard: ContextCard = {
            id: `card-daemon-${Date.now()}`,
            type: payload.card.type || 'search',
            title: payload.card.title || 'Daemon Push',
            subtitle: payload.card.subtitle || 'Real-time feed',
            content: payload.card.content || '',
            metadata: payload.card.metadata
          };
          setContextCards((prev) => [newCard, ...prev]);
          addLog(`Rendered daemon contextual card: "${newCard.title}"`);
        }

        // Handle speech state triggers
        if (payload.type === 'speech_state' && payload.state) {
          setVoiceState(payload.state as VoiceState);
          addLog(`Voice State shifted by Daemon to: ${payload.state}`);
        }

        // Handle speech text triggers (text-to-speech)
        if (payload.type === 'speech_text' && payload.text) {
          speakResponse(payload.text);
          addLog(`Synthesizing Daemon speech: "${payload.text.substring(0, 30)}..."`);
        }

        // Handle navigation tab changes
        if (payload.type === 'view_change' && payload.tab) {
          setActiveTab(payload.tab);
          addLog(`Active View redirected to: ${payload.tab}`);
        }

        // Handle custom telemetry logs
        if (payload.type === 'telemetry' && payload.log) {
          addLog(`[Daemon] ${payload.log}`);
        }

      } catch (err) {
        console.error('Error parsing SSE daemon message:', err);
      }
    };

    return () => {
      eventSource.close();
      addLog('Live Daemon SSE Tunnel: Disconnected.');
    };
  }, []);

  // Helper: Simulated dynamic assistant speech volume controller
  const startSpeechSynthesisAnimation = (durationMs: number) => {
    if (speechIntervalRef.current) {
      window.clearInterval(speechIntervalRef.current);
    }
    
    setVoiceState(VoiceState.SPEAKING);
    let start = Date.now();

    speechIntervalRef.current = window.setInterval(() => {
      const elapsed = Date.now() - start;
      if (elapsed >= durationMs) {
        if (speechIntervalRef.current) {
          window.clearInterval(speechIntervalRef.current);
          speechIntervalRef.current = null;
        }
        setVoiceState(VoiceState.IDLE);
        setAssistantVol(0);
        setActivity(ActivityState.IDLE);
      } else {
        // Organic simulated speech wave levels (simulating phoneme bursts)
        const wave = Math.abs(Math.sin(elapsed * 0.015) * Math.cos(elapsed * 0.007)) * (0.4 + Math.sin(elapsed * 0.05) * 0.3);
        setAssistantVol(Math.max(0.12, wave));
      }
    }, 50);
  };

  // Speaks aloud using Native Web Speech API
  const speakResponse = (text: string) => {
    const calculatedDuration = Math.max(3000, text.length * 68); // elegant responsive calculation

    // Start motion IMMEDIATELY for flawless responsive feedback
    startSpeechSynthesisAnimation(calculatedDuration);

    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = speechSpeed;
      
      // Attempt to pick a premium male voice
      const voices = window.speechSynthesis.getVoices();
      const maleVoice = voices.find(v => 
        v.name.toLowerCase().includes('male') || 
        v.name.toLowerCase().includes('google') || 
        v.lang.includes('en-US')
      );
      if (maleVoice) utterance.voice = maleVoice;

      utterance.onend = () => {
        if (speechIntervalRef.current) {
          window.clearInterval(speechIntervalRef.current);
          speechIntervalRef.current = null;
        }
        setVoiceState(VoiceState.IDLE);
        setAssistantVol(0);
        setActivity(ActivityState.IDLE);
      };

      utterance.onerror = () => {
        // Fallback animation is already running immediately
      };

      window.speechSynthesis.speak(utterance);
    }
  };

  // Inner command response generator (AI orchestration)
  const executeCommandResponse = (queryText: string) => {
    const q = queryText.toLowerCase();

    // Auto-open context panel on query to materialize flyout windows elegantly
    setContextPanelOpen(true);

    setTimeout(() => {
      let responseText = "";
      let newCards: ContextCard[] = [];

      if (q.includes('dr. lee') || q.includes('schedule') || q.includes('appointment')) {
        // 1. SCHEDULE SCENARIO
        responseText = "I found Dr. Lee's clinic schedule. I have prepared a draft calendar appointment for Thursday at 12:00 PM for you to approve in the right sidebar panel.";
        
        newCards = [
          {
            id: `card-appt-${Date.now()}`,
            type: 'appointment',
            title: 'Neurology Consultation with Dr. Lee',
            subtitle: 'This Thursday, 12:00 PM • Westside Clinic',
            content: 'Recommended quarterly physical recovery assessment and medication compliance overview.'
          }
        ];
        
        setActivity(ActivityState.MEMORY_READ);
        addLog('Extracted Entity "Dr. Lee" -> Queried SQLite Calendar cache.');
        addLog('Rendered Draft Calendar Action card.');

      } else if (q.includes('fda') || q.includes('search') || q.includes('medicare') || q.includes('bill') || q.includes('rules')) {
        // 2. SEARCH & LEGISLATIVE SCENARIO
        responseText = "Warming up Web Search Tier (L3)... I queried Congress.gov and the FDA registry. I found the draft proposal of Senate Bill S.2847 and summarized the primary points regarding state funding for you.";
        
        newCards = [
          {
            id: `card-leg-${Date.now()}`,
            type: 'legislative',
            title: 'Senate Bill S.2847 Summary',
            subtitle: '119th Congress • Legislative Draft',
            content: 'Appropriates state neurological aid grants, establishing 4-year caregiver research programs and compliance verification metrics.'
          },
          {
            id: `card-search-${Date.now()}`,
            type: 'search',
            title: 'FDA Neurological Rules Update',
            subtitle: 'fda.gov • Dec 2025',
            content: 'Approved fast-track pathway for non-invasive dynamic recovery tools in therapeutic clinics.',
            metadata: { url: 'https://www.fda.gov' }
          }
        ];

        setActivity(ActivityState.EXTERNAL); // Amber indicator - leaving machine
        addLog('Amber Signal: Querying External Web Tier for "Senate Bill S.2847".');
        addLog('Simulated FTS5 full-text legislative matching.');

      } else if (q.includes('medication') || q.includes('pill') || q.includes('doctor') || q.includes('dose')) {
        // 3. MEDICAL REGIME
        responseText = "I pulled your Caregiver Medication schedule. You have a prescription due tomorrow. Remember, your daily neurological booster requires caregiver verification before logs are locked.";
        
        newCards = [
          {
            id: `card-med-${Date.now()}`,
            type: 'medical',
            title: 'Neurological Daily Booster Prescription',
            subtitle: 'Next Dose: Tomorrow, 08:00 AM',
            content: 'Requires 1 capsule after breakfast. Do not combine with empty-stomach supplements. Caregiver signoff is mandated.'
          }
        ];

        setActivity(ActivityState.TOOL_CALL);
        addLog('Retrieved Caregiver Medical logs via SQLite local table.');

      } else {
        // 4. GENERAL CONVERSATION
        responseText = `I analyzed your query: "${queryText}". I have processed this on our local SQLite engine. No external triggers were activated, preserving full hardware privacy.`;
        
        newCards = [
          {
            id: `card-mem-${Date.now()}`,
            type: 'memory',
            title: 'Fact Analyzed',
            content: `Rowan extracted that you are researching "${queryText}". You can pin this fact to save it to your unified memory matrix.`
          }
        ];

        setActivity(ActivityState.MEMORY_WRITE);
        addLog(`Memory Extraction Pipeline activated. Fact rating: 78% confidence.`);
      }

      // Add Assistant response
      const assistantMsg: Message = {
        id: `msg-asst-${Date.now()}`,
        sender: 'assistant',
        text: responseText,
        timestamp: new Date()
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setContextCards((prev) => [...newCards, ...prev]);
      
      // Speak response & animate avatar
      speakResponse(responseText);

    }, 1500);
  };

  // Core action parser for manual text inputs
  const processCommand = (queryText: string) => {
    // Add User Message
    const userMsgId = `msg-user-${Date.now()}`;
    const newMsg: Message = {
      id: userMsgId,
      sender: 'user',
      text: queryText,
      timestamp: new Date()
    };
    
    setMessages((prev) => [...prev, newMsg]);
    setInput('');
    
    setVoiceState(VoiceState.THINKING);
    setActivity(ActivityState.TOOL_CALL);
    addLog(`Parsing User Intent: "${queryText}"`);

    executeCommandResponse(queryText);
  };

  // Speech Recognition setup refs
  const recognitionRef = useRef<any>(null);
  const isMicActiveRef = useRef(false);
  const voiceStateRef = useRef(voiceState);

  // Sync state to refs to prevent stale closure in callbacks
  useEffect(() => {
    isMicActiveRef.current = isMicActive;
  }, [isMicActive]);

  useEffect(() => {
    voiceStateRef.current = voiceState;
  }, [voiceState]);

  // Speech Recognition input handler
  const handleSpeechInput = (rawText: string, confidence: number) => {
    if (!rawText.trim()) return;

    addLog(`[Acoustic Capture] Heard raw phrase: "${rawText}" (Confidence: ${Math.round(confidence * 100)}%)`);

    // Check for wake phrases
    const { hasWakeWord, cleanedTranscript, matchedPhrase } = checkAndExtractWakeWord(rawText);

    // Apply phonetic transcript repair if enabled
    let finalPhrase = cleanedTranscript;
    let wasRepaired = false;
    if (noiseFilterEnabled) {
      const repairResult = repairPhoneticTranscriptions(cleanedTranscript);
      finalPhrase = repairResult.repairedText;
      wasRepaired = repairResult.isRepaired;
    }

    if (hasWakeWord) {
      addLog(`[Wake Word] Detected "${matchedPhrase}" matching. Correcting raw intent...`);
    }

    const currentVoiceState = voiceStateRef.current;

    if (currentVoiceState === VoiceState.IDLE || currentVoiceState === VoiceState.SPEAKING) {
      if (hasWakeWord) {
        // Trigger listening state
        setVoiceState(VoiceState.LISTENING);
        
        if (finalPhrase.trim().length > 0) {
          addLog(`[Wake Word] Multi-intent command found: "${finalPhrase}"`);
          processSpeechCommand(finalPhrase, rawText, confidence, wasRepaired || hasWakeWord);
        } else {
          addLog(`[Wake Word] Core wakeup sequence completed.`);
          setVoiceState(VoiceState.SPEAKING);
          speakResponse("Yes, I'm here. How can I help you?");
          setTimeout(() => {
            setVoiceState(VoiceState.LISTENING);
          }, 3000);
        }
      } else {
        addLog(`[Acoustic Filter] Ignored phrase "${rawText}" (No wake word detected while idle).`);
      }
    } else if (currentVoiceState === VoiceState.LISTENING) {
      if (finalPhrase.trim().length > 0) {
        processSpeechCommand(finalPhrase, rawText, confidence, wasRepaired || hasWakeWord);
      }
    }
  };

  const processSpeechCommand = (cleanedCommand: string, rawText: string, confidence: number, wasRepaired: boolean) => {
    const userMsgId = `msg-user-voice-${Date.now()}`;
    const newMsg: Message = {
      id: userMsgId,
      sender: 'user',
      text: cleanedCommand,
      timestamp: new Date(),
      confidence: Math.round(confidence * 100),
      isRepaired: wasRepaired,
      rawText: rawText
    };

    setMessages((prev) => [...prev, newMsg]);
    executeCommandResponse(cleanedCommand);
  };

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      addLog("Local Speech Recognition is not supported in this browser. Please use Chrome for hands-free VAD.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      addLog("Ambient Acoustic Capture active (continuous SpeechRecognition running).");
    };

    recognition.onerror = (event: any) => {
      console.warn("Speech recognition error:", event.error);
      if (event.error === 'not-allowed') {
        addLog("Microphone access denied for SpeechRecognition.");
      }
    };

    recognition.onend = () => {
      // Restart if mic is still active
      if (isMicActiveRef.current) {
        try {
          recognition.start();
        } catch (e) {
          // already started
        }
      } else {
        addLog("Ambient Acoustic Capture paused.");
      }
    };

    recognition.onresult = (event: any) => {
      const lastResultIndex = event.results.length - 1;
      const rawText = event.results[lastResultIndex][0].transcript;
      const confidence = event.results[lastResultIndex][0].confidence;
      handleSpeechInput(rawText, confidence);
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch (e) {}
    };
  }, []);

  useEffect(() => {
    if (isMicActive) {
      try {
        recognitionRef.current?.start();
      } catch (e) {}
    } else {
      try {
        recognitionRef.current?.stop();
      } catch (e) {}
    }
  }, [isMicActive]);

  // Pin Fact to SQLite
  const handlePinCard = (id: string) => {
    const card = contextCards.find((c) => c.id === id);
    if (!card) return;

    if (pinnedCardIds.includes(id)) {
      // Unpin
      setPinnedCardIds((prev) => prev.filter((pid) => pid !== id));
      setFacts((prev) => prev.filter((f) => f.id !== id));
      addLog(`Removed Fact from Memory Matrix: "${card.title}"`);
    } else {
      // Pin
      setPinnedCardIds((prev) => [...prev, id]);
      const newFact = {
        id: card.id,
        text: `${card.title}: ${card.content}`,
        confidence: 99,
        pinned: true,
        category: card.type
      };
      setFacts((prev) => [newFact, ...prev]);
      setActivity(ActivityState.MEMORY_WRITE);
      addLog(`Saved pinned Fact to SQLite Unified Memory: "${card.title}"`);
      setTimeout(() => setActivity(ActivityState.IDLE), 1000);
    }
  };

  // Add Appointment Action
  const handleAddAppointment = (title: string, time: string) => {
    const newAppt: Appointment = {
      id: `appt-${Date.now()}`,
      title,
      time,
      type: 'medical'
    };
    setAppointments((prev) => [newAppt, ...prev]);
    addLog(`Scheduled Appointment: "${title}" for ${time}.`);
    addLog(`SUCCESS: Saved appointment to C# local registry.`);
  };

  // Handle Form submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    processCommand(input);
  };

  return (
    <div className="flex-1 flex overflow-hidden bg-[#0A0D22]" id="dashboard_panel">
      {/* Central View Area */}
      <div className="flex-1 flex flex-col justify-between overflow-hidden relative">
        
        {/* Dynamic Views Render */}
        <div className="flex-1 p-6 flex flex-col overflow-hidden">
               {/* UNIFIED VOICE-FIRST HOME BASE & CHAT PANEL */}
          {(activeTab === 'home' || activeTab === 'chat') && (
            <div className="flex-1 flex flex-col h-full overflow-hidden items-center justify-center relative select-none" id="voice_first_home_base">

              {/* Centered Voice Avatar Stage - Compact & Perfectly Proportional */}
              <div className="flex flex-col items-center justify-center max-w-sm w-full animate-fade-in z-10" id="compacted_voice_stage">
                <VoiceAvatar 
                  state={voiceState} 
                  userVolume={userVol}
                  assistantVolume={assistantVol}
                  textChatOpen={textChatOpen}
                  onToggleTextChat={() => setTextChatOpen(!textChatOpen)}
                  onMicActiveChange={(active) => {
                    setIsMicActive(active);
                    if (active) {
                      addLog("Microphone streaming enabled. Say 'Hey Rowan' or 'wake work rown' to start.");
                    } else {
                      addLog("Microphone streaming disabled.");
                    }
                  }}
                  onClick={() => {
                    if (voiceState === VoiceState.IDLE) {
                      setVoiceState(VoiceState.LISTENING);
                    } else if (voiceState === VoiceState.LISTENING) {
                      setVoiceState(VoiceState.THINKING);
                      setTimeout(() => {
                        setVoiceState(VoiceState.SPEAKING);
                        speakResponse("Rowan audio synthesized speech engine is running.");
                      }, 1200);
                    } else {
                      setVoiceState(VoiceState.IDLE);
                    }
                  }}
                />
              </div>

              {/* Chat Popover / Flyout Panel - Dynamic drawer */}
              <AnimatePresence>
                {textChatOpen && (
                  <motion.div
                    initial={{ opacity: 0, x: '100%' }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: '100%' }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    className="absolute right-0 top-0 bottom-0 w-full sm:w-[420px] bg-slate-950/95 border-l border-slate-900/80 backdrop-blur-xl shadow-2xl z-30 flex flex-col justify-between p-4 overflow-hidden"
                    id="text_chat_flyout"
                  >
                    {/* Chat Panel Header */}
                    <div className="px-2 pb-3 mb-2 border-b border-slate-900/60 flex items-center justify-between flex-shrink-0">
                      <div className="flex items-center gap-2">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                        </span>
                        <span className="text-[10px] font-mono font-bold tracking-wider text-slate-300 uppercase">
                          L3 Streaming Terminal
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setTextChatOpen(false)}
                        className="p-1 hover:bg-slate-900 text-slate-400 hover:text-slate-200 rounded transition-colors cursor-pointer"
                        title="Close Chat Panel"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Messages Panel */}
                    <div className="flex-1 overflow-y-auto p-2 space-y-4 font-sans" id="chat_messages_scroller">
                      {messages.map((msg) => (
                        <div 
                          key={msg.id}
                          className={`flex gap-3 max-w-[85%] ${
                            msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                          }`}
                        >
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                            msg.sender === 'user' 
                              ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20' 
                              : 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20'
                          }`}>
                            {msg.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                          </div>

                          <div className={`p-3.5 rounded-2xl text-[11px] leading-relaxed ${
                            msg.sender === 'user' 
                              ? 'bg-cyan-500/10 text-cyan-100 border border-cyan-500/15 rounded-tr-none' 
                              : 'bg-slate-900/90 text-slate-200 border border-slate-800/60 rounded-tl-none shadow-sm'
                          }`}>
                            <p>{msg.text}</p>
                            
                            {msg.sender === 'user' && msg.confidence && (
                              <div className="mt-2 pt-1.5 border-t border-cyan-500/10 flex flex-col gap-0.5 text-[8.5px] font-mono text-cyan-400">
                                <div className="flex items-center gap-1">
                                  <Mic className="w-2.5 h-2.5 text-cyan-400 animate-pulse" />
                                  <span>Voice Transcribed ({msg.confidence}% confidence)</span>
                                </div>
                                {msg.isRepaired && msg.rawText && (
                                  <div className="text-slate-400 italic">
                                    Acoustic repair from: "{msg.rawText}"
                                  </div>
                                )}
                              </div>
                            )}

                            <span className="text-[8px] text-slate-500 font-mono block text-right mt-1.5">
                              {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      ))}
                      <div ref={chatEndRef} />
                    </div>

                    {/* Quick Prompts */}
                    <div className="px-1 py-2 flex gap-1.5 overflow-x-auto border-t border-slate-900/40 flex-shrink-0">
                      <button 
                        type="button"
                        onClick={() => setInput('Check clinic appointments for Dr. Lee')}
                        className="px-2.5 py-1 bg-slate-900 hover:bg-slate-850 text-slate-300 rounded-lg text-[9px] border border-slate-800/80 font-mono flex-shrink-0 cursor-pointer"
                      >
                        "Schedule Dr. Lee"
                      </button>
                      <button 
                        type="button"
                        onClick={() => setInput('Search FDA grants on neurologics S.2847')}
                        className="px-2.5 py-1 bg-slate-900 hover:bg-slate-850 text-slate-300 rounded-lg text-[9px] border border-slate-800/80 font-mono flex-shrink-0 cursor-pointer"
                      >
                        "Search S.2847"
                      </button>
                      <button 
                        type="button"
                        onClick={() => setInput('Load daily caregiver pill checklist')}
                        className="px-2.5 py-1 bg-slate-900 hover:bg-slate-850 text-slate-300 rounded-lg text-[9px] border border-slate-800/80 font-mono flex-shrink-0 cursor-pointer"
                      >
                        "Medical Regime"
                      </button>
                    </div>

                    {/* Input Form */}
                    <form onSubmit={handleSubmit} className="mt-2 flex items-center gap-2 flex-shrink-0">
                      <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 px-4.5 py-2.5 bg-slate-900/95 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 font-sans"
                        id="chat_text_input"
                      />
                      <button
                        type="submit"
                        className="p-3 bg-gradient-to-tr from-cyan-500 to-indigo-500 text-white rounded-xl hover:opacity-90 active:scale-95 transition flex items-center justify-center shadow-lg shadow-cyan-500/10 cursor-pointer"
                        id="send_chat_btn"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* TAB 3: CACHED WEB RESEARCH */}
          {activeTab === 'research' && (
            <div className="max-w-4xl mx-auto w-full flex flex-col gap-6 animate-fade-in" id="research_view">
              <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800/60">
                <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                  <Search className="w-4 h-4 text-amber-400" />
                  Live Web Search Registry (L3 Web Tier)
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Rowan automatically escalates routine queries requesting legislative texts, current rules, or drug specifications to a secure external web search layer.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {searchHistory.map((sh, idx) => (
                  <div key={idx} className="bg-slate-950/60 p-4 rounded-xl border border-slate-900 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-slate-200">{sh.query}</p>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">Queried {sh.timestamp} • {sh.results} verified reference chunks retrieved</p>
                    </div>
                    <span className="text-[10px] font-mono bg-amber-500/10 text-amber-300 px-3 py-1 rounded-full border border-amber-500/20">
                      Cached L3
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: CALENDAR REGISTRY */}
          {activeTab === 'calendar' && (
            <div className="max-w-4xl mx-auto w-full flex flex-col gap-6 animate-fade-in" id="calendar_view">
              <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800/60 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4 text-blue-400" />
                    C# Calendar Registry Mirror
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    View and manually schedule clinical visits or daily caretaker tasks.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {appointments.map((appt) => (
                  <div key={appt.id} className="bg-slate-950/60 p-4 rounded-xl border border-slate-900 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-200">{appt.title}</h4>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">{appt.time}</p>
                    </div>
                    <button
                      onClick={() => setAppointments(appointments.filter(a => a.id !== appt.id))}
                      className="p-2 text-slate-600 hover:text-rose-400 transition-colors"
                      title="Remove Appointment"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: TASKS CHECKLIST */}
          {activeTab === 'tasks' && (
            <div className="max-w-4xl mx-auto w-full flex flex-col gap-6 animate-fade-in" id="tasks_view">
              <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800/60">
                <h3 className="text-sm font-semibold text-slate-100">
                  Caregiver Tasks & Checklists
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Local-first non-gated daily obligations.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                {tasks.map(task => (
                  <div key={task.id} className="flex items-center gap-3 bg-slate-950/60 p-3.5 rounded-xl border border-slate-900">
                    <input 
                      type="checkbox" 
                      checked={task.completed} 
                      onChange={() => {
                        setTasks(tasks.map(t => t.id === task.id ? { ...t, completed: !t.completed } : t));
                        addLog(`Updated Task complete state: ${task.text}`);
                      }}
                      className="rounded border-slate-800 bg-slate-900 text-cyan-500 focus:ring-0 w-4 h-4 cursor-pointer"
                    />
                    <span className={`text-xs ${task.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                      {task.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: UNIFIED MEMORY DATABASE */}
          {activeTab === 'memory' && (
            <div className="max-w-4xl mx-auto w-full flex flex-col gap-6 animate-fade-in" id="memory_view">
              <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800/60">
                <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                  <Database className="w-4 h-4 text-purple-400" />
                  SQLite Relational Vector Storage
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Facts extracted automatically during chat sessions. Pinned items are given 100% confidence rankings and persist across cache wipes.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {facts.map((fact) => (
                  <div key={fact.id} className="bg-slate-950/60 p-4 rounded-xl border border-slate-900 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-200 font-sans leading-relaxed">{fact.text}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="text-[9px] font-mono bg-purple-500/10 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/20">
                          {fact.category}
                        </span>
                        <span className="text-[9px] font-mono text-slate-500">
                          Confidence: {fact.confidence}%
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setFacts(facts.filter(f => f.id !== fact.id));
                        addLog(`Evicted fact from memory index.`);
                      }}
                      className="p-2 text-slate-600 hover:text-rose-400 transition-colors"
                      title="Evict Fact"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="max-w-4xl mx-auto w-full flex flex-col gap-6 animate-fade-in" id="settings_view">
              <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800/60">
                <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                  <SettingsIcon className="w-4 h-4 text-slate-400" />
                  System Calibration Panel
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Adjust Rowan voice parameters, simulated API pipelines, and noise-robust thresholds.
                </p>
              </div>

              <div className="space-y-4">
                {/* Section 1: API Connectivity */}
                <div className="bg-slate-950/60 rounded-xl border border-slate-900 overflow-hidden">
                  <button
                    onClick={() => setExpandedSettingSection(expandedSettingSection === 'api' ? null : 'api')}
                    className="w-full px-5 py-4 flex items-center justify-between text-xs font-semibold text-slate-200 uppercase font-mono tracking-wider bg-slate-900/40 hover:bg-slate-900/80 transition-colors border-b border-slate-900/60 cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <SettingsIcon className="w-4 h-4 text-cyan-400" />
                      API Credentials & Gateway
                    </span>
                    <span className="text-slate-500 text-[10px]">{expandedSettingSection === 'api' ? '▼' : '▶'}</span>
                  </button>
                  {expandedSettingSection === 'api' && (
                    <div className="p-5 space-y-4 animate-fade-in">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-mono text-slate-400 uppercase tracking-wide">
                          Gemini API Key Proxy Connection
                        </label>
                        <input
                          type="password"
                          value={geminiKey}
                          onChange={(e) => setGeminiKey(e.target.value)}
                          className="px-4 py-2 bg-slate-900 border border-slate-850 rounded-lg text-xs text-slate-300 font-mono focus:outline-none focus:border-cyan-500"
                        />
                        <span className="text-[10px] text-slate-500">
                          If set, escalates L4 queries through the server-side proxy route.
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Section 2: Audio & Voice Parameters */}
                <div className="bg-slate-950/60 rounded-xl border border-slate-900 overflow-hidden">
                  <button
                    onClick={() => setExpandedSettingSection(expandedSettingSection === 'voice' ? null : 'voice')}
                    className="w-full px-5 py-4 flex items-center justify-between text-xs font-semibold text-slate-200 uppercase font-mono tracking-wider bg-slate-900/40 hover:bg-slate-900/80 transition-colors border-b border-slate-900/60 cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Volume2 className="w-4 h-4 text-pink-400" />
                      Voice & Synthesizer Settings
                    </span>
                    <span className="text-slate-500 text-[10px]">{expandedSettingSection === 'voice' ? '▼' : '▶'}</span>
                  </button>
                  {expandedSettingSection === 'voice' && (
                    <div className="p-5 space-y-4 animate-fade-in">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-mono text-slate-400 uppercase tracking-wide">
                          Speech Synthesizer Speed: {speechSpeed}x
                        </label>
                        <input
                          type="range"
                          min="0.6"
                          max="1.6"
                          step="0.1"
                          value={speechSpeed}
                          onChange={(e) => setSpeechSpeed(parseFloat(e.target.value))}
                          className="w-full accent-cyan-400"
                        />
                      </div>
                      <div className="flex items-center justify-between py-2 border-t border-slate-900">
                        <div>
                          <p className="text-xs font-medium text-slate-200">Noise-Robust Transcript Repair</p>
                          <p className="text-[10px] text-slate-500 font-mono">Run N-Best hypotheses ranking to fuzzy-snap tokens</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={noiseFilterEnabled}
                          onChange={() => setNoiseFilterEnabled(!noiseFilterEnabled)}
                          className="rounded border-slate-800 bg-slate-900 text-cyan-500 cursor-pointer w-4 h-4"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Section 3: Developer Core Diagnostics */}
                <div className="bg-slate-950/60 rounded-xl border border-slate-900 overflow-hidden">
                  <button
                    onClick={() => setExpandedSettingSection(expandedSettingSection === 'dev' ? null : 'dev')}
                    className="w-full px-5 py-4 flex items-center justify-between text-xs font-semibold text-slate-200 uppercase font-mono tracking-wider bg-slate-900/40 hover:bg-slate-900/80 transition-colors border-b border-slate-900/60 cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-violet-400" />
                      Developer & State Overrides
                    </span>
                    <span className="text-slate-500 text-[10px]">{expandedSettingSection === 'dev' ? '▼' : '▶'}</span>
                  </button>
                  {expandedSettingSection === 'dev' && (
                    <div className="p-5 space-y-4 animate-fade-in">
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Manually override the local voice daemon speech simulation channels, trigger pipeline callbacks, or adjust dynamic amplitude parameters below:
                      </p>
                      
                      <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/60 flex flex-col gap-3">
                        <h4 className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">
                          Interactive Speech State Engine Override
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] font-mono">
                          <button
                            type="button"
                            onClick={() => { setVoiceState(VoiceState.IDLE); setAssistantVol(0); }}
                            className={`py-2 rounded transition cursor-pointer ${voiceState === VoiceState.IDLE ? 'bg-slate-800 text-cyan-300 border border-slate-700' : 'bg-slate-950 text-slate-500 hover:text-slate-350'}`}
                          >
                            IDLE
                          </button>
                          <button
                            type="button"
                            onClick={() => { setVoiceState(VoiceState.LISTENING); setAssistantVol(0); }}
                            className={`py-2 rounded transition cursor-pointer ${voiceState === VoiceState.LISTENING ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30' : 'bg-slate-950 text-slate-500 hover:text-slate-350'}`}
                          >
                            LISTENING
                          </button>
                          <button
                            type="button"
                            onClick={() => { setVoiceState(VoiceState.THINKING); setAssistantVol(0); }}
                            className={`py-2 rounded transition cursor-pointer ${voiceState === VoiceState.THINKING ? 'bg-violet-500/10 text-violet-300 border border-violet-500/30' : 'bg-slate-950 text-slate-500 hover:text-slate-350'}`}
                          >
                            THINKING
                          </button>
                          <button
                            type="button"
                            onClick={() => { startSpeechSynthesisAnimation(6000); }}
                            className={`py-2 rounded transition cursor-pointer ${voiceState === VoiceState.SPEAKING ? 'bg-pink-500/10 text-pink-300 border border-pink-500/30' : 'bg-slate-950 text-slate-500 hover:text-slate-350'}`}
                          >
                            SPEAKING
                          </button>
                        </div>
                        
                        {/* Amplitude slider to manually deform WebGL shader */}
                        <div className="flex flex-col gap-1.5 mt-2">
                          <div className="flex justify-between text-[9px] font-mono text-slate-500">
                            <span>WebGL Ripple Amplitude</span>
                            <span>{Math.round(assistantVol * 100)}%</span>
                          </div>
                          <input 
                            type="range" 
                            min="0" 
                            max="1" 
                            step="0.05"
                            value={assistantVol}
                            onChange={(e) => setAssistantVol(parseFloat(e.target.value))}
                            className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Apple-like ultra-thin status footer */}
        <footer className="px-6 py-3 bg-slate-950/80 border-t border-slate-900/60 flex items-center justify-between text-[10px] font-mono text-slate-500 select-none flex-shrink-0 relative">
          
          {/* Workspace Settings Sub-menu (Floating Popover) */}
          {workspaceSettingsOpen && (
            <div className="absolute bottom-12 left-6 w-72 bg-slate-950 border border-slate-850 p-4 rounded-xl shadow-2xl z-50 animate-fade-in flex flex-col gap-3.5 backdrop-blur-md bg-opacity-95">
              <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Bot className="w-4 h-4 text-cyan-400" />
                  Rowan Workspace Settings
                </span>
                <span className="text-[9px] font-mono text-emerald-400">ONLINE</span>
              </div>
              
              {/* Noise repair setting */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-medium text-slate-300 leading-none">Transcript Repair</p>
                  <p className="text-[8px] text-slate-500 mt-1">Noise-robust filtering</p>
                </div>
                <input
                  type="checkbox"
                  checked={noiseFilterEnabled}
                  onChange={() => setNoiseFilterEnabled(!noiseFilterEnabled)}
                  className="rounded border-slate-800 bg-slate-900 text-cyan-500 cursor-pointer w-3.5 h-3.5"
                />
              </div>

              {/* Synthesizer Speed */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between">
                  <span className="text-[10px] font-medium text-slate-300">Voice Speed</span>
                  <span className="text-[9px] text-cyan-400 font-mono">{speechSpeed}x</span>
                </div>
                <input
                  type="range"
                  min="0.6"
                  max="1.6"
                  step="0.1"
                  value={speechSpeed}
                  onChange={(e) => setSpeechSpeed(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 h-1 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              {/* Simulation Trigger button */}
              <button
                type="button"
                onClick={() => {
                  setWorkspaceSettingsOpen(false);
                  runVisionSimulation();
                }}
                disabled={isSimulatingVision}
                className={`py-1.5 px-3 rounded-lg text-[9px] font-bold tracking-wider uppercase border text-center transition-all cursor-pointer ${
                  isSimulatingVision
                    ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 opacity-75'
                    : 'bg-gradient-to-r from-cyan-500/10 to-indigo-500/10 text-cyan-300 border-cyan-500/35 hover:from-cyan-500/20 hover:to-indigo-500/20'
                }`}
              >
                {isSimulatingVision ? 'Simulation Active...' : 'Simulate Vision Retraction'}
              </button>

              <div className="border-t border-slate-900 pt-2 flex justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setMessages([
                      {
                        id: 'msg-welcome',
                        sender: 'assistant',
                        text: "Welcome back. I am Rowan, your local voice agent. Click the voice button or say 'Hey Rowan' to operate.",
                        timestamp: new Date()
                      }
                    ]);
                    addLog("Reset conversation logs.");
                    setWorkspaceSettingsOpen(false);
                  }}
                  className="text-[9px] text-rose-400 hover:text-rose-300 font-semibold cursor-pointer"
                >
                  Clear Chat History
                </button>
                <button
                  type="button"
                  onClick={() => setWorkspaceSettingsOpen(false)}
                  className="text-[9px] text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {/* Left portion: Clickable Rowan Workspace badge with click to sub-settings */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setWorkspaceSettingsOpen(!workspaceSettingsOpen)}
              className={`flex items-center gap-2 px-2.5 py-1 rounded-lg border transition-all cursor-pointer active:scale-95 ${
                workspaceSettingsOpen
                  ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                  : 'bg-slate-900/50 text-slate-300 border-slate-850 hover:bg-slate-900 hover:text-slate-100 hover:border-slate-800'
              }`}
              title="Click to open Rowan Workspace settings"
            >
              <Bot className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-[10px] font-bold tracking-wider uppercase font-sans">
                Rowan Workspace
              </span>
              <span className="text-[8px] opacity-60">▼</span>
            </button>

            <span className="text-slate-800">|</span>
            
            <span className="flex items-center gap-1.5 text-slate-500">
              <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
              <span>CORE CHANNELS SECURE</span>
            </span>
          </div>

          {/* Right portion: Clickable Intel Panel & LIVE INTELLIGENCE */}
          <div className="flex items-center gap-3">
            {/* Clickable Intel Panel button */}
            <button
              type="button"
              onClick={() => setContextPanelOpen(!contextPanelOpen)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all cursor-pointer active:scale-95 ${
                contextPanelOpen
                  ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30 hover:bg-cyan-500/20'
                  : 'bg-slate-900/50 text-slate-400 border-slate-850 hover:bg-slate-900 hover:text-slate-200'
              }`}
              title={contextPanelOpen ? "Hide Intel Panel" : "Show Intel Panel"}
            >
              <Activity className={`w-3.5 h-3.5 ${contextPanelOpen ? 'animate-pulse text-cyan-400' : 'text-slate-500'}`} />
              <span className="font-semibold uppercase tracking-wider text-[10px]">Intel Panel</span>
            </button>

            <span className="text-slate-800">|</span>

            {/* Clickable LIVE INTELLIGENCE status */}
            <button
              type="button"
              onClick={() => setContextPanelOpen(!contextPanelOpen)}
              className="flex items-center gap-1.5 text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer active:scale-95"
              title="Toggle Live Intelligence Drawer"
            >
              <span className="font-bold tracking-widest uppercase text-[10px]">Live Intelligence</span>
              <span className="px-1.5 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-[8px] font-mono text-cyan-400">
                {contextCards.length} Active
              </span>
            </button>

            <span className="text-slate-800">|</span>
            
            <span className="text-slate-500 font-mono hidden sm:inline">LLAMA3.2 RESPONSIVE</span>
          </div>
        </footer>

      </div>

      {/* Right Column: Collapsible Context Drawer */}
      <ContextPanel 
        cards={contextCards} 
        onPinCard={handlePinCard} 
        pinnedCardIds={pinnedCardIds}
        onAddAppointment={handleAddAppointment}
        isOpen={contextPanelOpen}
        onToggle={() => setContextPanelOpen(!contextPanelOpen)}
      />
    </div>
  );
}
