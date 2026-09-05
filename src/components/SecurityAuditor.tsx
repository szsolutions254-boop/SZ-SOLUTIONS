/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, ShieldAlert, ShieldCheck, AlertTriangle, RefreshCw, Sparkles, 
  CheckCircle2, XCircle, FileText, Download, Share2, Search, ExternalLink,
  Activity, Server, Lock, Globe, Cpu, ArrowUpRight, ChevronDown, ChevronRight,
  Terminal, Bug, Zap, BarChart3, Layers, Clock, AlertCircle, Copy, Check, LayoutGrid,
  Bot, MessageSquare, Send, DollarSign, TrendingUp, Users, Award, FileSpreadsheet
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import { apiFetch } from '../utils/api';

export interface VTVendorResult {
  engine_name: string;
  category: string;
  result: string | null;
  method: string;
}

export interface NormalizedVTData {
  target: string;
  targetType: 'domain' | 'url' | 'ip' | 'hash';
  reputation: number;
  stats: {
    harmless: number;
    malicious: number;
    suspicious: number;
    undetected: number;
    timeout: number;
  };
  detectionRatio: string;
  categories: Record<string, string>;
  tags: string[];
  popularThreatLabels: string[];
  lastAnalysisDate: string;
  vendorResults: VTVendorResult[];
  flaggedVendorsCount: number;
  isMalicious: boolean;
  isSuspicious: boolean;
  communityVotes: {
    harmless: number;
    malicious: number;
  };
}

export interface SecurityHeaderCheck {
  name: string;
  present: boolean;
  value: string | null;
  status: 'PASS' | 'WARN' | 'FAIL';
  recommendation: string;
}

export interface SSLCheckResult {
  isHttps: boolean;
  valid: boolean;
  protocol: string;
  issuer: string;
  grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
  expiresDaysRemaining?: number;
}

export interface SecurityFinding {
  id: string;
  title: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  category: 'Threat Intelligence' | 'SSL/TLS' | 'HTTP Headers' | 'Content Security' | 'Performance & SEO' | 'Infrastructure';
  businessImpact: string;
  technicalExplanation: string;
  evidence: string;
  recommendedFix: string;
  priority: 'P0' | 'P1' | 'P2' | 'P3';
  estimatedFixTime: string;
  developerNotes: string;
}

export interface SecurityAuditResult {
  targetUrl: string;
  domain: string;
  scanTimestamp: string;
  scores: {
    overallScore: number;
    securityGrade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
    virusTotalReputationScore: number;
    sslScore: number;
    headersScore: number;
    techSecurityScore: number;
    performanceScore: number;
    seoScore: number;
    accessibilityScore: number;
  };
  virusTotal: NormalizedVTData;
  ssl: SSLCheckResult;
  headers: SecurityHeaderCheck[];
  findings: SecurityFinding[];
  aiExecutiveSummary: {
    overview: string;
    keyRisks: string[];
    threatLevel: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW' | 'CLEAN';
    immediateActionsRequired: string[];
    complianceImpact: string;
  };
  techStack: string[];
}

