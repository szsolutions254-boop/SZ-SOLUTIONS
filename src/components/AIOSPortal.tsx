/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User } from 'firebase/auth';
import { 
  Sparkles, Lock, Mail, User as UserIcon, Building2, ArrowRight, ShieldCheck, 
  Check, RefreshCw, Cpu, Database, Globe, Layers, Bell, Activity, DollarSign, 
  TrendingUp, CheckCircle2, ChevronRight, Key, Laptop, Zap, LogOut, X, AlertCircle,
  ExternalLink
} from 'lucide-react';
import { googleSignIn } from '../firebase';

// Logo Asset
// @ts-ignore
import appLogo from '../assets/images/lead_hunter_logo_1783597368806.jpg';

interface AIOSPortalProps {
  currentUser: User | null;
  onAuthSuccess: (user: User) => void;
  onEnterOS: () => void;
  onClosePortal?: () => void;
  initialMode?: 'login' | 'initialization' | 'workspace_preview';
}

// ==========================================
// 1. SMART TIME-BASED GREETING ENGINE
// ==========================================
export function getSmartGreeting(displayName: string, workspaceName?: string): {
  greeting: string;
  timeContext: string;
  subtext: string;
} {
  const hour = new Date().getHours();
  const name = displayName || 'Growth Partner';

  let greeting = '';
  let timeContext = '';

  if (hour >= 5 && hour < 12) {
    greeting = `Good morning, ${name} 🌅`;
    timeContext = 'Morning Briefing Mode';
  } else if (hour >= 12 && hour < 17) {
    greeting = `Good afternoon, ${name} ☀️`;
    timeContext = 'Peak Operations Mode';
  } else if (hour >= 17 && hour < 22) {
    greeting = `Good evening, ${name} 🌙`;
    timeContext = 'Evening Intelligence Sync';
  } else {
    greeting = `Working late, ${name}? 🚀`;
    timeContext = 'Night Shift Quantum Engine';
  }

  const subtext = workspaceName 
    ? `Workspace: ${workspaceName} • Ready to find your next client?`
    : 'Ready to find your next high-converting client?';

  return { greeting, timeContext, subtext };
}

