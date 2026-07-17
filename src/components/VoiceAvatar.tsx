import React, { useEffect, useRef, useState } from 'react';
import { VoiceState } from '../types';
import { Radio, MessageSquare, ShieldCheck, Sparkles, Volume2 } from 'lucide-react';

interface VoiceAvatarProps {
  state: VoiceState;
  userVolume?: number; // 0 to 1
  assistantVolume?: number; // 0 to 1
  onClick?: () => void;
  textChatOpen?: boolean;
  onToggleTextChat?: () => void;
  onMicActiveChange?: (active: boolean) => void;
}

interface Particle3D {
  sphereX: number;
  sphereY: number;
  sphereZ: number;
  size: number;
  color: string;
  glowColor: string;
  phi: number;
  theta: number;
}

export default function VoiceAvatar({
  state,
  userVolume = 0,
  assistantVolume = 0,
  onClick,
  textChatOpen = false,
  onToggleTextChat,
  onMicActiveChange,
}: VoiceAvatarProps) {
  // Mic & Audio Level States
  const [micActive, setMicActive] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const [micVolume, setMicVolume] = useState(0);

  // Main interactive Canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // 3D Interaction drag states
  const isDraggingRef = useRef(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });
  const rotationVelocity = useRef({ x: 0.0015, y: 0.0025 });
  const currentRotation = useRef({ x: 0, y: 0 });

  // 3D Particle system state (generated once on mount)
  const particlesRef = useRef<Particle3D[]>([]);
  const connectionsRef = useRef<[number, number][]>([]);

  // Smooth audio visualizer volume state tracking (using low-pass filter to eliminate jitter)
  const smoothVolumeRef = useRef(0.05);

  // Synchronize dynamic states/props to refs to prevent canvas rendering useEffect from tearing down
  const stateRef = useRef(state);
  const micActiveRef = useRef(micActive);
  const micVolumeRef = useRef(micVolume);
  const userVolumeRef = useRef(userVolume);
  const assistantVolumeRef = useRef(assistantVolume);

  useEffect(() => { stateRef.current = state; }, [state]);
  useEffect(() => { micActiveRef.current = micActive; }, [micActive]);
  useEffect(() => { micVolumeRef.current = micVolume; }, [micVolume]);
  useEffect(() => { userVolumeRef.current = userVolume; }, [userVolume]);
  useEffect(() => { assistantVolumeRef.current = assistantVolume; }, [assistantVolume]);

  // Toggle Microphone Access and fetch dynamic audio frequency spectrum
  const toggleMicrophone = async () => {
    if (micActive) {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      setMicActive(false);
      setMicVolume(0);
      if (onMicActiveChange) {
        onMicActiveChange(false);
      }
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioContextClass();
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);
      
      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;
      setMicActive(true);
      if (onMicActiveChange) {
        onMicActiveChange(true);
      }

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const updateMicVolume = () => {
        if (!analyserRef.current || audioCtx.state === 'closed') return;
        analyserRef.current.getByteFrequencyData(dataArray);
        
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const average = sum / bufferLength;
        const normalized = Math.min(average / 110.0, 1.0); // Mic scaling factor
        setMicVolume(normalized);
        
        if (audioCtx.state !== 'closed') {
          requestAnimationFrame(updateMicVolume);
        }
      };

      updateMicVolume();
    } catch (err) {
      console.error('Microphone block or error:', err);
      setMicVolume(0);
      if (onMicActiveChange) {
        onMicActiveChange(false);
      }
    }
  };

  // Setup 3D Particles and Connections on Mount
  useEffect(() => {
    const numParticles = 200; // Optimal balance for density, visual structure, and performance
    const goldRatio = (1 + Math.sqrt(5)) / 2;
    const temp: Particle3D[] = [];

    for (let i = 0; i < numParticles; i++) {
      // Fibonacci Sphere Layout for highly consistent vertex distribution
      const theta = 2 * Math.PI * i / goldRatio;
      const phi = Math.acos(1 - 2 * (i + 0.5) / numParticles);
      const r = 72; // Sphere base radius

      const sphereX = r * Math.sin(phi) * Math.cos(theta);
      const sphereY = r * Math.sin(phi) * Math.sin(theta);
      const sphereZ = r * Math.cos(phi);

      // Gradient color mapping across the sphere structure
      const ratio = i / numParticles;
      let color = 'rgba(6, 182, 212, 0.8)'; // Cyan
      let glowColor = '#06b6d4';
      
      if (ratio > 0.75) {
        color = 'rgba(168, 85, 247, 0.85)'; // Purple-Blue
        glowColor = '#a855f7';
      } else if (ratio > 0.4) {
        color = 'rgba(14, 165, 233, 0.85)'; // Sky Blue
        glowColor = '#0ea5e9';
      } else if (ratio > 0.2) {
        color = 'rgba(37, 99, 235, 0.8)'; // Royal Blue
        glowColor = '#2563eb';
      }

      temp.push({
        sphereX, sphereY, sphereZ,
        size: 1.5 + Math.sin(ratio * Math.PI) * 0.8,
        color,
        glowColor,
        phi,
        theta
      });
    }

    // Precalculate stable connections between nearest nodes to represent the static "neural mesh"
    const connections: [number, number][] = [];
    const maxConnectionsPerNode = 3;
    
    for (let i = 0; i < numParticles; i++) {
      const pi = temp[i];
      const candidates: { index: number; dist: number }[] = [];
      for (let j = 0; j < numParticles; j++) {
        if (i === j) continue;
        const pj = temp[j];
        const dx = pi.sphereX - pj.sphereX;
        const dy = pi.sphereY - pj.sphereY;
        const dz = pi.sphereZ - pj.sphereZ;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        candidates.push({ index: j, dist });
      }
      candidates.sort((a, b) => a.dist - b.dist);
      for (let k = 0; k < maxConnectionsPerNode; k++) {
        const neighborIndex = candidates[k].index;
        const first = Math.min(i, neighborIndex);
        const second = Math.max(i, neighborIndex);
        if (!connections.some(([c1, c2]) => c1 === first && c2 === second)) {
          connections.push([first, second]);
        }
      }
    }

    particlesRef.current = temp;
    connectionsRef.current = connections;

    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      if (onMicActiveChange) {
        onMicActiveChange(false);
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Main Canvas Rendering Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width = (canvas.clientWidth || 256) * window.devicePixelRatio;
    let height = canvas.height = (canvas.clientHeight || 256) * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (!canvas) continue;
        const w = entry.contentRect.width || 256;
        const h = entry.contentRect.height || 256;
        width = canvas.width = w * window.devicePixelRatio;
        height = canvas.height = h * window.devicePixelRatio;
        const context = canvas.getContext('2d');
        if (context) {
          context.scale(window.devicePixelRatio, window.devicePixelRatio);
        }
      }
    });

    const parent = canvas.parentElement;
    if (parent) {
      observer.observe(parent);
    }

    let phase = 0;

    const render = () => {
      const displayWidth = width / window.devicePixelRatio;
      const displayHeight = height / window.devicePixelRatio;
      const centerX = displayWidth / 2;
      const centerY = displayHeight / 2;

      ctx.clearRect(0, 0, displayWidth, displayHeight);

      // Determine active vocal volume input
      let targetVolume = 0.05; // Gentle baseline ambient breath
      if (stateRef.current === VoiceState.LISTENING) {
        targetVolume = 0.08 + (micActiveRef.current ? micVolumeRef.current * 0.8 : userVolumeRef.current * 0.6);
      } else if (stateRef.current === VoiceState.THINKING) {
        targetVolume = 0.12 + Math.sin(Date.now() * 0.003) * 0.03; // Smooth rhythmic breathing wave
      } else if (stateRef.current === VoiceState.SPEAKING) {
        targetVolume = 0.15 + assistantVolumeRef.current * 1.1; // Dynamic speech reaction
      }

      // Smooth volume interpolation (Low-pass filter to completely eliminate jitter)
      smoothVolumeRef.current += (targetVolume - smoothVolumeRef.current) * 0.12;
      const currentVolume = smoothVolumeRef.current;

      // Base rotation speed (slow, elegant, deterministic)
      phase += 0.008 + currentVolume * 0.02;

      // Apply automatic gentle ambient rotation + drag friction
      if (!isDraggingRef.current) {
        rotationVelocity.current.x += (0.0008 - rotationVelocity.current.x) * 0.05;
        rotationVelocity.current.y += (0.0012 - rotationVelocity.current.y) * 0.05;
      }
      currentRotation.current.x += rotationVelocity.current.x;
      currentRotation.current.y += rotationVelocity.current.y;

      const cosX = Math.cos(currentRotation.current.x);
      const sinX = Math.sin(currentRotation.current.x);
      const cosY = Math.cos(currentRotation.current.y);
      const sinY = Math.sin(currentRotation.current.y);

      // 1. Transform and project all particles first into an array matched by original index
      const projectedPoints = particlesRef.current.map((p, idx) => {
        const bx = p.sphereX;
        const by = p.sphereY;
        const bz = p.sphereZ;

        // Elegant, fluid waves moving across the sphere's surface.
        // Harmonics are mapped mathematically to phi and theta coordinates, preventing chaotic spatial jitter.
        // Let's make the wave displacement MUCH more expressive when speaking or listening!
        let waveIntensity = currentVolume;
        
        // Let's scale up the visual effect of speech so it is VERY obvious and moves beautifully.
        // When speaking, we want a gorgeous ripple effect with larger amplitude.
        let multiplier = 22.0; // Significant motion for beautiful, dramatic but smooth waves!
        if (stateRef.current === VoiceState.SPEAKING) {
          multiplier = 35.0; // Large, sweeping, organic wave motion when speaking
        } else if (stateRef.current === VoiceState.LISTENING) {
          multiplier = 28.0; // Nice visible response when listening
        } else if (stateRef.current === VoiceState.THINKING) {
          multiplier = 18.0; // Gentle cognitive hum
        }

        const wave1 = Math.sin(p.phi * 5 + p.theta * 2 + phase * 3.0) * 0.7;
        const wave2 = Math.cos(p.phi * 3 - p.theta * 4 + phase * 2.0) * 0.4;
        
        // Dynamic wave displacement is scaled by the intensive multiplier and current volume
        const waveDisplacement = (wave1 + wave2) * waveIntensity * multiplier;

        // We apply displacement as an addition to the base radius
        const r = 72; // matching base radius
        const displacedRadius = r + waveDisplacement;

        // Recompute unit direction vector for this particle
        const sinPhi = Math.sin(p.phi);
        const cosPhi = Math.cos(p.phi);
        const sinTheta = Math.sin(p.theta);
        const cosTheta = Math.cos(p.theta);

        const dx = displacedRadius * sinPhi * cosTheta;
        const dy = displacedRadius * sinPhi * sinTheta;
        const dz = displacedRadius * cosPhi;

        // Rotate around Y Axis
        let rx1 = dx * cosY - dz * sinY;
        let rz1 = dx * sinY + dz * cosY;

        // Rotate around X Axis
        let ry2 = dy * cosX - rz1 * sinX;
        let rz2 = dy * sinX + rz1 * cosX;

        // 3D perspective projection
        const fov = 320;
        const scaleFactor = fov / (fov + rz2);
        const sx = centerX + rx1 * scaleFactor;
        const sy = centerY + ry2 * scaleFactor;

        // Determine brightness based on Z depth
        const depthAlpha = Math.max(0.12, Math.min(0.95, (110 - rz2) / 180));

        // Use high-contrast vivid colors that adapt dynamically to state!
        // Listening: Cyan/Teal
        // Thinking: Purple/Indigo
        // Speaking: Sky Blue/Pink/White
        let baseHue = 195; // Cyan
        if (stateRef.current === VoiceState.THINKING) {
          baseHue = 260; // Violet/Indigo
        } else if (stateRef.current === VoiceState.SPEAKING) {
          baseHue = 190 + Math.sin(idx * 0.05 + phase * 2) * 25; // Pulsating cyan-pink range
        }

        return {
          x: sx,
          y: sy,
          z: rz2,
          size: p.size * scaleFactor,
          color: `hsla(${baseHue}, 90%, 65%, ${depthAlpha})`,
          glow: `hsla(${baseHue}, 95%, 70%, 1)`,
          originalIndex: idx
        };
      });

      // Draw central gentle engine aura core (acts as a visual anchor)
      ctx.save();
      const coreGlow = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 60);
      let coreColor1 = 'rgba(6, 182, 212, 0.1)'; 
      let coreColor2 = 'rgba(37, 99, 235, 0.0)';
      
      if (stateRef.current === VoiceState.THINKING) {
        coreColor1 = 'rgba(99, 102, 241, 0.15)'; 
      } else if (stateRef.current === VoiceState.SPEAKING) {
        coreColor1 = 'rgba(14, 165, 233, 0.18)'; 
      }
      coreGlow.addColorStop(0, coreColor1);
      coreGlow.addColorStop(1, coreColor2);
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(centerX, centerY, 90, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2. Render the structural geometric scaffolding (stable mesh connections)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      
      connectionsRef.current.forEach(([c1, c2]) => {
        const p1 = projectedPoints[c1];
        const p2 = projectedPoints[c2];
        if (!p1 || !p2) return;

        // Only draw lines if they aren't completely on the back side to prevent visual clutter
        const avgZ = (p1.z + p2.z) / 2;
        
        // Define line opacity based on depth
        // Closer to front (smaller z or negative z) -> brighter
        // Further away -> dimmer
        // Since z goes from -90 (front) to 90 (back), we scale opacity accordingly
        const depthFade = Math.max(0.05, Math.min(0.7, (100 - avgZ) / 180));
        
        // Make the lines pulsate dynamically as the model speaks!
        // When speaking, lines glow much brighter and get slightly thicker.
        let lineAlpha = depthFade * 0.35;
        let lineWidth = 0.5;

        if (stateRef.current === VoiceState.SPEAKING) {
          lineAlpha = depthFade * (0.55 + currentVolume * 0.4);
          lineWidth = 0.6 + currentVolume * 0.8;
        } else if (stateRef.current === VoiceState.LISTENING) {
          lineAlpha = depthFade * (0.45 + currentVolume * 0.3);
          lineWidth = 0.5 + currentVolume * 0.4;
        }

        // Set the line color gradient or simple strokestyle
        // Use a gorgeous futuristic glowing neon color palette
        let strokeColor = `rgba(0, 230, 255, ${lineAlpha})`; // Cyan
        if (stateRef.current === VoiceState.THINKING) {
          strokeColor = `rgba(139, 92, 246, ${lineAlpha})`; // Purple
        } else if (stateRef.current === VoiceState.SPEAKING) {
          // Dynamic color interpolation between cyan and purple/pink during speech waves
          const ratio = (Math.sin(avgZ * 0.05 + phase * 2) + 1) / 2;
          const r = Math.round(0 * (1 - ratio) + 210 * ratio);
          const g = Math.round(217 * (1 - ratio) + 120 * ratio);
          const b = Math.round(255 * (1 - ratio) + 255 * ratio);
          strokeColor = `rgba(${r}, ${g}, ${b}, ${lineAlpha})`;
        }

        ctx.lineWidth = lineWidth;
        ctx.strokeStyle = strokeColor;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      });
      ctx.restore();

      // 3. Draw Sphere Vertices (Sorted back-to-front for perfect 3D depth sorting)
      // Create a copy of projectedPoints, sort by depth (z descending, i.e. back drawn first, front drawn last)
      const sortedPoints = [...projectedPoints].sort((a, b) => b.z - a.z);

      sortedPoints.forEach((p) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        
        // Dynamic bloom highlight when speaking
        // Since z is negative for front-most, let's bloom the front-most particles during active volume!
        if (p.z < 0 && currentVolume > 0.08) {
          ctx.shadowBlur = 8 + currentVolume * 12;
          ctx.shadowColor = p.glow;
        } else if (stateRef.current === VoiceState.THINKING) {
          ctx.shadowBlur = 4;
          ctx.shadowColor = 'rgba(139, 92, 246, 0.4)';
        }

        ctx.fill();
        ctx.restore();
      });

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      observer.disconnect();
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  // Drag interaction handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    previousMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - previousMousePosition.current.x;
    const deltaY = e.clientY - previousMousePosition.current.y;

    rotationVelocity.current.y = deltaX * 0.003;
    rotationVelocity.current.x = deltaY * 0.003;

    previousMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  // Touch interaction support
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 0) return;
    isDraggingRef.current = true;
    previousMousePosition.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDraggingRef.current || e.touches.length === 0) return;
    const deltaX = e.touches[0].clientX - previousMousePosition.current.x;
    const deltaY = e.touches[0].clientY - previousMousePosition.current.y;

    rotationVelocity.current.y = deltaX * 0.005;
    rotationVelocity.current.x = deltaY * 0.005;

    previousMousePosition.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const getStatusText = () => {
    switch (state) {
      case VoiceState.LISTENING:
        return micActive ? 'Real-time Mic Active...' : 'Listening (Click Voice button)...';
      case VoiceState.THINKING:
        return 'Analyzing cognitive query...';
      case VoiceState.SPEAKING:
        return 'Streaming audio synthesis...';
      case VoiceState.IDLE:
      default:
        return 'System Idle (Click to activate)';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-5 bg-slate-950/40 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] shadow-[0_12px_40px_rgba(0,0,0,0.6)] max-w-sm w-full mx-auto relative overflow-hidden flex-shrink-0" id="avatar_container">
      {/* Background neon radial glow highlight inside the card itself for glass depth */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none -translate-x-10 -translate-y-10" />
      <div className="absolute bottom-0 right-0 w-32 h-32 bg-violet-500/10 rounded-full blur-2xl pointer-events-none translate-x-10 translate-y-10" />
      
      {/* Interactive Canvas Circular Area */}
      <div 
        onClick={onClick}
        className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-full overflow-hidden cursor-pointer flex items-center justify-center bg-radial from-slate-950 via-slate-900/50 to-transparent border border-slate-900/40 shadow-[inset_0_0_24px_rgba(0,217,255,0.05)] group select-none z-10 flex-shrink-0 mt-2"
        id="avatar_viewport_container"
      >
        <canvas ref={canvasRef} className="w-full h-full rounded-full opacity-95" />

        {/* Pulse / Ring Accents */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className={`absolute inset-0 rounded-full border border-cyan-500/10 transition-all duration-700 ${
            state === VoiceState.LISTENING ? 'scale-105 border-cyan-400/25' : 
            state === VoiceState.THINKING ? 'scale-100 border-violet-400/25 rotate-180 duration-10000 animate-spin' : 
            state === VoiceState.SPEAKING ? 'scale-110 border-pink-400/25 animate-pulse' : 'scale-95 border-slate-900/10'
          }`} />
        </div>
      </div>

      {/* Info Status Panel */}
      <div className="mt-4 w-full flex flex-col items-center gap-2 z-10">
        <div className="text-center">
          <div className="flex items-center justify-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${
              state === VoiceState.LISTENING ? 'bg-cyan-400 animate-ping' :
              state === VoiceState.THINKING ? 'bg-indigo-400 animate-pulse' :
              state === VoiceState.SPEAKING ? 'bg-sky-400 animate-bounce' : 'bg-slate-600'
            }`} />
            <h4 className="text-[10px] font-bold tracking-wider text-slate-200 uppercase font-mono">
              {state}
            </h4>
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5 font-mono">
            {getStatusText()}
          </p>
        </div>

        {/* Interactive Action Controllers */}
        <div className="flex items-center gap-2 mt-1">
          <button
            id="mic_toggle_btn"
            onClick={toggleMicrophone}
            className={`p-2 rounded-lg border transition-all duration-300 cursor-pointer ${
              micActive
                ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/40 shadow-md shadow-cyan-500/5 animate-pulse'
                : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-900 hover:border-slate-700'
            }`}
            title={micActive ? 'Disable hands-free channel feedback' : 'Enable hands-free channel feedback'}
          >
            {micActive ? <Radio className="w-4 h-4 text-cyan-300" /> : <Radio className="w-4 h-4 text-slate-400" />}
          </button>

          {onToggleTextChat && (
            <button
              id="text_chat_toggle_btn"
              onClick={onToggleTextChat}
              className={`p-2 rounded-lg border transition-all duration-300 cursor-pointer ${
                textChatOpen
                  ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/40 shadow-md shadow-indigo-500/5'
                  : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-900 hover:border-slate-700'
              }`}
              title={textChatOpen ? 'Close Text Chat' : 'Open Text Chat'}
            >
              <MessageSquare className="w-4 h-4" />
            </button>
          )}

          <div
            className={`px-3 py-1.5 rounded-lg border text-[9px] font-mono tracking-wide transition-all ${
              micActive
                ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                : 'bg-slate-900/60 text-slate-400 border-slate-800/80'
            }`}
          >
            {micActive ? 'VAD ACTIVE' : 'WAKE WORD: "ROWAN"'}
          </div>
        </div>
      </div>
    </div>
  );
}
