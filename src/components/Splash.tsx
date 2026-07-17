import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Shield, Radio, Database, Sparkles, CheckCircle2 } from 'lucide-react';

interface SplashProps {
  onComplete: () => void;
}

export default function Splash({ onComplete }: SplashProps) {
  const [modelReady, setModelReady] = useState(0);
  const [memoryReady, setMemoryReady] = useState(0);
  const [voiceReady, setVoiceReady] = useState(0);
  const [bootSeconds, setBootSeconds] = useState(0.0);
  const [statusText, setStatusText] = useState('Initializing Rowan Core...');
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    // Increment boot timer
    const bootTimer = setInterval(() => {
      setBootSeconds((prev) => parseFloat((prev + 0.1).toFixed(1)));
    }, 100);

    // Staggered load simulator
    const t1 = setTimeout(() => {
      setStatusText('Connecting local model (Ollama 127.0.0.1:11434)...');
      let interval = setInterval(() => {
        setModelReady((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 10;
        });
      }, 100);
    }, 500);

    const t2 = setTimeout(() => {
      setStatusText('Vectorizing Semantic SQLite Store & Memory DB...');
      let interval = setInterval(() => {
        setMemoryReady((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 12;
        });
      }, 1200);
    }, 1300);

    const t3 = setTimeout(() => {
      setStatusText('Warming up Kokoro-82M TTS & Silero VAD...');
      let interval = setInterval(() => {
        setVoiceReady((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 15;
        });
      }, 1900);
    }, 2000);

    const t4 = setTimeout(() => {
      setStatusText('Rowan Aligned Intelligence system ready.');
      setShowButton(true);
      
      // Play brief high-tech success sound using Audio Synthesis
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        
        // Brief pleasant synth chime
        const playTone = (freq: number, start: number, duration: number) => {
          const osc = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, start);
          gainNode.gain.setValueAtTime(0.08, start);
          gainNode.gain.exponentialRampToValueAtTime(0.00001, start + duration);
          osc.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          osc.start(start);
          osc.stop(start + duration);
        };

        playTone(523.25, audioCtx.currentTime, 0.4); // C5
        playTone(659.25, audioCtx.currentTime + 0.1, 0.4); // E5
        playTone(783.99, audioCtx.currentTime + 0.2, 0.6); // G5
      } catch (e) {
        console.log('Audio chime blocked or not supported yet');
      }
    }, 3200);

    // Auto-dismiss after 4.5 seconds
    const autoComplete = setTimeout(() => {
      onComplete();
    }, 4500);

    return () => {
      clearInterval(bootTimer);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(autoComplete);
    };
  }, [onComplete]);

  return (
    <div 
      className="fixed inset-0 z-50 bg-[#0A0E27] text-white flex flex-col items-center justify-between p-8 md:p-12"
      id="splash_screen"
    >
      {/* Background ambient neon glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[40%] -left-[30%] w-[80%] h-[80%] rounded-full bg-cyan-500/10 blur-[120px] animate-pulse" />
        <div className="absolute -bottom-[30%] -right-[20%] w-[70%] h-[70%] rounded-full bg-violet-600/10 blur-[150px]" />
      </div>

      {/* Top Section - Brand */}
      <div className="flex items-center gap-2 mt-4 z-10">
        <Shield className="w-5 h-5 text-cyan-400" />
        <span className="text-xs uppercase tracking-[0.3em] font-medium text-slate-400">
          Alignment AI • Autonomous Division
        </span>
      </div>

      {/* Center Section - Logo, Title & Breathing Orb */}
      <div className="flex flex-col items-center text-center z-10 my-auto">
        {/* Breathing Logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="relative w-28 h-28 mb-8"
        >
          {/* Layered glowing rings */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-400 to-violet-600 blur-xl opacity-30 animate-pulse" />
          <div className="absolute inset-2 rounded-full border border-cyan-400/40 animate-spin duration-15000" />
          <div className="absolute inset-4 rounded-full border-2 border-violet-500/20 animate-reverse-spin duration-8000" />
          
          <div className="absolute inset-0 flex items-center justify-center">
            <svg className="w-14 h-14 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
        </motion.div>

        {/* Title & Slogan */}
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="text-4xl md:text-5xl font-sans font-light tracking-tight text-white mb-2"
          id="splash_brand_title"
        >
          Rowan<span className="font-semibold text-cyan-400 font-mono">.</span>
        </motion.h1>

        <motion.p
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="text-sm md:text-base text-slate-400 max-w-sm tracking-wide font-light"
        >
          Voice-First Autonomous System with Live Intelligence
        </motion.p>
      </div>

      {/* Bottom Section - Telemetry, Hardware Check & Loading Bars */}
      <div className="w-full max-w-md z-10 flex flex-col gap-5 bg-slate-950/40 p-6 rounded-2xl border border-slate-800/50 backdrop-blur-md">
        
        {/* Status Line */}
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-cyan-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
            {statusText}
          </span>
          <span className="text-slate-500">Ready in {bootSeconds}s</span>
        </div>

        {/* Staggered progress bars */}
        <div className="flex flex-col gap-3">
          {/* Model Warmup */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Local Model (llama3.2)
              </span>
              <span>{modelReady}%</span>
            </div>
            <div className="w-full h-1 bg-slate-800/80 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-cyan-500 to-cyan-300 transition-all duration-300 rounded-full"
                style={{ width: `${modelReady}%` }}
              />
            </div>
          </div>

          {/* Memory Warmup */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span className="flex items-center gap-1">
                <Database className="w-3.5 h-3.5 text-violet-400" /> SQLite Vector Memory
              </span>
              <span>{memoryReady}%</span>
            </div>
            <div className="w-full h-1 bg-slate-800/80 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-violet-500 to-violet-300 transition-all duration-300 rounded-full"
                style={{ width: `${memoryReady}%` }}
              />
            </div>
          </div>

          {/* Voice Warmup */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span className="flex items-center gap-1">
                <Radio className="w-3.5 h-3.5 text-pink-400" /> Kokoro-82M TTS & VAD
              </span>
              <span>{voiceReady}%</span>
            </div>
            <div className="w-full h-1 bg-slate-800/80 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-pink-500 to-pink-300 transition-all duration-300 rounded-full"
                style={{ width: `${voiceReady}%` }}
              />
            </div>
          </div>
        </div>

        {/* Action Button once ready */}
        <div className="flex justify-center mt-2">
          {showButton ? (
            <button
              onClick={onComplete}
              className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-cyan-500 to-violet-500 text-white rounded-lg text-xs font-mono font-bold tracking-wider uppercase hover:opacity-90 transform active:scale-95 transition shadow-lg shadow-cyan-500/20"
              id="dismiss_splash_btn"
            >
              <CheckCircle2 className="w-4 h-4 text-cyan-200" /> Enter Rowan Platform
            </button>
          ) : (
            <div className="text-[10px] font-mono text-slate-600 uppercase tracking-widest animate-pulse">
              Hardware Alignment Check ...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
