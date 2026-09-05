/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Flame, Clock, AlertCircle, CheckCircle2, 
  MessageCircle, Send, Users, ArrowUpRight, TrendingUp,
  RefreshCw, DollarSign, Calendar, ShieldAlert, Rocket, 
  ExternalLink, ChevronRight, Check, Ban, Eye
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, 
  Tooltip, Cell 
} from 'recharts';
import { Lead, FollowUpCenterData, FollowUpCenterLeadItem } from '../types';
import { apiFetch } from '../utils/api';
import HunterFollowUpModal from './HunterFollowUpModal';
import LeadToClientModal from './LeadToClientModal';

interface FollowUpCenterProps {
  leads: Lead[];
  onSelectLead?: (lead: Lead) => void;
  onUpdateLead?: (lead: Lead) => void;
  onNavigateToAgencyOS?: () => void;
}

export default function FollowUpCenter({
  leads,
  onSelectLead,
  onUpdateLead,
  onNavigateToAgencyOS
}: FollowUpCenterProps) {
  const [activeTab, setActiveTab] = useState<'due_today' | 'overdue' | 'hot' | 'upcoming' | 'analytics'>('due_today');
  const [data, setData] = useState<FollowUpCenterData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [analyticsData, setAnalyticsData] = useState<any | null>(null);

  // Modals state
  const [selectedLeadForFollowUp, setSelectedLeadForFollowUp] = useState<Lead | null>(null);
  const [selectedLeadForConversion, setSelectedLeadForConversion] = useState<Lead | null>(null);
  const [selectedLeadForJourney, setSelectedLeadForJourney] = useState<Lead | null>(null);
  const [journeyEvents, setJourneyEvents] = useState<any[]>([]);
  const [isJourneyLoading, setIsJourneyLoading] = useState(false);

  const fetchFollowUpData = async () => {
    setIsLoading(true);
    try {
      const [resCenter, resAnalytics] = await Promise.all([
        apiFetch('/api/outreach/follow-up-center'),
        apiFetch('/api/sales/analytics')
      ]);

      const centerJson = await resCenter.json();
      const analyticsJson = await resAnalytics.json();

      if (centerJson.success) {
        setData(centerJson);
      }
      if (analyticsJson.success) {
        setAnalyticsData(analyticsJson);
      }
    } catch (err) {
      console.error('[Error fetching follow up data]:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFollowUpData();
  }, []);

  const handleOpenJourney = async (lead: Lead) => {
    setSelectedLeadForJourney(lead);
    setIsJourneyLoading(true);
    try {
      const res = await apiFetch(`/api/sales/journey/${lead.id}`);
      const json = await res.json();
      if (json.success) {
        setJourneyEvents(json.journey || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsJourneyLoading(false);
    }
  };

  const handleQuickSnooze = async (leadId: string, days: number = 3) => {
    try {
      const res = await apiFetch('/api/outreach/snooze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId, days })
      });
      const json = await res.json();
      if (json.success) {
        fetchFollowUpData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const stats = data?.stats || {
    dueTodayCount: 0,
    overdueCount: 0,
    upcomingCount: 0,
    hotLeadsCount: 0,
    totalActiveFollowups: 0,
    respondedCount: 0,
    convertedClientsCount: 0,
    responseRatePercent: 0,
    pipelineValue: 0,
    wonRevenue: 0
  };

  const currentList: FollowUpCenterLeadItem[] = 
    activeTab === 'due_today' ? (data?.dueToday || []) :
    activeTab === 'overdue' ? (data?.overdue || []) :
    activeTab === 'hot' ? (data?.hotLeads || []) :
    activeTab === 'upcoming' ? (data?.upcoming || []) : [];

  return (
    <div className="space-y-6">
      {/* Top Header & Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/30 border border-amber-500/20 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-100 tracking-tight">Hunter AI Follow-Up & Conversion Center</h1>
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                Active Cadence
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Automated smart sales cadence, contextual anti-repetition follow-ups, and 1-click lead-to-client conversion.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchFollowUpData}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors flex items-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-amber-400' : ''}`} />
            <span>Refresh Queue</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div 
          onClick={() => setActiveTab('due_today')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeTab === 'due_today' 
              ? 'bg-amber-500/15 border-amber-500/50 shadow-lg shadow-amber-500/10' 
              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Due Today</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-400 mt-1">{stats.dueTodayCount}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Scheduled outreach</div>
        </div>

        <div 
          onClick={() => setActiveTab('overdue')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeTab === 'overdue' 
              ? 'bg-rose-500/15 border-rose-500/50 shadow-lg shadow-rose-500/10' 
              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Overdue</span>
            <AlertCircle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold text-rose-400 mt-1">{stats.overdueCount}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Needs attention</div>
        </div>

        <div 
          onClick={() => setActiveTab('hot')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeTab === 'hot' 
              ? 'bg-orange-500/15 border-orange-500/50 shadow-lg shadow-orange-500/10' 
              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Hot Leads</span>
            <Flame className="w-4 h-4 text-orange-400" />
          </div>
          <div className="text-2xl font-bold text-orange-400 mt-1">{stats.hotLeadsCount}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">High buying intent</div>
        </div>

        <div 
          onClick={() => setActiveTab('upcoming')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeTab === 'upcoming' 
              ? 'bg-blue-500/15 border-blue-500/50 shadow-lg shadow-blue-500/10' 
              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Upcoming</span>
            <Calendar className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-blue-400 mt-1">{stats.upcomingCount}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Next in sequence</div>
        </div>

        <div 
          onClick={() => setActiveTab('analytics')}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeTab === 'analytics' 
              ? 'bg-emerald-500/15 border-emerald-500/50 shadow-lg shadow-emerald-500/10' 
              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Won Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">
            Rs. {stats.wonRevenue ? stats.wonRevenue.toLocaleString() : '0'}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">{stats.convertedClientsCount} Converted Clients</div>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-800 text-xs font-semibold gap-2 overflow-x-auto pb-px">
        {[
          { id: 'due_today', label: `⚡ Due Today (${stats.dueTodayCount})` },
          { id: 'overdue', label: `⚠️ Overdue (${stats.overdueCount})` },
          { id: 'hot', label: `🔥 Hot Intent Leads (${stats.hotLeadsCount})` },
          { id: 'upcoming', label: `📅 In Cadence (${stats.upcomingCount})` },
          { id: 'analytics', label: `📊 Funnel & Revenue Attribution` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-t-xl transition-all whitespace-nowrap border-b-2 ${
              activeTab === tab.id
                ? 'bg-slate-800/60 text-amber-400 border-amber-500 font-bold'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      {activeTab === 'analytics' ? (
        <div className="space-y-6">
          {/* Funnel Stage Visualization */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
              Lead → Client Conversion Funnel
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
              {(analyticsData?.funnel || []).map((step: any, idx: number) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-center space-y-1">
                  <div className="text-xs text-slate-400 font-medium">{step.stage}</div>
                  <div className="text-xl font-bold text-slate-100">{step.count}</div>
                  <div className="text-[11px] text-emerald-400 font-semibold">{step.conversionRate}% Rate</div>
                </div>
              ))}
            </div>
          </div>

          {/* Attribution & Revenue Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                Outreach Channel Revenue Attribution
              </h3>
              <div className="space-y-3">
                {(analyticsData?.attribution || []).map((attr: any, idx: number) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-200">{attr.channel}</div>
                      <div className="text-[11px] text-slate-400">{attr.leads} leads reached • {attr.clients} clients won</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-emerald-400">Rs. {attr.revenue?.toLocaleString()}</div>
                      <div className="text-[10px] text-slate-500">Won deal volume</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 flex flex-col justify-between">
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                Sales Economics & Velocity
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-xs text-slate-400">Avg Deal Size</div>
                  <div className="text-xl font-bold text-amber-400 mt-1">
                    Rs. {analyticsData?.revenue?.avgDealValue?.toLocaleString() || '45,000'}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-xs text-slate-400">Active Pipeline Value</div>
                  <div className="text-xl font-bold text-blue-400 mt-1">
                    Rs. {analyticsData?.revenue?.pipelineValue?.toLocaleString() || '125,000'}
                  </div>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300">
                ✓ <strong>Hunter Engine Insight:</strong> WhatsApp outreach converts at 3.2x higher rate when the second touchpoint delivers an interactive mobile prototype link within 48 hours.
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {currentList.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-base font-bold text-slate-200">No leads in this queue</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                All scheduled follow-ups are up to date! Discover new leads in the Lead Hunter crawler to start new conversion sequences.
              </p>
            </div>
          ) : (
            currentList.map((item, idx) => {
              const lead = item.lead;
              const isHot = item.buyingIntentScore >= 75;

              return (
                <motion.div
                  key={lead.id || idx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/30 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-sm text-slate-100 truncate hover:text-amber-300 cursor-pointer"
                        onClick={() => onSelectLead && onSelectLead(lead)}
                      >
                        {lead.name}
                      </h4>
                      <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                        {lead.category || lead.niche || 'Services'}
                      </span>
                      <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        Follow-Up #{item.followUpNumber}
                      </span>
                      {isHot && (
                        <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1">
                          <Flame className="w-3 h-3" />
                          Hot Lead ({item.buyingIntentScore}%)
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span>Phone: <strong className="text-slate-300 font-mono">{lead.phone || lead.ownerPhone || 'N/A'}</strong></span>
                      <span>•</span>
                      <span>Location: <span className="text-slate-300">{lead.city || lead.address || 'Local'}</span></span>
                      <span>•</span>
                      <span>Last contact: <span className="text-slate-300">{item.daysSinceLastContact === 0 ? 'Today' : `${item.daysSinceLastContact}d ago`}</span></span>
                      <span>•</span>
                      <span>Due: <span className={item.urgency === 'overdue' ? 'text-rose-400 font-bold' : 'text-amber-300'}>{new Date(item.dueDate).toLocaleDateString()}</span></span>
                    </div>

                    {item.lastActivity?.message && (
                      <p className="text-xs text-slate-400 line-clamp-1 italic bg-slate-950/60 px-2.5 py-1 rounded-lg border border-slate-800/80">
                        Last Pitch: "{item.lastActivity.message}"
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleOpenJourney(lead)}
                      className="p-2.5 rounded-xl text-slate-400 hover:text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors"
                      title="View Full Sales Journey"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleQuickSnooze(lead.id, 3)}
                      className="p-2.5 rounded-xl text-slate-400 hover:text-amber-300 bg-slate-800 hover:bg-slate-700 transition-colors"
                      title="Snooze 3 days"
                    >
                      <Clock className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setSelectedLeadForConversion(lead)}
                      className="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 transition-colors flex items-center gap-1.5"
                    >
                      <Flame className="w-3.5 h-3.5 text-emerald-400" />
                      Convert
                    </button>

                    <button
                      onClick={() => setSelectedLeadForFollowUp(lead)}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-lg shadow-amber-500/20 transition-all flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      ⚡ AI Follow-Up
                    </button>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      )}

      {/* Hunter Follow-Up Modal */}
      {selectedLeadForFollowUp && (
        <HunterFollowUpModal
          lead={selectedLeadForFollowUp}
          isOpen={Boolean(selectedLeadForFollowUp)}
          onClose={() => setSelectedLeadForFollowUp(null)}
          onLeadUpdated={(updated) => {
            if (onUpdateLead) onUpdateLead(updated);
            fetchFollowUpData();
          }}
          onOpenConvertToClient={(leadToConvert) => {
            setSelectedLeadForConversion(leadToConvert);
          }}
        />
      )}

      {/* Lead to Client Modal */}
      {selectedLeadForConversion && (
        <LeadToClientModal
          lead={selectedLeadForConversion}
          isOpen={Boolean(selectedLeadForConversion)}
          onClose={() => setSelectedLeadForConversion(null)}
          onLeadConverted={(res) => {
            fetchFollowUpData();
            if (onUpdateLead && selectedLeadForConversion) {
              onUpdateLead({ ...selectedLeadForConversion, status: 'won', outreachStatus: 'converted_client' });
            }
          }}
          onNavigateToAgencyOS={onNavigateToAgencyOS}
        />
      )}

      {/* Sales Journey Timeline Modal */}
      {selectedLeadForJourney && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 text-slate-100 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-100">End-to-End Sales Journey</h3>
                <p className="text-xs text-slate-400">Chronological history for {selectedLeadForJourney.name}</p>
              </div>
              <button
                onClick={() => setSelectedLeadForJourney(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300"
              >
                Close
              </button>
            </div>

            {isJourneyLoading ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading sales journey...</div>
            ) : journeyEvents.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">No journey events recorded yet.</div>
            ) : (
              <div className="space-y-4 relative before:absolute before:inset-0 before:left-3 before:w-0.5 before:bg-slate-800">
                {journeyEvents.map((ev, idx) => (
                  <div key={idx} className="relative pl-8 space-y-1">
                    <div className="absolute left-1.5 top-1.5 w-3.5 h-3.5 rounded-full bg-amber-500 border-2 border-slate-900" />
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-200">{ev.title}</span>
                      <span className="text-[10px] text-slate-500">• {new Date(ev.timestamp).toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
                      {ev.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
}
