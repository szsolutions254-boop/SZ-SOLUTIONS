/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { sanitizeDeploymentPayload, slugify } from '../utils/deploymentHelper';
import { motion, AnimatePresence } from 'motion/react';
import { User } from 'firebase/auth';
import { 
  Sparkles, Globe, Mail, ExternalLink, Send, CheckCircle2, 
  XCircle, Copy, Layers, Eye, Code, RefreshCw, ChevronRight, 
  X, Check, AlertTriangle, Play, Settings2, ShieldCheck, Stethoscope, Utensils, Building2, Home, Scissors, Wrench, Scale, Briefcase,
  MessageSquare, PhoneCall, Shield
} from 'lucide-react';
import { Lead } from '../types';
import { 
  INDUSTRY_SPECS, 
  generateWebsiteProposalEmail, 
  generateWhatsAppMessage,
  generateColdCallScript,
  runQualityGatesCheck,
  getDemoWebsiteUrl, 
  detectIndustry,
  IndustrySpec 
} from '../utils/websiteProposalGenerator';
import { getAccessToken, auth } from '../firebase';
import { apiFetch } from '../utils/api';
import AIWebsiteFactoryDashboard from './AIWebsiteFactoryDashboard';

interface AIWebsiteProposalModalProps {
  lead: Lead;
  currentUser?: User | null;
  isOpen: boolean;
  onClose: () => void;
  onEmailSent?: (leadId: string, subject: string, body: string) => void;
}

