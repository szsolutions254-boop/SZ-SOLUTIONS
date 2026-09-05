import React, { useState } from 'react';
import { Flame, ShieldCheck, Activity, Layers, Sliders, Wand2, Save, RefreshCw } from 'lucide-react';

interface JarvisTelemetryPanelProps {
  founderScraperInterval: number;
  setFounderScraperInterval: (val: number) => void;
  isFounderAutomationActive: boolean;
  setIsFounderAutomationActive: (val: boolean) => void;
  speechPitch: number;
  setSpeechPitch: (val: number) => void;
  speechRate: number;
  setSpeechRate: (val: number) => void;
  onAddLog: (msg: string) => void;
  onSpeak: (text: string) => void;
  playSfx: (type: 'beep' | 'chirp' | 'success') => void;
  className?: string;
}

export default function JarvisTelemetryPanel({
  founderScraperInterval,
  setFounderScraperInterval,
  isFounderAutomationActive,
  setIsFounderAutomationActive,
  speechPitch,
  setSpeechPitch,
  speechRate,
  setSpeechRate,
  onAddLog,
  onSpeak,
  playSfx,
  className = ''
}: JarvisTelemetryPanelProps) {
  const [activeTab, setActiveTab] = useState<'telemetry' | 'sandbox' | 'tuning'>('telemetry');

  return (
    <div className={`bg-[#080602] border-2 border-amber-500/40 rounded-2xl p-4 sm:p-5 space-y-4 shadow-[0_0_30px_rgba(245,158,11,0.12)] relative overflow-hidden ${className}`}>
      
      {/* Top Banner Tag */}
      <div className="absolute top-0 right-0 px-2.5 py-1 bg-amber-500/10 border-l border-b border-amber-500/20 text-[8px] text-amber-400 font-mono font-black uppercase tracking-wider rounded-bl">
        FOUNDER GOLD ACCESS KEY ACTIVE
      </div>

      <div className="flex items-center gap-2 border-b border-amber-500/20 pb-3">
        <ShieldCheck className="w-5 h-5 text-amber-400" />
        <h3 className="text-xs font-mono font-black tracking-widest text-amber-400 uppercase">
          FOUNDER OS SYSTEM OVERRIDES
        </h3>
      </div>

      {/* Sub Tabs */}
      <div className="flex gap-2 border-b border-white/5 pb-2 font-mono text-[9px]">
        {[
          { id: 'telemetry', label: 'DIAGNOSTICS & CRON', icon: Activity },
          { id: 'sandbox', label: 'RESEARCH SANDBOX', icon: Layers },
          { id: 'tuning', label: 'VOICE TUNING', icon: Sliders }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id as any);
                playSfx('chirp');
              }}
              className={`px-3 py-1.5 rounded-lg font-mono font-black uppercase transition flex items-center gap-1.5 ${
                activeTab === tab.id
                  ? 'bg-amber-500 text-black shadow-md'
                  : 'bg-black text-amber-400 border border-amber-500/20 hover:bg-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Telemetry & Cron */}
      {activeTab === 'telemetry' && (
        <div className="space-y-4 font-mono text-[9.5px]">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
            <div className="bg-black/80 border border-white/10 rounded-xl p-2.5">
              <span className="text-slate-500 block uppercase text-[7.5px]">MEMORY HEAP</span>
              <span className="text-amber-400 font-bold block mt-1 text-xs">74.2 MB</span>
            </div>
            <div className="bg-black/80 border border-white/10 rounded-xl p-2.5">
              <span className="text-slate-500 block uppercase text-[7.5px]">POSTGRES LATENCY</span>
              <span className="text-emerald-400 font-bold block mt-1 text-xs">4 ms (OK)</span>
            </div>
            <div className="bg-black/80 border border-white/10 rounded-xl p-2.5">
              <span className="text-slate-500 block uppercase text-[7.5px]">WEBSOCKETS</span>
              <span className="text-cyan-400 font-bold block mt-1 text-xs">12 Active</span>
            </div>
            <div className="bg-black/80 border border-white/10 rounded-xl p-2.5">
              <span className="text-slate-500 block uppercase text-[7.5px]">GEMINI INTEL QUOTA</span>
              <span className="text-emerald-400 font-bold block mt-1 text-xs">UNLIMITED</span>
            </div>
          </div>

          <div className="bg-black border border-amber-500/20 rounded-xl p-3.5 space-y-3">
            <span className="text-amber-400 font-bold block uppercase tracking-wider text-[8.5px]">
              AUTOPILOT SCHEDULER DAEMON CRON
            </span>
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="flex-1 w-full space-y-1">
                <div className="flex justify-between text-slate-400 text-[8.5px]">
                  <span>Scraping interval:</span>
                  <span className="text-amber-400 font-bold">{founderScraperInterval} minutes</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="180"
                  step="10"
                  value={founderScraperInterval}
                  onChange={(e) => setFounderScraperInterval(Number(e.target.value))}
                  className="w-full accent-amber-500 h-1.5 bg-slate-800 rounded"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsFounderAutomationActive(!isFounderAutomationActive);
                  playSfx('success');
                  onAddLog(`[FOUNDER AUTO] Scraper daemon set to: ${!isFounderAutomationActive ? 'ACTIVE' : 'OFF'}`);
                  onSpeak(!isFounderAutomationActive ? 'Founder cron daemon initialized.' : 'Founder cron daemon deactivated.');
                }}
                className={`px-4 py-2 rounded-xl font-mono text-[9px] font-black uppercase tracking-wider w-full sm:w-auto transition ${
                  isFounderAutomationActive
                    ? 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg'
                }`}
              >
                {isFounderAutomationActive ? 'Stop Daemon' : 'Launch Daemon'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Research Sandbox */}
      {activeTab === 'sandbox' && (
        <div className="space-y-3 font-mono text-[9.5px]">
          <p className="text-slate-400 text-[8.5px] leading-relaxed italic border-l-2 border-amber-500/30 pl-2.5">
            Bypass local limits to trigger high-velocity B2B discovery and immediate CRM registration.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                playSfx('chirp');
                onAddLog('[RESEARCH SANDBOX] Initializing multi-threaded scraper across 5 regional sectors...');
                onSpeak('Multi-threaded deep research core initialized.');
              }}
              className="p-3 bg-black hover:bg-amber-500/10 text-amber-400 border border-amber-500/25 rounded-xl font-bold transition flex items-center justify-center gap-2"
            >
              <Wand2 className="w-4 h-4" />
              Multi-Sector Scraper
            </button>
            <button
              type="button"
              onClick={() => {
                playSfx('chirp');
                onAddLog('[FORCE SYNC] Forcing mass pipeline cold injection with Postgres CRM.');
                onSpeak('CRM registration force sync completed.');
              }}
              className="p-3 bg-black hover:bg-amber-500/10 text-amber-400 border border-amber-500/25 rounded-xl font-bold transition flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              Force CRM Cold Sync
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: Voice Tuning */}
      {activeTab === 'tuning' && (
        <div className="space-y-4 font-mono text-[9.5px]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 bg-black/50 p-3 rounded-xl border border-white/5">
              <div className="flex justify-between text-slate-400 text-[9px]">
                <span>PITCH MODULATION:</span>
                <span className="text-amber-400 font-bold">{speechPitch.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.8"
                step="0.05"
                value={speechPitch}
                onChange={(e) => setSpeechPitch(Number(e.target.value))}
                className="w-full accent-amber-500 h-1.5 bg-slate-800 rounded"
              />
            </div>

            <div className="space-y-1.5 bg-black/50 p-3 rounded-xl border border-white/5">
              <div className="flex justify-between text-slate-400 text-[9px]">
                <span>SPEED / RATE FACTOR:</span>
                <span className="text-amber-400 font-bold">{speechRate.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="0.6"
                max="1.6"
                step="0.05"
                value={speechRate}
                onChange={(e) => setSpeechRate(Number(e.target.value))}
                className="w-full accent-amber-500 h-1.5 bg-slate-800 rounded"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 items-center pt-1">
            <span className="text-[8px] text-slate-500 uppercase font-black">Pre-configured Frequencies:</span>
            {[
              { label: 'NATURAL CALM', r: 0.95, p: 0.95 },
              { label: 'COGNITIVE SPEED', r: 1.15, p: 1.05 },
              { label: 'CYBERNETIC ROBOT', r: 1.05, p: 0.75 }
            ].map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setSpeechRate(preset.r);
                  setSpeechPitch(preset.p);
                  playSfx('chirp');
                  onSpeak('Audio synthesis frequency adjusted.');
                }}
                className="px-2.5 py-1 bg-black hover:bg-slate-900 border border-amber-500/20 hover:border-amber-500/50 rounded-lg text-slate-300 hover:text-amber-300 transition text-[8.5px] font-bold"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