// ==========================================
// 2. 3D AI ORB COMPONENT (Performant CSS + Mouse Parallax)
// ==========================================
export function ThreeDAIOrb({ 
  isPulsing = false, 
  progress = 0, 
  size = 'md' 
}: { 
  isPulsing?: boolean; 
  progress?: number; 
  size?: 'sm' | 'md' | 'lg' | 'xl' 
}) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const orbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!orbRef.current) return;
      const rect = orbRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const x = (e.clientX - centerX) / 15;
      const y = (e.clientY - centerY) / 15;
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-28 h-28',
    lg: 'w-44 h-44',
    xl: 'w-64 h-64'
  }[size];

  return (
    <div 
      ref={orbRef}
      className={`relative flex items-center justify-center ${sizeClasses} mx-auto cursor-pointer select-none`}
      style={{
        perspective: '1000px'
      }}
    >
      {/* Outer Ambient Aurora Glow Halo */}
      <div 
        className={`absolute inset-[-40%] rounded-full bg-gradient-to-tr from-cyan-500/20 via-indigo-600/25 to-amber-500/20 blur-3xl transition-all duration-700 ${
          isPulsing ? 'animate-pulse scale-125 opacity-90' : 'opacity-60 hover:opacity-100 scale-100'
        }`} 
      />

      {/* Rotating Cyber Ring 1 */}
      <div 
        className="absolute inset-[-12%] rounded-full border border-cyan-500/30 border-dashed animate-spin"
        style={{
          animationDuration: isPulsing ? '4s' : '12s',
          transform: `rotateX(${mousePos.y * 1.5}deg) rotateY(${mousePos.x * 1.5}deg)`
        }}
      />

      {/* Counter Rotating Ring 2 with Neon Ticks */}
      <div 
        className="absolute inset-[-24%] rounded-full border border-indigo-400/20 border-dotted animate-spin"
        style={{
          animationDuration: isPulsing ? '6s' : '18s',
          animationDirection: 'reverse',
          transform: `rotateX(${-mousePos.y * 1.2}deg) rotateY(${-mousePos.x * 1.2}deg)`
        }}
      />

      {/* 3D Orb Sphere Core */}
      <motion.div
        animate={{
          scale: isPulsing ? [1, 1.08, 1] : [1, 1.03, 1],
          rotate: [0, 360]
        }}
        transition={{
          scale: { repeat: Infinity, duration: isPulsing ? 1.2 : 3, ease: 'easeInOut' },
          rotate: { repeat: Infinity, duration: 25, ease: 'linear' }
        }}
        className="relative w-full h-full rounded-full shadow-2xl flex items-center justify-center overflow-hidden border border-white/30"
        style={{
          background: 'radial-gradient(circle at 30% 30%, #38bdf8 0%, #6366f1 40%, #a855f7 70%, #030712 100%)',
          boxShadow: isPulsing 
            ? '0 0 50px rgba(56, 189, 248, 0.7), inset 0 0 30px rgba(255, 255, 255, 0.6)' 
            : '0 0 30px rgba(99, 102, 241, 0.5), inset 0 0 20px rgba(255, 255, 255, 0.4)',
          transform: `rotateX(${mousePos.y}deg) rotateY(${mousePos.x}deg) translateZ(10px)`
        }}
      >
        {/* Core Quantum Waves */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.4)_0%,transparent_70%)] animate-pulse" />
        
        {/* Shiny Specular Highlight */}
        <div className="absolute top-2 left-3 w-1/3 h-1/3 rounded-full bg-white/40 blur-sm pointer-events-none" />

        {/* Center AI OS Micro Icon */}
        <div className="relative z-10 text-white flex flex-col items-center justify-center">
          <Cpu className={`w-1/3 h-1/3 ${isPulsing ? 'animate-bounce text-cyan-200' : 'text-white/90'}`} />
          {progress > 0 && progress < 100 && (
            <span className="text-[10px] font-mono font-bold mt-1 text-cyan-200 drop-shadow">
              {progress}%
            </span>
          )}
        </div>
      </motion.div>

      {/* Orbital Floating Particles */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee] animate-ping" />
        <div className="absolute bottom-2 right-1/4 w-1 h-1 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24] animate-pulse" />
        <div className="absolute top-1/3 left-0 w-1 h-1 rounded-full bg-indigo-400 shadow-[0_0_8px_#818cf8] animate-ping" style={{ animationDelay: '0.5s' }} />
      </div>
    </div>
  );
}