// Master Report Schema from API Airforce
export interface MasterAirforceReport {
  domain: string;
  scanTimestamp: string;
  websiteHealthScore: number;
  grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
  aiOrchestrator: string;
  securityAnalyst: {
    executiveSummary: string;
    threatLevel: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW' | 'CLEAN';
    findings: Array<{
      title: string;
      severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
      confidence: 'HIGH' | 'MEDIUM' | 'LOW';
      evidence: string;
      businessImpact: string;
      technicalExplanation: string;
      developerFix: string;
      executiveExplanation: string;
      priority: 'P0' | 'P1' | 'P2' | 'P3';
      estimatedTime: string;
      estimatedDifficulty: 'EASY' | 'MODERATE' | 'COMPLEX';
    }>;
  };
  seoConsultant: {
    summary: string;
    items: Array<{
      issue: string;
      trafficImpact: 'HIGH' | 'MEDIUM' | 'LOW';
      rankingImpact: string;
      priority: 'P0' | 'P1' | 'P2' | 'P3';
      recommendedFix: string;
      estimatedGain: string;
    }>;
  };
  performanceEngineer: {
    summary: string;
    items: Array<{
      issue: string;
      loadTimeImpact: string;
      coreWebVital: 'LCP' | 'INP' | 'CLS' | 'TTFB' | 'FCP';
      priority: 'P0' | 'P1' | 'P2' | 'P3';
      fix: string;
      estimatedSpeedGain: string;
    }>;
  };
  accessibilityConsultant: {
    summary: string;
    items: Array<{
      issue: string;
      wcagLevel: 'A' | 'AA' | 'AAA';
      usabilityImpact: string;
      priority: 'P0' | 'P1' | 'P2' | 'P3';
      recommendedFix: string;
    }>;
  };
  businessConsultant: {
    leadQualityRating: 'A+' | 'A' | 'B' | 'C' | 'D';
    websiteQualityScore: number;
    businessCredibilityIndex: number;
    customerTrustScore: number;
    conversionRateImpactEstimate: string;
    competitiveAdvantageSummary: string;
  };
  salesAssistant: {
    coldEmail: {
      subject: string;
      body: string;
    };
    linkedinMessage: string;
    proposalSummary: string;
    improvementPitch: string;
    executivePresentationSlides: Array<{
      slideTitle: string;
      bullets: string[];
    }>;
  };
  prioritizedRoadmap: Array<{
    phase: string;
    tasks: string[];
    timeframe: string;
  }>;
}

interface SecurityAuditorProps {
  initialTargetUrl?: string;
  currentUser?: any;
}

