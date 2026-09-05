/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Send, Copy, Check, Clock, AlertCircle, 
  MessageCircle, RefreshCw, X, ShieldAlert,
  Flame, CheckCircle2, ChevronRight, Ban
} from 'lucide-react';
import { Lead, AIFollowUpResult } from '../types';
import { apiFetch } from '../utils/api';
import { validateAndNormalizePhone } from '../utils/phoneUtils';

interface HunterFollowUpModalProps {
  lead: Lead;
  isOpen: boolean;
  onClose: () => void;
  onLeadUpdated?: (updatedLead: Lead) => void;
  onOpenConvertToClient?: (lead: Lead) => void;
}

export default function HunterFollowUpModal({
  lead,
  isOpen,
  onClose,
  onLeadUpdated,
  onOpenConvertToClient
}: HunterFollowUpModalProps) {
  const [selectedStrategy, setSelectedStrategy] = useState<string>('auto');
  const [channel, setChannel] = useState<'whatsapp' | 'email'>('whatsapp');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiResult, setAiResult] = useState<AIFollowUpResult | null>(null);
  const [editableMessage, setEditableMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [isLogging, setIsLogging] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const followUpCount = (lead.followUpCount || 0) + 1;

  // Extract previous pitches sent
  const previousPitches: string[] = [];
  if (lead.whatsappMessageSent) previousPitches.push(lead.whatsappMessageSent);
  if (lead.whatsappHistory) {
    lead.whatsappHistory.forEach(h => {
      if (h.message && !previousPitches.includes(h.message)) previousPitches.push(h.message);
    });
  }

  const handleGenerate = async (strategyOverride?: string) => {
    setIsGenerating(true);
    setFeedbackMsg(null);
    try {
      const strat = strategyOverride || selectedStrategy;
      const res = await apiFetch('/api/outreach/ai-followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lead,
          previousMessages: previousPitches,
          followUpNumber: followUpCount,
          requestedStrategy: strat,
          activeObjection: lead.activeObjection,
          channel
        })
      });

      const data = await res.json();
      if (data.success) {
        setAiResult(data);
        setEditableMessage(data.message || '');
      } else {
        setFeedbackMsg(`Generation error: ${data.error || 'Unknown error'}`);
      }
    } catch (err: any) {
      setFeedbackMsg(`Network exception: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (isOpen && lead) {
      handleGenerate();
    }
  }, [isOpen, lead?.id]);

  if (!isOpen || !lead) return null;

  const phoneValidation = validateAndNormalizePhone(
    lead.ownerPhone || lead.phone || '',
    lead.address || '',
    undefined,
    false
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(editableMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLaunchWhatsApp = async () => {
    if (!editableMessage.trim()) return;
    setIsLogging(true);

    const targetPhone = phoneValidation.normalized || (lead.phone || '').replace(/[^0-9]/g, '');
    const cleanNum = targetPhone.startsWith('0') ? '92' + targetPhone.slice(1) : targetPhone;
    const url = `https://api.whatsapp.com/send?phone=${cleanNum}&text=${encodeURIComponent(editableMessage)}`;

    // Open WhatsApp
    window.open(url, '_blank', 'noopener,noreferrer');

    // Auto-record activity in engine
    try {
      const res = await apiFetch('/api/outreach/activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: lead.id,
          channel: 'whatsapp',
          activityType: 'follow_up',
          message: editableMessage,
          recipientContact: cleanNum,
          strategyUsed: aiResult?.strategy_title || `Follow-Up #${followUpCount}`,
          buyingIntentScore: aiResult?.buying_intent_score || 70,
          status: 'sent',
          meta: {
            businessName: lead.name,
            niche: lead.category || lead.niche
          }
        })
      });

      const data = await res.json();
      if (data.success && onLeadUpdated) {
        const updated: Lead = {
          ...lead,
          contacted: true,
          lastContactedAt: new Date().toISOString(),
          followUpCount: followUpCount,
          nextFollowUpAt: data.nextFollowUpAt,
          outreachStatus: 'contacted',
          buyingIntentScore: aiResult?.buying_intent_score || lead.buyingIntentScore,
          whatsappMessageSent: editableMessage
        };
        onLeadUpdated(updated);
        setFeedbackMsg('✓ Follow-up launched and logged! Next follow-up auto-scheduled.');
      }
    } catch (err: any) {
      console.error('[Error logging outreach]:', err);
    } finally {
      setIsLogging(false);
    }
  };

  const handleLogManualSent = async () => {
    setIsLogging(true);
    try {
      const res = await apiFetch('/api/outreach/activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: lead.id,
          channel,
          activityType: 'follow_up',
          message: editableMessage,
          recipientContact: lead.phone || lead.ownerPhone || lead.email || '',
          strategyUsed: aiResult?.strategy_title || `Follow-Up #${followUpCount}`,
          buyingIntentScore: aiResult?.buying_intent_score || 70,
          status: 'sent',
          meta: {
            businessName: lead.name,
            niche: lead.category || lead.niche
          }
        })
      });

      const data = await res.json();
      if (data.success && onLeadUpdated) {
        const updated: Lead = {
          ...lead,
          contacted: true,
          lastContactedAt: new Date().toISOString(),
          followUpCount: followUpCount,
          nextFollowUpAt: data.nextFollowUpAt,
          outreachStatus: 'contacted',
          buyingIntentScore: aiResult?.buying_intent_score || lead.buyingIntentScore
        };
        onLeadUpdated(updated);
        setFeedbackMsg('✓ Follow-up logged successfully!');
      }
    } catch (err: any) {
      setFeedbackMsg(`Logging error: ${err.message}`);
    } finally {
      setIsLogging(false);
    }
  };

  const handleSnooze = async (days: number) => {
    try {
      const res = await apiFetch('/api/outreach/snooze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId: lead.id, days })
      });
      const data = await res.json();
      if (data.success && onLeadUpdated) {
        onLeadUpdated({ ...lead, nextFollowUpAt: data.nextFollowUpAt });
        setFeedbackMsg(`✓ Snoozed for ${days} days!`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStopFollowUps = async () => {
    try {
      const res = await apiFetch('/api/outreach/stop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId: lead.id, reason: 'Manual user dismissal' })
      });
      const data = await res.json();
      if (data.success && onLeadUpdated) {
        onLeadUpdated({ ...lead, followUpStopped: true, outreachStatus: 'stopped' });
        setFeedbackMsg('🛑 Follow-up cadence stopped.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-slate-900 border border-amber-500/30 rounded-2xl shadow-2xl shadow-amber-500/10 text-slate-100 flex flex-col"
        >
          {/* Header */}
          <div className="sticky top-0 z-10 flex items-center justify-between p-5 bg-slate-900/95 backdrop-blur border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/40 text-amber-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-100 tracking-tight">Hunter AI Follow-Up Engine</h2>
                  <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    Touchpoint #{followUpCount}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Target: <span className="font-medium text-slate-200">{lead.name}</span> • {lead.category || lead.niche || 'Local Business'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6 flex-1">
            {/* Feedback Alert */}
            {feedbackMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>{feedbackMsg}</span>
              </div>
            )}

            {/* Strategy & Channel Selector */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  AI Follow-Up Strategy
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'auto', label: '⚡ Smart Auto' },
                    { id: 'demo_follow_up', label: '📱 Demo Preview' },
                    { id: 'value_follow_up', label: '📊 Case Study' },
                    { id: 'pricing_follow_up', label: '🏷️ Starter Price' },
                    { id: 'objection_handling', label: '🛡️ Neutralizer' },
                    { id: 'final_follow_up', label: '🚪 Final Courtesy' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        setSelectedStrategy(s.id);
                        handleGenerate(s.id);
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all text-left truncate ${
                        selectedStrategy === s.id
                          ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-sm shadow-amber-500/20'
                          : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Channel
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setChannel('whatsapp')}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-1.5 transition-all ${
                      channel === 'whatsapp'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                        : 'bg-slate-800/60 border-slate-700 text-slate-400'
                    }`}
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </button>
                  <button
                    onClick={() => setChannel('email')}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-1.5 transition-all ${
                      channel === 'email'
                        ? 'bg-blue-500/20 border-blue-500 text-blue-300'
                        : 'bg-slate-800/60 border-slate-700 text-slate-400'
                    }`}
                  >
                    Email
                  </button>
                </div>
              </div>
            </div>

            {/* AI Intelligence & Intent Card */}
            {aiResult && (
              <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-amber-400">{aiResult.strategy_title}</span>
                    <span className="text-slate-500">•</span>
                    <span className="text-slate-400">Confidence: {aiResult.confidence}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Buying Intent:</span>
                    <span className={`px-2 py-0.5 rounded font-bold ${
                      aiResult.buying_intent === 'HIGH'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        : aiResult.buying_intent === 'MEDIUM'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-slate-700 text-slate-300'
                    }`}>
                      {aiResult.buying_intent_score}% ({aiResult.buying_intent})
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  <span className="text-slate-400">AI Rationale:</span> {aiResult.reason}
                </p>

                {aiResult.avoided_repetition_notes && (
                  <div className="flex items-start gap-1.5 text-[11px] text-amber-400/90 bg-amber-500/10 p-2 rounded-lg border border-amber-500/20">
                    <Check className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-amber-400" />
                    <span><strong>Anti-Repetition Engine:</strong> {aiResult.avoided_repetition_notes}</span>
                  </div>
                )}
              </div>
            )}

            {/* Editable Pitch Box */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <span>Customizable Follow-Up Copy</span>
                  {isGenerating && <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />}
                </label>
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span>{editableMessage.length} characters</span>
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1 text-slate-400 hover:text-amber-300 transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <textarea
                value={editableMessage}
                onChange={(e) => setEditableMessage(e.target.value)}
                rows={5}
                className="w-full p-4 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 text-sm font-sans focus:outline-none focus:border-amber-500 transition-colors leading-relaxed"
                placeholder="Generating AI Follow-up message..."
              />
            </div>

            {/* Cadence Controls & Action Bar */}
            <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleSnooze(2)}
                  className="px-3 py-2 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center gap-1.5"
                  title="Snooze for 2 days"
                >
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  Snooze 2d
                </button>
                <button
                  onClick={() => handleSnooze(5)}
                  className="px-3 py-2 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center gap-1.5"
                  title="Snooze for 5 days"
                >
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  Snooze 5d
                </button>
                <button
                  onClick={handleStopFollowUps}
                  className="px-3 py-2 rounded-xl text-xs font-medium bg-slate-800 hover:bg-rose-950/40 text-slate-400 hover:text-rose-300 border border-slate-700 hover:border-rose-500/40 transition-colors flex items-center gap-1.5"
                  title="Stop Cadence"
                >
                  <Ban className="w-3.5 h-3.5 text-rose-400" />
                  Stop
                </button>
              </div>

              <div className="flex items-center gap-2">
                {onOpenConvertToClient && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenConvertToClient(lead);
                    }}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-1.5"
                  >
                    <Flame className="w-4 h-4" />
                    Convert to Client
                  </button>
                )}

                <button
                  onClick={handleLogManualSent}
                  disabled={isLogging || !editableMessage.trim()}
                  className="px-3.5 py-2.5 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Check className="w-4 h-4 text-emerald-400" />
                  Log Sent
                </button>

                <button
                  onClick={handleLaunchWhatsApp}
                  disabled={isLogging || !editableMessage.trim()}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-slate-950 shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  {isLogging ? 'Logging...' : 'Launch WhatsApp & Auto-Log'}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