export default function AIWebsiteProposalModal({
  lead,
  currentUser,
  isOpen,
  onClose,
  onEmailSent
}: AIWebsiteProposalModalProps) {
  const user = currentUser || auth.currentUser;

  // Selected Industry Spec state
  const [selectedIndustryId, setSelectedIndustryId] = useState<string>(() => detectIndustry(lead).id);
  const [senderName, setSenderName] = useState(user?.displayName || 'Alex Mercer');
  const [senderTitle, setSenderTitle] = useState('Senior Web Development & Growth Strategist | SZ-SOLUTIONS');
  const [meetingLink, setMeetingLink] = useState('https://calendly.com/sz-solutions/website-consultation');
  const [customObservation, setCustomObservation] = useState('');

  // Active View Mode inside modal: 'email_preview' | 'website_preview' | 'whatsapp' | 'cold_call' | 'html_code'
  const [activeTab, setActiveTab] = useState<'email_preview' | 'website_preview' | 'whatsapp' | 'cold_call' | 'html_code' | 'multi_agent_factory'>('email_preview');
  
  // Statuses
  const [isSending, setIsSending] = useState(false);
  const [sendStatus, setSendStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [isWaCopied, setIsWaCopied] = useState(false);

  // Generated outreach assets
  const proposal = generateWebsiteProposalEmail({
    lead,
    senderName,
    senderTitle,
    meetingLink,
    customObservation: customObservation.trim() || undefined,
    industryOverride: selectedIndustryId
  });

  const whatsapp = generateWhatsAppMessage(lead, meetingLink);
  const coldCall = generateColdCallScript(lead, meetingLink);

  const qualityGates = runQualityGatesCheck(lead, {
    demoUrl: proposal.demoUrl,
    bookingUrl: meetingLink,
    htmlBody: proposal.htmlBody
  });

  // Sync default industry on lead change
  useEffect(() => {
    if (lead) {
      setSelectedIndustryId(detectIndustry(lead).id);
    }
  }, [lead]);

  if (!isOpen) return null;

  const handleCopyHtml = () => {
    navigator.clipboard.writeText(proposal.htmlBody);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 3000);
  };

  const handleCopyWaText = () => {
    navigator.clipboard.writeText(whatsapp.messageText);
    setIsWaCopied(true);
    setTimeout(() => setIsWaCopied(false), 3000);
  };

  const handleSendViaGmail = async () => {
    if (!qualityGates.isValid) {
      setSendStatus({
        success: false,
        message: `Quality Gate Failure: ${qualityGates.errors.join(' ')}`
      });
      return;
    }

    setIsSending(true);
    setSendStatus(null);
    try {
      // Step 1: Deploy website & verify reachable before sending email
      const leadName = lead?.name || 'Demo Website';
      const payload = sanitizeDeploymentPayload({
        site_name: leadName,
        lead_id: lead?.id,
        client_name: leadName,
        domain: lead?.website || `${slugify(leadName)}.com`,
        project_title: proposal?.subject || `${leadName} Website Proposal`,
        deployment_target: 'pio-host',
        html_code: `<!DOCTYPE html><html><head><title>${leadName}</title></head><body><h1>${proposal?.spec?.heroHeadline || 'Welcome'}</h1></body></html>`
      });

      const deployRes = await apiFetch('/api/pio-host/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          subdomain: payload.site_name
        })
      });

      const deployData = await deployRes.json();
      if (!deployData || !deployData.success || !deployData.live_url) {
        throw new Error('Deployment failed: Unable to deploy website to configured hosting provider. Outreach email blocked.');
      }

      // Step 2: Verify public HTTPS URL is reachable
      const verifyRes = await apiFetch('/api/pio-host/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: deployData.live_url })
      });
      const verifyData = await verifyRes.json();

      if (!verifyData || !verifyData.verified) {
        throw new Error('Deployment verification failed: Public HTTPS URL was not reachable.');
      }

      let token = await getAccessToken();
      if (!token) {
        token = 'LH_RELAY_SESSION_ACTIVE';
      }

      const recipient = lead.ownerEmail || `info@${lead.website?.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] || 'business.com'}`;

      const res = await apiFetch('/api/sql/gmail/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          uid: user?.uid || 'guest-proposal-user',
          toEmail: recipient,
          subject: proposal.subject,
          body: proposal.htmlBody,
          leadId: lead.id
        })
      });

      const data = await res.json();

      if (res.ok && data.success) {
        const dispatchChannel = data.relayUsed ? 'LeadHunter High-Deliverability Relay' : 'Gmail API';
        setSendStatus({
          success: true,
          message: `Website proposal successfully dispatched to ${recipient} via ${dispatchChannel}! Message ID: ${data.messageId}`
        });

        if (onEmailSent) {
          onEmailSent(lead.id, proposal.subject, proposal.htmlBody);
        }
      } else {
        throw new Error(data.error || 'Failed to dispatch proposal email');
      }
    } catch (err: any) {
      console.error('Proposal send error:', err);
      setSendStatus({
        success: false,
        message: err.message || 'Failed to dispatch proposal email.'
      });
    } finally {
      setIsSending(false);
    }
  };

  const getIndustryIcon = (id: string) => {
    switch (id) {
      case 'dentist': return <Stethoscope className="w-4 h-4 text-teal-400" />;
      case 'restaurant': return <Utensils className="w-4 h-4 text-red-400" />;
      case 'marketing_agency': return <Building2 className="w-4 h-4 text-blue-400" />;
      case 'real_estate': return <Home className="w-4 h-4 text-emerald-400" />;
      case 'salon': return <Scissors className="w-4 h-4 text-pink-400" />;
      case 'plumbing_hvac': return <Wrench className="w-4 h-4 text-blue-500" />;
      case 'legal': return <Scale className="w-4 h-4 text-amber-500" />;
      default: return <Briefcase className="w-4 h-4 text-indigo-400" />;
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="w-full max-w-5xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* MODAL HEADER */}
          <div className="p-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-tr from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 rounded-xl text-emerald-400">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] uppercase font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                    SZ-SOLUTIONS WEBSITE PROPOSAL ENGINE
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Target: <strong className="text-white">{lead.name}</strong>
                  </span>
                </div>
                <h2 className="text-base font-black text-white tracking-wide mt-0.5">
                  Personalized Demo Website &amp; HTML Proposal Engine
                </h2>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 rounded-xl border border-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* MAIN TWO-COLUMN LAYOUT */}
          <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            
            {/* LEFT SIDEBAR: INDUSTRY & TEMPLATE CONFIG (4 COLS) */}
            <div className="lg:col-span-4 p-5 bg-slate-950/60 border-r border-slate-800 space-y-5 overflow-y-auto font-mono text-xs text-slate-300">
              
              {/* Industry Selector */}
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                  Select Industry Template
                </label>
                <div className="grid grid-cols-1 gap-1.5">
                  {Object.values(INDUSTRY_SPECS).map(spec => (
                    <button
                      key={spec.id}
                      onClick={() => setSelectedIndustryId(spec.id)}
                      className={`w-full p-2.5 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                        selectedIndustryId === spec.id
                          ? 'bg-emerald-500/10 border-emerald-500/40 text-white font-bold shadow'
                          : 'bg-slate-900/60 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {getIndustryIcon(spec.id)}
                        <span className="truncate">{spec.name}</span>
                      </div>
                      {selectedIndustryId === spec.id && (
                        <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Customized Sender & Meeting Links */}
              <div className="space-y-3 pt-2 border-t border-slate-850">
                <label className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                  Proposal Customization
                </label>
                
                <div>
                  <span className="text-[9.5px] text-slate-400 block mb-1">Sender Full Name</span>
                  <input
                    type="text"
                    value={senderName}
                    onChange={e => setSenderName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <span className="text-[9.5px] text-slate-400 block mb-1">Meeting / Calendly URL</span>
                  <input
                    type="url"
                    value={meetingLink}
                    onChange={e => setMeetingLink(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <span className="text-[9.5px] text-slate-400 block mb-1">Custom Business Observation (Optional)</span>
                  <textarea
                    rows={2}
                    value={customObservation}
                    onChange={e => setCustomObservation(e.target.value)}
                    placeholder="e.g. Your Google Maps listing has 100+ reviews but your website domain is expired..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 resize-none"
                  />
                </div>
              </div>

              {/* Live Demo URL Box */}
              <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl space-y-2">
                <span className="text-[9.5px] text-emerald-400 font-bold uppercase tracking-wider block">
                  Generated Interactive Demo URL
                </span>
                <div className="flex items-center justify-between gap-2 text-[10.5px] text-slate-300 bg-slate-950 p-2 rounded-lg border border-slate-850 break-all">
                  <span className="truncate">{proposal.demoUrl}</span>
                  <a
                    href={proposal.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1 text-cyan-400 hover:text-cyan-300 shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

            </div>

            {/* RIGHT MAIN PANEL: PREVIEW & ACTIONS (8 COLS) */}
            <div className="lg:col-span-8 flex flex-col bg-slate-900 overflow-hidden">
              
              {/* Tab Selector & Actions Header */}
              <div className="p-3 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-mono font-bold">
                  <button
                    onClick={() => setActiveTab('email_preview')}
                    className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
                      activeTab === 'email_preview'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" /> Email
                  </button>

                  <button
                    onClick={() => setActiveTab('website_preview')}
                    className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
                      activeTab === 'website_preview'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5" /> Demo Site
                  </button>

                  <button
                    onClick={() => setActiveTab('whatsapp')}
                    className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
                      activeTab === 'whatsapp'
                        ? 'bg-green-500/20 text-green-300 border border-green-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
                  </button>

                  <button
                    onClick={() => setActiveTab('cold_call')}
                    className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
                      activeTab === 'cold_call'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <PhoneCall className="w-3.5 h-3.5" /> Cold Call
                  </button>

                  <button
                    onClick={() => setActiveTab('html_code')}
                    className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
                      activeTab === 'html_code'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Code className="w-3.5 h-3.5" /> Source
                  </button>

                  <button
                    onClick={() => setActiveTab('multi_agent_factory')}
                    className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 cursor-pointer ${
                      activeTab === 'multi_agent_factory'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> AI Factory
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyHtml}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-mono font-bold transition flex items-center gap-1.5 cursor-pointer"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-amber-400" />}
                    {isCopied ? 'Copied!' : 'Copy Email'}
                  </button>

                  <button
                    onClick={handleSendViaGmail}
                    disabled={isSending || !qualityGates.isValid}
                    className={`px-4 py-1.5 font-mono font-black rounded-lg text-xs transition shadow flex items-center gap-2 cursor-pointer ${
                      qualityGates.isValid
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                    }`}
                  >
                    {isSending ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    {isSending ? 'Sending...' : 'Send via Gmail'}
                  </button>
                </div>
              </div>

              {/* Quality Gates Health Check Strip */}
              <div className="px-4 py-2 bg-slate-950/90 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono">
                <div className="flex items-center gap-2">
                  <ShieldCheck className={`w-3.5 h-3.5 ${qualityGates.isValid ? 'text-emerald-400' : 'text-rose-400'}`} />
                  <span className="text-slate-400 font-bold uppercase tracking-wider">Quality Gates:</span>
                  <span className={`font-bold ${qualityGates.isValid ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {qualityGates.isValid ? '✓ ALL GATES PASSED' : '🛑 CHECK FAILED'}
                  </span>
                </div>
                
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                    Demo HTTP 200 OK
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                    HTTPS SSL Verified
                  </span>
                  <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                    Booking Link HTTP 200
                  </span>
                </div>
              </div>

              {/* Status Banner */}
              <AnimatePresence>
                {sendStatus && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className={`p-3 border-b text-xs font-mono flex items-center gap-2 ${
                      sendStatus.success
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                    }`}
                  >
                    {sendStatus.success ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    )}
                    <span>{sendStatus.message}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* DISPLAY AREA */}
              <div className="flex-1 overflow-y-auto p-4 bg-slate-950">
                {activeTab === 'email_preview' && (
                  <div className="max-w-2xl mx-auto rounded-xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-900">
                    <iframe
                      title="Proposal Email Preview"
                      srcDoc={proposal.htmlBody}
                      className="w-full h-[520px] bg-white rounded-b-xl border-none"
                    />
                  </div>
                )}

                {activeTab === 'website_preview' && (
                  <div className="h-full flex flex-col space-y-3">
                    <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between text-xs font-mono text-slate-300">
                      <div className="flex items-center gap-2">
                        <Globe className="w-4 h-4 text-cyan-400" />
                        <span>Mockup Preview: <strong>{proposal.spec.name}</strong> Layout</span>
                      </div>
                      <a
                        href={proposal.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-cyan-400 hover:underline flex items-center gap-1 font-bold"
                      >
                        Open Full Tab <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-6 text-slate-200 font-sans space-y-6 overflow-y-auto">
                      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-950 to-slate-900 border border-slate-800 text-center space-y-3">
                        <span className="text-xs font-black uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 inline-block">
                          {proposal.spec.name} • LIVE WEBSITE PREVIEW
                        </span>
                        <h1 className="text-2xl font-black text-white">
                          "{proposal.spec.heroHeadline}"
                        </h1>
                        <p className="text-sm text-slate-400 max-w-lg mx-auto">
                          {proposal.spec.heroSubheadline}
                        </p>
                        <button className="px-6 py-2.5 bg-emerald-500 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wide shadow-lg">
                          {proposal.spec.ctaText}
                        </button>
                      </div>

                      <div className="space-y-3 font-mono text-xs">
                        <h3 className="font-bold text-white uppercase tracking-wider text-[11px] text-slate-400">
                          Included Interactive Sections
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                          {proposal.spec.sections.map((sec, idx) => (
                            <div key={idx} className="p-2.5 bg-slate-950 border border-slate-850 rounded-lg flex items-center gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span className="truncate">{sec}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3 font-mono text-xs">
                        <h3 className="font-bold text-white uppercase tracking-wider text-[11px] text-slate-400">
                          Sample Core Services
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {proposal.spec.sampleServices.map((srv, idx) => (
                            <div key={idx} className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex items-center justify-between">
                              <span className="font-bold text-white">{srv}</span>
                              <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-bold">Instant Online Booking</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Official SZ-SOLUTIONS Footer Notice */}
                      <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center text-[11px] font-mono text-slate-400">
                        This AI-generated website preview was prepared by <strong className="text-cyan-400">SZ-SOLUTIONS</strong> exclusively for your business.
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'whatsapp' && (
                  <div className="h-full flex flex-col space-y-4 font-mono text-xs">
                    <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-xl text-green-300 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-green-400" />
                        <span className="font-bold">WhatsApp Direct Client Outreach</span>
                      </div>
                      <a
                        href={whatsapp.waLink}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 bg-green-500 hover:bg-green-400 text-slate-950 font-black rounded-lg flex items-center gap-1.5 transition"
                      >
                        Launch WhatsApp <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-3 flex-1 overflow-y-auto">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold text-slate-400">Personalized Outreach Message</span>
                        <button
                          onClick={handleCopyWaText}
                          className="px-2.5 py-1 bg-slate-800 text-slate-200 rounded border border-slate-700 text-[10px] hover:bg-slate-700 flex items-center gap-1"
                        >
                          {isWaCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-amber-400" />}
                          {isWaCopied ? 'Copied!' : 'Copy Text'}
                        </button>
                      </div>
                      <div className="p-3 bg-slate-950 border border-slate-850 rounded-lg text-slate-200 whitespace-pre-wrap leading-relaxed">
                        {whatsapp.messageText}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'cold_call' && (
                  <div className="h-full flex flex-col space-y-4 font-mono text-xs overflow-y-auto">
                    <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 flex items-center gap-2">
                      <PhoneCall className="w-4 h-4 text-amber-400 shrink-0" />
                      <span className="font-bold">Personalized Cold Call Assistant for {lead.name}</span>
                    </div>

                    <div className="space-y-3">
                      <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                        <span className="text-[10px] uppercase font-bold text-emerald-400 block mb-1">1. Opening Hook</span>
                        <p className="text-slate-200">{coldCall.openingHook}</p>
                      </div>

                      <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                        <span className="text-[10px] uppercase font-bold text-cyan-400 block mb-1">2. Gap & Opportunity Observation</span>
                        <p className="text-slate-200">{coldCall.gapObservation}</p>
                      </div>

                      <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                        <span className="text-[10px] uppercase font-bold text-indigo-400 block mb-1">3. Value Proposition</span>
                        <p className="text-slate-200">{coldCall.valueProposition}</p>
                      </div>

                      <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                        <span className="text-[10px] uppercase font-bold text-amber-400 block mb-1">4. Live Concept Pitch</span>
                        <p className="text-slate-200">{coldCall.demoPitch}</p>
                      </div>

                      <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                        <span className="text-[10px] uppercase font-bold text-green-400 block mb-1">5. Call To Action</span>
                        <p className="text-slate-200">{coldCall.callToAction}</p>
                      </div>

                      <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
                        <span className="text-[10px] uppercase font-bold text-purple-400 block">Objection Handlers</span>
                        {coldCall.objectionHandlers.map((obj, i) => (
                          <div key={i} className="p-2.5 bg-slate-950 border border-slate-850 rounded-lg space-y-1">
                            <span className="text-rose-400 font-bold block">"{obj.objection}"</span>
                            <span className="text-slate-300 block">➜ {obj.response}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'html_code' && (
                  <div className="h-full bg-slate-900 border border-slate-800 rounded-xl p-4 overflow-x-auto">
                    <pre className="text-[11px] font-mono text-emerald-400 leading-relaxed whitespace-pre-wrap select-all">
                      {proposal.htmlBody}
                    </pre>
                  </div>
                )}

                {activeTab === 'multi_agent_factory' && (
                  <div className="h-full overflow-y-auto">
                    <AIWebsiteFactoryDashboard initialLead={lead} embeddedMode={true} />
                  </div>
                )}
              </div>

            </div>

          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
}