export default function SecurityAuditor({ initialTargetUrl, currentUser }: SecurityAuditorProps) {
  const [targetInput, setTargetInput] = useState<string>(initialTargetUrl || 'stripe.com');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [auditResult, setAuditResult] = useState<SecurityAuditResult | null>(null);
  const [airforceReport, setAirforceReport] = useState<MasterAirforceReport | null>(null);
  
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<
    'airforce-brain' | 'security-ai' | 'seo-ai' | 'perf-ai' | 'a11y-ai' | 'biz-sales-ai' | 'virustotal' | 'headers' | 'chat'
  >('airforce-brain');

  // AI Chat Assistant State
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'airforce'; text: string; timestamp: string }>>([
    {
      sender: 'airforce',
      text: 'Greetings! I am API Airforce, the central AI Reasoning Engine of LeadHunter Pro. Ask me anything about website security, VirusTotal results, Core Web Vitals, or requesting a CEO executive summary.',
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Run Master Audit combining technical scanners + API Airforce AI Brain
  const handleRunAudit = async (targetToScan?: string) => {
    const queryTarget = targetToScan || targetInput;
    if (!queryTarget.trim()) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await apiFetch('/api/airforce/master-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: queryTarget })
      });

      const data = await res.json();
      if (data.success) {
        setAuditResult(data.technicalAudit);
        setAirforceReport(data.masterReport);
      } else {
        setErrorMessage(data.error || 'Failed to execute API Airforce master audit.');
      }
    } catch (err: any) {
      console.error('[SecurityAuditor] Master audit error:', err);
      setErrorMessage(err?.message || 'Network error running API Airforce audit.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    handleRunAudit(initialTargetUrl || 'stripe.com');
  }, [initialTargetUrl]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Handle AI Chat
  const handleSendChat = async (presetPrompt?: string) => {
    const query = presetPrompt || chatInput;
    if (!query.trim()) return;

    const userMsg = { sender: 'user' as const, text: query, timestamp: new Date().toLocaleTimeString() };
    setChatMessages(prev => [...prev, userMsg]);
    if (!presetPrompt) setChatInput('');
    setIsChatLoading(true);

    try {
      const res = await apiFetch('/api/airforce/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain: auditResult?.domain || targetInput,
          message: query,
          auditContext: airforceReport || auditResult
        })
      });

      const data = await res.json();
      if (data.success && data.reply) {
        setChatMessages(prev => [
          ...prev,
          { sender: 'airforce', text: data.reply, timestamp: new Date().toLocaleTimeString() }
        ]);
      } else {
        setChatMessages(prev => [
          ...prev,
          { sender: 'airforce', text: 'API Airforce fallback note: Unable to process prompt at this time.', timestamp: new Date().toLocaleTimeString() }
        ]);
      }
    } catch (err) {
      console.error('[API Airforce Chat Error]', err);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Multi-Format PDF Export (Executive, Developer, Business, Client Report)
  const handleExportPdf = (type: 'executive' | 'developer' | 'business' | 'client') => {
    if (!auditResult && !airforceReport) return;

    const doc = new jsPDF('p', 'mm', 'a4');
    const domain = auditResult?.domain || airforceReport?.domain || 'target.com';
    const dateStr = new Date().toLocaleDateString();

    // Dark slate background
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 297, 'F');

    // Header
    doc.setTextColor(56, 189, 248);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text(`API AIRFORCE AI REPORT: ${type.toUpperCase()}`, 14, 20);

    doc.setTextColor(148, 163, 184);
    doc.setFontSize(10);
    doc.text(`Enterprise Intelligence Platform | Target: ${domain} | Date: ${dateStr}`, 14, 27);

    doc.setDrawColor(51, 65, 85);
    doc.line(14, 32, 196, 32);

    // Score Banner
    doc.setFillColor(30, 41, 59);
    doc.roundedRect(14, 38, 182, 32, 3, 3, 'F');

    const score = airforceReport?.websiteHealthScore || auditResult?.scores.overallScore || 85;
    const grade = airforceReport?.grade || auditResult?.scores.securityGrade || 'A';

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(13);
    doc.text(`Website Health Score: ${score} / 100`, 22, 50);

    doc.setTextColor(56, 189, 248);
    doc.setFontSize(18);
    doc.text(`GRADE: ${grade}`, 140, 52);

    doc.setTextColor(148, 163, 184);
    doc.setFontSize(8.5);
    doc.text(`AI Orchestration Engine: API Airforce v1 (Llama-3.3-70B + Gemini 2.5 Flash Fallback)`, 22, 62);

    let startY = 80;

    if (type === 'executive' || type === 'client') {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(56, 189, 248);
      doc.text('1. Executive AI Security Summary', 14, startY);
      startY += 7;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(203, 213, 225);
      const summaryText = airforceReport?.securityAnalyst.executiveSummary || auditResult?.aiExecutiveSummary.overview || 'Analysis completed.';
      const lines = doc.splitTextToSize(summaryText, 182);
      doc.text(lines, 14, startY);
      startY += (lines.length * 5) + 10;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(56, 189, 248);
      doc.text('2. Business Impact & Conversion Outlook', 14, startY);
      startY += 7;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(226, 232, 240);
      doc.text(`• Customer Trust Index: ${airforceReport?.businessConsultant.customerTrustScore || 90} / 100`, 18, startY);
      doc.text(`• Conversion Boost Impact: ${airforceReport?.businessConsultant.conversionRateImpactEstimate || '+15%'}`, 18, startY + 6);
      doc.text(`• Competitive Advantage: ${airforceReport?.businessConsultant.competitiveAdvantageSummary || 'Strong opportunity'}`, 18, startY + 12);
      startY += 26;
    } else if (type === 'developer') {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(56, 189, 248);
      doc.text('1. Technical Security Findings & Developer Guidance', 14, startY);
      startY += 7;

      const findings = airforceReport?.securityAnalyst.findings || [];
      findings.forEach((f, idx) => {
        if (startY > 250) {
          doc.addPage();
          doc.setFillColor(15, 23, 42);
          doc.rect(0, 0, 210, 297, 'F');
          startY = 20;
        }

        doc.setFillColor(30, 41, 59);
        doc.roundedRect(14, startY, 182, 28, 2, 2, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(248, 113, 113);
        doc.text(`[${f.priority}] ${idx + 1}. ${f.title}`, 18, startY + 7);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(203, 213, 225);
        doc.text(`Tech Explanation: ${f.technicalExplanation.slice(0, 110)}...`, 18, startY + 13);
        doc.text(`Developer Fix: ${f.developerFix.slice(0, 110)}...`, 18, startY + 19);
        doc.text(`Est Time: ${f.estimatedTime} | Difficulty: ${f.estimatedDifficulty}`, 18, startY + 24);

        startY += 34;
      });
    } else {
      // Business report
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(56, 189, 248);
      doc.text('Client Proposal & Improvement Pitch', 14, startY);
      startY += 7;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(226, 232, 240);
      const pitch = airforceReport?.salesAssistant.improvementPitch || 'Professional website upgrade proposal.';
      const pLines = doc.splitTextToSize(pitch, 182);
      doc.text(pLines, 14, startY);
    }

    doc.save(`API_Airforce_${type}_report_${domain}.pdf`);
  };

  const copyToClipboard = (text: string, fieldId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="w-full space-y-6 text-slate-100 font-sans">
      {/* API AIRFORCE TOP BRAIN HEADER */}
      <div className="bg-slate-950/90 border border-white/10 rounded-2xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-md">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <div className="p-2 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 rounded-xl">
                <Cpu className="w-6 h-6 text-cyan-400" />
              </div>
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-md border border-cyan-500/20 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                API Airforce AI Orchestration Layer
              </span>
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Llama-3.3-70B Active
              </span>
              <span className="text-xs font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-md border border-white/5">
                Gemini 2.5 Flash Fallback Ready
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              LeadHunter Pro <span className="bg-gradient-to-r from-cyan-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">API Airforce Brain</span>
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-3xl font-mono">
              Central AI Reasoning Engine transforming raw scanner feeds (VirusTotal, Headers, SSL, SEO, Vitals) into multi-module executive analysis, developer fixes, business ROI predictions, and sales presentations.
            </p>
          </div>

          {/* Preset Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider font-bold">Targets:</span>
            {['stripe.com', 'github.com', 'google.com', 'hubspot.com'].map(preset => (
              <button
                key={preset}
                onClick={() => {
                  setTargetInput(preset);
                  handleRunAudit(preset);
                }}
                className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 text-xs font-mono border border-white/5 rounded-lg transition cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* SEARCH & EXECUTE BAR */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleRunAudit()}
              placeholder="Enter Target Domain (e.g. stripe.com, targetwebsite.com)..."
              className="w-full bg-slate-900/90 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 font-mono focus:outline-none focus:border-cyan-500/50 transition shadow-inner"
            />
          </div>

          <button
            onClick={() => handleRunAudit()}
            disabled={isLoading}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-slate-950 font-bold rounded-xl font-mono text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>API Airforce Processing...</span>
              </>
            ) : (
              <>
                <Cpu className="w-4 h-4" />
                <span>Run Master Orchestration</span>
              </>
            )}
          </button>
        </div>

        {errorMessage && (
          <div className="mt-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center gap-2 text-rose-300 text-xs font-mono">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* MAIN AI MODULE CONTENT & TABS */}
      {auditResult && (
        <div className="space-y-6">
          {/* TABS HEADER BAR */}
          <div className="flex items-center gap-2 border-b border-white/10 pb-2 overflow-x-auto">
            {[
              { id: 'airforce-brain', label: 'Website Health Score', icon: Cpu, badge: airforceReport ? `${airforceReport.websiteHealthScore}/100` : undefined },
              { id: 'security-ai', label: 'Security AI', icon: ShieldCheck, badge: 'VT AI' },
              { id: 'seo-ai', label: 'SEO AI', icon: Globe },
              { id: 'perf-ai', label: 'Performance AI', icon: Zap },
              { id: 'a11y-ai', label: 'Accessibility AI', icon: Users },
              { id: 'biz-sales-ai', label: 'Business & Sales AI', icon: DollarSign },
              { id: 'virustotal', label: `VirusTotal (${auditResult.virusTotal.detectionRatio})`, icon: ShieldAlert },
              { id: 'headers', label: 'Headers & SSL', icon: Lock },
              { id: 'chat', label: 'AI Chat Assistant', icon: MessageSquare, badge: 'API Airforce' }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition cursor-pointer whitespace-nowrap ${
                    isActive 
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-md' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-900/60 border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-cyan-500/20 text-cyan-300 font-bold">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {/* MULTI-FORMAT PDF EXPORTS */}
            <div className="ml-auto flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => handleExportPdf('executive')}
                className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/30 rounded-lg text-xs font-mono font-bold transition flex items-center gap-1 cursor-pointer"
                title="Export Executive PDF"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Executive PDF</span>
              </button>
              <button
                onClick={() => handleExportPdf('developer')}
                className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-indigo-300 border border-indigo-500/30 rounded-lg text-xs font-mono font-bold transition flex items-center gap-1 cursor-pointer"
                title="Export Developer PDF"
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>Dev PDF</span>
              </button>
              <button
                onClick={() => handleExportPdf('client')}
                className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-emerald-500/30 rounded-lg text-xs font-mono font-bold transition flex items-center gap-1 cursor-pointer"
                title="Export Client Presentation PDF"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Client PDF</span>
              </button>
            </div>
          </div>

          {/* TAB 1: WEBSITE HEALTH SCORE & MASTER AIRFORCE BRAIN */}
          {activeTab === 'airforce-brain' && (
            <div className="space-y-6">
              {/* TOP SCORE CARDS GRID */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Website Health Score */}
                <div className="bg-slate-950/80 border border-cyan-500/30 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-bold">Website Health Score</span>
                    <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                      Grade {airforceReport?.grade || 'A'}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 my-2">
                    <span className="text-4xl font-black text-white font-mono">{airforceReport?.websiteHealthScore || 85}</span>
                    <span className="text-sm font-mono text-slate-500">/ 100</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mt-2">
                    <div 
                      className="h-full bg-cyan-400 transition-all duration-1000"
                      style={{ width: `${airforceReport?.websiteHealthScore || 85}%` }}
                    />
                  </div>
                </div>

                {/* Security Threat Posture */}
                <div className="bg-slate-950/80 border border-white/10 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">Threat Posture</span>
                    <ShieldAlert className={`w-4 h-4 ${auditResult.virusTotal.flaggedVendorsCount > 0 ? 'text-rose-400' : 'text-emerald-400'}`} />
                  </div>
                  <div className="flex items-baseline gap-2 my-2">
                    <span className="text-3xl font-black text-white font-mono">{auditResult.virusTotal.detectionRatio}</span>
                    <span className="text-xs font-mono text-slate-400">VT Flags</span>
                  </div>
                  <p className="text-[11px] font-mono text-slate-400">
                    {auditResult.virusTotal.flaggedVendorsCount === 0 ? 'Clean across all security vendors.' : `${auditResult.virusTotal.flaggedVendorsCount} vendor alerts detected.`}
                  </p>
                </div>

                {/* Customer Trust Score */}
                <div className="bg-slate-950/80 border border-white/10 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">Customer Trust Index</span>
                    <Award className="w-4 h-4 text-purple-400" />
                  </div>
                  <div className="flex items-baseline gap-2 my-2">
                    <span className="text-3xl font-black text-white font-mono">{airforceReport?.businessConsultant.customerTrustScore || 90}</span>
                    <span className="text-sm font-mono text-slate-500">/ 100</span>
                  </div>
                  <p className="text-[11px] font-mono text-slate-400">
                    Lead Quality Rating: {airforceReport?.businessConsultant.leadQualityRating || 'A+'}
                  </p>
                </div>

                {/* Conversion Rate Impact */}
                <div className="bg-slate-950/80 border border-white/10 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">Est. Conversion Impact</span>
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="flex items-baseline gap-2 my-2">
                    <span className="text-2xl font-black text-emerald-400 font-mono">
                      {airforceReport?.businessConsultant.conversionRateImpactEstimate || '+20% Potential'}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-slate-400">
                    Following recommended security &amp; speed fixes
                  </p>
                </div>
              </div>

              {/* EXECUTIVE AUDIT ROADMAP */}
              <div className="bg-slate-950/80 border border-white/10 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-cyan-400" />
                  API Airforce Prioritized Implementation Roadmap
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(airforceReport?.prioritizedRoadmap || []).map((phaseItem, idx) => (
                    <div key={idx} className="bg-slate-900/80 border border-white/5 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-mono font-bold text-cyan-400">{phaseItem.phase}</span>
                        <span className="text-[10px] font-mono bg-cyan-500/10 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/20">
                          {phaseItem.timeframe}
                        </span>
                      </div>
                      <ul className="space-y-1.5 mt-2">
                        {phaseItem.tasks.map((task, tIdx) => (
                          <li key={tIdx} className="text-xs text-slate-300 font-mono flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                            <span>{task}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: AI SECURITY ANALYST MODULE */}
          {activeTab === 'security-ai' && (
            <div className="space-y-6">
              <div className="bg-slate-950/80 border border-white/10 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-cyan-400" />
                    AI Security Analyst Findings &amp; Risk Prioritization
                  </h3>
                  <span className="text-xs font-mono bg-rose-500/20 text-rose-300 border border-rose-500/30 px-3 py-1 rounded-lg">
                    Threat Posture: {airforceReport?.securityAnalyst.threatLevel || 'CLEAN'}
                  </span>
                </div>

                <p className="text-xs text-slate-300 font-mono mb-6 bg-slate-900 p-4 rounded-xl border border-white/5 leading-relaxed">
                  {airforceReport?.securityAnalyst.executiveSummary}
                </p>

                <div className="space-y-4">
                  {(airforceReport?.securityAnalyst.findings || []).map((finding, idx) => (
                    <div key={idx} className="bg-slate-900/90 border border-white/10 rounded-xl p-5 space-y-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                            {finding.priority}
                          </span>
                          <h4 className="text-sm font-bold text-white font-mono">{finding.title}</h4>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-mono">
                          <span className="text-slate-400">Severity: <strong className="text-amber-400">{finding.severity}</strong></span>
                          <span className="text-slate-400">Difficulty: <strong className="text-cyan-400">{finding.estimatedDifficulty}</strong></span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                        <div className="bg-slate-950 p-3 rounded-lg border border-white/5">
                          <strong className="text-cyan-400 block mb-1">Executive Explanation (CEO View)</strong>
                          <p className="text-slate-300">{finding.executiveExplanation}</p>
                        </div>
                        <div className="bg-slate-950 p-3 rounded-lg border border-white/5">
                          <strong className="text-indigo-400 block mb-1">Developer Fix &amp; Time ({finding.estimatedTime})</strong>
                          <p className="text-slate-300">{finding.developerFix}</p>
                        </div>
                      </div>

                      <div className="text-xs font-mono text-slate-400 bg-slate-950/50 p-2.5 rounded border border-white/5">
                        <strong className="text-slate-300">Evidence: </strong> {finding.evidence}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: AI SEO CONSULTANT MODULE */}
          {activeTab === 'seo-ai' && (
            <div className="space-y-6">
              <div className="bg-slate-950/80 border border-white/10 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                  <Globe className="w-5 h-5 text-cyan-400" />
                  AI SEO Consultant Analysis
                </h3>
                <p className="text-xs text-slate-300 font-mono mb-6 bg-slate-900 p-4 rounded-xl border border-white/5">
                  {airforceReport?.seoConsultant.summary}
                </p>

                <div className="space-y-4">
                  {(airforceReport?.seoConsultant.items || []).map((item, idx) => (
                    <div key={idx} className="bg-slate-900 p-4 rounded-xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300">
                            {item.priority}
                          </span>
                          <h4 className="text-sm font-bold text-white font-mono">{item.issue}</h4>
                        </div>
                        <p className="text-xs text-slate-400 font-mono">Ranking Impact: {item.rankingImpact}</p>
                        <p className="text-xs text-indigo-300 font-mono">Fix: {item.recommendedFix}</p>
                      </div>
                      <div className="text-right shrink-0 bg-slate-950 p-3 rounded-lg border border-white/5">
                        <span className="text-[10px] font-mono text-slate-500 uppercase block">Estimated Traffic Gain</span>
                        <span className="text-sm font-black text-emerald-400 font-mono">{item.estimatedGain}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: AI PERFORMANCE ENGINEER MODULE */}
          {activeTab === 'perf-ai' && (
            <div className="space-y-6">
              <div className="bg-slate-950/80 border border-white/10 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-cyan-400" />
                  AI Performance Engineer &amp; Core Web Vitals
                </h3>
                <p className="text-xs text-slate-300 font-mono mb-6 bg-slate-900 p-4 rounded-xl border border-white/5">
                  {airforceReport?.performanceEngineer.summary}
                </p>

                <div className="space-y-4">
                  {(airforceReport?.performanceEngineer.items || []).map((item, idx) => (
                    <div key={idx} className="bg-slate-900 p-4 rounded-xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300">
                            {item.coreWebVital} ({item.priority})
                          </span>
                          <h4 className="text-sm font-bold text-white font-mono">{item.issue}</h4>
                        </div>
                        <p className="text-xs text-slate-400 font-mono">Load Time Delay: {item.loadTimeImpact}</p>
                        <p className="text-xs text-cyan-300 font-mono">Optimization: {item.fix}</p>
                      </div>
                      <div className="text-right shrink-0 bg-slate-950 p-3 rounded-lg border border-white/5">
                        <span className="text-[10px] font-mono text-slate-500 uppercase block">Speed Improvement</span>
                        <span className="text-sm font-black text-cyan-400 font-mono">{item.estimatedSpeedGain}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: AI ACCESSIBILITY CONSULTANT MODULE */}
          {activeTab === 'a11y-ai' && (
            <div className="space-y-6">
              <div className="bg-slate-950/80 border border-white/10 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                  <Users className="w-5 h-5 text-cyan-400" />
                  AI Accessibility Consultant (WCAG 2.1 AA)
                </h3>
                <p className="text-xs text-slate-300 font-mono mb-6 bg-slate-900 p-4 rounded-xl border border-white/5">
                  {airforceReport?.accessibilityConsultant.summary}
                </p>

                <div className="space-y-4">
                  {(airforceReport?.accessibilityConsultant.items || []).map((item, idx) => (
                    <div key={idx} className="bg-slate-900 p-4 rounded-xl border border-white/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-500/20 text-purple-300">
                            WCAG {item.wcagLevel} ({item.priority})
                          </span>
                          <h4 className="text-sm font-bold text-white font-mono">{item.issue}</h4>
                        </div>
                      </div>
                      <p className="text-xs text-slate-300 font-mono">Usability Impact: {item.usabilityImpact}</p>
                      <p className="text-xs text-indigo-300 font-mono">Recommended Fix: {item.recommendedFix}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: AI BUSINESS CONSULTANT & SALES ASSISTANT MODULE */}
          {activeTab === 'biz-sales-ai' && (
            <div className="space-y-6">
              {/* Cold Email & Outreach Generator */}
              <div className="bg-slate-950/80 border border-white/10 rounded-2xl p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-emerald-400" />
                    AI Sales Assistant &amp; Client Outreach Material
                  </h3>
                  <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20">
                    Lead Rating: {airforceReport?.businessConsultant.leadQualityRating || 'A+'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Cold Email Box */}
                  <div className="bg-slate-900 p-5 rounded-xl border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-cyan-400 uppercase">Generated Cold Email</span>
                      <button
                        onClick={() => copyToClipboard(airforceReport?.salesAssistant.coldEmail.body || '', 'email')}
                        className="text-xs font-mono text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        {copiedField === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedField === 'email' ? 'Copied' : 'Copy Email'}</span>
                      </button>
                    </div>
                    <div className="text-xs font-mono text-slate-300 bg-slate-950 p-3 rounded-lg border border-white/5 space-y-2">
                      <p className="font-bold text-white">Subject: {airforceReport?.salesAssistant.coldEmail.subject}</p>
                      <p className="whitespace-pre-wrap">{airforceReport?.salesAssistant.coldEmail.body}</p>
                    </div>
                  </div>

                  {/* LinkedIn Outreach Box */}
                  <div className="bg-slate-900 p-5 rounded-xl border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-indigo-400 uppercase">LinkedIn Outreach Note</span>
                      <button
                        onClick={() => copyToClipboard(airforceReport?.salesAssistant.linkedinMessage || '', 'li')}
                        className="text-xs font-mono text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        {copiedField === 'li' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedField === 'li' ? 'Copied' : 'Copy Note'}</span>
                      </button>
                    </div>
                    <div className="text-xs font-mono text-slate-300 bg-slate-950 p-3 rounded-lg border border-white/5">
                      <p className="whitespace-pre-wrap">{airforceReport?.salesAssistant.linkedinMessage}</p>
                    </div>

                    <div className="pt-2">
                      <span className="text-xs font-mono font-bold text-purple-400 uppercase block mb-1">Elevator Pitch</span>
                      <p className="text-xs font-mono text-slate-300 bg-slate-950 p-3 rounded-lg border border-white/5">
                        {airforceReport?.salesAssistant.improvementPitch}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: VIRUSTOTAL ENGINE MATRIX */}
          {activeTab === 'virustotal' && (
            <div className="space-y-6">
              <div className="bg-slate-950/80 border border-white/10 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-rose-400" />
                    VirusTotal v3 Threat Vendor Matrix
                  </h3>
                  <span className="text-xs font-mono bg-slate-900 text-slate-300 px-3 py-1 rounded-lg border border-white/10">
                    Detection Ratio: {auditResult.virusTotal.detectionRatio}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400 uppercase text-[10px]">
                        <th className="pb-3">Security Vendor Engine</th>
                        <th className="pb-3">Category</th>
                        <th className="pb-3">Analysis Result</th>
                        <th className="pb-3">Method</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-slate-300">
                      {(auditResult.virusTotal.vendorResults || []).slice(0, 20).map((v, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/50">
                          <td className="py-2.5 font-bold text-white">{v.engine_name}</td>
                          <td className="py-2.5 text-slate-400">{v.category}</td>
                          <td className="py-2.5">
                            {v.category === 'malicious' ? (
                              <span className="px-2 py-0.5 rounded text-[10px] bg-rose-500/20 text-rose-400 font-bold">
                                {v.result || 'MALICIOUS'}
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-400 font-bold">
                                CLEAN / UNDETECTED
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 text-slate-500">{v.method}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: HEADERS & SSL INSPECTOR */}
          {activeTab === 'headers' && (
            <div className="space-y-6">
              <div className="bg-slate-950/80 border border-white/10 rounded-2xl p-6 space-y-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Lock className="w-5 h-5 text-cyan-400" />
                  HTTP Security Headers &amp; SSL Certificate Check
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(auditResult.headers || []).map((h, idx) => (
                    <div key={idx} className="bg-slate-900 p-4 rounded-xl border border-white/10 flex items-start justify-between">
                      <div className="space-y-1">
                        <span className="text-xs font-mono font-bold text-white block">{h.name}</span>
                        <p className="text-[11px] font-mono text-slate-400">{h.recommendation}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase shrink-0 ${
                        h.status === 'PASS' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      }`}>
                        {h.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: API AIRFORCE INTERACTIVE CHAT ASSISTANT */}
          {activeTab === 'chat' && (
            <div className="bg-slate-950/80 border border-white/10 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-base font-bold text-white font-mono">API Airforce Interactive Chat Brain</h3>
                </div>
                <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded border border-cyan-500/20">
                  Model: Llama-3.3-70B
                </span>
              </div>

              {/* Chat Prompts Bar */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                <span className="text-[10px] font-mono text-slate-500 uppercase font-bold shrink-0">Quick Prompts:</span>
                {[
                  'Why is my website insecure?',
                  'Explain this VirusTotal result.',
                  'What should I fix first?',
                  'Summarize report for CEO.',
                  'Explain for Developer.',
                  'Generate client presentation pitch.'
                ].map((prompt, pIdx) => (
                  <button
                    key={pIdx}
                    onClick={() => handleSendChat(prompt)}
                    className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-mono border border-white/5 rounded-lg whitespace-nowrap transition cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Chat Message History */}
              <div className="h-80 overflow-y-auto space-y-3 p-4 bg-slate-900/90 rounded-xl border border-white/5 font-mono text-xs">
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-2xl p-3.5 rounded-xl space-y-1 ${
                        msg.sender === 'user'
                          ? 'bg-cyan-600 text-white rounded-br-none'
                          : 'bg-slate-950 text-slate-200 border border-white/10 rounded-bl-none'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 text-[10px] text-slate-400 border-b border-white/5 pb-1">
                        <span className="font-bold uppercase text-cyan-300">
                          {msg.sender === 'user' ? 'You' : 'API Airforce AI Brain'}
                        </span>
                        <span>{msg.timestamp}</span>
                      </div>
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                    </div>
                  </div>
                ))}
                {isChatLoading && (
                  <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs p-2">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>API Airforce is reasoning...</span>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Input Box */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                  placeholder="Ask API Airforce about security, SEO, Core Web Vitals, or requesting executive summaries..."
                  className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
                />
                <button
                  onClick={() => handleSendChat()}
                  disabled={isChatLoading || !chatInput.trim()}
                  className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl font-mono text-xs uppercase tracking-wider transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
