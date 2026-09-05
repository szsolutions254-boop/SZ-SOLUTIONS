import React, { useState } from 'react';
import { 
  Activity, MousePointer, Eye, Scroll, Clock, Smartphone, Globe, MessageSquare, 
  Calendar, CheckSquare, Target, Flame, Heart, Sparkles, TrendingUp, RefreshCw, RefreshCcw
} from 'lucide-react';

export interface EngagementMetrics {
  opened: boolean;
  firstVisitTime: string;
  returnVisits: number;
  pagesViewed: number;
  scrollDepth: number; // 0 - 100
  ctaClicks: number;
  contactClicks: number;
  whatsAppClicks: number;
  bookMeetingClicks: number;
  averageTimeOnDemo: number; // in seconds
  deviceType: 'Desktop' | 'Mobile' | 'Tablet';
  country: string;
  trafficSource: string;
  sessionDuration: number; // in seconds
  exitPage: string;
}

interface AIDemoWebsiteAnalyticsProps {
  metrics: EngagementMetrics;
  onSimulateAction: (actionType: keyof EngagementMetrics | 'simulate_session' | 'reset') => void;
  crmStatus: string;
}

export default function AIDemoWebsiteAnalytics({
  metrics,
  onSimulateAction,
  crmStatus
}: AIDemoWebsiteAnalyticsProps) {
  
  // Calculate AI scores based on metrics
  const getEngagementScore = () => {
    if (!metrics.opened) return 0;
    let score = 15; // base for open
    score += metrics.returnVisits * 15;
    score += metrics.pagesViewed * 8;
    score += Math.min(metrics.scrollDepth / 2, 40); // max 40 for scroll depth
    score += metrics.ctaClicks * 10;
    score += metrics.whatsAppClicks * 12;
    score += metrics.bookMeetingClicks * 25;
    score += Math.min(metrics.averageTimeOnDemo / 4, 20); // time spent
    return Math.min(Math.round(score), 100);
  };

  const getInterestScore = () => {
    if (!metrics.opened) return 0;
    let score = 20;
    score += metrics.pagesViewed * 12;
    score += Math.min(metrics.averageTimeOnDemo / 3, 30);
    score += (metrics.scrollDepth > 70 ? 25 : metrics.scrollDepth > 40 ? 15 : 5);
    return Math.min(Math.round(score), 100);
  };

  const getBuyingIntentScore = () => {
    if (!metrics.opened) return 0;
    let score = 5;
    score += metrics.ctaClicks * 15;
    score += metrics.contactClicks * 10;
    score += metrics.whatsAppClicks * 20;
    score += metrics.bookMeetingClicks * 45;
    if (metrics.returnVisits > 1) score += 15;
    return Math.min(Math.round(score), 100);
  };

  const getConversionProbability = () => {
    const intent = getBuyingIntentScore();
    const engagement = getEngagementScore();
    return Math.round((intent * 0.6) + (engagement * 0.4));
  };

  const getPriorityLevel = (probability: number) => {
    if (probability >= 80) return { label: 'CRITICAL PRIORITY', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' };
    if (probability >= 50) return { label: 'HIGH PRIORITY', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' };
    if (probability > 0) return { label: 'MEDIUM PRIORITY', color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' };
    return { label: 'COLD TARGET', color: 'text-slate-500 bg-slate-500/10 border-slate-500/20' };
  };

  const getFollowUpStrategy = (probability: number) => {
    if (probability >= 85) {
      return {
        step: 'Dispatch Executive Proposal & Draft Contract',
        flow: 'Client booked meeting -> Generate personalized legal terms and project spec -> Dispatch Resend automated notification -> Initiate Sales Call.',
        badge: 'Contract phase'
      };
    }
    if (probability >= 55) {
      return {
        step: 'Send Personalized Multi-Agent Project Spec',
        flow: 'Client spend substantial time & clicked CTA -> Send dynamic screenshot proof of custom layouts to email with custom 10% discount call-to-action.',
        badge: 'High engagement followup'
      };
    }
    if (probability > 10) {
      return {
        step: 'Dispatch Nudge Video-Teaser SMS & Retargeting',
        flow: 'Client opened website but did not click CTA -> Auto-generate a 15-second teaser video of their redesigned homepage -> Dispatch SMS webhook nudge.',
        badge: 'Soft nudge followup'
      };
    }
    return {
      step: 'Initiate Alternative Outreach Approach (Cold-Call)',
      flow: 'Client did not open sandbox yet -> Rotate SMTP outreach templates to a low-friction inquiry, or trigger secondary voice call task to qualify interest.',
      badge: 'Re-qualification sequence'
    };
  };

  const engScore = getEngagementScore();
  const interestScore = getInterestScore();
  const buyingScore = getBuyingIntentScore();
  const convProbability = getConversionProbability();
  const priority = getPriorityLevel(convProbability);
  const strategy = getFollowUpStrategy(convProbability);

  return (
    <div className="space-y-6 text-left text-slate-300 font-mono text-xs">
      
      {/* Simulation Dashboard Header */}
      <div className="bg-[#040810] border border-slate-800 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>Interactive Analytics Simulator</span>
          </h3>
          <p className="text-[9px] text-slate-500 font-sans mt-0.5">
            Comply with GDPR/CCPA. Simulate live customer actions in the preview iframe to watch intelligence telemetry scores sync.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => onSimulateAction('simulate_session')}
            className="px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 hover:border-cyan-500/30 rounded-xl text-[9px] font-bold uppercase transition flex items-center gap-1 cursor-pointer select-none"
          >
            <Sparkles className="w-3 h-3 animate-pulse" />
            <span>Simulate Full Visit</span>
          </button>
          <button
            onClick={() => onSimulateAction('reset')}
            className="px-3 py-1.5 bg-slate-900/60 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white rounded-xl text-[9px] font-bold uppercase transition flex items-center gap-1 cursor-pointer select-none"
          >
            <RefreshCcw className="w-3 h-3" />
            <span>Reset Logs</span>
          </button>
        </div>
      </div>

      {/* Simulator Quick buttons Grid */}
      <div className="bg-slate-950/20 border border-slate-800 rounded-2xl p-4.5 space-y-3">
        <span className="text-slate-500 text-[8px] uppercase tracking-widest font-bold">Simulate Single Client Actions</span>
        
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <button
            onClick={() => onSimulateAction('opened')}
            className={`p-2 border rounded-xl font-bold text-[8.5px] uppercase transition flex flex-col items-center gap-1 cursor-pointer select-none text-center ${metrics.opened ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-400' : 'border-slate-800 hover:border-slate-700 bg-black/20 text-slate-400 hover:text-slate-300'}`}
          >
            <Eye className="w-4 h-4" />
            <span>Open Demo Site</span>
          </button>

          <button
            onClick={() => onSimulateAction('returnVisits')}
            className="p-2 border border-slate-800 hover:border-slate-700 bg-black/20 hover:bg-black/45 text-slate-300 rounded-xl font-bold text-[8.5px] uppercase transition flex flex-col items-center gap-1 cursor-pointer select-none text-center"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Return Visit (+1)</span>
          </button>

          <button
            onClick={() => onSimulateAction('ctaClicks')}
            className="p-2 border border-slate-800 hover:border-slate-700 bg-black/20 hover:bg-black/45 text-slate-300 rounded-xl font-bold text-[8.5px] uppercase transition flex flex-col items-center gap-1 cursor-pointer select-none text-center"
          >
            <MousePointer className="w-4 h-4" />
            <span>Click CTA ({metrics.ctaClicks})</span>
          </button>

          <button
            onClick={() => onSimulateAction('whatsAppClicks')}
            className="p-2 border border-slate-800 hover:border-slate-700 bg-black/20 hover:bg-black/45 text-slate-300 rounded-xl font-bold text-[8.5px] uppercase transition flex flex-col items-center gap-1 cursor-pointer select-none text-center"
          >
            <MessageSquare className="w-4 h-4" />
            <span>WhatsApp Click ({metrics.whatsAppClicks})</span>
          </button>

          <button
            onClick={() => onSimulateAction('bookMeetingClicks')}
            className="p-2 border border-slate-800 hover:border-slate-700 bg-black/20 hover:bg-black/45 text-slate-300 rounded-xl font-bold text-[8.5px] uppercase transition flex flex-col items-center gap-1 cursor-pointer select-none text-center"
          >
            <Calendar className="w-4 h-4" />
            <span>Book Meeting ({metrics.bookMeetingClicks})</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Telemetry Readouts vs. AI decision Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Live client tracking counters */}
        <div className="lg:col-span-5 bg-[#050811] border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-[10px] uppercase font-bold text-white tracking-wider flex items-center gap-1.5 border-b border-slate-850 pb-2">
            <Target className="w-4 h-4 text-indigo-400" />
            <span>Tracking Telemetry</span>
          </h3>

          <div className="space-y-2.5 text-[9.5px]">
            <div className="flex justify-between items-center bg-black/30 p-2 rounded-lg border border-slate-850">
              <span className="text-slate-400 font-bold">Target Opened Site:</span>
              <strong className={metrics.opened ? 'text-emerald-400' : 'text-slate-500'}>
                {metrics.opened ? '🟢 TRUE' : '⚪ FALSE'}
              </strong>
            </div>

            <div className="flex justify-between items-center bg-black/30 p-2 rounded-lg border border-slate-850">
              <span className="text-slate-400 font-bold">Return Visits Count:</span>
              <strong className="text-white">{metrics.returnVisits} times</strong>
            </div>

            <div className="flex justify-between items-center bg-black/30 p-2 rounded-lg border border-slate-850">
              <span className="text-slate-400 font-bold">Total Scroll Depth:</span>
              <strong className="text-white">{metrics.scrollDepth}% viewed</strong>
            </div>

            <div className="flex justify-between items-center bg-black/30 p-2 rounded-lg border border-slate-850">
              <span className="text-slate-400 font-bold">Average Session Duration:</span>
              <strong className="text-white">{metrics.averageTimeOnDemo} seconds</strong>
            </div>

            <div className="flex justify-between items-center bg-black/30 p-2 rounded-lg border border-slate-850">
              <span className="text-slate-400 font-bold">System Device detected:</span>
              <strong className="text-cyan-400 font-mono uppercase text-[8.5px]">{metrics.deviceType}</strong>
            </div>

            <div className="flex justify-between items-center bg-black/30 p-2 rounded-lg border border-slate-850">
              <span className="text-slate-400 font-bold">Traffic Reference Source:</span>
              <strong className="text-white text-[8.5px] truncate max-w-[150px]">{metrics.trafficSource}</strong>
            </div>
          </div>
        </div>

        {/* Right column: AI Intelligence Analysis & Follow-up decision engine */}
        <div className="lg:col-span-7 bg-[#050811] border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-850 pb-2.5">
            <h3 className="text-[10px] uppercase font-bold text-white tracking-wider flex items-center gap-1.5">
              <Target className="w-4 h-4 text-purple-400" />
              <span>AI Engagement Evaluation</span>
            </h3>
            <span className={`px-2 py-0.5 border text-[8px] font-bold uppercase rounded-full ${priority.color}`}>
              {priority.label}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-900/40 p-2.5 rounded-xl border border-slate-850 text-center space-y-1">
              <span className="text-slate-500 text-[8px] uppercase tracking-wider block font-bold">Engagement</span>
              <div className="text-base font-bold text-white font-mono">{engScore}%</div>
            </div>

            <div className="bg-slate-900/40 p-2.5 rounded-xl border border-slate-850 text-center space-y-1">
              <span className="text-slate-500 text-[8px] uppercase tracking-wider block font-bold">Buying Interest</span>
              <div className="text-base font-bold text-[#DAA520] font-mono">{interestScore}%</div>
            </div>

            <div className="bg-slate-900/40 p-2.5 rounded-xl border border-slate-850 text-center space-y-1">
              <span className="text-slate-500 text-[8px] uppercase tracking-wider block font-bold">Conversion Prob.</span>
              <div className="text-base font-bold text-emerald-400 font-mono">{convProbability}%</div>
            </div>
          </div>

          {/* Follow-up Decision Engine box */}
          <div className="bg-gradient-to-r from-purple-950/15 via-indigo-950/15 to-slate-950/30 border border-purple-500/20 p-4 rounded-xl space-y-2.5">
            <div className="flex justify-between items-center border-b border-purple-500/10 pb-2">
              <span className="text-[#DAA520] font-bold uppercase text-[9px] tracking-wider flex items-center gap-1">
                <Flame className="w-3.5 h-3.5" />
                <span>AI Follow-Up Decision Node</span>
              </span>
              <span className="text-[7.5px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded font-bold uppercase">
                {strategy.badge}
              </span>
            </div>

            <div className="space-y-1 text-left">
              <span className="text-white font-bold text-[10.5px] block font-sans">{strategy.step}</span>
              <p className="text-[9.5px] text-slate-300 font-sans leading-relaxed">
                {strategy.flow}
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Sync stats indicators */}
      <div className="flex items-center gap-2 text-slate-500 text-[8px] tracking-wide pt-2 border-t border-slate-850/40 font-mono">
        <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-500/5 px-1.5 py-0.5 rounded border border-emerald-500/10">
          <span className="w-1 h-1 rounded-full bg-emerald-400 animate-ping" />
          CRM LINK: SYNCHRONIZED
        </span>
        <span>•</span>
        <span>LAST AUDIT UPDATE: SECONDS AGO</span>
        <span>•</span>
        <span>COMPLIANCE STATUS: TRUST-CERTIFIED PRIVACY SECURE</span>
      </div>

    </div>
  );
}