// ==========================================
// 3. REACTIVE NEURAL NETWORK BACKGROUND CANVAS
// ==========================================
export function NeuralNetworkBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Generate nodes
    const nodeCount = Math.min(Math.floor(width / 25), 60);
    const nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: Math.random() * 2 + 1,
      color: Math.random() > 0.4 ? '#38bdf8' : Math.random() > 0.5 ? '#818cf8' : '#fbbf24'
    }));

    let mouseX = width / 2;
    let mouseY = height / 2;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw subtle connections
      for (let i = 0; i < nodes.length; i++) {
        const nodeA = nodes[i];

        // Move nodes
        nodeA.x += nodeA.vx;
        nodeA.y += nodeA.vy;

        if (nodeA.x < 0 || nodeA.x > width) nodeA.vx *= -1;
        if (nodeA.y < 0 || nodeA.y > height) nodeA.vy *= -1;

        // Draw node
        ctx.beginPath();
        ctx.arc(nodeA.x, nodeA.y, nodeA.radius, 0, Math.PI * 2);
        ctx.fillStyle = nodeA.color;
        ctx.shadowColor = nodeA.color;
        ctx.shadowBlur = 8;
        ctx.fill();

        // Connect nearby nodes
        for (let j = i + 1; j < nodes.length; j++) {
          const nodeB = nodes[j];
          const dx = nodeA.x - nodeB.x;
          const dy = nodeA.y - nodeB.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(nodeA.x, nodeA.y);
            ctx.lineTo(nodeB.x, nodeB.y);
            ctx.strokeStyle = `rgba(99, 102, 241, ${0.15 * (1 - dist / 130)})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }

        // Connect to mouse pointer
        const mdx = nodeA.x - mouseX;
        const mdy = nodeA.y - mouseY;
        const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mdist < 180) {
          ctx.beginPath();
          ctx.moveTo(nodeA.x, nodeA.y);
          ctx.lineTo(mouseX, mouseY);
          ctx.strokeStyle = `rgba(56, 189, 248, ${0.3 * (1 - mdist / 180)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none opacity-60" />;
}

// ==========================================
// MAIN AI OS PORTAL COMPONENT
// ==========================================
export default function AIOSPortal({
  currentUser,
  onAuthSuccess,
  onEnterOS,
  onClosePortal,
  initialMode = 'login'
}: AIOSPortalProps) {
  // Mode state: 'login' | 'register' | 'initialization' | 'workspace_preview'
  const [mode, setMode] = useState<'login' | 'register' | 'initialization' | 'workspace_preview'>(
    currentUser ? 'initialization' : initialMode === 'login' ? 'login' : initialMode
  );

  // Form Inputs
  const [fullName, setFullName] = useState(currentUser?.displayName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [workspaceName, setWorkspaceName] = useState('SZ Solutions OS');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // Initialization Sequence State
  const [initProgress, setInitProgress] = useState(0);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const initSteps = [
    { label: 'Initializing LeadHunter AI OS Core...', icon: Cpu },
    { label: 'Loading Workspace & Quantum State...', icon: Building2 },
    { label: 'Connecting CRM & Database Nodes...', icon: Database },
    { label: 'Loading AI Website Generator...', icon: Globe },
    { label: 'Loading AI Sandbox Environment...', icon: Layers },
    { label: 'Preparing Lead Intelligence Pipeline...', icon: TrendingUp },
    { label: 'Checking System Notifications & Alerts...', icon: Bell },
    { label: 'Syncing Active Client Projects...', icon: Activity },
    { label: 'AI Ready. Access Granted.', icon: CheckCircle2 }
  ];

  // Derived user display name
  const effectiveDisplayName = fullName || currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Agency Leader';

  // Smart Greeting Details
  const greetingInfo = getSmartGreeting(effectiveDisplayName, workspaceName);

  // Run AI Initialization Sequence
  useEffect(() => {
    if (mode !== 'initialization') return;

    setInitProgress(0);
    setCurrentStepIndex(0);

    const stepInterval = setInterval(() => {
      setCurrentStepIndex(prev => {
        if (prev >= initSteps.length - 1) {
          clearInterval(stepInterval);
          setTimeout(() => {
            setMode('workspace_preview');
          }, 600);
          return initSteps.length - 1;
        }
        return prev + 1;
      });
    }, 420);

    const progressInterval = setInterval(() => {
      setInitProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 2;
      });
    }, 70);

    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
    };
  }, [mode]);

  // Handle Google OAuth Sign-In
  const handleGoogleLogin = async () => {
    setIsAuthenticating(true);
    setAuthError('');
    try {
      const result = await googleSignIn();
      if (result && result.user) {
        if (result.user.displayName) setFullName(result.user.displayName);
        if (result.user.email) setEmail(result.user.email);
        onAuthSuccess(result.user);
        setMode('initialization');
      }
    } catch (err: any) {
      console.error('Google Auth Error:', err);
      setAuthError(err?.message || 'Failed to complete Google authentication. Please try again.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  // Handle Manual Sign-In / Registration
  const handleManualAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setAuthError('Please provide a valid email address');
      return;
    }
    setAuthError('');
    setIsAuthenticating(true);

    // Create session user object
    const guestUser: any = {
      uid: 'usr_' + Math.random().toString(36).substring(2, 9),
      email: email || 'operator@leadhunter.pro',
      displayName: fullName || (email ? email.split('@')[0] : 'LeadHunter Partner'),
      photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop'
    };

    setTimeout(() => {
      setIsAuthenticating(false);
      onAuthSuccess(guestUser);
      setMode('initialization');
    }, 600);
  };

  // Instant 1-Click Prototype / Guest Mode
  const handleInstantPrototypeAccess = () => {
    setIsAuthenticating(true);
    const prototypeUser: any = {
      uid: 'prototype_operator_' + Math.random().toString(36).substring(2, 7),
      email: 'szsolutions254@gmail.com',
      displayName: 'Lead Agency Auditor',
      photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop'
    };
    setTimeout(() => {
      setIsAuthenticating(false);
      onAuthSuccess(prototypeUser);
      setMode('initialization');
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#030712] text-slate-100 flex flex-col justify-between overflow-hidden font-sans select-none">
      
      {/* Reactive Neural Network Canvas */}
      <NeuralNetworkBackground />

      {/* Ambient Aurora Gradient Glow Blobs */}
      <div className="absolute top-[-20%] left-[-15%] w-[65%] h-[65%] rounded-full bg-gradient-to-br from-cyan-600/15 via-indigo-600/15 to-transparent blur-[150px] animate-pulse pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-15%] w-[65%] h-[65%] rounded-full bg-gradient-to-tl from-amber-500/10 via-purple-600/15 to-transparent blur-[150px] animate-pulse pointer-events-none" />

      {/* Top OS Header Bar */}
      <header className="relative z-10 px-6 py-5 flex items-center justify-between border-b border-white/5 backdrop-blur-md bg-black/20">
        <div className="flex items-center gap-3">
          <img
            src={appLogo}
            alt="LeadHunter Pro Logo"
            className="w-10 h-10 rounded-xl object-cover border border-amber-500/40 shadow-lg shadow-amber-500/20"
            referrerPolicy="no-referrer"
          />
          <div className="text-left font-mono">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white uppercase tracking-widest">LEADHUNTER AI OS</span>
              <span className="text-[9px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 px-1.5 py-0.5 rounded font-extrabold">
                V7.0 OS
              </span>
            </div>
            <span className="text-[9px] text-slate-400 font-mono block">
              {greetingInfo.timeContext}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          {currentUser && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-xl">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-slate-300 font-bold">{currentUser.email}</span>
            </div>
          )}

          {onClosePortal && (
            <button
              onClick={onClosePortal}
              className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl border border-slate-700 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Main Center Stage Container */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        
        <AnimatePresence mode="wait">
          
          {/* STATE 1: LOGIN / REGISTER PORTAL */}
          {(mode === 'login' || mode === 'register') && (
            <motion.div
              key="auth-form"
              initial={{ opacity: 0, scale: 0.94, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: -15 }}
              className="w-full max-w-md bg-slate-950/80 border border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-2xl shadow-2xl shadow-cyan-500/10 text-left space-y-6 relative overflow-hidden"
            >
              {/* Decorative Top Beam */}
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-cyan-500 via-indigo-500 to-amber-500" />

              {/* 3D Orb Header */}
              <div className="text-center space-y-3">
                <ThreeDAIOrb size="md" isPulsing={isAuthenticating} />
                
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-white font-display tracking-tight">
                    {mode === 'login' ? 'Authenticate AI Operating System' : 'Create Enterprise Workspace'}
                  </h1>
                  <p className="text-xs text-slate-400 mt-1 font-sans leading-relaxed">
                    Access localized lead intelligence, automated website builds &amp; client acquisitions.
                  </p>
                </div>
              </div>

              {/* Error Alert with Smart Recovery */}
              {authError && (
                <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl space-y-2 text-xs text-red-300 font-mono">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
                    <div className="flex-1">
                      <p className="font-semibold text-red-200">
                        {authError.includes('network-request-failed') || authError.includes('iframe') || authError.includes('blocked')
                          ? 'Browser Sandbox Notice'
                          : 'Authentication Notice'}
                      </p>
                      <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                        {authError.includes('network-request-failed') || authError.includes('iframe') || authError.includes('blocked')
                          ? 'Your browser blocked cross-origin auth popups in this preview frame. Open the app in a new tab or continue instantly with Auditor Mode below.'
                          : authError}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-1 border-t border-red-500/20">
                    <button
                      type="button"
                      onClick={() => window.open(window.location.href, '_blank')}
                      className="flex-1 py-2 px-3 bg-white/10 hover:bg-white/15 border border-white/20 text-white rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Open in New Tab</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleInstantPrototypeAccess}
                      className="flex-1 py-2 px-3 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-300 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5 text-amber-400 fill-current" />
                      <span>Instant Auditor Mode</span>
                    </button>
                  </div>
                </div>
              )}

              {/* 1-Click Google OAuth Button */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isAuthenticating}
                className="w-full py-3.5 bg-gradient-to-r from-slate-900 to-slate-800 hover:from-slate-850 hover:to-slate-750 border border-white/20 hover:border-cyan-400 text-white font-bold text-xs uppercase tracking-wider rounded-2xl shadow-xl transition-all duration-200 transform active:scale-98 cursor-pointer flex items-center justify-center gap-3 group relative overflow-hidden"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>{isAuthenticating ? 'Connecting Google OAuth...' : 'Continue with Google Workspace'}</span>
              </button>

              <div className="flex items-center gap-3 font-mono text-[10px] text-slate-500 uppercase">
                <div className="flex-1 h-px bg-white/10" />
                <span>Or Manual Login</span>
                <div className="flex-1 h-px bg-white/10" />
              </div>

              {/* Manual Form Inputs */}
              <form onSubmit={handleManualAuth} className="space-y-3.5 font-mono text-xs">
                {mode === 'register' && (
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase block">
                      Full Name
                    </label>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        placeholder="e.g. John Doe / Sheikh Ali"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full bg-black/60 border border-white/10 focus:border-cyan-400 rounded-xl py-2.5 pl-9 pr-3 text-white placeholder-slate-600 focus:outline-none transition"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase block">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="email"
                      placeholder="name@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full bg-black/60 border border-white/10 focus:border-cyan-400 rounded-xl py-2.5 pl-9 pr-3 text-white placeholder-slate-600 focus:outline-none transition"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase block">
                    Workspace Name
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="e.g. SZ Solutions / Apex Media"
                      value={workspaceName}
                      onChange={(e) => setWorkspaceName(e.target.value)}
                      className="w-full bg-black/60 border border-white/10 focus:border-cyan-400 rounded-xl py-2.5 pl-9 pr-3 text-white placeholder-slate-600 focus:outline-none transition"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isAuthenticating}
                  className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-xl shadow-cyan-500/20 transition transform active:scale-98 cursor-pointer flex items-center justify-center gap-2 mt-2"
                >
                  <Zap className="w-4 h-4 fill-current" />
                  <span>{isAuthenticating ? 'Initializing Session...' : 'Enter AI Operating System'}</span>
                </button>
              </form>

              {/* Instant Prototype Access Button */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleInstantPrototypeAccess}
                  disabled={isAuthenticating}
                  className="w-full py-2.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-[#DAA520] text-[#DAA520] font-mono text-[11px] font-bold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#DAA520]" />
                  <span>⚡ Instant Prototype Mode (1-Click Auditor Access)</span>
                </button>
              </div>

              {/* Mode Toggle Footer */}
              <div className="pt-2 text-center text-xs text-slate-400">
                {mode === 'login' ? (
                  <p>
                    Don't have a workspace yet?{' '}
                    <button
                      onClick={() => setMode('register')}
                      className="text-cyan-400 hover:underline font-bold"
                    >
                      Create Workspace
                    </button>
                  </p>
                ) : (
                  <p>
                    Already registered?{' '}
                    <button
                      onClick={() => setMode('login')}
                      className="text-cyan-400 hover:underline font-bold"
                    >
                      Sign In
                    </button>
                  </p>
                )}
              </div>

            </motion.div>
          )}

          {/* STATE 2: AI INITIALIZATION SEQUENCE */}
          {mode === 'initialization' && (
            <motion.div
              key="initialization-stage"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl bg-slate-950/80 border border-white/10 rounded-3xl p-8 backdrop-blur-2xl shadow-2xl shadow-cyan-500/15 text-center space-y-6 relative overflow-hidden"
            >
              {/* Glowing Background Glow Ring */}
              <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/5 via-indigo-500/10 to-amber-500/5 pointer-events-none" />

              {/* Glowing Orb */}
              <ThreeDAIOrb size="lg" isPulsing={true} progress={initProgress} />

              {/* Smart Personalized Greeting */}
              <div className="space-y-2">
                <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 font-extrabold block">
                  {greetingInfo.timeContext}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-display tracking-tight">
                  {greetingInfo.greeting}
                </h2>
                <p className="text-xs text-slate-300 font-mono">
                  {greetingInfo.subtext}
                </p>
              </div>

              {/* Progress Bar & Current Loading Module Message */}
              <div className="space-y-3 font-mono">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
                    <span>{initSteps[currentStepIndex].label}</span>
                  </span>
                  <span className="font-extrabold text-cyan-400">{initProgress}%</span>
                </div>

                <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-white/10 p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-amber-400 rounded-full transition-all duration-200"
                    style={{ width: `${initProgress}%` }}
                  />
                </div>
              </div>

              {/* Completed Checkmark Badges Stream */}
              <div className="grid grid-cols-3 gap-2 pt-2 text-[10px] font-mono">
                {initSteps.map((step, idx) => {
                  const isDone = idx <= currentStepIndex;
                  const StepIcon = step.icon;
                  return (
                    <div
                      key={idx}
                      className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all duration-200 ${
                        isDone
                          ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
                          : 'bg-black/40 border-white/5 text-slate-600'
                      }`}
                    >
                      <StepIcon className={`w-3 h-3 ${isDone ? 'text-cyan-400' : 'text-slate-600'}`} />
                      <span className="truncate">{step.label.split(' ')[0]}</span>
                    </div>
                  );
                })}
              </div>

            </motion.div>
          )}

          {/* STATE 3: WORKSPACE PREVIEW CARDS */}
          {mode === 'workspace_preview' && (
            <motion.div
              key="workspace-preview-stage"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-4xl space-y-6 text-left"
            >
              {/* Top Banner Greeting */}
              <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-white/10 p-6 sm:p-8 rounded-3xl backdrop-blur-2xl flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
                <div className="flex items-center gap-5">
                  <ThreeDAIOrb size="sm" isPulsing={false} />
                  <div>
                    <span className="text-[10px] font-mono uppercase font-bold text-cyan-400 tracking-widest block">
                      {greetingInfo.timeContext} • AI OS READY
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display tracking-tight">
                      {greetingInfo.greeting}
                    </h1>
                    <p className="text-xs text-slate-300 mt-1 font-sans">
                      Workspace <strong>{workspaceName}</strong> synchronized with 18 localized lead intelligence nodes.
                    </p>
                  </div>
                </div>

                <button
                  onClick={onEnterOS}
                  className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-cyan-500/25 transition transform hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-2 shrink-0"
                >
                  <span>Launch Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* 6 FLOATING WORKSPACE CARDS (STAGGERED MOTION) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                
                {/* Card 1: Today's Leads */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="p-5 bg-slate-950/80 border border-white/10 hover:border-cyan-500/50 rounded-2xl backdrop-blur-xl space-y-3 transition transform hover:-translate-y-1 shadow-lg"
                >
                  <div className="flex justify-between items-center font-mono">
                    <span className="text-xs text-slate-400 font-bold uppercase">Today's Leads</span>
                    <span className="p-2 bg-cyan-500/10 text-cyan-400 rounded-xl">⚡</span>
                  </div>
                  <div className="text-2xl font-black text-white font-display">18 Discovered</div>
                  <p className="text-[11px] text-slate-400">Dental &amp; HVAC targets in Houston &amp; Chicago.</p>
                </motion.div>

                {/* Card 2: Projects */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="p-5 bg-slate-950/80 border border-white/10 hover:border-indigo-500/50 rounded-2xl backdrop-blur-xl space-y-3 transition transform hover:-translate-y-1 shadow-lg"
                >
                  <div className="flex justify-between items-center font-mono">
                    <span className="text-xs text-slate-400 font-bold uppercase">Active Projects</span>
                    <span className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">📁</span>
                  </div>
                  <div className="text-2xl font-black text-white font-display">6 Client Sites</div>
                  <p className="text-[11px] text-slate-400">AI website builds ready for client dispatch.</p>
                </motion.div>

                {/* Card 3: Recent Websites */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="p-5 bg-slate-950/80 border border-white/10 hover:border-amber-500/50 rounded-2xl backdrop-blur-xl space-y-3 transition transform hover:-translate-y-1 shadow-lg"
                >
                  <div className="flex justify-between items-center font-mono">
                    <span className="text-xs text-slate-400 font-bold uppercase">Recent Demos</span>
                    <span className="p-2 bg-amber-500/10 text-amber-400 rounded-xl">🌐</span>
                  </div>
                  <div className="text-2xl font-black text-white font-display">Apex Plumbing</div>
                  <p className="text-[11px] text-slate-400">Demo website live preview generated.</p>
                </motion.div>

                {/* Card 4: Notifications */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="p-5 bg-slate-950/80 border border-white/10 hover:border-emerald-500/50 rounded-2xl backdrop-blur-xl space-y-3 transition transform hover:-translate-y-1 shadow-lg"
                >
                  <div className="flex justify-between items-center font-mono">
                    <span className="text-xs text-slate-400 font-bold uppercase">Notifications</span>
                    <span className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">🔔</span>
                  </div>
                  <div className="text-2xl font-black text-white font-display">4 Unread Alerts</div>
                  <p className="text-[11px] text-slate-400">High-opportunity SSL defect alert.</p>
                </motion.div>

                {/* Card 5: Pipeline */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="p-5 bg-slate-950/80 border border-white/10 hover:border-purple-500/50 rounded-2xl backdrop-blur-xl space-y-3 transition transform hover:-translate-y-1 shadow-lg"
                >
                  <div className="flex justify-between items-center font-mono">
                    <span className="text-xs text-slate-400 font-bold uppercase">Deal Pipeline</span>
                    <span className="p-2 bg-purple-500/10 text-purple-400 rounded-xl">📈</span>
                  </div>
                  <div className="text-2xl font-black text-white font-display">$24,500 Deals</div>
                  <p className="text-[11px] text-slate-400">5 proposals submitted this week.</p>
                </motion.div>

                {/* Card 6: Revenue */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="p-5 bg-slate-950/80 border border-white/10 hover:border-teal-500/50 rounded-2xl backdrop-blur-xl space-y-3 transition transform hover:-translate-y-1 shadow-lg"
                >
                  <div className="flex justify-between items-center font-mono">
                    <span className="text-xs text-slate-400 font-bold uppercase">Monthly MRR</span>
                    <span className="p-2 bg-teal-500/10 text-teal-400 rounded-xl">💰</span>
                  </div>
                  <div className="text-2xl font-black text-white font-display">$18,400 MRR</div>
                  <p className="text-[11px] text-slate-400">+22% month-over-month growth.</p>
                </motion.div>

              </div>

            </motion.div>
          )}

        </AnimatePresence>

      </main>

      {/* Footer Credentials Bar */}
      <footer className="relative z-10 px-6 py-4 border-t border-white/5 backdrop-blur-md bg-black/30 flex items-center justify-between text-[10px] font-mono text-slate-500">
        <div>
          <span>OPERATING SYSTEM: </span>
          <span className="text-slate-300 font-bold">LEADHUNTER PRO ENTERPRISE V7.0</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            SECURE QUANTUM GATEWAY
          </span>
          <span>LATENCY: 8ms</span>
        </div>
      </footer>

    </div>
  );
}
