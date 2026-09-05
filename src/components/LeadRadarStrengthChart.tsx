/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, 
  ResponsiveContainer, Tooltip, Legend 
} from 'recharts';
import { 
  ShieldCheck, ShieldAlert, Search, Globe, Lock, Cpu, 
  CheckCircle2, AlertCircle, Sparkles, TrendingUp, Layers, RefreshCw
} from 'lucide-react';
import { Lead } from '../types';

export interface RadarDimension {
  subject: string;
  shortName: string;
  category: 'seo' | 'security' | 'infra';
  score: number;
  benchmark: number;
  fullMark: number;
  status: 'optimal' | 'moderate' | 'critical';
  details: string;
  recommendation: string;
}

interface LeadRadarStrengthChartProps {
  lead: Lead;
  variant?: 'full' | 'compact';
  className?: string;
  onRefreshAudit?: () => void;
  isAuditing?: boolean;
}

export function computeLeadRadarDimensions(lead: Lead): RadarDimension[] {
  const wAudit = lead.websiteAudit;
  const sAudit = lead.seoAudit;
  const fpAudit = lead.footprintReport?.audit;

  // 1. SSL & Transport Security
  const sslScore = wAudit?.ssl ? 100 : (wAudit?.exists ? 20 : 0);
  
  // 2. On-Page SEO & Meta Tags
  let metaScore = sAudit?.score ?? (fpAudit?.seo_score ?? 60);
  if (sAudit?.title && sAudit.title.length > 5) metaScore = Math.min(100, metaScore + 10);
  if (sAudit?.description && sAudit.description.length > 20) metaScore = Math.min(100, metaScore + 10);
  if (!sAudit?.title) metaScore = Math.max(15, metaScore - 30);

  // 3. Crawlability & Robots
  let crawlScore = 30;
  if (sAudit?.sitemap) crawlScore += 35;
  if (sAudit?.robots) crawlScore += 35;
  if (!sAudit && wAudit?.exists) crawlScore = 50;

  // 4. Semantic Heading Hierarchy
  const headingsScore = sAudit?.headingsStructured ? 95 : 35;

  // 5. Mobile & Viewport Security
  const mobileScore = wAudit?.mobileResponsive ? 95 : 25;

  // 6. Page Speed & Performance
  const speedRating = wAudit?.speed?.toLowerCase() || 'average';
  const speedScore = speedRating.includes('fast') ? 95 : speedRating.includes('average') ? 65 : 30;

  // 7. Image & Asset Optimization
  const assetScore = sAudit?.imagesAlt ? 90 : 35;

  // 8. Form & Contact Protection
  const formScore = wAudit?.hasContactForm ? (wAudit.ssl ? 95 : 55) : 30;

  return [
    {
      subject: 'SSL & Data Encryption',
      shortName: 'SSL Security',
      category: 'security',
      score: sslScore,
      benchmark: 90,
      fullMark: 100,
      status: sslScore >= 80 ? 'optimal' : sslScore >= 50 ? 'moderate' : 'critical',
      details: wAudit?.ssl 
        ? 'Active HTTPS SSL Tunnel protects visitor data and encrypts input forms.' 
        : 'Insecure HTTP protocol triggers red browser security warnings and leaks unencrypted requests.',
      recommendation: wAudit?.ssl 
        ? 'Maintain automated TLS certificate renewal.' 
        : 'Deploy complimentary Let\'s Encrypt 256-bit TLS/SSL certificate immediately.'
    },
    {
      subject: 'On-Page SEO & Meta',
      shortName: 'Meta & Titles',
      category: 'seo',
      score: metaScore,
      benchmark: 85,
      fullMark: 100,
      status: metaScore >= 75 ? 'optimal' : metaScore >= 45 ? 'moderate' : 'critical',
      details: sAudit?.title 
        ? `Meta tags configured: "${sAudit.title.substring(0, 30)}..."` 
        : 'Missing or unindexed Meta Title and Meta Description tags in HTML head.',
      recommendation: metaScore >= 75 
        ? 'Refine geo-targeted local keywords for hyper-ranking.' 
        : 'Inject automated meta title & description with category and city keywords.'
    },
    {
      subject: 'Crawl & Sitemap Index',
      shortName: 'Crawl Indexing',
      category: 'seo',
      score: crawlScore,
      benchmark: 80,
      fullMark: 100,
      status: crawlScore >= 70 ? 'optimal' : crawlScore >= 40 ? 'moderate' : 'critical',
      details: `Sitemap.xml: ${sAudit?.sitemap ? 'Found ✓' : 'Missing ✗'} | Robots.txt: ${sAudit?.robots ? 'Active ✓' : 'Missing ✗'}`,
      recommendation: crawlScore >= 70 
        ? 'Submit XML sitemap to Google Search Console.' 
        : 'Generate auto-updating sitemap.xml and robots.txt crawler directive files.'
    },
    {
      subject: 'Heading Structure (H1-H6)',
      shortName: 'Heading Logic',
      category: 'seo',
      score: headingsScore,
      benchmark: 85,
      fullMark: 100,
      status: headingsScore >= 75 ? 'optimal' : 'critical',
      details: sAudit?.headingsStructured 
        ? 'Correct single H1 and nested H2-H3 semantic hierarchy.' 
        : 'Disorganized heading hierarchy or multiple conflicting H1 tags confusing search crawlers.',
      recommendation: headingsScore >= 75 
        ? 'Maintain clean accessibility outline.' 
        : 'Restructure HTML heading hierarchy with primary business intent in H1.'
    },
    {
      subject: 'Mobile Viewport Resilience',
      shortName: 'Mobile Security',
      category: 'security',
      score: mobileScore,
      benchmark: 90,
      fullMark: 100,
      status: mobileScore >= 75 ? 'optimal' : 'critical',
      details: wAudit?.mobileResponsive 
        ? 'Fluid viewport scaling with touch-safe targets.' 
        : 'Fixed desktop viewport forces pinch-to-zoom and creates tap-jacking vulnerabilities on mobile.',
      recommendation: mobileScore >= 75 
        ? 'Audit mobile tap-target padding and font scales.' 
        : 'Convert layout to Tailwind responsive viewport with 44px+ touch targets.'
    },
    {
      subject: 'Latency & Web Vitals',
      shortName: 'Load Speed',
      category: 'infra',
      score: speedScore,
      benchmark: 80,
      fullMark: 100,
      status: speedScore >= 75 ? 'optimal' : speedScore >= 50 ? 'moderate' : 'critical',
      details: `Current server latency rating: ${wAudit?.speed || 'Average'}. Affects both user bounce and SEO page experience.`,
      recommendation: speedScore >= 75 
        ? 'Keep asset caching headers active.' 
        : 'Enable Brotli compression, minification, and Cloudflare CDN caching.'
    },
    {
      subject: 'Asset & Image Accessibility',
      shortName: 'Alt Tag Coverage',
      category: 'seo',
      score: assetScore,
      benchmark: 75,
      fullMark: 100,
      status: assetScore >= 75 ? 'optimal' : 'critical',
      details: sAudit?.imagesAlt 
        ? 'Image assets contain descriptive alt text tags.' 
        : 'Unlabeled images prevent Google Lens / Image Search indexation and fail accessibility standards.',
      recommendation: assetScore >= 75 
        ? 'Serve WebP/AVIF modern formats.' 
        : 'Auto-inject keyword-rich Alt tags onto all visual components.'
    },
    {
      subject: 'Capture & Form Protection',
      shortName: 'Form Security',
      category: 'security',
      score: formScore,
      benchmark: 85,
      fullMark: 100,
      status: formScore >= 75 ? 'optimal' : formScore >= 50 ? 'moderate' : 'critical',
      details: wAudit?.hasContactForm 
        ? 'Lead capture interface active for customer inquiries.' 
        : 'No interactive contact form interface detected; inquiries leak to competitors.',
      recommendation: formScore >= 75 
        ? 'Add reCAPTCHA v3 spam protection.' 
        : 'Embed validated direct WhatsApp & Email lead capture modal with instant notification relay.'
    }
  ];
}

