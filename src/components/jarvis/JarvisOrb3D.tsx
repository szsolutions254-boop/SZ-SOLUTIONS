import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Cpu, Mic, Volume2, Activity, Radio, Sparkles, Shield, Zap } from 'lucide-react';

export type JarvisState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'monitoring';

interface JarvisOrb3DProps {
  state: JarvisState;
  hologramPulse?: boolean;
  onClick?: () => void;
  subTitle?: string;
  className?: string;
}

export default function JarvisOrb3D({
  state,
  hologramPulse = false,
  onClick,
  subTitle,
  className = ''
}: JarvisOrb3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  // Mouse Parallax effect
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const mouseX = e.clientX - centerX;
    const mouseY = e.clientY - centerY;
    
    // Smooth 3D tilt angles
    setRotation({
      x: (-mouseY / rect.height) * 25,
      y: (mouseX / rect.width) * 25
    });
  };

  const handleMouseLeave = () => {
    setRotation({ x: 0, y: 0 });
    setIsHovered(false);
  };

  // Particle background canvas inside the 3D orb area
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 240);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 240);

    const particles: Array<{
      x: number;
      y: number;
      radius: number;
      angle: number;
      speed: number;
      distance: number;
      color: string;
      alpha: number;
    }> = [];

    // State color palette generator
    const getParticleColor = () => {
      switch (state) {
        case 'listening':
          return ['#f43f5e', '#fb7185', '#fda4af', '#e11d48'][Math.floor(Math.random() * 4)];
        case 'speaking':
          return ['#10b981', '#34d399', '#6ee7b7', '#059669'][Math.floor(Math.random() * 4)];
        case 'thinking':
          return ['#f59e0b', '#fbbf24', '#fde047', '#d97706'][Math.floor(Math.random() * 4)];
        case 'monitoring':
          return ['#06b6d4', '#38bdf8', '#0284c7', '#0284c7'][Math.floor(Math.random() * 4)];
        default:
          return ['#00f0ff', '#3b82f6', '#6366f1', '#60a5fa'][Math.floor(Math.random() * 4)];
      }
    };

    for (let i = 0; i < 35; i++) {
      particles.push({
        x: width / 2,
        y: height / 2,
        radius: Math.random() * 2 + 0.8,
        angle: Math.random() * Math.PI * 2,
        speed: (Math.random() * 0.8 + 0.2) * (state === 'thinking' ? 1.8 : 1),
        distance: Math.random() * (width * 0.38) + 15,
        color: getParticleColor(),
        alpha: Math.random() * 0.7 + 0.3
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const centerX = width / 2;
      const centerY = height / 2;

      particles.forEach((p) => {
        p.angle += (p.speed * 0.02) * (state === 'thinking' ? 2 : 1);
        const px = centerX + Math.cos(p.angle) * p.distance;
        const py = centerY + Math.sin(p.angle) * p.distance;

        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.fill();
      });

      // Connecting neural lines when thinking or speaking
      if (state === 'thinking' || state === 'speaking' || state === 'listening') {
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const p1 = particles[i];
            const p2 = particles[j];
            const x1 = centerX + Math.cos(p1.angle) * p1.distance;
            const y1 = centerY + Math.sin(p1.angle) * p1.distance;
            const x2 = centerX + Math.cos(p2.angle) * p2.distance;
            const y2 = centerY + Math.sin(p2.angle) * p2.distance;
            const dx = x1 - x2;
            const dy = y1 - y2;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 45) {
              ctx.beginPath();
              ctx.moveTo(x1, y1);
              ctx.lineTo(x2, y2);
              ctx.strokeStyle = p1.color;
              ctx.globalAlpha = (1 - dist / 45) * 0.25;
              ctx.lineWidth = 0.6;
              ctx.stroke();
            }
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [state]);

  // Color config based on current JARVIS State
  const getStateColors = () => {
    switch (state) {
      case 'listening':
        return {
          glow: 'rgba(244, 63, 94, 0.6)',
          border: 'border-rose-500/60',
          bg: 'from-rose-950/40 via-rose-900/20 to-black',
          text: 'text-rose-400',
          badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
          ring1: 'border-rose-500/40',
          ring2: 'border-pink-500/30',
          label: 'CAPTURING AUDIO'
        };
      case 'speaking':
        return {
          glow: 'rgba(16, 185, 129, 0.6)',
          border: 'border-emerald-500/60',
          bg: 'from-emerald-950/40 via-emerald-900/20 to-black',
          text: 'text-emerald-400',
          badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
          ring1: 'border-emerald-500/40',
          ring2: 'border-teal-500/30',
          label: 'TRANSMITTING VOICE'
        };
      case 'thinking':
        return {
          glow: 'rgba(245, 158, 11, 0.6)',
          border: 'border-amber-500/60',
          bg: 'from-amber-950/40 via-amber-900/20 to-black',
          text: 'text-amber-400',
          badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
          ring1: 'border-amber-500/40',
          ring2: 'border-yellow-500/30',
          label: 'PROCESSING DATA'
        };
      case 'monitoring':
        return {
          glow: 'rgba(6, 182, 212, 0.5)',
          border: 'border-cyan-500/50',
          bg: 'from-cyan-950/30 via-slate-900 to-black',
          text: 'text-cyan-400',
          badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
          ring1: 'border-cyan-500/40',
          ring2: 'border-blue-500/30',
          label: 'WAKE MONITORING'
        };
      default:
        return {
          glow: 'rgba(0, 240, 255, 0.4)',
          border: 'border-cyan-500/40',
          bg: 'from-cyan-950/30 via-slate-950 to-black',
          text: 'text-cyan-300',
          badge: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
          ring1: 'border-cyan-500/30',
          ring2: 'border-indigo-500/25',
          label: 'SYSTEM STANDBY'
        };
    }
  };

  const theme = getStateColors();

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`relative flex flex-col items-center justify-center p-4 cursor-pointer select-none group perspective-1000 ${className}`}
      style={{ perspective: '1000px' }}
    >
      {/* 3D Transform Layer Container */}
      <div
        className="relative w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center transition-transform duration-200 ease-out"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) scale3d(${isHovered ? 1.05 : 1}, ${isHovered ? 1.05 : 1}, 1)`
        }}
      >
        {/* Background Radial Glow */}
        <div
          className="absolute inset-0 rounded-full blur-3xl opacity-60 transition-all duration-500"
          style={{
            background: `radial-gradient(circle, ${theme.glow} 0%, transparent 70%)`
          }}
        />

        {/* Canvas for floating 3D matrix particles */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
        />

        {/* Ring 1: Outer Rotating Tech Ring with Dash Ticks */}
        <div
          className={`absolute inset-0 rounded-full border-2 border-dashed ${theme.ring1} pointer-events-none`}
          style={{
            animation: `spin-slow ${state === 'thinking' ? '4s' : state === 'listening' ? '6s' : '18s'} linear infinite`,
            transform: 'translateZ(10px)'
          }}
        />

        {/* Ring 2: Reverse Rotating Dotted Ring with 3D Tilt */}
        <div
          className={`absolute inset-2 rounded-full border border-dotted ${theme.ring2} pointer-events-none`}
          style={{
            animation: `spin-slow-reverse ${state === 'thinking' ? '3s' : '12s'} linear infinite`,
            transform: 'translateZ(25px)'
          }}
        />

        {/* Ring 3: Diagonal Orbit Accent Ring */}
        <div
          className="absolute inset-4 rounded-full border border-cyan-400/20 pointer-events-none"
          style={{
            transform: 'rotateX(60deg) rotateY(15deg) translateZ(35px)',
            animation: 'spin-slow 10s linear infinite'
          }}
        />

        {/* Dynamic Holographic Pulse Aura */}
        {(hologramPulse || state !== 'idle') && (
          <div
            className={`absolute inset-1 rounded-full border ${theme.border} animate-ping opacity-75 pointer-events-none`}
            style={{ animationDuration: state === 'thinking' ? '0.8s' : '1.5s' }}
          />
        )}

        {/* Central Core Sphere */}
        <div
          className={`relative w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gradient-to-b ${theme.bg} border-2 ${theme.border} backdrop-blur-xl flex flex-col items-center justify-center shadow-2xl transition-all duration-500 z-20`}
          style={{
            transform: 'translateZ(50px)',
            boxShadow: `0 0 35px ${theme.glow}, inset 0 0 20px ${theme.glow}`
          }}
        >
          {/* Inner Light Reflection */}
          <div className="absolute top-1 left-3 w-10 h-4 rounded-full bg-white/20 blur-sm pointer-events-none" />

          {/* Icon based on state */}
          <div className="relative z-10 flex flex-col items-center gap-1">
            {state === 'listening' ? (
              <Mic className="w-8 h-8 text-rose-400 animate-pulse" />
            ) : state === 'speaking' ? (
              <Volume2 className="w-8 h-8 text-emerald-400 animate-bounce" />
            ) : state === 'thinking' ? (
              <Activity className="w-8 h-8 text-amber-400 animate-spin" />
            ) : state === 'monitoring' ? (
              <Radio className="w-8 h-8 text-cyan-400 animate-pulse" />
            ) : (
              <Cpu className="w-8 h-8 text-cyan-300 group-hover:scale-110 transition-transform" />
            )}

            <span className={`text-[8px] font-mono font-black tracking-widest uppercase ${theme.text}`}>
              {theme.label}
            </span>
          </div>

          {/* Pulse ring inside core */}
          <div className="absolute inset-2 rounded-full border border-white/10 animate-pulse" />
        </div>
      </div>

      {/* Subtitle / Status Label under Orb */}
      {subTitle && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 text-center z-20"
        >
          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-wider uppercase border ${theme.badge}`}>
            <Sparkles className="w-3 h-3" />
            {subTitle}
          </span>
        </motion.div>
      )}

      {/* CSS Keyframe Animations inline */}
      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes spin-slow-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
      `}</style>
    </div>
  );
}
