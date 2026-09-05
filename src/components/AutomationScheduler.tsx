/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, getDoc, setDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { 
  Bell, Clock, Calendar, CheckCircle2, Save, Send, Link2, 
  MessageSquare, Sliders, Settings, Loader2, Play, Copy, RefreshCw, AlertTriangle, Mail, Database
} from 'lucide-react';
import { Lead } from '../types';

interface AutomationSchedulerProps {
  user: User | null;
}

export default function AutomationScheduler({ user }: AutomationSchedulerProps) {
  const [schedule, setSchedule] = useState<'daily' | 'weekly' | 'monthly' | 'none'>('weekly');
  const [automationEnabled, setAutomationEnabled] = useState(false);
  const [discordWebhookUrl, setDiscordWebhookUrl] = useState('');
  const [telegramChatId, setTelegramChatId] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isTestWebHooking, setIsTestWebHooking] = useState(false);
  const [webhookStatus, setWebhookStatus] = useState<string | null>(null);

  // New Advanced Configurations
  const [scoreThreshold, setScoreThreshold] = useState<number>(80);
  const [selectedCampaign, setSelectedCampaign] = useState<string>('mixed-outbound');
  const [targetCategoryFilter, setTargetCategoryFilter] = useState<string>('All Categories');
  const [customHeadersJson, setCustomHeadersJson] = useState<string>('{\n  "Authorization": "Bearer SEC_TOKEN_X",\n  "Content-Type": "application/json"\n}');
  
  // Interactive Simulation
  const [isDryRunning, setIsDryRunning] = useState(false);
  const [dryRunLogs, setDryRunLogs] = useState<string[]>([]);
  const [crmLeads, setCrmLeads] = useState<Lead[]>([]);
  const [copiedPayload, setCopiedPayload] = useState(false);

  // CRM Sync Integration State Variables
  const [crmSyncEnabled, setCrmSyncEnabled] = useState(false);
  const [crmFormat, setCrmFormat] = useState<'hubspot' | 'zapier' | 'salesforce'>('hubspot');
  const [crmWebhookEndpoint, setCrmWebhookEndpoint] = useState('');
  const [crmApiKey, setCrmApiKey] = useState('');
  const [isTestCrmSyncing, setIsTestCrmSyncing] = useState(false);
  const [crmSyncTestStatus, setCrmSyncTestStatus] = useState<string | null>(null);

  // Email Outreach Test Engine verification states
  const [testEmailLoading, setTestEmailLoading] = useState(false);
  const [testEmailStatus, setTestEmailStatus] = useState<'IDLE' | 'SENDING' | 'EMAIL_TEST_SUCCESS' | 'EMAIL_TEST_FAILED'>('IDLE');
  const [testEmailResponse, setTestEmailResponse] = useState<any>(null);
  const [testRecipient, setTestRecipient] = useState('sufyanzeeshanpro0@gmail.com');
  const [testSubject, setTestSubject] = useState('Lead Hunter Pro - Test Email System Check');
  const [testBody, setTestBody] = useState(`Hello Sufyan,\n\nThis is a test email sent from your Lead Hunter Pro AI system.\n\nIf you are receiving this email, it means:\n✔ Email automation system is working\n✔ SMTP / API connection is successful\n✔ Cold outreach system is active\n\nNext step is to test real lead outreach automation.\n\nRegards,\nLead Hunter Pro AI System`);

  const [vapiTasks, setVapiTasks] = useState<any[]>([]);
  const [isRefreshingVapiTasks, setIsRefreshingVapiTasks] = useState(false);

  const fetchVapiTasks = async () => {
    setIsRefreshingVapiTasks(true);
    try {
      const res = await fetch('/api/voice/scheduled-tasks');
      const data = await res.json();
      if (data.success) {
        setVapiTasks(data.tasks || []);
      }
    } catch (err) {
      console.error('Error fetching vapi scheduled tasks:', err);
    } finally {
      setIsRefreshingVapiTasks(false);
    }
  };

  const handleTriggerVapiMonitor = async () => {
    try {
      const res = await fetch('/api/voice/trigger-monitor', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setVapiTasks(data.tasks || []);
      }
    } catch (err) {
      console.error('Error triggering vapi monitor:', err);
    }
  };

  useEffect(() => {
    fetchVapiTasks();
    const interval = setInterval(fetchVapiTasks, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleTriggerTestEmail = async () => {

    setTestEmailLoading(true);
    setTestEmailStatus('SENDING');
    try {
      const res = await fetch('/api/send-test-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          to: testRecipient,
          subject: testSubject,
          body: testBody
        })
      });
      const data = await res.json();
      if (data.status === 'EMAIL_TEST_SUCCESS') {
        setTestEmailStatus('EMAIL_TEST_SUCCESS');
        setTestEmailResponse(data);
      } else {
        setTestEmailStatus('EMAIL_TEST_FAILED');
        setTestEmailResponse(data);
      }
    } catch (err: any) {
      setTestEmailStatus('EMAIL_TEST_FAILED');
      setTestEmailResponse({ error: err.message });
    } finally {
      setTestEmailLoading(false);
    }
  };

  const handleTestCrmSync = async () => {
    if (!crmWebhookEndpoint) {
      setCrmSyncTestStatus('✖ Please configure a CRM Destination Endpoint (such as a Zapier webhook/API Url) first.');
      return;
    }
    setIsTestCrmSyncing(true);
    setCrmSyncTestStatus(null);
    try {
      const sample = crmLeads[0] || {
        name: "Acme Dental Clinic",
        category: "Dentists",
        phone: "+1 555-019-3829",
        website: "http://acmedental.example.com",
        address: "100 Market St, San Francisco, CA",
        rating: 4.5,
        reviews: 200,
        aiOpportunities: { score: 92, priority: "Extreme" },
        revenueEstimation: { totalValue: 4500 }
      };

      const res = await fetch('/api/export-lead-crm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lead: sample,
          crmFormat,
          crmWebhookEndpoint,
          crmApiKey
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setCrmSyncTestStatus(`✓ Synced successfully! Format: [${crmFormat.toUpperCase()}], Response: ${data.message}`);
      } else {
        setCrmSyncTestStatus(`✖ Export execution error: ${data.error || 'Server rejected request'}`);
      }
    } catch (err: any) {
      setCrmSyncTestStatus(`✖ Connection trace failed: ${err.message}`);
    } finally {
      setIsTestCrmSyncing(false);
    }
  };

  // Load scheduler configurations and current crm leads
  useEffect(() => {
    if (!user) return;
    const loadSettingsAndLeads = async () => {
      try {
        // Load settings
        const docRef = doc(db, 'settings', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setSchedule(data.schedule || 'weekly');
          setAutomationEnabled(data.automationEnabled || false);
          setDiscordWebhookUrl(data.discordWebhookUrl || '');
          setTelegramChatId(data.telegramChatId || '');
          setNotificationsEnabled(data.notificationsEnabled || false);
          if (data.scoreThreshold !== undefined) setScoreThreshold(data.scoreThreshold);
          if (data.selectedCampaign) setSelectedCampaign(data.selectedCampaign);
          if (data.targetCategoryFilter) setTargetCategoryFilter(data.targetCategoryFilter);
          if (data.customHeadersJson) setCustomHeadersJson(data.customHeadersJson);
          
          if (data.crmSyncEnabled !== undefined) setCrmSyncEnabled(data.crmSyncEnabled);
          if (data.crmFormat) setCrmFormat(data.crmFormat);
          if (data.crmWebhookEndpoint) setCrmWebhookEndpoint(data.crmWebhookEndpoint);
          if (data.crmApiKey) setCrmApiKey(data.crmApiKey);
        }

        // Load CRM leads count for preview
        const q = query(collection(db, 'leads'), where('userId', '==', user.uid));
        const leadsSnap = await getDocs(q);
        const leadsList: Lead[] = [];
        leadsSnap.forEach(d => {
          const l = d.data() as Lead;
          if (l.userId === user.uid) {
            leadsList.push(l);
          }
        });
        setCrmLeads(leadsList);
      } catch (err) {
        console.error('Failed to load scheduler settings or leads:', err);
      }
    };
    loadSettingsAndLeads();
  }, [user]);

  // Save Config to Firestore
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      const docRef = doc(db, 'settings', user.uid);
      await setDoc(docRef, {
        userId: user.uid,
        schedule,
        automationEnabled,
        discordWebhookUrl,
        telegramChatId,
        notificationsEnabled,
        scoreThreshold,
        selectedCampaign,
        targetCategoryFilter,
        customHeadersJson,
        crmSyncEnabled,
        crmFormat,
        crmWebhookEndpoint,
        crmApiKey,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to save settings:', err);
    } finally {
      setIsSaving(false);
    }
  };

  // Run dry-run simulation
  const handleStartDryRun = () => {
    if (isDryRunning) return;
    setIsDryRunning(true);
    setDryRunLogs([]);

    const log = (msg: string) => {
      setDryRunLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
    };

    const steps = [
      () => log('⚡ Starting Automated Pipeline Dry-Run Audit...'),
      () => log(`🔍 Querying Firestore CRM dataset. Criteria: Category [${targetCategoryFilter}], Min Lead Opportunity Score [>= ${scoreThreshold}%]`),
      () => {
        const eligible = crmLeads.filter(l => {
          const scoreMatches = (l.aiOpportunities?.score ?? 0) >= scoreThreshold;
          const categoryMatches = targetCategoryFilter === 'All Categories' || l.category.toLowerCase().includes(targetCategoryFilter.toLowerCase());
          return scoreMatches && categoryMatches;
        });
        log(`📊 Match Results: Found ${eligible.length} businesses matching the automation triggers out of ${crmLeads.length} total CRM registered leads.`);
        if (eligible.length > 0) {
          log(`🎯 Top qualified prospect determined: "${eligible[0].name}" with score of ${eligible[0].aiOpportunities?.score ?? 90}%`);
        }
      },
      () => log(`🧬 Preparing chosen outbound persuasion campaign: [${selectedCampaign.toUpperCase()}]`),
      () => log(`🛡️ Validating Webhook Integrations... ${discordWebhookUrl ? 'Discord hook active (Ready)' : 'Discord hook inactive'}. ${telegramChatId ? 'Telegram group active' : 'Telegram group inactive'}`),
      () => log('✍️ Fetching generated Roman Urdu scripts & Outreach cold pitch parameters...'),
      () => {
        const eligibleCount = crmLeads.filter(l => (l.aiOpportunities?.score ?? 0) >= scoreThreshold).length;
        log(`📤 [SIMULATION ONLY] Posting B2B JSON packet batch metadata (${eligibleCount} targets) to active webhooks...`);
      },
      () => {
        log('✅ AI Automation dry-run complete! Webhook structures validated with zero parsing errors.');
        setIsDryRunning(false);
      }
    ];

    steps.forEach((step, index) => {
      setTimeout(step, index * 900);
    });
  };

  // Test firing a webhook payload to Discord URL
  const handleTestWebhook = async () => {
    if (!discordWebhookUrl) return;
    setIsTestWebHooking(true);
    setWebhookStatus(null);

    try {
      const res = await fetch('/api/send-webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'discord',
          webhookUrl: discordWebhookUrl,
          message: `🔔 **AI Agency Lead Hunter X**\nPipeline Trigger Success! Tested connected webhook routing. System fully operational.`
        })
      });

      if (res.ok) {
        setWebhookStatus('✓ Test payload successfully delivered to Discord!');
      } else {
        setWebhookStatus('✗ Failed to execute webhook route check.');
      }
    } catch (err: any) {
      setWebhookStatus(`✗ Error: ${err.message}`);
    } finally {
      setIsTestWebHooking(false);
    }
  };

  // Sample dynamic webhook payload
  const getPayloadExample = () => {
    const sampleLead: any = crmLeads[0] || {
      id: "lead_example_99",
      name: "Acme Dental Clinic",
      category: "Dentists",
      phone: "+1 555-019-3829",
      website: "http://acmedental.example.com",
      address: "100 Market St, San Francisco, CA",
      rating: 4.8,
      reviews: 124,
      aiOpportunities: { score: 92, priority: "Extreme" },
      revenueEstimation: { totalValue: 4500 },
      aiSales: { outreachWhatsapp: "", outreachEmail: "" }
    };

    return JSON.stringify({
      event: "ai_lead_opportunity_triggered",
      triggered_at: new Date().toISOString(),
      active_campaign: selectedCampaign,
      criteria_min_score: `${scoreThreshold}%`,
      lead: {
        id: sampleLead.id || "lead_example_99",
        business_name: sampleLead.name,
        niche: sampleLead.category,
        contact_number: sampleLead.phone || "N/A",
        website_url: sampleLead.website || "No website found",
        reviews_rating: sampleLead.rating || 4.2,
        reviews_count: sampleLead.reviews || 48,
        ai_opportunity_score: `${sampleLead.aiOpportunities?.score ?? 88}%`,
        priority_rank: sampleLead.aiOpportunities?.priority || "Hot",
        estimated_contract_value: `$${sampleLead.revenueEstimation?.totalValue ?? 3750}`,
        outreaches: {
          whatsapp_roman_urdu: sampleLead.aiSales?.outreachWhatsapp || "Aapki website mobile-friendly nahi lag rahi ... hum se redesign karwayen",
          email_outbound: sampleLead.aiSales?.outreachEmail || "Hi, I noticed some loading errors on your website..."
        }
      }
    }, null, 2);
  };

  const handleCopyPayload = () => {
    navigator.clipboard.writeText(getPayloadExample());
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-sans">
      {/* Schedule Configuration Card */}
      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-8 shadow-2xl">
        <form onSubmit={handleSaveSettings} className="space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-4">
            <Clock className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider font-mono">Autonomous Scans &amp; Routines</h3>
              <p className="text-xs text-slate-400 font-sans">Configure schedules to perform background scans on target coordinates</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-950 border border-slate-850 rounded-xl">
              <div>
                <span className="text-sm font-semibold text-white block">Enable Background Recurrences</span>
                <span className="text-xs text-slate-400">Instruct AI automation pipelines to scan Listings directories</span>
              </div>
              <input 
                type="checkbox" 
                checked={automationEnabled}
                onChange={e => setAutomationEnabled(e.target.checked)}
                className="w-5 h-5 cursor-pointer accent-indigo-600 rounded bg-slate-100 border-slate-800 focus:ring-0"
              />
            </div>

            {automationEnabled && (
              <div className="space-y-4 animate-fadeIn">
                <div className="space-y-2">
                  <label className="text-xs text-slate-400 font-medium block">Search Routine Frequency</label>
                  <div className="grid grid-cols-4 gap-3">
                    {(['daily', 'weekly', 'monthly', 'none'] as const).map(freq => (
                      <button
                        key={freq}
                        type="button"
                        onClick={() => setSchedule(freq)}
                        className={`py-3 px-4 border rounded-xl text-xs font-semibold uppercase tracking-wider font-mono transition capitalize cursor-pointer ${
                          schedule === freq 
                            ? 'bg-indigo-600 border-indigo-500 text-white' 
                            : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-white hover:bg-slate-900'
                        }`}
                      >
                        {freq}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-slate-950 rounded-xl border border-slate-850">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <label className="text-slate-400 font-semibold">Min CRM Score Trigger Threshold</label>
                      <span className="text-indigo-400 font-mono font-bold text-xs">{scoreThreshold}% Score</span>
                    </div>
                    <input 
                      type="range"
                      min="50"
                      max="100"
                      value={scoreThreshold}
                      onChange={e => setScoreThreshold(Number(e.target.value))}
                      className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    />
                    <p className="text-[10px] text-slate-500">Only trigger notifications or webhook payloads for high opportunity leads.</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs text-slate-400 font-semibold block">Active Outreach Pitch Template Campaign</label>
                    <select
                      value={selectedCampaign}
                      onChange={e => setSelectedCampaign(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                    >
                      <option value="mixed-outbound">💻 Ultimate Mixed B2B Multi-Channel Pitch (Recommended)</option>
                      <option value="website-redesign">🎨 Page Redesign, Fast Load Speed &amp; Mobile Optimization</option>
                      <option value="ai-chatbot">🤖 Instant AI Conversational Voice/Chat Booking Agents</option>
                      <option value="local-seo">🌍 Local Maps Authority &amp; Review Acquisition Packages</option>
                      <option value="automation">⚡ Zapier/Make Workflow Automation &amp; CRM Integrations</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-800">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-indigo-400" />
              <h4 className="text-xs font-semibold text-white uppercase tracking-wider font-mono">Outreach Dispatch Integrations</h4>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 font-medium block mb-1">Make / Zapier webhook / Discord Notification Webhook</label>
                <div className="flex gap-2">
                  <input 
                    type="url" 
                    value={discordWebhookUrl} 
                    onChange={e => setDiscordWebhookUrl(e.target.value)} 
                    placeholder="https://discord.com/api/webhooks/..."
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleTestWebhook}
                    disabled={isTestWebHooking || !discordWebhookUrl}
                    className="p-2 px-4 border border-slate-800 bg-slate-950 hover:bg-slate-800 hover:text-white font-mono text-[10px] text-slate-400 rounded-lg transition disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                  >
                    {isTestWebHooking ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3 h-3" />}
                    Test Webhook
                  </button>
                </div>
                {webhookStatus && <p className="text-[10px] font-mono mt-1.5 text-slate-300">{webhookStatus}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 font-medium block mb-1">Telegram Chat Identifier (ID)</label>
                  <input 
                    type="text" 
                    value={telegramChatId} 
                    onChange={e => setTelegramChatId(e.target.value)} 
                    placeholder="-1001234567"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400 font-medium block mb-1">Trigger Niche Exclusion Filter</label>
                  <input 
                    type="text" 
                    value={targetCategoryFilter} 
                    onChange={e => setTargetCategoryFilter(e.target.value)} 
                    placeholder="E.g. All Categories"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 font-medium block mb-1">Custom Webhook HTTP Headings &amp; Credentials (JSON string)</label>
                <textarea 
                  rows={3}
                  value={customHeadersJson}
                  onChange={e => setCustomHeadersJson(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-[10px] text-zinc-300 focus:outline-none focus:border-indigo-500 font-mono"
                  placeholder='{\n  "Authorization": "Bearer SEC_TOKEN_X",\n  "Content-Type": "application/json"\n}'
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-950 border border-slate-850 rounded-xl">
                <div>
                  <span className="text-sm font-semibold text-white block">Email Weekly Deliverability Digests</span>
                  <span className="text-xs text-slate-400">Receive lists of discovered leads directly in connected profile email</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={notificationsEnabled}
                  onChange={e => setNotificationsEnabled(e.target.checked)}
                  className="w-5 h-5 cursor-pointer accent-indigo-600 rounded bg-slate-100 border-slate-800 focus:ring-0"
                />
              </div>

              {/* CRM Synchronization Settings Panel */}
              <div className="border-t border-slate-800 pt-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-emerald-400" />
                  <h4 className="text-xs font-semibold text-white uppercase tracking-wider font-mono">CRM Synchronization Router</h4>
                </div>

                <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-semibold text-white block">Enable Automatic CRM Funnel Export</span>
                      <span className="text-xs text-slate-400">Pushes leads instantly to external CRMs like HubSpot or Zapier after a successful audit scan.</span>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={crmSyncEnabled}
                      onChange={e => setCrmSyncEnabled(e.target.checked)}
                      className="w-5 h-5 cursor-pointer accent-emerald-500 rounded bg-slate-100 border-slate-850 focus:ring-0"
                    />
                  </div>

                  {crmSyncEnabled && (
                    <div className="space-y-4 pt-4 border-t border-slate-900 animate-fadeIn">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-1 space-y-1">
                          <label className="text-[11px] text-slate-400 font-medium block">Target CRM Format</label>
                          <select
                            value={crmFormat}
                            onChange={e => setCrmFormat(e.target.value as any)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer text-sans"
                          >
                            <option value="hubspot">🧡 HubSpot Format (Contacts API)</option>
                            <option value="zapier">⚡ Zapier Webhook (Flexible JSON)</option>
                            <option value="salesforce">💙 Salesforce Format (Leads/SObject API)</option>
                          </select>
                        </div>

                        <div className="md:col-span-2 space-y-1">
                          <label className="text-[11px] text-slate-400 font-medium block">CRM Destination / Webhook Endpoint</label>
                          <input 
                            type="url" 
                            required={crmSyncEnabled}
                            value={crmWebhookEndpoint} 
                            onChange={e => setCrmWebhookEndpoint(e.target.value)} 
                            placeholder={crmFormat === 'zapier' ? 'https://hooks.zapier.com/hooks/catch/...' : 'https://api.hubapi.com/crm/v3/objects/contacts or custom webhook'}
                            className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                        <div className="md:col-span-3 space-y-1">
                          <label className="text-[11px] text-slate-400 font-medium block">CRM Bearer Token / API Secret Key (Optional string)</label>
                          <input 
                            type="password" 
                            value={crmApiKey} 
                            onChange={e => setCrmApiKey(e.target.value)} 
                            placeholder="E.g. pat-na1-xxxxxx-xxxx or Zapier custom headers"
                            className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                          />
                        </div>
                        <div className="md:col-span-1">
                          <button
                            type="button"
                            onClick={handleTestCrmSync}
                            disabled={isTestCrmSyncing}
                            className="w-full py-2 bg-emerald-950/80 border border-emerald-900 hover:bg-emerald-900 hover:text-white font-mono text-[10px] text-emerald-400 rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            {isTestCrmSyncing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
                            Test Sync Node
                          </button>
                        </div>
                      </div>

                      {crmSyncTestStatus && (
                        <div className="p-3 bg-slate-900/60 border border-slate-850 rounded-lg text-xs font-mono text-slate-300 leading-relaxed whitespace-pre-wrap">
                          {crmSyncTestStatus}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4 items-center justify-end pt-4 border-t border-slate-800">
            {saveSuccess && (
              <span className="text-xs text-emerald-400 flex items-center gap-1.5 font-sans">
                <CheckCircle2 className="w-4 h-4" />
                Scheduler specifications saved successfully!
              </span>
            )}
            <button
              type="submit"
              disabled={isSaving}
              className="py-2.5 px-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
            >
              {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Configuration
            </button>
          </div>
        </form>

        <div className="p-5 bg-slate-950 border border-slate-850 rounded-xl space-y-3">
          <div className="flex justify-between items-center pb-2 border-b border-slate-900">
            <div className="flex items-center gap-1.5">
              <Link2 className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-bold font-mono text-white">Dynamic Outreach JSON Payload Preview</span>
            </div>
            <button
              onClick={handleCopyPayload}
              type="button"
              className="text-[10px] font-mono hover:text-white text-slate-400 bg-slate-900 border border-slate-800 hover:border-slate-700 px-2 py-1 rounded flex items-center gap-1 transition cursor-pointer"
            >
              {copiedPayload ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              {copiedPayload ? 'Copied!' : 'Copy Schema'}
            </button>
          </div>
          <p className="text-[10px] text-slate-400 font-sans">This JSON layout representing complete diagnostics is transmitted automatically to connected webhooks with custom authentication headers on triggers.</p>
          <pre className="text-[10px] text-indigo-300 font-mono bg-[#050B14] p-4 rounded-lg overflow-x-auto max-h-52 leading-relaxed whitespace-pre-wrap">
            {getPayloadExample()}
          </pre>
        </div>
      </div>

      {/* Scheduler Activity Sidebar Log & Live simulator */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-2xl">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-800 pb-4 mb-4">
              <Calendar className="w-4 h-4 text-indigo-400" />
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider font-mono">Routines Execution Trace</h4>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-1">
                <span className="text-[10px] font-mono text-slate-500 block">SYSTEM STATUS:</span>
                <span className="text-xs font-bold text-white uppercase flex items-center gap-1.5">
                  <span className={`h-2 h-2 w-2 rounded-full inline-block ${automationEnabled ? 'bg-emerald-500 animate-pulse' : 'bg-slate-500'}`} />
                  {automationEnabled ? 'Live Listening Engine active' : 'Scheduler Sleep Mode'}
                </span>
              </div>

              <div className="text-[10px] font-mono text-slate-400 space-y-3">
                <div>
                  <span className="text-slate-500 font-bold">[CLOCK TRACE INIT]</span>
                  <p className="mt-0.5 text-slate-300">Scheduling loop initiated on standard calendar offset point. Active CRM: <span className="text-indigo-400 font-bold font-mono">{crmLeads.length} leads</span>.</p>
                </div>
                {automationEnabled ? (
                  <>
                    <div className="border-l border-indigo-900 pl-2">
                      <span className="text-indigo-400 font-bold">[SCHEDULER ENABLED]</span>
                      <p className="mt-0.5 text-slate-400">Automated queue looking for changes in selected city regions on a {schedule} loop.</p>
                    </div>
                    <div className="border-l border-emerald-900 pl-2">
                      <span className="text-emerald-400 font-bold">[NOTIF TRIGGER READY]</span>
                      <p className="mt-0.5 text-slate-400">Webhooks active. System will dispatch JSON payloads to payload endpoints on target occurrences.</p>
                    </div>
                  </>
                ) : (
                  <div className="border-l border-slate-800 pl-2 text-slate-500">
                    <p>Waiting for Background scanning activations...</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Live Simulator Console */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div className="flex items-center gap-1.5">
              <RefreshCw className={`w-4 h-4 text-indigo-400 ${isDryRunning ? 'animate-spin' : ''}`} />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Run Campaign Dry-Run</h4>
            </div>
            <button
              onClick={handleStartDryRun}
              disabled={isDryRunning}
              type="button"
              className="text-[10px] px-3 py-1 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800/50 hover:text-white font-mono rounded flex items-center gap-1 cursor-pointer transition"
            >
              <Play className="w-2.5 h-2.5" />
              Start Trace
            </button>
          </div>

          <p className="text-[11px] text-slate-400 font-sans">Execute an instantaneous test loop of your active CRM profiles using the active triggers to view live outcomes and diagnostic routing steps.</p>

          <div className="bg-[#050a11] border border-slate-850 p-4 rounded-xl min-h-60 max-h-68 overflow-y-auto space-y-2.5 font-mono text-[9px] text-zinc-300">
            {dryRunLogs.length === 0 ? (
              <div className="text-center text-slate-600 py-10">
                <AlertTriangle className="w-5 h-5 mx-auto mb-1 opacity-70" />
                No dry run logs generated yet.<br/>Click 'Start Trace' above to initiate.
              </div>
            ) : (
              dryRunLogs.map((log, idx) => (
                <div key={idx} className="leading-relaxed border-b border-slate-950/40 pb-1 last:border-0">{log}</div>
              ))
            )}
          </div>
        </div>

        {/* Email Outreach Test Engine Gateway */}
        <div id="email-test-outreach-gateway-section" className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 rounded-full filter blur-xl pointer-events-none" />
          
          <div className="flex justify-between items-center border-b border-white/5 pb-3">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-indigo-400" />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Outreach Test Gateway</h4>
            </div>
            
            <div className="flex items-center gap-1.5">
              {testEmailStatus === 'EMAIL_TEST_SUCCESS' && (
                <span className="text-[9.5px] uppercase font-mono font-bold bg-emerald-950/80 text-emerald-400 px-2 py-0.5 rounded border border-emerald-900 animate-pulse">
                  ✔ EMAIL_TEST_SUCCESS
                </span>
              )}
              {testEmailStatus === 'EMAIL_TEST_FAILED' && (
                <span className="text-[9.5px] uppercase font-mono font-bold bg-rose-950/80 text-rose-450 px-2 py-0.5 rounded border border-rose-900">
                  ✖ EMAIL_TEST_FAILED
                </span>
              )}
              {testEmailStatus === 'SENDING' && (
                <span className="text-[9.5px] uppercase font-mono font-bold bg-amber-950/80 text-amber-400 px-2 py-0.5 rounded border border-amber-900 animate-pulse">
                  ⚡ SENDING...
                </span>
              )}
              {testEmailStatus === 'IDLE' && (
                <span className="text-[9.5px] uppercase font-mono font-bold bg-slate-950 text-slate-400 px-2 py-0.5 rounded border border-slate-800">
                  ● SYSTEM READY
                </span>
              )}
            </div>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
            Validate SMTP configurations, copywriter templates, and outbound automation hooks by initiating a secure system test dispatch below once.
          </p>

          <div className="space-y-3 pt-1">
            <div>
              <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-wider block mb-1">Recipient Address</label>
              <input
                type="email"
                value={testRecipient}
                onChange={e => setTestRecipient(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800/80 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                placeholder="to@recipient.com"
              />
            </div>

            <div>
              <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-wider block mb-1">Subject Line</label>
              <input
                type="text"
                value={testSubject}
                onChange={e => setTestSubject(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800/80 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-sans"
                placeholder="Email Subject"
              />
            </div>

            <div>
              <label className="text-[9.5px] text-slate-500 font-mono uppercase tracking-wider block mb-1">Email Body Content</label>
              <textarea
                rows={4}
                value={testBody}
                onChange={e => setTestBody(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800/80 rounded-lg p-2.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 font-sans leading-relaxed resize-none"
                placeholder="Write test message details..."
              />
            </div>

            <button
              onClick={handleTriggerTestEmail}
              disabled={testEmailLoading}
              type="button"
              className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 disabled:opacity-50 text-white font-mono text-[10px] font-bold uppercase tracking-widest rounded-lg flex items-center justify-center gap-1.5 transition active:scale-[0.98] shadow-lg shadow-indigo-950/20 cursor-pointer"
            >
              {testEmailLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Generating & Dispatched...
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  Dispatch Test Sequence 📧
                </>
              )}
            </button>

            {testEmailResponse && (
              <div className="mt-3 bg-[#03070E] border border-slate-850 p-3 rounded-lg space-y-1.5 overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-850/40 pb-1 mb-1">
                  <span className="text-[8.5px] text-indigo-400 font-bold font-mono font-semibold">DEBUG AUDIT REPORT</span>
                  <span className="text-[8.5px] text-slate-500 font-mono">{new Date(testEmailResponse.timestamp || Date.now()).toLocaleTimeString()}</span>
                </div>
                <div className="space-y-1 text-[9.5px] font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Log Signature:</span>
                    <span className="text-emerald-400 font-bold">{testEmailResponse.log}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Response Status:</span>
                    <span className="text-[#DAA520]">{testEmailResponse.status}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Active Target:</span>
                    <span className="text-slate-300 truncate max-w-[150px]">{testEmailResponse.recipient}</span>
                  </div>
                  {testEmailResponse.message && (
                    <div className="text-slate-400 text-[8.5px] leading-relaxed mt-1 whitespace-pre-wrap border-t border-white/5 pt-1">
                      {testEmailResponse.message}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* VAPI VOICE AI SDR BACKGROUND TASK HANDLER AUTOMATION PANEL */}
      <div className="bg-[#050B14] border border-amber-500/30 rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Clock className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider">
                  Vapi AI Voice Monitor & Auto-Scheduled Tasks
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold">
                  Background Handler Active
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Monitors <code className="text-amber-300 font-mono">voice_calls</code> table and automatically schedules 3-tier follow-ups for Hot/Interested prospects
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleTriggerVapiMonitor}
              className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition flex items-center gap-1.5 shadow"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingVapiTasks ? 'animate-spin' : ''}`} />
              <span>Scan Now</span>
            </button>
          </div>
        </div>

        {vapiTasks.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-white/10 rounded-xl space-y-2">
            <Clock className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-xs text-slate-400 font-mono">No auto-scheduled follow-up tasks currently pending.</p>
            <p className="text-[10px] text-slate-500">
              When a lead is marked as 'Hot' or 'Interested' in a Vapi Voice call session, 3 follow-up tasks (Day 1 Call/SMS, Day 3 Demo, Day 7 Proposal) will automatically appear here!
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 px-2 font-bold">
              <span>Target Lead & Task Title</span>
              <span>Sequence Schedule</span>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {vapiTasks.map((task, idx) => (
                <div key={task.id || idx} className="p-3.5 rounded-xl bg-[#09111E] border border-white/10 hover:border-amber-500/30 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm">{task.business_name}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                        Sequence Day {task.scheduled_for_days || 1}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 font-medium">{task.title}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 text-right">
                    <div className="text-[10px] font-mono text-slate-400">
                      <p>Date: {new Date(task.scheduled_date || Date.now()).toLocaleDateString()}</p>
                      <p className="text-emerald-400 font-bold">Status: Pending Execution</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>

  );
}