export default function LeadRadarStrengthChart({
  lead,
  variant = 'full',
  className = '',
  onRefreshAudit,
  isAuditing = false
}: LeadRadarStrengthChartProps) {
  const [filter, setFilter] = useState<'all' | 'seo' | 'security'>('all');
  const [showBenchmark, setShowBenchmark] = useState(true);
  const [activeDimension, setActiveDimension] = useState<RadarDimension | null>(null);

  const rawDimensions = useMemo(() => computeLeadRadarDimensions(lead), [lead]);

  const filteredDimensions = useMemo(() => {
    if (filter === 'seo') {
      return rawDimensions.filter(d => d.category === 'seo');
    }
    if (filter === 'security') {
      return rawDimensions.filter(d => d.category === 'security' || d.category === 'infra');
    }
    return rawDimensions;
  }, [rawDimensions, filter]);

  // Aggregate stats
  const overallAverage = useMemo(() => {
    const sum = rawDimensions.reduce((acc, d) => acc + d.score, 0);
    return Math.round(sum / rawDimensions.length);
  }, [rawDimensions]);

  const seoAverage = useMemo(() => {
    const seoItems = rawDimensions.filter(d => d.category === 'seo');
    const sum = seoItems.reduce((acc, d) => acc + d.score, 0);
    return Math.round(sum / seoItems.length);
  }, [rawDimensions]);

  const securityAverage = useMemo(() => {
    const secItems = rawDimensions.filter(d => d.category === 'security' || d.category === 'infra');
    const sum = secItems.reduce((acc, d) => acc + d.score, 0);
    return Math.round(sum / secItems.length);
  }, [rawDimensions]);

  const criticalIssues = useMemo(() => {
    return rawDimensions.filter(d => d.status === 'critical');
  }, [rawDimensions]);

  const strongPoints = useMemo(() => {
    return rawDimensions.filter(d => d.status === 'optimal');
  }, [rawDimensions]);

  // Format data for Recharts Radar
  const chartData = useMemo(() => {
    return filteredDimensions.map(d => ({
      subject: variant === 'compact' ? d.shortName : d.shortName,
      fullName: d.subject,
      'Lead Score': d.score,
      'Top 10% Benchmark': d.benchmark,
      status: d.status,
      category: d.category,
      raw: d
    }));
  }, [filteredDimensions, variant]);

  // Custom Radar Tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const dim: RadarDimension = data.raw;
      return (
        <div className="bg-[#101216] border border-[#DAA520]/40 p-3.5 rounded-xl shadow-2xl font-sans text-xs text-left max-w-xs z-50 pointer-events-none">
          <div className="flex items-center justify-between border-b border-[#262933] pb-2 mb-2">
            <span className="font-mono font-bold text-white uppercase text-[11px] flex items-center gap-1.5">
              {dim.category === 'security' ? <Lock className="w-3.5 h-3.5 text-[#DAA520]" /> : <Search className="w-3.5 h-3.5 text-[#DAA520]" />}
              {dim.subject}
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-[#DAA520]/20 text-[#DAA520] border border-[#DAA520]/40">
              {dim.score}/100
            </span>
          </div>
          <div className="space-y-1.5 text-[11px]">
            <div className="flex justify-between text-slate-400 font-mono text-[10px]">
              <span>Lead Strength: <strong className="text-[#DAA520]">{dim.score}%</strong></span>
              <span>Regional Benchmark: <strong className="text-slate-300">{dim.benchmark}%</strong></span>
            </div>
            <p className="text-slate-300 leading-relaxed font-sans mt-1">{dim.details}</p>
            <div className="mt-2 pt-2 border-t border-[#262933] text-[10px] text-[#DAA520] font-mono">
              💡 <strong>Action:</strong> {dim.recommendation}
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  if (variant === 'compact') {
    return (
      <div className={`bg-[#13151b] border border-[#262936] rounded-2xl p-5 space-y-4 shadow-xl ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-[#DAA520]/15 text-[#DAA520] rounded-lg border border-[#DAA520]/30 shadow-sm">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">SEO & Security Radar</h4>
              <p className="text-[10px] text-slate-400 font-sans">Multi-dimensional health snapshot</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[10px]">
            <span className="px-2.5 py-0.5 rounded font-black bg-[#DAA520]/20 text-[#DAA520] border border-[#DAA520]/40">
              {overallAverage}/100
            </span>
          </div>
        </div>

        {/* Compact Radar Chart */}
        <div className="h-56 w-full relative bg-[#0d0e12] rounded-xl border border-[#21232c] p-1">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={chartData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
              <PolarGrid stroke="#292c39" strokeDasharray="3 3" />
              <PolarAngleAxis 
                dataKey="subject" 
                tick={{ fill: '#94a3b8', fontSize: 9, fontFamily: 'monospace' }}
              />
              <PolarRadiusAxis 
                angle={30} 
                domain={[0, 100]} 
                tick={{ fill: '#64748b', fontSize: 8 }}
                stroke="#292c39"
              />
              <Radar
                name="Lead Score"
                dataKey="Lead Score"
                stroke="#DAA520"
                fill="#DAA520"
                fillOpacity={0.45}
                strokeWidth={2}
                dot={{ r: 3, fill: '#DAA520', strokeWidth: 1, stroke: '#ffffff' }}
                activeDot={{ r: 5, fill: '#DAA520', stroke: '#ffffff', strokeWidth: 1.5 }}
              />
              {showBenchmark && (
                <Radar
                  name="Top 10% Benchmark"
                  dataKey="Top 10% Benchmark"
                  stroke="#64748b"
                  fill="#64748b"
                  fillOpacity={0.12}
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                />
              )}
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Mini Pill Summary */}
        <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
          <div className="bg-[#0e0f14] p-2 rounded-lg border border-[#242733] flex items-center justify-between">
            <span className="text-slate-400">SEO Index:</span>
            <span className="font-bold text-[#DAA520]">
              {seoAverage}%
            </span>
          </div>
          <div className="bg-[#0e0f14] p-2 rounded-lg border border-[#242733] flex items-center justify-between">
            <span className="text-slate-400">Security Index:</span>
            <span className="font-bold text-[#DAA520]">
              {securityAverage}%
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Full Variant
  return (
    <div className={`bg-[#12141a] border border-[#242735] rounded-2xl p-6 space-y-6 shadow-2xl text-left ${className}`}>
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#242735] pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#DAA520]/15 text-[#DAA520] rounded-xl border border-[#DAA520]/30 shadow-inner">
            <Layers className="w-5 h-5 text-[#DAA520]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider font-mono">
                SEO & Security Strength Radar
              </h3>
              <span className="px-2 py-0.5 bg-[#DAA520]/15 text-[#DAA520] border border-[#DAA520]/30 rounded text-[9px] font-mono font-bold uppercase">
                Gold Vector Engine
              </span>
            </div>
            <p className="text-xs text-slate-400 font-sans mt-0.5">
              8-Axis visual assessment comparing current technical posture against elite regional competitors
            </p>
          </div>
        </div>

        {/* Filter Tabs & Benchmark Toggle */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex bg-[#0b0c10] p-1 rounded-xl border border-[#242735] text-[10px] font-mono uppercase">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                filter === 'all' 
                  ? 'bg-[#DAA520] text-[#0b0c10] shadow-sm font-black' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All 8 Dimensions
            </button>
            <button
              onClick={() => setFilter('seo')}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                filter === 'seo' 
                  ? 'bg-[#DAA520] text-[#0b0c10] shadow-sm font-black' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              SEO Focus (4)
            </button>
            <button
              onClick={() => setFilter('security')}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                filter === 'security' 
                  ? 'bg-[#DAA520] text-[#0b0c10] shadow-sm font-black' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Security Focus (4)
            </button>
          </div>

          <button
            onClick={() => setShowBenchmark(!showBenchmark)}
            className={`px-3 py-1.5 rounded-xl border text-[10px] font-mono font-bold uppercase transition flex items-center gap-1.5 cursor-pointer ${
              showBenchmark 
                ? 'bg-[#DAA520]/15 text-[#DAA520] border-[#DAA520]/35' 
                : 'bg-[#0b0c10] text-slate-500 border-[#242735] hover:text-slate-300'
            }`}
            title="Toggle Top 10% Local Industry Standard Baseline"
          >
            <span className={`w-2 h-2 rounded-full ${showBenchmark ? 'bg-[#DAA520] animate-pulse' : 'bg-slate-600'}`} />
            <span>Benchmark Overlay</span>
          </button>

          {onRefreshAudit && (
            <button
              onClick={onRefreshAudit}
              disabled={isAuditing}
              className="p-1.5 px-3 bg-[#181a22] hover:bg-[#20232e] border border-[#2b2e3e] rounded-xl text-slate-300 hover:text-white text-xs font-mono flex items-center gap-1 transition disabled:opacity-50 cursor-pointer"
              title="Re-run footprint scans"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isAuditing ? 'animate-spin text-[#DAA520]' : 'text-slate-400'}`} />
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Radar Chart on Left (60%), Metric Diagnostics on Right (40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Radar Graphic Canvas */}
        <div className="lg:col-span-7 bg-[#0b0c10] border border-[#212431] rounded-2xl p-4 flex flex-col items-center justify-center relative min-h-[340px] shadow-inner">
          {/* Top Indicators inside canvas */}
          <div className="w-full flex justify-between items-center text-[10px] font-mono px-2 mb-1">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-[#DAA520] font-bold">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#DAA520] inline-block border border-[#DAA520] shadow-sm" />
                Lead Strength Profile
              </span>
              {showBenchmark && (
                <span className="flex items-center gap-1.5 text-slate-400 font-bold">
                  <span className="w-2.5 h-2.5 rounded-sm bg-slate-600/30 inline-block border border-slate-400 border-dashed" />
                  Top 10% Industry Target
                </span>
              )}
            </div>
            <span className="text-slate-500">Max Score: 100%</span>
          </div>

          <div className="w-full h-80 relative">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={chartData} margin={{ top: 15, right: 30, bottom: 15, left: 30 }}>
                <PolarGrid stroke="#262937" strokeDasharray="3 3" />
                <PolarAngleAxis 
                  dataKey="subject" 
                  tick={{ 
                    fill: '#e2e8f0', 
                    fontSize: 11, 
                    fontWeight: 600,
                    fontFamily: 'system-ui, sans-serif'
                  }}
                />
                <PolarRadiusAxis 
                  angle={30} 
                  domain={[0, 100]} 
                  tick={{ fill: '#64748b', fontSize: 9 }}
                  stroke="#262937"
                />
                <Radar
                  name="Lead Strength"
                  dataKey="Lead Score"
                  stroke="#DAA520"
                  fill="#DAA520"
                  fillOpacity={0.45}
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#DAA520', strokeWidth: 1.5, stroke: '#ffffff' }}
                  activeDot={{ r: 6.5, fill: '#DAA520', stroke: '#ffffff', strokeWidth: 2 }}
                />
                {showBenchmark && (
                  <Radar
                    name="Top 10% Industry Benchmark"
                    dataKey="Top 10% Benchmark"
                    stroke="#64748b"
                    fill="#64748b"
                    fillOpacity={0.12}
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    dot={{ r: 3, fill: '#64748b' }}
                  />
                )}
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Interactive Hint */}
          <div className="w-full text-center text-[10px] text-slate-500 font-mono pt-1">
            Hover over any axis point for in-depth remediation directives and technical diagnostics.
          </div>
        </div>

        {/* Right Column: Key Indexes & Diagnosis Breakdown */}
        <div className="lg:col-span-5 space-y-4">
          {/* 3 Core Metric Cards */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-[#0e1015] p-3.5 rounded-xl border border-[#242735] text-center space-y-1 hover:border-[#DAA520]/30 transition">
              <span className="text-[9px] font-mono text-slate-400 uppercase block">Composite</span>
              <p className="text-xl font-black font-mono text-[#DAA520]">
                {overallAverage}%
              </p>
              <span className="text-[9px] text-slate-400 block font-mono">Overall Tech Health</span>
            </div>

            <div className="bg-[#0e1015] p-3.5 rounded-xl border border-[#242735] text-center space-y-1 hover:border-[#DAA520]/30 transition">
              <span className="text-[9px] font-mono text-[#DAA520] uppercase block">SEO Index</span>
              <p className="text-xl font-black font-mono text-[#DAA520]">
                {seoAverage}%
              </p>
              <span className="text-[9px] text-slate-400 block font-mono">Search Reach</span>
            </div>

            <div className="bg-[#0e1015] p-3.5 rounded-xl border border-[#242735] text-center space-y-1 hover:border-[#DAA520]/30 transition">
              <span className="text-[9px] font-mono text-slate-300 uppercase block">Security</span>
              <p className="text-xl font-black font-mono text-[#DAA520]">
                {securityAverage}%
              </p>
              <span className="text-[9px] text-slate-400 block font-mono">Protection Level</span>
            </div>
          </div>

          {/* Critical Vulnerabilities List */}
          <div className="bg-[#0e1015] border border-[#242735] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-rose-400" />
                Critical Gaps & Exploitable Pitches ({criticalIssues.length})
              </h4>
              <span className="text-[9px] font-mono text-slate-500 uppercase">High Agency Leverage</span>
            </div>

            {criticalIssues.length > 0 ? (
              <div className="space-y-2">
                {criticalIssues.map((issue, idx) => (
                  <div key={idx} className="bg-rose-950/20 border border-rose-900/30 rounded-lg p-2.5 text-xs space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-extrabold text-rose-300 font-sans text-xs">{issue.subject}</span>
                      <span className="text-[10px] font-mono font-bold text-rose-400 bg-rose-950/60 px-1.5 py-0.5 rounded border border-rose-800/40">
                        {issue.score}% (Poor)
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 font-sans leading-tight">{issue.details}</p>
                    <p className="text-[10px] text-[#DAA520] font-mono pt-0.5">
                      ⚡ <strong>Pitch Angle:</strong> {issue.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-emerald-950/20 border border-emerald-900/30 rounded-lg p-3 text-xs text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>No high-severity critical security or SEO vulnerabilities detected on this domain.</span>
              </div>
            )}
          </div>

          {/* Verified Strong Dimensions */}
          <div className="bg-[#0e1015] border border-[#242735] rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#DAA520] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#DAA520]" />
                Verified Strengths ({strongPoints.length})
              </h4>
              <span className="text-[9px] font-mono text-slate-500 uppercase">Passing Audits</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {strongPoints.map((pt, idx) => (
                <span 
                  key={idx} 
                  className="px-2.5 py-1 bg-[#DAA520]/10 text-[#DAA520] border border-[#DAA520]/25 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3 h-3 text-[#DAA520]" />
                  {pt.shortName} ({pt.score}%)
                </span>
              ))}
              {strongPoints.length === 0 && (
                <span className="text-xs text-slate-400 font-sans italic">All parameters require optimization.</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Actionable Proposal Generation Trigger */}
      <div className="bg-[#0e1015] border border-[#DAA520]/30 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#DAA520]/15 text-[#DAA520] rounded-lg border border-[#DAA520]/30">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h5 className="text-xs font-bold text-white uppercase font-mono">Agency Conversion Pitch Strategy</h5>
            <p className="text-xs text-slate-300 font-sans">
              Export this radar chart visualization directly in your client audit PDF or WhatsApp proposal.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-[10px] font-mono text-[#DAA520] hidden md:inline">
            Identified {criticalIssues.length} high-ticket service hooks
          </span>
        </div>
      </div>
    </div>
  );
}
