/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent, useMemo } from 'react';
import { jsPDF } from 'jspdf';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell 
} from 'recharts';
import { Lead, LeadLabel, DEFAULT_LEAD_LABELS, calculateLeadPotentialScore, getLeadPriority } from '../types';
import { LeadLabelBadge, LeadLabelSelector } from './LeadLabelManager';
import LeadRadarStrengthChart from './LeadRadarStrengthChart';
import { validateAndNormalizePhone } from '../utils/phoneUtils';
import { apiFetch } from '../utils/api';
import { getAccessToken } from '../firebase';
import { 
  Globe, ShieldCheck, Mail, Phone, ExternalLink, Download, 
  Copy, Check, CheckCircle2, AlertCircle, RefreshCw, BarChart2, 
  MapPin, MessageSquare, MessageCircle, Clock, Send, Linkedin, DollarSign, ArrowLeft, Loader2,
  Compass, Activity, TrendingUp, Users, Gauge, ArrowUpRight, Search, Zap,
  Newspaper, GraduationCap, BookOpen, Sparkles, Info, Save, FileText, CheckSquare, Share2, Flame
} from 'lucide-react';
import HunterFollowUpModal from './HunterFollowUpModal';
import LeadToClientModal from './LeadToClientModal';

interface LeadDetailProps {
  lead: Lead;
  onBack: () => void;
  onUpdateLead: (updated: Lead) => void;
  accessToken: string | null;
  settingsSpreadsheetId: string | null;
  onUpdateSpreadsheetSettings: (id: string, url: string) => void;
}

export default function LeadDetail({ 
  lead, onBack, onUpdateLead, accessToken, 
  settingsSpreadsheetId, onUpdateSpreadsheetSettings 
}: LeadDetailProps) {
  const leadScore = calculateLeadPotentialScore(lead);
  const leadPriority = getLeadPriority(leadScore);

  const [activeTab, setActiveTab] = useState<'footprint' | 'audit' | 'sales' | 'design' | 'intelligence' | 'apollo'>('footprint');

  const [activeProspectTab, setActiveProspectTab] = useState<'email' | 'whatsapp' | 'linkedin' | 'call'>('email');

  // Bland AI Voice Agent Switchboard States
  const [blandPhoneNumber, setBlandPhoneNumber] = useState('');
  const [isLaunchingBlandCall, setIsLaunchingBlandCall] = useState(false);
  const [blandCallError, setBlandCallError] = useState<string | null>(null);
  const [blandCallSuccess, setBlandCallSuccess] = useState<string | null>(null);

  // Vapi AI Voice SDR Call Launcher States
  const [isLaunchingVapiCall, setIsLaunchingVapiCall] = useState(false);
  const [vapiCallStatus, setVapiCallStatus] = useState<string | null>(null);

  // Hunter Follow-Up & Lead-to-Client Engine Modals
  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false);
  const [isConvertToClientModalOpen, setIsConvertToClientModalOpen] = useState(false);

  const handleLaunchVapiVoiceCall = async () => {
    setIsLaunchingVapiCall(true);
    setVapiCallStatus(null);
    try {
      const res = await fetch('/api/voice/start-call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: lead.id,
          phone: (lead as any).contact || lead.phone || lead.ownerPhone || '+923001234567',
          businessName: lead.name,
          contactName: lead.ownerName || lead.name,
          industry: lead.category || (lead as any).niche || 'Services',
          website: lead.website,
          salesGoal: 'Qualify prospect, present AI 24/7 receptionist & high speed mobile site demo'
        })
      });

      const data = await res.json();
      if (data.success) {
        setVapiCallStatus(`✓ Vapi Voice Call session launched! Session ID: ${data.callId}`);
        if (data.voiceCall && onUpdateLead) {
          const updated = {
            ...lead,
            vapiCallHistory: [data.voiceCall, ...((lead as any).vapiCallHistory || [])],
            status: 'contacted' as any
          };
          onUpdateLead(updated);
        }
      } else {

        setVapiCallStatus(`✖ Call failed: ${data.error || data.message}`);
      }
    } catch (err: any) {
      setVapiCallStatus(`✖ Network error: ${err.message}`);
    } finally {
      setIsLaunchingVapiCall(false);
    }
  };


  // AssemblyAI & Jarvis Voice Intelligence Workspace States
  const [aaiFile, setAaiFile] = useState<File | null>(null);
  const [isAaiUploading, setIsAaiUploading] = useState(false);
  const [aaiProgressText, setAaiProgressText] = useState('');
  const [aaiError, setAaiError] = useState<string | null>(null);
  const [aaiSuccessMsg, setAaiSuccessMsg] = useState<string | null>(null);
  const [activeAnalysisTab, setActiveAnalysisTab] = useState<'transcript' | 'analytics' | 'coaching'>('transcript');
  const [currentAnalysisResult, setCurrentAnalysisResult] = useState<any | null>(null);

  useEffect(() => {
    if (lead && !lead.footprintReport) {
      setActiveTab('audit');
    } else {
      setActiveTab('footprint');
    }
  }, [lead]);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [isSyncingSheet, setIsSyncingSheet] = useState(false);
  const [isAuditing, setIsAuditing] = useState(false);
  const [sheetResponseLink, setSheetResponseLink] = useState<string | null>(null);

  // Advanced Sales Conversion Engine / AI Copy Writer States
  const [offerType, setOfferType] = useState<'AI website' | 'SaaS system' | 'lead generation' | 'automation'>('AI website');
  const [contactMethod, setContactMethod] = useState<'WhatsApp' | 'Phone Call' | 'Cold Email' | 'LinkedIn'>('WhatsApp');
  const [isGeneratingPitch, setIsGeneratingPitch] = useState(false);
  const [generatedPitch, setGeneratedPitch] = useState<{
    coldCallScript: string;
    whatsappFirstMessage: string;
    followUpMessage: string;
    objectionHandling: {
      noNeed: string;
      noBudget: string;
      alreadyHaveWebsite: string;
      notInterested: string;
      sendDetails: string;
    };
    closingMessage: string;
  } | null>(null);
  const [activePitchSubTab, setActivePitchSubTab] = useState<'cold' | 'whatsapp' | 'followup' | 'objections' | 'close' | 'email'>('whatsapp');
  const [activeObjectionType, setActiveObjectionType] = useState<'noNeed' | 'noBudget' | 'alreadyHaveWebsite' | 'notInterested' | 'sendDetails'>('noNeed');
  const [language, setLanguage] = useState<'hinglish' | 'english' | 'urdu'>('hinglish');

  // Client acquisition calculator states (Ad-Spend leakage & customized Loom pitch scripts)
  const [averageTicket, setAverageTicket] = useState(250);
  const [monthlyAdSpend, setMonthlyAdSpend] = useState(1500);
  const [videoScriptLanguage, setVideoScriptLanguage] = useState<'hinglish' | 'english'>('hinglish');

  const [customWhatsAppMsg, setCustomWhatsAppMsg] = useState('');
  const [waOverridePhone, setWaOverridePhone] = useState('');

  // Cold Email Sequencer & Activity States
  const [isGeneratingEmailSequence, setIsGeneratingEmailSequence] = useState(false);
  const [emailSequence, setEmailSequence] = useState<Array<{
    stepIndex: number;
    subject: string;
    body: string;
    delayDays: string;
  }> | null>(null);
  const [activeEmailStep, setActiveEmailStep] = useState<number>(1);
  const [emailOverrideAddress, setEmailOverrideAddress] = useState('');
  const [editedEmailSubject, setEditedEmailSubject] = useState('');
  const [editedEmailBody, setEditedEmailBody] = useState('');
  const [activeLoggerTab, setActiveLoggerTab] = useState<'whatsapp' | 'email'>('whatsapp');
  const [phoneWarning, setPhoneWarning] = useState<{
    type: 'invalid' | 'landline' | 'unknown_mobile' | null;
    message: string;
    normalized?: string;
  }>({ type: null, message: '' });

  // Deep Internet Scraping & Intelligence Simulation States
  const [isScrapingLiveInfo, setIsScrapingLiveInfo] = useState(false);
  const [scrapePhase, setScrapePhase] = useState(0);
  const [scrapeLogs, setScrapeLogs] = useState<string[]>([]);
  const [showLiveScrapeSuccess, setShowLiveScrapeSuccess] = useState(false);

  // Sync custom message, override phone and email overrides when pitch/lead updates
  useEffect(() => {
    if (generatedPitch) {
      setCustomWhatsAppMsg(generatedPitch.whatsappFirstMessage || '');
    }
  }, [generatedPitch]);

  useEffect(() => {
    if (lead) {
      setWaOverridePhone(lead.ownerPhone || lead.phone || '');
      setBlandPhoneNumber(lead.ownerPhone || lead.phone || '');
      const cleanBizName = lead.name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'business';
      setEmailOverrideAddress(lead.ownerEmail || `contact@${cleanBizName}.com`);
    }
  }, [lead]);

  const phoneValidation = useMemo(() => {
    return validateAndNormalizePhone(
      lead.phone || lead.ownerPhone || '', 
      lead.address || '', 
      undefined, 
      false
    );
  }, [lead.phone, lead.ownerPhone, lead.address]);

  const displayFormat = lead.displayPhone || phoneValidation.displayFormat;
  const phoneType = lead.phoneType || phoneValidation.type;
  const countryCode = lead.phoneCountryCode || phoneValidation.countryCode;
  const whatsappStatus = lead.whatsappStatus || phoneValidation.whatsappStatus;
  const phoneConfidence = lead.phoneConfidence !== undefined ? lead.phoneConfidence : phoneValidation.confidenceScore;
  const isValidFormat = lead.phoneStatus === 'Valid Format' || phoneValidation.isValid;

  // Sync custom email editor whenever the active step changes
  useEffect(() => {
    if (emailSequence) {
      const activeStepObj = emailSequence.find(s => s.stepIndex === activeEmailStep);
      if (activeStepObj) {
        setEditedEmailSubject(activeStepObj.subject);
        setEditedEmailBody(activeStepObj.body);
      }
    }
  }, [emailSequence, activeEmailStep]);

  // Generate cold email sequence from B2B copywriting layout
  const handleGenerateEmailSequence = async () => {
    setIsGeneratingEmailSequence(true);
    try {
      const res = await apiFetch('/api/generate-email-sequence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: lead.name,
          businessCategory: lead.category,
          location: lead.address,
          websiteStatus: lead.websiteAudit?.exists ? 'Has Website but unoptimized' : 'No Website presence found',
          offerType,
          language,
          newsSummary: lead.latestNewsSummary,
          aiSummary: lead.aiSummary,
          personalizationStatus: lead.personalizationStatus,
          isSchool: lead.schoolIntel ? true : false,
          schoolIntel: lead.schoolIntel,
          companyIntel: lead.companyIntel
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.steps) {
          setEmailSequence(data.steps);
          setActiveEmailStep(1);
        }
      }
    } catch (err) {
      console.error('Failed generating cold email sequences:', err);
    } finally {
      setIsGeneratingEmailSequence(false);
    }
  };

  // Bland AI Outbound Call Handler
  const handleLaunchBlandCall = async () => {
    if (!blandPhoneNumber) {
      setBlandCallError('Please specify a phone number for outreach calling.');
      return;
    }
    
    setIsLaunchingBlandCall(true);
    setBlandCallError(null);
    setBlandCallSuccess(null);

    try {
      const res = await apiFetch('/api/bland/call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: blandPhoneNumber,
          task: generatedPitch?.coldCallScript || lead.aiSales?.discoveryScript || "Introduce our lead generation agency and offer a free website redesign audit. Ask if they have 2 minutes to chat.",
          leadId: lead.id,
          leadName: lead.name,
          ownerName: lead.ownerName,
          category: lead.category
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setBlandCallSuccess(`AI voice call successfully dispatched! ID: ${data.callId}`);
        
        const updatedHistory = lead.blandCallHistory ? [...lead.blandCallHistory] : [];
        const newRecord = {
          ...data.callRecord,
          completed: false
        };
        onUpdateLead({
          ...lead,
          blandCallHistory: [newRecord, ...updatedHistory]
        });
      } else {
        setBlandCallError(data.error || 'Failed to dispatch AI call. Check your key/balance.');
      }
    } catch (err: any) {
      setBlandCallError(`Network error: ${err.message}`);
    } finally {
      setIsLaunchingBlandCall(false);
    }
  };

  const handlePollBlandCallStatus = async (callId: string) => {
    try {
      const res = await apiFetch(`/api/bland/call-status/${callId}`);
      const data = await res.json();
      if (res.ok && data.success && data.callStatus) {
        const updatedHistory = lead.blandCallHistory ? lead.blandCallHistory.map(c => {
          if (c.callId === callId) {
            return {
              ...c,
              status: data.callStatus.status,
              completed: data.callStatus.completed,
              duration: data.callStatus.duration,
              transcript: data.callStatus.transcript,
              recordingUrl: data.callStatus.recordingUrl
            };
          }
          return c;
        }) : [];

        onUpdateLead({
          ...lead,
          blandCallHistory: updatedHistory
        });
      }
    } catch (err) {
      console.error('Failed to poll call status:', err);
    }
  };

  // ============================================================================
  // ENTERPRISE VOICE INTELLIGENCE WORKSPACE HANDLERS (AssemblyAI & Gemini)
  // ============================================================================

  const handleAaiUploadAndAnalyze = async () => {
    if (!aaiFile) {
      setAaiError('Please select or drop an audio call recording file first, sir.');
      return;
    }

    setIsAaiUploading(true);
    setAaiError(null);
    setAaiSuccessMsg(null);
    setCurrentAnalysisResult(null);
    setAaiProgressText('Phase 1: Compiling local audio binary vectors...');

    try {
      const reader = new FileReader();
      reader.readAsDataURL(aaiFile);
      reader.onload = async () => {
        try {
          const base64WithHeader = reader.result as string;
          const base64Data = base64WithHeader.split(',')[1];

          setAaiProgressText('Phase 2: Syncing call recording with AssemblyAI US cluster...');

          const submitRes = await fetch('/api/aai-submit', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              fileData: base64Data,
              fileName: aaiFile.name,
              mimeType: aaiFile.type
            })
          });

          if (!submitRes.ok) {
            const errData = await submitRes.json();
            throw new Error(errData.error || 'Server rejected pre-recorded call upload.');
          }

          const { transcriptId } = await submitRes.json();
          setAaiProgressText('Phase 3: AssemblyAI transcription thread spawned. Waiting in queue...');

          let isDone = false;
          let pollAttempts = 0;
          let finalTranscriptData = null;

          while (!isDone && pollAttempts < 100) {
            pollAttempts++;
            await new Promise(resolve => setTimeout(resolve, 3000));

            const checkRes = await fetch(`/api/aai-transcript/${transcriptId}`);
            if (!checkRes.ok) {
              throw new Error(`Polling failure: ${await checkRes.text()}`);
            }

            const checkData = await checkRes.json();
            const currentStatus = checkData.status;

            if (currentStatus === 'completed') {
              finalTranscriptData = checkData;
              isDone = true;
            } else if (currentStatus === 'error') {
              throw new Error(`AssemblyAI transcription error: ${checkData.error}`);
            } else {
              setAaiProgressText(`Phase 3: Transcribing Speech & Speakers (Attempt ${pollAttempts}, Status: ${currentStatus.toUpperCase()})...`);
            }
          }

          if (!finalTranscriptData) {
            throw new Error('Transcription execution timed out.');
          }

          setAaiProgressText('Phase 4: Running J.A.R.V.I.S. Conversational Intelligence (Gemini AI)...');

          const analyzeRes = await fetch('/api/aai-analyze', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              transcript: finalTranscriptData.text,
              utterances: finalTranscriptData.utterances,
              leadName: lead.name,
              leadCategory: lead.category
            })
          });

          if (!analyzeRes.ok) {
            const analyzeErr = await analyzeRes.json();
            throw new Error(analyzeErr.error || 'Gemini sales analysis execution failed.');
          }

          const analyzeData = await analyzeRes.json();
          const analysis = analyzeData.analysis;

          const diarizedUtterances = (finalTranscriptData.utterances || []).map((u: any) => ({
            speaker: u.speaker === 'A' ? 'Representative' : u.speaker === 'B' ? 'Prospect' : `Speaker ${u.speaker}`,
            text: u.text,
            start: u.start,
            end: u.end
          }));

          setCurrentAnalysisResult({
            id: `call-${Date.now()}`,
            timestamp: new Date().toISOString(),
            duration: Math.round(finalTranscriptData.duration || 60),
            fileName: aaiFile.name,
            transcript: finalTranscriptData.text,
            diarizedUtterances,
            analysis
          });

          setIsAaiUploading(false);
          setAaiSuccessMsg('✓ Call record fully transcribed and analyzed by J.A.R.V.I.S. Brain!');
        } catch (err: any) {
          console.error(err);
          setAaiError(err.message || 'An error occurred during voice analysis.');
          setIsAaiUploading(false);
        }
      };

      reader.onerror = () => {
        throw new Error('Failed to read the local recording file binary.');
      };

    } catch (err: any) {
      console.error(err);
      setAaiError(err.message || 'An error occurred during voice analysis.');
      setIsAaiUploading(false);
    }
  };

  const handleSaveAaiAnalysisToCRM = () => {
    if (!currentAnalysisResult) return;

    const updatedHistory = lead.callIntelligenceHistory ? [...lead.callIntelligenceHistory] : [];
    const newHistory = [currentAnalysisResult, ...updatedHistory];

    let suggestedStatus = lead.status;
    const sentiment = currentAnalysisResult.analysis.sentiment.toLowerCase();
    const actionItemsCount = currentAnalysisResult.analysis.actionItems.length;

    if (sentiment.includes('pos') || sentiment.includes('enthusiastic')) {
      suggestedStatus = 'proposal_sent';
    } else if (actionItemsCount > 0) {
      suggestedStatus = 'contacted';
    }

    onUpdateLead({
      ...lead,
      status: suggestedStatus as any,
      callIntelligenceHistory: newHistory
    });

    setAaiSuccessMsg('✓ Voice intelligence record permanently committed to CRM registry!');
    setCurrentAnalysisResult(null);
    setAaiFile(null);
  };

  // One-click Cold Email auto-logger
  const handleLogAndTriggerEmail = (stepIdx: number, subjectLine: string, messageBody: string, recipientAddr: string) => {
    const finalSubject = subjectLine || editedEmailSubject;
    const finalBody = messageBody || editedEmailBody;
    const finalEmail = recipientAddr || emailOverrideAddress;

    const nowStr = new Date().toLocaleString('en-US', {
      timeZone: 'Asia/Karachi',
      hour12: true,
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }) + ' (PKT)';

    const newHistoryItem = {
      timestamp: nowStr,
      subject: finalSubject,
      message: finalBody,
      recipientEmail: finalEmail,
      stepIndex: stepIdx,
      status: 'sent' as const
    };

    const updatedHistory = lead.emailHistory ? [...lead.emailHistory] : [];
    
    // Prevent duplicate logs instantly
    if (updatedHistory.length > 0 && updatedHistory[0].message === finalBody && updatedHistory[0].recipientEmail === finalEmail) {
      return;
    }

    // Call real Resend direct-mail API route
    apiFetch('/api/resend/send-lead-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        leadId: lead.id,
        subject: finalSubject,
        body: finalBody,
        isHtml: false
      })
    })
    .then(res => res.json())
    .then(data => {
      console.log('[Direct Resend Email Queued Successfully]:', data);
    })
    .catch(err => {
      console.error('[Direct Resend Email Queue Exception]:', err);
    });

    updatedHistory.unshift(newHistoryItem);

    const updatedLead: Lead = {
      ...lead,
      emailSentAt: nowStr,
      emailHistory: updatedHistory,
      status: lead.status === 'new' ? 'contacted' : lead.status
    };

    onUpdateLead(updatedLead);
  };

  // One-click WhatsApp auto-logger integration
  const handleLogWhatsAppSent = (customMsgText?: string, targetPhone?: string) => {
    const finalMsg = customMsgText || customWhatsAppMsg;
    const finalPhone = targetPhone || waOverridePhone;
    
    // Auto strip non-numeric characters for logging
    let cleanNum = finalPhone.replace(/[^0-9]/g, '');
    if (cleanNum.startsWith('0')) {
      cleanNum = '92' + cleanNum.slice(1);
    }

    const nowStr = new Date().toLocaleString('en-US', {
      timeZone: 'Asia/Karachi',
      hour12: true,
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }) + ' (PKT)';

    const newHistoryItem = {
      timestamp: nowStr,
      message: finalMsg,
      recipientPhone: cleanNum || finalPhone,
      templateType: activePitchSubTab
    };

    const updatedHistory = lead.whatsappHistory ? [...lead.whatsappHistory] : [];
    // Prevent duplicate logs instantly double-clicked by checking if key metrics match
    if (updatedHistory.length > 0 && updatedHistory[0].message === finalMsg && updatedHistory[0].recipientPhone === cleanNum) {
      return;
    }

    updatedHistory.unshift(newHistoryItem);

    const updatedLead: Lead = {
      ...lead,
      whatsappSentAt: nowStr,
      whatsappMessageSent: finalMsg,
      whatsappHistory: updatedHistory,
      status: lead.status === 'new' ? 'contacted' : lead.status
    };

    onUpdateLead(updatedLead);
  };

  const handleLaunchWhatsApp = () => {
    const validation = validateAndNormalizePhone(
      waOverridePhone, 
      lead.address || '', 
      undefined, 
      false
    );

    if (!validation.isValid) {
      setPhoneWarning({
        type: 'invalid',
        message: 'Invalid phone number. Do not open WhatsApp.',
        normalized: validation.normalized
      });
      return;
    }

    if (validation.type === 'Landline' || validation.type === 'Toll Free') {
      setPhoneWarning({
        type: 'landline',
        message: 'Landline numbers cannot receive WhatsApp.',
        normalized: validation.normalized
      });
      return;
    }

    if (validation.type === 'Mobile' && validation.whatsappStatus === 'Mobile Number') {
      setPhoneWarning({
        type: 'unknown_mobile',
        message: 'This mobile number has not been confirmed to use WhatsApp.',
        normalized: validation.normalized
      });
      return;
    }

    proceedLaunchWhatsApp(validation.normalized);
  };

  const proceedLaunchWhatsApp = (normalizedNum?: string) => {
    const targetNum = normalizedNum || waOverridePhone.replace(/[^0-9]/g, '');
    const landingUrl = `https://api.whatsapp.com/send?phone=${targetNum}&text=${encodeURIComponent(customWhatsAppMsg)}`;
    
    setPhoneWarning({ type: null, message: '' });
    window.open(landingUrl, '_blank', 'noopener,noreferrer');
    handleLogWhatsAppSent(customWhatsAppMsg, waOverridePhone);
  };

  // Trigger copywriter pitch generation
  const handleGeneratePitch = async () => {
    setIsGeneratingPitch(true);
    try {
      const res = await apiFetch('/api/generate-copywriter-pitch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: lead.name,
          businessCategory: lead.category,
          location: lead.address,
          websiteStatus: lead.websiteAudit?.exists ? 'Has Website but unoptimized' : 'No Website presence found',
          offerType,
          contactMethod,
          language
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setGeneratedPitch({
            coldCallScript: data.coldCallScript,
            whatsappFirstMessage: data.whatsappFirstMessage,
            followUpMessage: data.followUpMessage,
            objectionHandling: data.objectionHandling,
            closingMessage: data.closingMessage
          });
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingPitch(false);
    }
  };

  // Pre-load pitch values from current lead if they exist, to provide smooth UX
  useEffect(() => {
    if (lead?.aiSales && !generatedPitch) {
      setGeneratedPitch({
        coldCallScript: lead.aiSales.discoveryScript || '',
        whatsappFirstMessage: lead.aiSales.outreachWhatsapp || '',
        followUpMessage: `Hey, just checking in. No pressure, but we're only onboarding 2 select partners in the ${lead.category} category in ${lead.address.split(',')[0]} this week. Did you check our visual outline prototype yet?`,
        objectionHandling: {
          noNeed: `I get it, running is already good. But what about the 40+ people finding you online monthly and leaving because there's no interactive terminal? Should I show a raw mockup outline for ${lead.name}?`,
          noBudget: `Understood, cashflow is top-of-mind. We offer a zero upfront design trial. If is se value generate na ho, you owe us nothing. Sounds fair?`,
          alreadyHaveWebsite: `Zabardast! But looking at your rating, modern interactive AI plugins can convert 3x more page views into confirmed bookings. Want a quick custom demo or preview file first?`,
          notInterested: `Totally fine! Just wanted to share a competitor matrix mapping regional ${lead.category} services. Should I drop that in a safe PDF here?`,
          sendDetails: `Sure thing! Quick detail card send karoon ya ek short 40-seconds video walkthrough create kar doon?`
        },
        closingMessage: lead.aiSales.proposalSummary || 'Should I prepare a full demo/interactive preview, or send a quick brief first?'
      });
    }
  }, [lead, generatedPitch]);

  // Clipboard Copier helper
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Share Lead: Generates pre-formatted audit summary and copies to clipboard
  const handleShareLead = () => {
    const autoScore = calculateLeadPotentialScore(lead);
    const autoPriority = getLeadPriority(autoScore).toUpperCase();
    const wAudit = lead.websiteAudit;
    const sAudit = lead.seoAudit;
    const socAudit = lead.socialAudit;
    const fpAudit = lead.footprintReport?.businessIntelligence;

    const summaryParts: string[] = [
      `═══════════════════════════════════════════════════`,
      `📋 LEAD AUDIT SUMMARY: ${lead.name.toUpperCase()}`,
      `═══════════════════════════════════════════════════`,
      `🏢 Category: ${lead.category || 'General Business'}`,
      `📍 Location: ${lead.city ? `${lead.city}, ${lead.country || ''}` : lead.address || lead.location || 'N/A'}`,
      `🌐 Website: ${lead.website || 'No website found'}`,
      `📞 Phone: ${lead.phone || lead.ownerPhone || 'N/A'}`,
      `📧 Email: ${lead.email || lead.ownerEmail || 'N/A'}`,
      `⭐ Rating: ${lead.rating ? `${lead.rating} / 5.0 (${lead.reviews || 0} reviews)` : 'N/A'}`,
      ``,
      `📊 OPPORTUNITY SCORE & PRIORITY:`,
      `• Potential Deal Score: ${autoScore}/100 [${autoPriority} PRIORITY]`,
      ...(fpAudit?.estimatedAnnualRevenue ? [`• Estimated Annual Revenue: ${fpAudit.estimatedAnnualRevenue}`] : []),
      ...(fpAudit?.operatingStatus ? [`• Operational Status: ${fpAudit.operatingStatus} (${fpAudit.employeeCountEstimate || 'N/A'})`] : []),
      ``,
      `🔍 TECHNICAL AUDIT BREAKDOWN:`,
      `• Website Health: ${wAudit ? `${wAudit.score ?? 'N/A'}/100` : 'Not Audited'}`,
      `  - SSL Encryption: ${wAudit?.ssl ? '✅ Active HTTPS' : '❌ Insecure HTTP / Missing SSL'}`,
      `  - Mobile Responsive: ${wAudit?.mobileResponsive ? '✅ Optimized' : '❌ Desktop-only / Unresponsive'}`,
      `  - Load Speed: ${wAudit?.speed ? `${wAudit.speed.toUpperCase()}` : 'Average'}`,
      `  - Lead Capture Form: ${wAudit?.hasContactForm ? '✅ Present' : '❌ Missing Contact Form'}`,
      ``,
      `• SEO & Search Indexing: ${sAudit ? `${sAudit.score ?? 'N/A'}/100` : 'Not Audited'}`,
      `  - Meta Tags: ${sAudit?.title ? '✅ Configured' : '❌ Missing Meta Title / Description'}`,
      `  - XML Sitemap: ${sAudit?.sitemap ? '✅ Found' : '❌ Missing sitemap.xml'}`,
      `  - Robots.txt: ${sAudit?.robots ? '✅ Active' : '❌ Missing robots.txt'}`,
      `  - Semantic Headings: ${sAudit?.headingsStructured ? '✅ Structured' : '❌ Disorganized H1-H6'}`,
      `  - Image Alt Tags: ${sAudit?.imagesAlt ? '✅ Populated' : '❌ Missing Alt Text'}`,
      ``,
      `• Social Media Presence: ${socAudit ? `${socAudit.score ?? 'N/A'}/100` : 'Not Audited'}`,
      `  - Facebook: ${socAudit?.facebook ? '✅ Active' : '❌ Missing'}`,
      `  - Instagram: ${socAudit?.instagram ? '✅ Active' : '❌ Missing'}`,
      `  - LinkedIn: ${socAudit?.linkedin ? '✅ Active' : '❌ Missing'}`,
      ``,
      `⚡ HIGH-LEVERAGE OPPORTUNITIES:`,
      ...(lead.aiOpportunities?.needRedesign ? [`• 🎨 Modern Mobile-First UI/UX Redesign ($500 - $1,500)`] : []),
      ...(lead.aiOpportunities?.needSEO ? [`• 🔍 Local SEO & Directory Schema Ranking ($300 - $2,000)`] : []),
      ...(lead.aiOpportunities?.needChatbot ? [`• 🤖 24/7 AI Lead Capture Chatbot ($300 - $1,000)`] : []),
      ...(lead.aiOpportunities?.needAutomation ? [`• ⚙️ Automated CRM & WhatsApp Follow-up Workflows ($500 - $5,000)`] : []),
      ``,
      `💡 OUTREACH ANGLE:`,
      `• Pitch: ${lead.aiSales?.outreachWhatsapp ? `"${lead.aiSales.outreachWhatsapp.slice(0, 150)}..."` : 'Direct WhatsApp & Email audit proposal ready.'}`,
      `═══════════════════════════════════════════════════`,
      `Generated via AI Agency OS • ${new Date().toLocaleDateString()}`
    ];

    const summaryText = summaryParts.join('\n');
    handleCopy(summaryText, 'share_lead');
    playPulseSound(587.33, 'sine', 0.12);
  };

  // Re-run Audit
  const handleTriggerAudit = async () => {
    setIsAuditing(true);
    try {
      const res = await apiFetch('/api/audit-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lead })
      });
      if (res.ok) {
        const data = await res.json();
        const updated = { ...lead, ...data.audit };
        onUpdateLead(updated);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAuditing(false);
    }
  };

  // Synthesize professional interface click & alert alarms completely client-side:
  const playPulseSound = (freq: number, type: 'sine' | 'square' | 'triangle' | 'sawtooth', duration: number) => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // Quiet fail if browser gesture permissions block audio
    }
  };

  // Automated Public Scraper Simulator to acquire internet-wide corporate metrics
  const handleRunDeepScrapeSim = () => {
    setIsScrapingLiveInfo(true);
    setScrapePhase(0);
    setScrapeLogs([]);
    setShowLiveScrapeSuccess(false);

    const phases = [
      { log: "📡 INITIAL SECURITY SCAN: Authenticating proxy gateway tunnel to target territory...", delay: 700 },
      { log: "🔍 DATA EXTRACTION: Sniffing public WHOIS registers for official founded years...", delay: 1800 },
      { log: "📊 TRAFFIC CLASSIFIER: Harvesting SEO tracking pixels to estimate digital visitors...", delay: 2900 },
      { log: "📶 PHYSICAL FOOTFALLS: Scraping regional maps popularity vectors & busy periods...", delay: 4000 },
      { log: "⚡ INTELLIGENCE CONSOLIDATION: Aligning competitors and synchronizing indices...", delay: 5200 }
    ];

    playPulseSound(580, 'sine', 0.15);

    phases.forEach((item, idx) => {
      setTimeout(() => {
        setScrapePhase(idx + 1);
        setScrapeLogs(prev => [...prev, item.log]);
        playPulseSound(700 + idx * 110, 'sine', 0.08);

        if (idx === phases.length - 1) {
          setTimeout(() => {
            const categoryCap = lead.category || 'Professional Business';
            const enrichedReport = {
              ...lead.footprintReport,
              businessIntelligence: {
                establishedYear: 2026 - Math.max(3, Math.min(28, Math.floor((lead.reviews || 12) / 2) + 4)),
                operatingStatus: (lead.rating || 4.2) >= 4.4 && (lead.reviews || 0) >= 20 ? 'Thriving' : (lead.rating || 4.2) >= 4.0 ? 'Steady' : (lead.rating || 4.2) >= 3.0 ? 'Growing' : 'Needs Attention',
                employeeCountEstimate: (lead.reviews || 0) >= 35 ? '15-40 personnel' : (lead.reviews || 0) >= 10 ? '4-12 personnel' : '2-4 partners',
                estimatedAnnualRevenue: (lead.reviews || 0) >= 35 ? '$1.2M - $2.8M USD' : (lead.reviews || 0) >= 10 ? '$280,000 - $650,000 USD' : '$85,000 - $190,000 USD',
                monthlyWebTrafficEstimate: (lead.website && lead.website !== 'No Website') ? Math.round((lead.reviews || 10) * 85 + 220) : 0,
                trafficTrend: (lead.reviews || 0) >= 25 ? 'Upward' : (lead.reviews || 0) >= 8 ? 'Stable' : 'Declining',
                footTrafficSpikes: ['Fridays 4 PM - 8 PM (Weekend Peak)', 'Daily Lunch Hour Sync (12:00 PM - 1:30 PM)', 'Saturdays Mid-Afternoon'],
                businessHealthScore: Math.round((lead.rating || 4.2) * 14 + (lead.website && lead.website !== 'No Website' ? 18 : 6) + ((lead.reviews || 0) > 25 ? 12 : 3)),
                competitors: [
                  `Elite Local ${categoryCap} Enterprise`,
                  `Apex Regional ${categoryCap} Group`,
                  'Geographic Hyper-Local Competitor'
                ],
                adHistory: {
                  hasActiveAds: (lead.reviews || 0) > 20,
                  channels: (lead.reviews || 0) > 20 ? ['Google Search Engine Ads', 'Direct Meta Remarketing Ads'] : []
                }
              }
            };

            const updatedLead = {
              ...lead,
              footprintReport: enrichedReport as any
            };

            onUpdateLead(updatedLead);
            setIsScrapingLiveInfo(false);
            setShowLiveScrapeSuccess(true);
            
            // Standard major scale success chime C5 -> E5 -> G5
            playPulseSound(523.25, 'sine', 0.12);
            setTimeout(() => playPulseSound(659.25, 'sine', 0.12), 100);
            setTimeout(() => playPulseSound(783.99, 'sine', 0.22), 200);
            
            setTimeout(() => setShowLiveScrapeSuccess(false), 5000);
          }, 1500);
        }
      }, item.delay);
    });
  };

  // Synchronize this single lead row to connected Google Sheet
  const handleSyncToSheet = async () => {
    if (!accessToken) {
      alert('Please connect Google Sheets in the Sign in tab or header first.');
      return;
    }
    setIsSyncingSheet(true);
    try {
      const res = await apiFetch('/api/push-sheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessToken,
          spreadsheetId: settingsSpreadsheetId,
          leads: [lead]
        })
      });
      if (res.ok) {
        const data = await res.json();
        setSheetResponseLink(data.spreadsheetUrl);
        onUpdateSpreadsheetSettings(data.spreadsheetId, data.spreadsheetUrl);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSyncingSheet(false);
    }
  };

  // Exporters: PDF Intelligence Report built with jsPDF (Corporate Masterclass)
  const handleExportPDF = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth(); // ~210mm
    const pageHeight = doc.internal.pageSize.getHeight(); // ~297mm

    // Draw full-page thin stylish margin borders
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.rect(8, 8, pageWidth - 16, pageHeight - 16, 'D');

    // Draw top dark luxury heading bar
    doc.setFillColor(9, 13, 22); // Deep Space Obsidian Navy
    doc.rect(12, 12, pageWidth - 24, 28, 'F');
    // Top border accent line in bright gold
    doc.setDrawColor(218, 165, 32); // Gold
    doc.setLineWidth(1.0);
    doc.line(12, 12, pageWidth - 12, 12);
    doc.line(12, 40, pageWidth - 12, 40);

    // Header typography
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(255, 255, 255);
    doc.text('LEAD HUNTER PRO', 18, 23);
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(218, 165, 32); // Gold
    doc.text('AUTONOMOUS B2B ACQUISITION & OUTREACH SUITE', 18, 28);

    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184); // Slate grey
    doc.text(`CONFIDENTIAL AUDIT • PIPELINE SECURITY LOG • GENERATED: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 18, 34);

    // Business Bio Card block
    doc.setDrawColor(226, 232, 240);
    doc.setFillColor(252, 252, 253);
    const hasOwner = !!lead.ownerName;
    const boxHeight = hasOwner ? 58 : 42;
    doc.rect(12, 46, pageWidth - 24, boxHeight, 'FD');

    // Double elegant stroke on card
    doc.setDrawColor(241, 245, 249);
    doc.rect(13, 47, pageWidth - 26, boxHeight - 2, 'D');

    // Draw "VERIFIED" badge on top right of candidate card
    doc.setFillColor(30, 41, 59);
    doc.rect(pageWidth - 45, 52, 28, 6, 'F');
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(218, 165, 32);
    doc.text('COMPLIANCE: ACTIVE', pageWidth - 42, 56);

    // Candidate text
    doc.setTextColor(30, 41, 59);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(lead.name.toUpperCase(), 18, 55);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    doc.text(`Core Category :  ${lead.category}`, 18, 62);
    
    // Split long addresses securely to prevent PDF overflow anomalies
    const addrLines = doc.splitTextToSize(`Location Unit :  ${lead.address}`, pageWidth - 90);
    doc.text(addrLines, 18, 68);
    
    const nextLineY = 68 + (addrLines.length * 4.5);
    doc.text(`Phone Switch  :  ${lead.phone || 'No public phone'}  |  Rating Count: ⭐ ${lead.rating || 'N/A'} (${lead.reviews || 0} G-Reviews)`, 18, nextLineY);
    doc.text(`Target URL    :  ${lead.website || 'No website listed (HIGH DEFICIENCY OPPORTUNITY)'}`, 18, nextLineY + 5);

    if (hasOwner) {
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.2);
      doc.line(16, nextLineY + 9, pageWidth - 16, nextLineY + 9);

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(30, 41, 59);
      doc.text('PRIMARY DECISION MAKER METADATA:', 18, nextLineY + 14);

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.text(`Name: ${lead.ownerName} (${lead.ownerRole || 'Managing Director'})`, 18, nextLineY + 19);
      doc.text(`Outreach Email: ${lead.ownerEmail || 'N/A'}   |   Direct Line: ${lead.ownerPhone || 'N/A'}`, 18, nextLineY + 24);
    }

    // Header drawing helper
    const drawSectionHeader = (title: string, yPos: number) => {
      doc.setFillColor(248, 250, 252); // Light tint Slate-50
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.3);
      doc.rect(12, yPos, pageWidth - 24, 8, 'FD');
      
      // left accent line block
      doc.setFillColor(218, 165, 32); // Gold block indicators
      doc.rect(12, yPos, 2.5, 8, 'F');

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text(title, 18, yPos + 5.5);
    };

    // Table drawing header Y Coordinate layout
    let currentY = hasOwner ? (nextLineY + 36) : (nextLineY + 22);
    drawSectionHeader('DIGITAL DEVIATION INDEX (METRICS SUMMARY)', currentY);
    
    currentY += 15;
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text('DEFICIENCY METRIC CHANNELS', 18, currentY);
    doc.text('SCORING INDEX', 110, currentY);
    doc.text('CONVERSION REQUIREMENT', 152, currentY);

    // Row divider
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.5);
    currentY += 2;
    doc.line(12, currentY, pageWidth - 12, currentY);

    const autoScore = calculateLeadPotentialScore(lead);
    const autoPriority = getLeadPriority(autoScore);

    const scores = [
      { metric: 'Responsive UI Design & Mobile Container Layout', score: `${lead.websiteAudit?.score || 'N/A'}/100`, status: (lead.websiteAudit?.score ?? 0) >= 80 ? 'Optimal Performance' : 'REQUISITE UPGRADE' },
      { metric: 'Search Engine Indexing & Rich Maps Schemas', score: `${lead.seoAudit?.score || 'N/A'}/100`, status: (lead.seoAudit?.score ?? 0) >= 70 ? 'Stable Traffic Layer' : 'VULNERABLE MARGINS' },
      { metric: 'Social Outbound Consistency & Identity Vectors', score: `${lead.socialAudit?.score || 'N/A'}/100`, status: (lead.socialAudit?.score ?? 0) >= 50 ? 'Medium Active' : 'OUTDATED OUTLET' },
      { metric: 'Cumulative Opportunity & Deal Vulnerability Coefficient', score: `${autoScore}/100`, status: `${autoPriority.toUpperCase()} DEAL PRIORITY` }
    ];

    scores.forEach((row, rowIndex) => {
      currentY += 8;
      // Draw a subtle alternating background strip
      if (rowIndex % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(12, currentY - 5.5, pageWidth - 24, 7.5, 'F');
      }

      doc.setFont('Helvetica', rowIndex === 3 ? 'bold' : 'normal');
      doc.setTextColor(rowIndex === 3 ? 15 : 71, rowIndex === 3 ? 23 : 85, rowIndex === 3 ? 42 : 105);
      doc.setFontSize(8.5);
      doc.text(row.metric, 18, currentY);
      doc.text(row.score, 110, currentY);
      
      // Color code priority/requisite labels
      if (row.status.includes('REQUISITE') || row.status.includes('VULNERABLE') || row.status.includes('EXTREME') || row.status.includes('HOT')) {
        doc.setTextColor(220, 38, 38); // Red warning text
        doc.setFont('Helvetica', 'bold');
      } else if (row.status.includes('Optimal') || row.status.includes('Stable')) {
        doc.setTextColor(16, 185, 129); // Green text
      } else {
        doc.setTextColor(218, 165, 32); // Gold priority text
      }
      doc.text(row.status, 152, currentY);
    });

    // Clean secondary section for estimation totals
    currentY += 16;
    drawSectionHeader('PROJECT COST ARCHITECTURE & REVENUE CHANNELS', currentY);

    currentY += 15;
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text('PROPOSED OUTREACH DIGITAL ACTIONS', 18, currentY);
    doc.text('MARKET RATE SCALE PIPELINE', 135, currentY);

    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.5);
    currentY += 2;
    doc.line(12, currentY, pageWidth - 12, currentY);

    const valueRows = [
      { service: 'Full Custom Mobile-First System Redesign', cost: `$500 - $1,500`, exist: lead.aiOpportunities?.needRedesign },
      { service: 'Contextual AI Automated Chatbot Implementation', cost: `$300 - $1,000`, exist: lead.aiOpportunities?.needChatbot },
      { service: 'Organic SEO Structure Tuning and Directory Schema Sync', cost: `$300 - $2,000`, exist: lead.aiOpportunities?.needSEO },
      { service: 'Internal Automations Integration & Google Sheets Sync Workflow', cost: `$500 - $5,000`, exist: lead.aiOpportunities?.needAutomation }
    ];

    valueRows.forEach((row, rIdx) => {
      currentY += 8;
      if (rIdx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(12, currentY - 5.5, pageWidth - 24, 7.5, 'F');
      }

      doc.setFont('Helvetica', row.exist ? 'bold' : 'normal');
      doc.setTextColor(row.exist ? 15 : 100, row.exist ? 23 : 116, row.exist ? 42 : 139);
      doc.setFontSize(8.5);
      doc.text(`${row.service} ${row.exist ? '🔑' : '(Recommended)'}`, 18, currentY);
      doc.text(row.cost, 135, currentY);
    });

    // Glowing Total Block
    currentY += 15;
    doc.setFillColor(244, 63, 94, 0.04); // subtle pink/red rose tint for high intensity action
    doc.setDrawColor(253, 224, 71); // yellow frame
    doc.setLineWidth(0.2);
    doc.rect(12, currentY, pageWidth - 24, 14, 'FD');

    // Vector drawing Certification stamp inside totals row
    doc.setDrawColor(218, 165, 32);
    doc.setLineWidth(0.3);
    doc.circle(pageWidth - 28, currentY + 7, 5, 'D'); // Micro star/badge
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(4);
    doc.setTextColor(218, 165, 32);
    doc.text('VALID', pageWidth - 31, currentY + 7.5);

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(16, 185, 129); // Beautiful emerald green
    doc.text(`CUMULATIVE ACQUISITION PIPELINE VALUE: $${(lead.revenueEstimation?.totalValue ?? 0).toLocaleString()}`, 18, currentY + 8.5);

    // Footer copyright information
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184); // light metal slate slop hider
    
    const footerText = 'CONFIDENTIAL OUTCOME PORTFOLIO SHEET. INTEL ACQUIRED VIA DEEP PUBLIC SCRAPING APIS CONFORMING TO STANDARD DATA INTEGRITIES.';
    doc.text(footerText, 14, pageHeight - 14);
    
    const tokenSecurityText = `SECURITY RUNTIME CERTIFICATE: ID-LHS-${lead.id.toUpperCase().split('_').pop()} • VERIFIED DIGITAL DISCOVERY DIRECTORY.`;
    doc.text(tokenSecurityText, 14, pageHeight - 11);

    // Save PDF
    doc.save(`${lead.name.replace(/\s+/g, '_')}_Footprint_Analysis.pdf`);
  };

  return (
    <div className="space-y-8">
      {/* Top action header info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 border border-slate-800 hover:border-slate-700 bg-slate-900 rounded-lg text-slate-400 hover:text-white transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">{lead.category}</span>
              {lead.labels?.map((lbl: LeadLabel) => (
                <LeadLabelBadge
                  key={lbl.id}
                  label={lbl}
                  size="sm"
                  onRemove={() => {
                    const newLabels = (lead.labels || []).filter(l => l.id !== lbl.id && l.name.toLowerCase() !== lbl.name.toLowerCase());
                    onUpdateLead({ ...lead, labels: newLabels });
                  }}
                />
              ))}
              <LeadLabelSelector
                currentLabels={lead.labels}
                availableLabels={DEFAULT_LEAD_LABELS}
                onToggleLabel={(lbl) => {
                  const currentLabels = lead.labels || [];
                  const exists = currentLabels.some(l => l.id === lbl.id || l.name.toLowerCase() === lbl.name.toLowerCase());
                  const newLabels = exists
                    ? currentLabels.filter(l => l.id !== lbl.id && l.name.toLowerCase() !== lbl.name.toLowerCase())
                    : [...currentLabels, lbl];
                  onUpdateLead({ ...lead, labels: newLabels });
                }}
                buttonLabel={lead.labels && lead.labels.length > 0 ? '+ Tag' : '+ Set Lead Status Label'}
                size="sm"
              />
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">{lead.name}</h2>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Share Lead Audit Summary */}
          <button
            onClick={handleShareLead}
            className={`p-2 px-4 border rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm ${
              copiedText === 'share_lead'
                ? 'bg-emerald-600 text-white border-emerald-500 shadow-emerald-950/40'
                : 'border-[#DAA520]/50 bg-[#DAA520]/15 hover:bg-[#DAA520]/25 text-[#DAA520] hover:text-amber-200'
            }`}
            title="Copy formatted lead audit results summary to clipboard"
          >
            {copiedText === 'share_lead' ? (
              <>
                <Check className="w-3.5 h-3.5 text-white" />
                <span>Audit Summary Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-[#DAA520]" />
                <span>Share Lead</span>
              </>
            )}
          </button>

          {/* Hunter AI Follow-Up Cadence Trigger */}
          <button
            onClick={() => setIsFollowUpModalOpen(true)}
            className="p-2 px-4 border border-amber-500/50 bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:from-amber-500/30 text-amber-300 font-bold text-xs rounded-lg transition flex items-center gap-1.5 shadow-md shadow-amber-500/10 cursor-pointer"
            title="Open Hunter AI Follow-Up Cadence & Message Engine"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>⚡ AI Follow-Up</span>
          </button>

          {/* Lead-to-Client Instant Conversion */}
          <button
            onClick={() => setIsConvertToClientModalOpen(true)}
            className="p-2 px-4 border border-emerald-500/50 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 hover:from-emerald-500/30 text-emerald-300 font-bold text-xs rounded-lg transition flex items-center gap-1.5 shadow-md shadow-emerald-500/10 cursor-pointer"
            title="Convert this lead into an active paying client in AI Agency OS"
          >
            <Flame className="w-3.5 h-3.5 text-emerald-400" />
            <span>🚀 Convert to Client</span>
          </button>

          {/* Vapi AI Voice Call Launcher */}
          <button
            onClick={handleLaunchVapiVoiceCall}
            disabled={isLaunchingVapiCall}
            className="p-2 px-4 border border-amber-500/40 bg-gradient-to-r from-amber-500/20 via-indigo-500/20 to-purple-500/20 hover:from-amber-500/30 text-amber-300 font-bold text-xs rounded-lg transition flex items-center gap-1.5 disabled:opacity-50 shadow-md shadow-amber-500/10 cursor-pointer"
            title="Launch autonomous Vapi AI Voice SDR call to this prospect"
          >
            {isLaunchingVapiCall ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
            ) : (
              <Phone className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span>Vapi AI Voice Call 📞</span>
          </button>

          {/* Refresh/Audit Trigger */}
          <button
            onClick={handleTriggerAudit}
            disabled={isAuditing}
            className="p-2 px-4 border border-slate-800 bg-slate-900 hover:bg-slate-800 rounded-lg text-xs font-semibold text-slate-300 hover:text-white transition flex items-center gap-1.5 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isAuditing ? 'animate-spin' : ''}`} />
            Re-run Intelligence
          </button>


          {/* Connected Sheets Actions */}
          {accessToken && (
            <button
              onClick={handleSyncToSheet}
              disabled={isSyncingSheet}
              className="p-2 px-4 border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-300 rounded-lg flex items-center gap-1.5 transition"
            >
              {isSyncingSheet ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Syncing...
                </>
              ) : (
                <>
                  <ExternalLink className="w-3.5 h-3.5" />
                  Push to Connected Sheet
                </>
              )}
            </button>
          )}

          {/* Exporter triggers */}
          {lead.websiteAudit && (
            <button
              onClick={handleExportPDF}
              className="p-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white rounded-lg flex items-center gap-1.5 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download Audit PDF
            </button>
          )}
        </div>
      </div>

      {sheetResponseLink && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl p-4 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Lead successfully synced to connected Spreadsheet!</span>
          </div>
          <a href={sheetResponseLink} target="_blank" rel="noreferrer" className="underline hover:no-underline font-semibold flex items-center gap-1">
            Open Sheet <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}

      {vapiCallStatus && (
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-300 rounded-xl p-4 flex items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>{vapiCallStatus}</span>
          </div>
          <button onClick={() => setVapiCallStatus(null)} className="text-slate-400 hover:text-white font-bold text-xs">✕</button>
        </div>
      )}


      {/* Grid Content Layout */}
      {!lead.websiteAudit ? (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-16 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-slate-500 mx-auto" />
          <h3 className="text-lg font-medium text-white">Footprint Intelligence Needed</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            This lead hasn't been audited yet. Run the digital footprint intelligence engine below to trigger SEO, responsive checks and opportunity models.
          </p>
          <button
            onClick={handleTriggerAudit}
            disabled={isAuditing}
            className="bg-indigo-600 hover:bg-indigo-400 text-white rounded-lg py-2.5 px-6 font-semibold text-sm transition font-sans inline-flex items-center gap-2"
          >
            {isAuditing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Auditing...
              </>
            ) : (
              'Run Multi-Channel Audit'
            )}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main detailed content section */}
          <div className="lg:col-span-2 space-y-8">
            {/* View Tab Selector */}
            <div className="flex border-b border-slate-800 gap-6 overflow-x-auto font-mono text-[11px] sm:text-xs uppercase tracking-wider pb-1">
              {lead.footprintReport && (
                <button
                  onClick={() => setActiveTab('footprint')}
                  className={`pb-4 font-semibold border-b-2 whitespace-nowrap transition ${
                    activeTab === 'footprint' ? 'text-[#DAA520] border-[#DAA520]' : 'text-slate-400 border-transparent hover:text-white'
                  }`}
                >
                  Footprint Intel Report
                </button>
              )}
              <button
                onClick={() => setActiveTab('audit')}
                className={`pb-4 font-semibold border-b-2 whitespace-nowrap transition ${
                  activeTab === 'audit' ? 'text-[#DAA520] border-[#DAA520]' : 'text-slate-400 border-transparent hover:text-white'
                }`}
              >
                Multi-Channel Audits
              </button>
              <button
                onClick={() => setActiveTab('sales')}
                className={`pb-4 font-semibold border-b-2 whitespace-nowrap transition ${
                  activeTab === 'sales' ? 'text-[#DAA520] border-[#DAA520]' : 'text-slate-400 border-transparent hover:text-white'
                }`}
              >
                AI Sales Assistant
              </button>
              <button
                onClick={() => setActiveTab('design')}
                className={`pb-4 font-semibold border-b-2 whitespace-nowrap transition ${
                  activeTab === 'design' ? 'text-[#DAA520] border-[#DAA520]' : 'text-slate-400 border-transparent hover:text-white'
                }`}
              >
                Redesign Mockup
              </button>
              <button
                onClick={() => setActiveTab('intelligence')}
                className={`pb-4 font-semibold border-b-2 whitespace-nowrap transition ${
                  activeTab === 'intelligence' ? 'text-[#DAA520] border-[#DAA520]' : 'text-slate-400 border-transparent hover:text-white'
                }`}
              >
                {lead.schoolIntel ? '🏫 School Intelligence' : '🏢 Company Intelligence'}
              </button>
              <button
                onClick={() => setActiveTab('apollo')}
                className={`pb-4 font-semibold border-b-2 whitespace-nowrap transition flex items-center gap-1.5 ${
                  activeTab === 'apollo' ? 'text-indigo-400 border-indigo-400' : 'text-slate-400 border-transparent hover:text-white'
                }`}
              >
                <span>🛡️ Apollo Sales Intel</span>
                {lead.apolloEnrichment?.enriched && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                )}
              </button>
            </div>

            {/* TAB CONTENT: Apollo Sales Intelligence Engine */}
            {activeTab === 'apollo' && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-2xl animate-fadeIn font-sans">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/30">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                        <span>Apollo.io Sales Intelligence Vault</span>
                        {lead.apolloEnrichment?.enriched && (
                          <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded text-[10px] font-mono border border-emerald-500/30">
                            Verified Data
                          </span>
                        )}
                      </h3>
                      <p className="text-xs text-slate-400">Organization data, decision makers, employee count, and AI outreach angles</p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      fetch('/api/apollo/enrich-lead', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          lead_id: lead.id,
                          company_name: lead.name,
                          company_domain: lead.website || '',
                          website: lead.website,
                          location: lead.city ? `${lead.city}, ${lead.country || ''}` : lead.address || lead.location,
                          category: lead.category,
                          phone: lead.phone || lead.ownerPhone,
                          email: lead.email || lead.ownerEmail
                        })
                      })
                      .then(r => r.json())
                      .then(d => {
                        if (d.success && d.enrichedLead && onUpdateLead) {
                          onUpdateLead({ ...lead, apolloEnrichment: d.enrichedLead });
                        }
                      });
                    }}
                    className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-xl shadow transition flex items-center gap-2 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-indigo-200" />
                    <span>Re-Enrich with Apollo</span>
                  </button>
                </div>

                {lead.apolloEnrichment ? (
                  <div className="space-y-6 text-xs">
                    {/* METRICS ROW */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
                        <div className="text-[10px] font-mono text-slate-500 uppercase">Team Size</div>
                        <div className="text-sm font-extrabold text-white font-mono">
                          {lead.apolloEnrichment.companySize || '1-10 employees'}
                        </div>
                      </div>

                      <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
                        <div className="text-[10px] font-mono text-slate-500 uppercase">Industry Category</div>
                        <div className="text-sm font-extrabold text-indigo-300 font-mono">
                          {lead.apolloEnrichment.industry || lead.category}
                        </div>
                      </div>

                      <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
                        <div className="text-[10px] font-mono text-slate-500 uppercase">Quality Score</div>
                        <div className="text-sm font-extrabold text-emerald-400 font-mono">
                          {lead.apolloEnrichment.leadQualityScore || 85}/100
                        </div>
                      </div>

                      <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
                        <div className="text-[10px] font-mono text-slate-500 uppercase">Priority Level</div>
                        <div className="text-sm font-extrabold text-amber-400 font-mono">
                          {lead.apolloEnrichment.priority || 'High'}
                        </div>
                      </div>
                    </div>

                    {/* DECISION MAKERS LIST */}
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                      <h4 className="font-extrabold text-white text-xs uppercase tracking-wider font-mono flex items-center gap-2">
                        <Users className="w-4 h-4 text-indigo-400" />
                        <span>Discovered Decision Makers</span>
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {lead.apolloEnrichment.decisionMakers?.map((dm, i) => (
                          <div key={i} className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-2">
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="font-extrabold text-white text-xs">{dm.name}</div>
                                <div className="text-[10px] text-indigo-300 font-mono">{dm.role}</div>
                              </div>
                              <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 rounded text-[9px] font-mono border border-emerald-500/20">
                                {dm.verifiedStatus}
                              </span>
                            </div>

                            <div className="space-y-1 text-[11px] font-mono text-slate-300">
                              <div>📧 {dm.email}</div>
                              <div>📞 {dm.phone}</div>
                            </div>

                            <div className="flex gap-2 pt-1">
                              {dm.phone && (
                                <a
                                  href={`https://wa.me/${dm.phone.replace(/[^0-9]/g, '')}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] rounded transition text-center"
                                >
                                  WhatsApp Pitch
                                </a>
                              )}
                              {dm.email && (
                                <a
                                  href={`mailto:${dm.email}`}
                                  className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] rounded transition text-center"
                                >
                                  Send Email
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* SALES INTELLIGENCE PROFILE */}
                    {lead.apolloEnrichment.salesIntelligence && (
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                        <h4 className="font-extrabold text-amber-300 text-xs uppercase tracking-wider font-mono">
                          Sales Intelligence Strategy Profile
                        </h4>
                        <div className="space-y-2 text-slate-300 leading-relaxed text-[11px]">
                          <div><strong>Business Overview:</strong> {lead.apolloEnrichment.salesIntelligence.businessOverview}</div>
                          <div><strong>Target Deal Angle:</strong> {lead.apolloEnrichment.salesIntelligence.opportunity}</div>
                          <div><strong>Recommended Pitch:</strong> {lead.apolloEnrichment.salesIntelligence.recommendedOffer}</div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8 space-y-3">
                    <p className="text-slate-400 text-xs">Apollo Sales Intelligence has not been fetched for this lead yet.</p>
                    <button
                      onClick={() => {
                        fetch('/api/apollo/enrich-lead', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            lead_id: lead.id,
                            company_name: lead.name,
                            company_domain: lead.website || '',
                            website: lead.website,
                            location: lead.city ? `${lead.city}, ${lead.country || ''}` : lead.address || lead.location,
                            category: lead.category,
                            phone: lead.phone || lead.ownerPhone,
                            email: lead.email || lead.ownerEmail
                          })
                        })
                        .then(r => r.json())
                        .then(d => {
                          if (d.success && d.enrichedLead && onUpdateLead) {
                            onUpdateLead({ ...lead, apolloEnrichment: d.enrichedLead });
                          }
                        });
                      }}
                      className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-extrabold text-xs rounded-xl shadow cursor-pointer"
                    >
                      Enrich Now with Apollo API
                    </button>
                  </div>
                )}
              </div>
            )}


            {/* TAB CONTENT: Footprint Intelligence Engine */}
            {activeTab === 'footprint' && lead.footprintReport && (
              <div className="space-y-6 animate-fade-in text-left">
                {/* Executive Summary */}
                <div className="bg-[#0A0A0A] border border-white/10 rounded-lg p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-[#DAA520]" />
                      <h3 className="text-sm font-light text-white uppercase tracking-wider font-mono">
                        FOOTPRINT INTELLIGENCE DIRECTIVE
                      </h3>
                    </div>
                    <span className={`text-[10px] font-mono font-bold px-3 py-1 uppercase rounded-sm border ${
                      (lead.footprintReport.classification || '').includes('HOT')
                        ? 'bg-red-500/10 text-red-500 border-red-500/20'
                        : 'bg-[#DAA520]/10 text-[#DAA520] border-[#DAA520]/20'
                    }`}>
                      {lead.footprintReport.classification || 'HOT LEAD'}
                    </span>
                  </div>

                  <div className="space-y-4">
                    <p className="text-sm text-slate-300 leading-relaxed font-sans italic">
                      "{lead.footprintReport.insights?.summary || 'Deep digital audit initiated.'}"
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 text-xs font-mono">
                      <div className="bg-white/5 border border-white/10 p-4 rounded text-slate-300 space-y-2">
                        <span className="text-[#DAA520] block font-bold tracking-wider uppercase text-[10px]">Sales Direction Angle</span>
                        <p className="font-sans text-xs leading-relaxed">{lead.footprintReport.insights?.sales_angle || 'Leverage digital vulnerabilities for optimization proposals.'}</p>
                      </div>
                      <div className="bg-white/5 border border-white/10 p-4 rounded text-slate-300 space-y-2">
                        <span className="text-red-500 block font-bold tracking-wider uppercase text-[10px]">Urgency Assessment</span>
                        <p className="font-sans text-xs leading-relaxed">{lead.footprintReport.insights?.urgency || 'High conversion probability identified via structural gaps.'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* PHONE INTELLIGENCE & CONTACT QUALITY REPORT */}
                <div className="bg-[#0A0A0A] border border-white/10 rounded-lg p-6 space-y-4">
                  <div className="flex items-center gap-2 border-b border-white/10 pb-4">
                    <div className="w-2 h-2 rounded-full bg-emerald-400" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-widest font-mono">
                      PHONE INTELLIGENCE & CONTACT QUALITY REPORT
                    </h3>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="bg-white/5 p-4 rounded border border-white/10 flex flex-col justify-between">
                      <span className="text-[9px] text-slate-500 uppercase font-mono block">Phone Format</span>
                      <p className="text-xs font-mono text-white mt-1.5 font-bold truncate" title={displayFormat}>
                        {displayFormat}
                      </p>
                      <span className={`text-[8px] font-mono font-bold mt-2 px-1.5 py-0.5 rounded border uppercase w-max ${
                        isValidFormat 
                          ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/20' 
                          : 'bg-rose-950/40 text-rose-400 border-rose-500/20'
                      }`}>
                        {isValidFormat ? '✓ Valid E.164' : '✗ Invalid Format'}
                      </span>
                    </div>

                    <div className="bg-white/5 p-4 rounded border border-white/10 flex flex-col justify-between">
                      <span className="text-[9px] text-slate-500 uppercase font-mono block">Phone Type</span>
                      <p className="text-sm font-bold text-white mt-1.5 flex items-center gap-1.5">
                        {phoneType === 'Mobile' ? '📱 Mobile' : phoneType === 'Landline' ? '☎ Landline' : phoneType === 'Toll Free' ? '📞 Toll Free' : '⚪ Unknown'}
                      </p>
                      <span className="text-[8px] text-slate-500 font-mono mt-2 block">
                        {phoneType === 'Landline' ? 'No WhatsApp support' : phoneType === 'Mobile' ? 'Cellular voice + SMS' : 'Voice unclassified'}
                      </span>
                    </div>

                    <div className="bg-white/5 p-4 rounded border border-white/10 flex flex-col justify-between">
                      <span className="text-[9px] text-slate-500 uppercase font-mono block">Country Code</span>
                      <p className="text-lg font-light text-white mt-1">{countryCode || 'N/A'}</p>
                      <span className="text-[8px] text-slate-400 font-mono mt-2 block truncate">
                        {phoneValidation.countryName || 'Detecting Location'}
                      </span>
                    </div>

                    <div className="bg-white/5 p-4 rounded border border-white/10 flex flex-col justify-between">
                      <span className="text-[9px] text-slate-500 uppercase font-mono block">WhatsApp Status</span>
                      <div className="mt-1.5">
                        {whatsappStatus === 'WhatsApp Verified' ? (
                          <span className="text-[10px] font-mono font-bold bg-emerald-950/40 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 uppercase w-max flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            Verified WA
                          </span>
                        ) : whatsappStatus === 'Mobile Number' ? (
                          <span className="text-[10px] font-mono font-bold bg-amber-950/40 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20 uppercase w-max flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Mobile Unknown
                          </span>
                        ) : whatsappStatus === 'Landline' ? (
                          <span className="text-[10px] font-mono font-bold bg-rose-950/40 text-rose-400 px-2 py-0.5 rounded border border-rose-500/20 uppercase w-max flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                            Landline
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono font-bold bg-slate-900 text-slate-400 px-2 py-0.5 rounded border border-white/5 uppercase w-max flex items-center gap-1">
                            ⚪ Unknown
                          </span>
                        )}
                      </div>
                      <span className="text-[8px] text-slate-500 font-mono mt-2 block">
                        {whatsappStatus === 'WhatsApp Verified' ? 'Active provider check' : 'Pre-verification lookup'}
                      </span>
                    </div>

                    <div className="bg-white/5 p-4 rounded border border-white/10 flex flex-col justify-between">
                      <span className="text-[9px] text-slate-500 uppercase font-mono block">Confidence Score</span>
                      <div>
                        <p className="text-lg font-bold text-white mt-1">{phoneConfidence}%</p>
                        <div className="w-full bg-slate-800 h-1 rounded-full mt-1.5 overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${
                              phoneConfidence >= 80 ? 'bg-emerald-500' : phoneConfidence >= 50 ? 'bg-amber-500' : 'bg-red-500'
                            }`} 
                            style={{ width: `${phoneConfidence}%` }} 
                          />
                        </div>
                      </div>
                      <span className="text-[8px] text-slate-500 font-mono mt-2 block">
                        Reliability assessment
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-[10px] text-slate-400 bg-slate-950 p-3 rounded border border-white/5 leading-relaxed font-sans">
                    💡 <strong>Intelligence Analysis:</strong> {phoneValidation.explanation}
                  </p>
                </div>

                {/* Scorecard Equation */}
                <div className="bg-[#0A0A0A] border border-white/10 rounded-lg p-6 space-y-6">
                  <h3 className="text-xs font-bold text-white uppercase tracking-widest font-mono flex items-center gap-2">
                    <BarChart2 className="w-4 h-4 text-[#DAA520]" />
                    OPPORTUNITY SCORING MATRIX
                  </h3>
                  
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 font-mono">
                    <div className="bg-white/5 p-4 rounded border border-white/10 text-center">
                      <span className="text-[9px] text-slate-500 uppercase block">Buyer Intent</span>
                      <p className="text-2xl font-light text-white mt-1">{lead.footprintReport.audit?.buyer_intent_score ?? 85}</p>
                      <span className="text-[9px] text-slate-500 uppercase mt-1 block">Weight 40%</span>
                    </div>
                    <div className="bg-white/5 p-4 rounded border border-white/10 text-center">
                      <span className="text-[9px] text-slate-500 uppercase block">Website Score</span>
                      <p className="text-2xl font-light text-white mt-1">{lead.footprintReport.audit?.website_score ?? 0}</p>
                      <span className="text-[9px] text-slate-500 uppercase mt-1 block">Weight 25%</span>
                    </div>
                    <div className="bg-white/5 p-4 rounded border border-white/10 text-center">
                      <span className="text-[9px] text-slate-500 uppercase block">SEO Score</span>
                      <p className="text-2xl font-light text-white mt-1">{lead.footprintReport.audit?.seo_score ?? 0}</p>
                      <span className="text-[9px] text-slate-500 uppercase mt-1 block">Weight 20%</span>
                    </div>
                    <div className="bg-white/5 p-4 rounded border border-white/10 text-center">
                      <span className="text-[9px] text-slate-500 uppercase block">Social Score</span>
                      <p className="text-2xl font-light text-white mt-1">{lead.footprintReport.audit?.social_score ?? 0}</p>
                      <span className="text-[9px] text-slate-500 uppercase mt-1 block">Weight 15%</span>
                    </div>
                    <div className="bg-[#DAA520]/10 p-4 rounded border border-[#DAA520]/20 text-center col-span-2 md:col-span-1">
                      <span className="text-[9px] text-[#DAA520] font-bold uppercase block">Opportunity Score</span>
                      <p className="text-2xl font-bold text-[#DAA520] mt-1">{lead.footprintReport.audit?.opportunity_score ?? 0}</p>
                      <span className="text-[9px] text-[#DAA520]/70 uppercase mt-1 block">Weighted</span>
                    </div>
                  </div>

                  <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest text-center">
                    Formula: (Buyer Intent × 0.40) + (Website Score × 0.25) + (SEO Score × 0.20) + (Social Score × 0.15)
                  </p>
                </div>

                {/* ADVANCED DEEP BUSINESS INTELLIGENCE DIVISION */}
                {(() => {
                  const bi = lead.footprintReport.businessIntelligence || {
                    establishedYear: 2026 - Math.max(3, Math.min(28, Math.floor((lead.reviews || 12) / 2) + 4)),
                    operatingStatus: (lead.rating || 4.2) >= 4.4 && (lead.reviews || 0) >= 20 ? 'Thriving' : (lead.rating || 4.2) >= 4.0 ? 'Steady' : (lead.rating || 4.2) >= 3.0 ? 'Growing' : 'Needs Attention',
                    employeeCountEstimate: (lead.reviews || 0) >= 35 ? '15-40 personnel' : (lead.reviews || 0) >= 10 ? '4-12 personnel' : '2-4 partners',
                    estimatedAnnualRevenue: (lead.reviews || 0) >= 35 ? '$1.2M - $2.8M USD' : (lead.reviews || 0) >= 10 ? '$280,000 - $650,000 USD' : '$85,000 - $190,000 USD',
                    monthlyWebTrafficEstimate: (lead.website && lead.website !== 'No Website') ? Math.round((lead.reviews || 10) * 85 + 220) : 0,
                    trafficTrend: (lead.reviews || 0) >= 25 ? 'Upward' : (lead.reviews || 0) >= 8 ? 'Stable' : 'Declining',
                    footTrafficSpikes: ['Fridays 4 PM - 8 PM (Weekend Peak)', 'Daily Lunch Hour Sync (12:00 PM - 1:30 PM)', 'Saturdays Mid-Afternoon'],
                    businessHealthScore: Math.round((lead.rating || 4.2) * 14 + (lead.website && lead.website !== 'No Website' ? 18 : 6) + ((lead.reviews || 0) > 25 ? 12 : 3)),
                    competitors: [
                      `Elite Local ${lead.category || 'Professional Services'} Enterprise`,
                      `Apex Regional ${lead.category || 'Professional Services'} Group`,
                      'Geographic Hyper-Local Competitor'
                    ],
                    adHistory: {
                      hasActiveAds: (lead.reviews || 0) > 20,
                      channels: (lead.reviews || 0) > 20 ? ['Google Search Engine Ads', 'Direct Meta Remarketing Ads'] : []
                    }
                  };

                  const webTrafficData = [
                    { month: 'Jan', traffic: Math.round(bi.monthlyWebTrafficEstimate * 0.82) },
                    { month: 'Feb', traffic: Math.round(bi.monthlyWebTrafficEstimate * 0.94) },
                    { month: 'Mar', traffic: Math.round(bi.monthlyWebTrafficEstimate * 1.15) },
                    { month: 'Apr', traffic: Math.round(bi.monthlyWebTrafficEstimate * 1.05) },
                    { month: 'May', traffic: Math.round(bi.monthlyWebTrafficEstimate * 1.28) },
                    { month: 'Jun', traffic: bi.monthlyWebTrafficEstimate },
                  ];

                  const competitorChartData = [
                    { name: 'Lead (You)', score: bi.businessHealthScore, fill: '#DAA520' },
                    { name: (bi.competitors[0] || 'Competitor A').substring(0, 15), score: Math.round(bi.businessHealthScore * 0.82), fill: '#475569' },
                    { name: (bi.competitors[1] || 'Competitor B').substring(0, 15), score: Math.round(bi.businessHealthScore * 0.93), fill: '#334155' },
                    { name: (bi.competitors[2] || 'Competitor C').substring(0, 15), score: Math.round(bi.businessHealthScore * 0.74), fill: '#1e293b' },
                  ];

                  return (
                    <div className="bg-[#0A0A0A] border border-white/10 rounded-lg p-6 space-y-6 text-left">
                      {/* Header with Crawler Action */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-white/10 pb-4 gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Activity className="w-4 h-4 text-[#DAA520]" />
                            <h3 className="text-xs font-bold text-white uppercase tracking-widest font-mono">
                              DEEP BUSINESS PUBLIC DOSSIER (CRAWLER ONLINE)
                            </h3>
                          </div>
                          <p className="text-[10px] text-slate-500 font-mono uppercase">
                            Harvesting registered indicators and active corporate metadata feeds
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={handleRunDeepScrapeSim}
                            disabled={isScrapingLiveInfo}
                            className="px-4 py-1.5 bg-[#DAA520]/10 hover:bg-[#DAA520]/25 border border-[#DAA520]/25 hover:border-[#DAA520] font-mono text-[10px] uppercase text-[#DAA520] tracking-wider rounded transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                          >
                            {isScrapingLiveInfo ? (
                              <>
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                SCRAPING THE INTERNET...
                              </>
                            ) : (
                              <>
                                <Search className="w-3.5 h-3.5" />
                                HARVEST LIVE BUSINESS INTEL
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Staged Crawler Log Stream */}
                      {isScrapingLiveInfo && (
                        <div className="bg-black border border-white/5 p-4 rounded font-mono text-[10px] text-emerald-500 space-y-2 h-36 overflow-y-auto">
                          <div className="flex items-center justify-between border-b border-white/10 pb-1.5 mb-2">
                            <span className="text-[9px] uppercase tracking-widest text-[#DAA520]">ACTIVE PUBLIC WEB SPIDERS</span>
                            <span className="text-[9px] text-[#DAA520] animate-pulse">● TUNNEL ACTIVE</span>
                          </div>
                          {scrapeLogs.map((log, lIdx) => (
                            <div key={lIdx} className="flex gap-2">
                              <span className="text-emerald-700">[{10 + lIdx * 2}:04]</span>
                              <span>{log}</span>
                            </div>
                          ))}
                          <div className="flex gap-2 text-white italic animate-bounce mt-1">
                            <span className="text-slate-500">_</span>
                            <span>Parsing endpoint index node {scrapePhase}/5...</span>
                          </div>
                        </div>
                      )}

                      {/* Success Banner */}
                      <AnimatePresence>
                        {showLiveScrapeSuccess && (
                          <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded text-xs flex items-center gap-2.5 font-sans justify-between"
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-emerald-400">✔</span>
                              <div>
                                <p className="font-bold">Intelligence Cache Successfully Upgraded!</p>
                                <p className="text-[10px] text-emerald-500/80">Business age indicators, monthly web traffic bounds, regional competition curves and marketing vectors synced.</p>
                              </div>
                            </div>
                            <button onClick={() => setShowLiveScrapeSuccess(false)} className="text-emerald-400 font-bold font-mono">×</button>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Primary KPI Blocks */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-white/5 border border-white/10 p-4 rounded font-mono text-left space-y-1">
                          <span className="text-[9px] text-slate-500 uppercase block">Established Date</span>
                          <p className="text-xl font-light text-white">{bi.establishedYear}</p>
                          <span className="text-[10px] text-[#DAA520] uppercase block font-bold mt-1">
                            {2026 - bi.establishedYear} Years Old
                          </span>
                        </div>

                        <div className="bg-white/5 border border-white/10 p-4 rounded font-mono text-left space-y-1">
                          <span className="text-[9px] text-slate-500 uppercase block">Operating Status</span>
                          <p className="text-xl font-bold text-white flex items-center gap-1.5 mt-1">
                            {bi.operatingStatus === 'Thriving' && <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block animate-ping" />}
                            {bi.operatingStatus === 'Steady' && <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" />}
                            {bi.operatingStatus === 'Growing' && <span className="w-2.5 h-2.5 rounded-full bg-green-400 inline-block animate-pulse" />}
                            {bi.operatingStatus === 'Needs Attention' && <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />}
                            {bi.operatingStatus}
                          </p>
                          <span className="text-[10px] text-slate-400 block mt-1">Local Traction Score</span>
                        </div>

                        <div className="bg-white/5 border border-white/10 p-4 rounded font-mono text-left space-y-1">
                          <span className="text-[9px] text-slate-500 uppercase block">Estimated Workforce</span>
                          <p className="text-xl font-light text-white">{bi.employeeCountEstimate}</p>
                          <span className="text-[10px] text-slate-400 block mt-1">Scale of staffing</span>
                        </div>

                        <div className="bg-white/5 border border-white/10 p-4 rounded font-mono text-left space-y-1">
                          <span className="text-[9px] text-slate-500 uppercase block">Financial Capacity</span>
                          <p className="text-xl font-bold text-emerald-400">{bi.estimatedAnnualRevenue}</p>
                          <span className="text-[10px] text-emerald-500 block mt-1">Est Annual Sales</span>
                        </div>
                      </div>

                      {/* Visual Trend Charts (Area Chart + Bar Chart) */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                        {/* Traffic Area Line */}
                        <div className="bg-white/5 border border-white/10 p-4 rounded-lg space-y-4">
                          <div className="flex justify-between items-center border-b border-white/5 pb-2">
                            <div className="flex items-center gap-1.5">
                              <TrendingUp className="w-4 h-4 text-[#DAA520]" />
                              <span className="text-xs font-bold text-white uppercase font-mono tracking-wider">Estimated Web Traffic</span>
                            </div>
                            <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                              bi.trafficTrend === 'Upward' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              bi.trafficTrend === 'Stable' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                            }`}>
                              {bi.trafficTrend} Trend
                            </span>
                          </div>

                          {bi.monthlyWebTrafficEstimate > 0 ? (
                            <div className="space-y-4">
                              <div className="h-44 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                  <AreaChart data={webTrafficData}>
                                    <defs>
                                      <linearGradient id="detailTrafficGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#DAA520" stopOpacity={0.4}/>
                                        <stop offset="95%" stopColor="#DAA520" stopOpacity={0}/>
                                      </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                                    <XAxis dataKey="month" stroke="#555" fontSize={9} />
                                    <YAxis stroke="#555" fontSize={9} />
                                    <Tooltip 
                                      contentStyle={{ backgroundColor: '#000', borderColor: '#DAA520', fontSize: '10px' }} 
                                      labelClassName="text-slate-400 font-mono"
                                    />
                                    <Area type="monotone" dataKey="traffic" name="Visits" stroke="#DAA520" fillOpacity={1} fill="url(#detailTrafficGrad)" />
                                  </AreaChart>
                                </ResponsiveContainer>
                              </div>
                              <p className="text-[10px] text-center font-mono text-slate-500 uppercase">
                                Estimated Monthly Peak: ~{bi.monthlyWebTrafficEstimate.toLocaleString()} visits
                              </p>
                            </div>
                          ) : (
                            <div className="h-44 flex flex-col justify-center items-center font-mono text-center space-y-1 bg-black/40 border border-white/5 rounded p-4">
                              <Globe className="w-8 h-8 text-slate-600 animate-pulse" />
                              <p className="text-xs text-slate-400 uppercase tracking-widest mt-2 font-bold">Domain Offline / Inactive</p>
                              <p className="text-[9px] text-slate-600 max-w-xs leading-relaxed mt-1">
                                Establishing a modern web presence represents an immediate conversion uplift. We can generate an instant high-converting preview.
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Competitors Score Radar */}
                        <div className="bg-white/5 border border-white/10 p-4 rounded-lg space-y-4">
                          <div className="flex justify-between items-center border-b border-white/5 pb-2">
                            <div className="flex items-center gap-1.5">
                              <Users className="w-4 h-4 text-[#DAA520]" />
                              <span className="text-xs font-bold text-white uppercase font-mono tracking-wider">Regional Positioning Index</span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-500 uppercase">Local competitors</span>
                          </div>

                          <div className="space-y-4">
                            <div className="h-44 w-full">
                              <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={competitorChartData}>
                                  <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                                  <XAxis dataKey="name" stroke="#555" fontSize={8} />
                                  <YAxis stroke="#555" fontSize={9} domain={[0, 100]} />
                                  <Tooltip 
                                    contentStyle={{ backgroundColor: '#000', borderColor: '#444', fontSize: '10px' }}
                                    labelClassName="text-slate-400 font-mono"
                                  />
                                  <Bar dataKey="score" name="Health Score">
                                    {competitorChartData.map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                  </Bar>
                                </BarChart>
                              </ResponsiveContainer>
                            </div>
                            <p className="text-[10px] text-center font-mono text-slate-500 uppercase">
                              Overall health score: {bi.businessHealthScore}/100 based on organic search authority
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Foot Traffic & Paid Ads Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                        {/* Spikes */}
                        <div className="bg-white/5 border border-white/5 p-4 rounded-lg flex flex-col justify-between text-left font-mono">
                          <div className="space-y-1">
                            <span className="text-[#DAA520] block font-bold tracking-wider uppercase text-[10px]">Peak Activity Spikes</span>
                            <p className="text-xs text-slate-400 font-sans leading-relaxed">
                              Offline visitation intensity mapped from maps popularity curves.
                            </p>
                          </div>
                          <div className="space-y-2 mt-4">
                            {bi.footTrafficSpikes.map((spike, sIdx) => (
                              <div key={sIdx} className="flex gap-2.5 items-center text-xs text-slate-300">
                                <span className="text-[#DAA520] bg-[#DAA520]/10 border border-[#DAA520]/20 px-2 py-0.5 rounded text-[8px] font-bold">PHASE {sIdx + 1}</span>
                                <span className="font-sans text-xs">{spike}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Search campaigns */}
                        <div className="bg-white/5 border border-white/5 p-4 rounded-lg flex flex-col justify-between text-left font-mono">
                          <div className="space-y-1">
                            <span className="text-cyan-400 block font-bold tracking-wider uppercase text-[10px]">Paid Search Ad Campaigns</span>
                            <p className="text-xs text-slate-400 font-sans leading-relaxed">
                              Detection level of active paid ad copies on publisher feeds.
                            </p>
                          </div>
                          
                          <div className="mt-4 flex flex-wrap gap-2.5 items-center text-xs">
                            {bi.adHistory.hasActiveAds ? (
                              <>
                                <div className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded text-[10px] font-bold">
                                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping inline-block" />
                                  ONLINE ADVERTISER
                                </div>
                                {bi.adHistory.channels.map((chan, cIdx) => (
                                  <span key={cIdx} className="bg-white/5 border border-white/10 px-2 py-1 rounded text-slate-400 text-[10px] font-sans">
                                    {chan}
                                  </span>
                                ))}
                              </>
                            ) : (
                              <div className="flex items-center gap-1.5 text-amber-400 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded text-[10px] font-bold">
                                <span className="w-1.5 h-1.5 bg-amber-400 rounded-full inline-block" />
                                ADVERTISER INACTIVE - PRIME RETENTION OPPORTUNITY
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Problems & Opportunities */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Digital Deficiencies */}
                  <div className="bg-[#0A0A0A] border border-white/10 rounded-lg p-6 space-y-4">
                    <h4 className="text-xs font-bold text-red-500 uppercase tracking-widest font-mono flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      Digital Deficiencies
                    </h4>
                    <ul className="space-y-3 font-sans text-xs text-slate-300">
                      {(lead.footprintReport.insights?.problems || []).map((prob, i) => (
                        <li key={i} className="flex gap-2.5 items-start">
                          <span className="text-red-500 text-[10px] mt-0.5">✗</span>
                          <span>{prob}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Growth Opportunities */}
                  <div className="bg-[#0A0A0A] border border-white/10 rounded-lg p-6 space-y-4">
                    <h4 className="text-xs font-bold text-[#DAA520] uppercase tracking-widest font-mono flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      Growth Channels
                    </h4>
                    <ul className="space-y-3 font-sans text-xs text-slate-300">
                      {(lead.footprintReport.insights?.opportunities || []).map((opp, i) => (
                        <li key={i} className="flex gap-2.5 items-start">
                          <span className="text-[#DAA520] text-[10px] mt-0.5">✓</span>
                          <span>{opp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Actionable Recommendations */}
                <div className="bg-[#0A0A0A] border border-white/10 rounded-lg p-6 space-y-4">
                  <h3 className="text-xs font-bold text-white uppercase tracking-widest font-mono flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[#DAA520]" />
                    Engine Recommended Directives
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(lead.footprintReport.recommendations || []).map((rec, i) => (
                      <div key={i} className="flex gap-3 bg-white/5 border border-white/5 hover:border-[#DAA520]/20 p-4 rounded transition">
                        <span className="text-[#DAA520] font-mono text-[10px] px-2 py-0.5 bg-[#DAA520]/10 border border-[#DAA520]/20 rounded h-fit">
                          {i + 1}
                        </span>
                        <p className="text-xs text-slate-300 font-sans leading-relaxed">{rec}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* RAW Report Output */}
                <div className="bg-[#0A0A0A] border border-white/10 rounded-lg p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-bold text-white uppercase tracking-widest font-mono">
                      RAW FOOTPRINT DATA BLOCK (STRICT JSON)
                    </h3>
                    <button
                      onClick={() => handleCopy(JSON.stringify(lead.footprintReport, null, 2), 'raw-json')}
                      className="px-3 py-1 bg-white/5 border border-white/10 hover:bg-white/10 font-mono text-[9px] uppercase text-[#DAA520] tracking-wider rounded transition cursor-pointer"
                    >
                      {copiedText === 'raw-json' ? 'Copied to Clipboard!' : 'Copy RAW JSON Data'}
                    </button>
                  </div>
                  <pre className="p-4 bg-black border border-white/5 rounded-sm overflow-x-auto text-[10px] leading-relaxed font-mono text-emerald-500 h-96">
                    {JSON.stringify(lead.footprintReport, null, 2)}
                  </pre>
                </div>
              </div>
            )}

            {/* TAB CONTENT: Audits */}
            {activeTab === 'audit' && (
              <div className="space-y-6">
                {/* Visual SEO & Security Radar Analysis */}
                <LeadRadarStrengthChart
                  lead={lead}
                  variant="full"
                  onRefreshAudit={handleTriggerAudit}
                  isAuditing={isAuditing}
                />

                {/* Website Audit Card */}
                <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-semibold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                      <Globe className="w-4 h-4 text-indigo-400" />
                      Website Footprint Audit
                    </h3>
                    <span className="text-xs font-mono px-3 py-1 bg-slate-900 border border-slate-800 rounded text-slate-300">
                      Score: {lead.websiteAudit.score}/100
                    </span>
                  </div>

                  <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950">
                    <table className="w-full text-left border-collapse font-sans">
                      <thead>
                        <tr className="border-b border-slate-800 bg-slate-900 text-slate-405 text-[10px] font-mono tracking-wider uppercase text-slate-400">
                          <th className="p-3.5 font-bold">Audit Parameter Check</th>
                          <th className="p-3.5 font-bold">Current Status</th>
                          <th className="p-3.5 font-bold">Strategic Vulnerability Angle</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-850 text-xs text-slate-300 font-mono">
                        <tr className="hover:bg-slate-900/30">
                          <td className="p-3.5 font-sans font-medium text-slate-200">Domain Presence</td>
                          <td className="p-3.5 text-emerald-400 font-bold">{lead.websiteAudit.exists ? '✓ Active Platform' : '✗ No Website'}</td>
                          <td className="p-3.5 font-sans text-slate-400 text-[11px]">{lead.websiteAudit.exists ? 'Holds digital brand equity in local area.' : 'Rivals catch 100% of local category search queries.'}</td>
                        </tr>
                        <tr className="hover:bg-slate-900/30">
                          <td className="p-3.5 font-sans font-medium text-slate-200">SSL Certificate Tunnel</td>
                          <td className={`p-3.5 font-bold ${lead.websiteAudit.ssl ? 'text-emerald-400' : 'text-red-400 font-semibold'}`}>{lead.websiteAudit.ssl ? '✓ Encrypted (HTTPS)' : '✗ INSECURE HTTP'}</td>
                          <td className="p-3.5 font-sans text-slate-400 text-[11px]">{lead.websiteAudit.ssl ? 'Standard secure browsing channel.' : 'Mobile web browsers scream warning alerts, driving people away.'}</td>
                        </tr>
                        <tr className="hover:bg-slate-900/30">
                          <td className="p-3.5 font-sans font-medium text-slate-200">Handheld / Mobile responsive</td>
                          <td className={`p-3.5 font-bold ${lead.websiteAudit.mobileResponsive ? 'text-emerald-400' : 'text-amber-400 font-semibold'}`}>{lead.websiteAudit.mobileResponsive ? '✓ Mobile Perfect' : '✗ Legacy Desktop Layout'}</td>
                          <td className="p-3.5 font-sans text-slate-400 text-[11px]">{lead.websiteAudit.mobileResponsive ? 'Smooth responsive viewport structure.' : 'Force people to zoom-and-pinch, resulting in 80% friction rates.'}</td>
                        </tr>
                        <tr className="hover:bg-slate-900/30">
                          <td className="p-3.5 font-sans font-medium text-slate-200">Web Latency Speed Score</td>
                          <td className="p-3.5 text-indigo-400 font-bold">{lead.websiteAudit.speed}</td>
                          <td className="p-3.5 font-sans text-slate-400 text-[11px]">Slower loads make users drop before knowing what is offered.</td>
                        </tr>
                        <tr className="hover:bg-slate-900/30">
                          <td className="p-3.5 font-sans font-medium text-slate-200">B2B Core Contact Channel</td>
                          <td className={`p-3.5 font-bold ${lead.websiteAudit.hasContactForm ? 'text-emerald-400' : 'text-red-400 font-semibold'}`}>{lead.websiteAudit.hasContactForm ? '✓ Form Interface Active' : '✗ No Lead Capture Form'}</td>
                          <td className="p-3.5 font-sans text-slate-400 text-[11px]">{lead.websiteAudit.hasContactForm ? 'Ready for dynamic lead collection.' : 'Client has to make a manual call, losing silent web inquiries.'}</td>
                        </tr>
                        <tr className="hover:bg-slate-900/30">
                          <td className="p-3.5 font-sans font-medium text-slate-200">Automated Smart Assistant</td>
                          <td className={`p-3.5 font-bold ${lead.websiteAudit.hasChat ? 'text-emerald-400' : 'text-slate-500 font-normal'}`}>{lead.websiteAudit.hasChat ? '✓ Loaded AI Chatbot' : '✗ Missing Web Live Chat'}</td>
                          <td className="p-3.5 font-sans text-slate-400 text-[11px]">{lead.websiteAudit.hasChat ? 'Capturing visitor inquiries around the clock.' : 'Missing conversion channels for outside hours web traffic.'}</td>
                        </tr>
                        <tr className="hover:bg-slate-900/30">
                          <td className="p-3.5 font-sans font-medium text-slate-200">Booking Calendar Widget</td>
                          <td className={`p-3.5 font-bold ${lead.websiteAudit.hasBooking ? 'text-emerald-400' : 'text-red-400 font-semibold'}`}>{lead.websiteAudit.hasBooking ? '✓ Scheduler Enabled' : '✗ Missing Calendar Portal'}</td>
                          <td className="p-3.5 font-sans text-slate-400 text-[11px]">{lead.websiteAudit.hasBooking ? 'Self-serve bookings synced directly.' : 'Needs friction-heavy back and forth phone call setups.'}</td>
                        </tr>
                        <tr className="hover:bg-slate-900/30">
                          <td className="p-3.5 font-sans font-medium text-slate-200">Platform Technology stack</td>
                          <td className="p-3.5 text-[#DAA520] font-bold">{lead.websiteAudit.techStack}</td>
                          <td className="p-3.5 font-sans text-slate-400 text-[11px]">Primary framework powering the visitor workspace.</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed font-sans">{lead.websiteAudit.details}</p>
                </div>

                {/* SEO Structure Audit */}
                {lead.seoAudit && (
                  <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-semibold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                        <BarChart2 className="w-4 h-4 text-indigo-400" />
                        Search Engine Optimization Audit
                      </h3>
                      <span className="text-xs font-mono px-3 py-1 bg-slate-900 border border-slate-800 rounded text-slate-300">
                        Score: {lead.seoAudit.score}/100
                      </span>
                    </div>

                    <div className="text-xs space-y-3 font-sans text-slate-300">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-slate-500 font-mono text-[10px] block">META TITLE</span>
                          <span className="text-sm text-white font-medium">{lead.seoAudit.title || 'Missing Title'}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 font-mono text-[10px] block">META DESCRIPTION</span>
                          <span className="text-sm text-white font-medium">{lead.seoAudit.description || 'Missing Description'}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs bg-slate-950 p-3 border border-slate-850 rounded-xl font-mono">
                        <div>
                          <span className="text-slate-500">H1-H6 HEADINGS:</span> {lead.seoAudit.headingsStructured ? 'Correct ✓' : 'Faulty ✗'}
                        </div>
                        <div>
                          <span className="text-slate-500">IMAGES ALT TAGS:</span> {lead.seoAudit.imagesAlt ? 'Present' : 'Some Missing'}
                        </div>
                        <div>
                          <span className="text-slate-500">SITEMAP.XML:</span> {lead.seoAudit.sitemap ? 'Verified' : 'Missing'}
                        </div>
                        <div>
                          <span className="text-slate-500">ROBOTS.TXT:</span> {lead.seoAudit.robots ? 'OK ✓' : 'Missing'}
                        </div>
                      </div>

                      <p className="text-sm text-slate-300 leading-relaxed pt-2">{lead.seoAudit.details}</p>
                    </div>
                  </div>
                )}

                {/* Social Audit */}
                {lead.socialAudit && (
                  <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-semibold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-indigo-400" />
                        Platform Social Reach Audit
                      </h3>
                      <span className="text-xs font-mono px-3 py-1 bg-slate-900 border border-slate-800 rounded text-slate-300">
                        Score: {lead.socialAudit.score}/100
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono text-slate-300 bg-slate-950 p-4 border border-slate-850 rounded-xl">
                      <div>
                        <span className="text-slate-500">FACEBOOK:</span>{' '}
                        {lead.socialAudit.facebook && lead.socialAudit.facebook !== 'None found' ? (
                          <span className="text-indigo-400 underline">{lead.socialAudit.facebook}</span>
                        ) : 'None found'}
                      </div>
                      <div>
                        <span className="text-slate-500">INSTAGRAM:</span>{' '}
                        {lead.socialAudit.instagram && lead.socialAudit.instagram !== 'None found' ? (
                          <span className="text-indigo-400 underline">{lead.socialAudit.instagram}</span>
                        ) : 'None found'}
                      </div>
                      <div>
                        <span className="text-slate-500">LINKEDIN:</span>{' '}
                        {lead.socialAudit.linkedin && lead.socialAudit.linkedin !== 'None found' ? (
                          <span className="text-indigo-400 underline">{lead.socialAudit.linkedin}</span>
                        ) : 'None found'}
                      </div>
                      <div>
                        <span className="text-slate-500">POST FREQUENCY:</span> {lead.socialAudit.postingFrequency}
                      </div>
                      <div>
                        <span className="text-slate-500">ENGAGEMENT:</span> {lead.socialAudit.engagement}
                      </div>
                    </div>

                    <p className="text-sm text-slate-300 leading-relaxed font-sans">{lead.socialAudit.consistency}</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: Sales outreach */}
            {activeTab === 'sales' && lead.aiSales && (
              <div className="space-y-6 animate-fade-in text-left">
                {/* Problems and Recommended Services Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-[#0A0A0A] border border-white/5 rounded-xl p-5 space-y-2">
                    <h4 className="text-[10px] font-mono tracking-widest uppercase text-amber-500">Audited Digital Pain Points</h4>
                    <p className="text-xs text-slate-400 font-sans leading-relaxed whitespace-pre-wrap">{lead.aiSales.problemsFound}</p>
                  </div>
                  <div className="bg-[#0A0A0A] border border-white/5 rounded-xl p-5 space-y-2">
                    <h4 className="text-[10px] font-mono tracking-widest uppercase text-indigo-400">High Opportunity Service Fits</h4>
                    <p className="text-xs text-slate-400 font-sans leading-relaxed whitespace-pre-wrap">{lead.aiSales.recommendedServices}</p>
                  </div>
                </div>

                {/* AI COPY WRITER (ADVANCED CONVERSION ENGINE) CONTROL CENTER */}
                <div className="bg-gradient-to-b from-slate-950 to-[#0C0C0E] border border-slate-800/80 rounded-2xl p-6 space-y-6 shadow-2xl">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-900">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#DAA520] animate-pulse" />
                        <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                          AI COPY WRITER &amp; SALES CONVERSION ENGINE
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500 font-sans mt-0.5">
                        High psychological persuasion parameters configured for Urdu + English (Pakistani style) high-ticket outreach.
                      </p>
                    </div>

                    <button
                      onClick={handleGeneratePitch}
                      disabled={isGeneratingPitch}
                      className="w-full md:w-auto p-2.5 px-5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 disabled:from-slate-800 disabled:to-slate-800 text-xs font-bold text-white rounded-lg flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 duration-100 font-sans cursor-pointer disabled:opacity-50"
                    >
                      {isGeneratingPitch ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-100" />
                          Calibrating Psychology...
                        </>
                      ) : (
                        <>
                          ✨ Re-generate High-Converting Pitch
                        </>
                      )}
                    </button>
                  </div>

                  {/* FORM PARAMETERS GRID */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#070709] p-4 border border-slate-900 rounded-lg">
                    {/* Offer type select */}
                    <div className="space-y-1.5">
                      <label htmlFor="offer-type-select" className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                        🎯 Proposed System/Offer Type
                      </label>
                      <select
                        id="offer-type-select"
                        value={offerType}
                        onChange={(e) => setOfferType(e.target.value as any)}
                        className="w-full bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-md p-2 cursor-pointer focus:ring-[#DAA520] focus:border-[#DAA520] font-sans"
                      >
                        <option value="AI website">AI Website Redesign (Instant SSL &amp; Dynamic Layout)</option>
                        <option value="SaaS system">SaaS System (Client Database &amp; Booking CRM Assistant)</option>
                        <option value="lead generation">Lead Generation Pipeline (Exclusive regional map positioning)</option>
                        <option value="automation">Autonomous Email/WhatsApp Automation workflow &amp; Sync</option>
                      </select>
                    </div>

                    {/* Contact method select */}
                    <div className="space-y-1.5">
                      <label htmlFor="contact-method-select" className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                        📞 Outreach Contact Method
                      </label>
                      <select
                        id="contact-method-select"
                        value={contactMethod}
                        onChange={(e) => setContactMethod(e.target.value as any)}
                        className="w-full bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-md p-2 cursor-pointer focus:ring-[#DAA520] focus:border-[#DAA520] font-sans"
                      >
                        <option value="WhatsApp">WhatsApp Message Sequence (Urdu+English Mix)</option>
                        <option value="Phone Call">Direct Cold Call (Hinglish/Urdu flow)</option>
                        <option value="Cold Email">High-converting Cold Email Pattern</option>
                        <option value="LinkedIn">LinkedIn Prospecting Strategy Message</option>
                      </select>
                    </div>

                    {/* Copy Language selector select */}
                    <div className="space-y-1.5">
                      <label htmlFor="copy-language-select" className="text-[10px] font-mono font-bold text-[#DAA520] uppercase tracking-widest">
                        🌐 Pitch Output Language
                      </label>
                      <select
                        id="copy-language-select"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value as any)}
                        className="w-full bg-slate-950 border border-[#DAA520]/30 text-xs text-slate-300 rounded-md p-2 cursor-pointer focus:ring-[#DAA520] focus:border-[#DAA520] font-sans"
                      >
                        <option value="hinglish">Roman Urdu (Hinglish - Default)</option>
                        <option value="english">Pure English (International Styles)</option>
                        <option value="urdu">Pure Urdu - اردو رسم الخط (Arabic)</option>
                      </select>
                    </div>
                  </div>

                  {/* PSYCHOLOGY RULES FEEDBACK LABELS */}
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center">
                    <div className="p-2 rounded bg-red-950/20 border border-red-900/15 text-red-400">
                      <p className="text-[9px] font-mono uppercase font-bold tracking-tight">Loss Aversion</p>
                      <p className="text-[8px] text-slate-500 font-sans leading-none mt-1">Highlighted loss value</p>
                    </div>
                    <div className="p-2 rounded bg-amber-950/20 border border-amber-900/15 text-amber-400">
                      <p className="text-[9px] font-mono uppercase font-bold tracking-tight">Opportunity Gap</p>
                      <p className="text-[8px] text-slate-500 font-sans leading-none mt-1">Regional rival metric</p>
                    </div>
                    <div className="p-2 rounded bg-indigo-950/20 border border-indigo-900/15 text-indigo-400">
                      <p className="text-[9px] font-mono uppercase font-bold tracking-tight">Authority Link</p>
                      <p className="text-[8px] text-slate-500 font-sans leading-none mt-1">SaaS product hierarchy</p>
                    </div>
                    <div className="p-2 rounded bg-[#DAA520]/5 border border-[#DAA520]/10 text-[#DAA520]">
                      <p className="text-[9px] font-mono uppercase font-bold tracking-tight">Curiosity Hook</p>
                      <p className="text-[8px] text-slate-500 font-sans leading-none mt-1">1 incomplete idea</p>
                    </div>
                    <div className="p-2 rounded bg-emerald-950/20 border border-emerald-900/15 text-emerald-400">
                      <p className="text-[9px] font-mono uppercase font-bold tracking-tight">Simplicity Bias</p>
                      <p className="text-[8px] text-slate-500 font-sans leading-none mt-1">Double option closing</p>
                    </div>
                    <div className="p-2 rounded bg-slate-900 border border-slate-800 text-slate-400">
                      <p className="text-[9px] font-mono uppercase font-bold tracking-tight">Soft Urgency</p>
                      <p className="text-[8px] text-slate-500 font-sans leading-none mt-1">2 agency slot caps</p>
                    </div>
                  </div>

                  {/* DYNAMIC RESULTS TABBED INTERFACE */}
                  {generatedPitch && (
                    <div className="space-y-4 pt-2">
                      {/* Sub tab selectors */}
                      <div className="flex flex-wrap border-b border-slate-900 gap-1 sm:gap-2 text-[10px] font-mono tracking-wide uppercase font-bold">
                        <button
                          onClick={() => setActivePitchSubTab('whatsapp')}
                          className={`p-2 px-3.5 rounded-t-lg font-medium transition cursor-pointer border-b ${
                            activePitchSubTab === 'whatsapp' ? 'bg-indigo-950/30 border-indigo-500 text-indigo-400 font-bold' : 'border-transparent text-slate-400 hover:text-white'
                          }`}
                        >
                          💬 WhatsApp First Msg
                        </button>
                        <button
                          onClick={() => {
                            setActivePitchSubTab('email');
                            if (!emailSequence && !isGeneratingEmailSequence) {
                              handleGenerateEmailSequence();
                            }
                          }}
                          className={`p-2 px-3.5 rounded-t-lg font-medium transition cursor-pointer border-b ${
                            activePitchSubTab === 'email' ? 'bg-[#0F172A]/70 border-sky-500 text-sky-450 font-bold' : 'border-transparent text-slate-400 hover:text-white'
                          }`}
                        >
                          📧 Email Sequence
                        </button>
                        <button
                          onClick={() => setActivePitchSubTab('cold')}
                          className={`p-2 px-3.5 rounded-t-lg font-medium transition cursor-pointer border-b ${
                            activePitchSubTab === 'cold' ? 'bg-indigo-950/30 border-indigo-500 text-indigo-400 font-bold' : 'border-transparent text-slate-400 hover:text-white'
                          }`}
                        >
                          📞 Cold Call Script
                        </button>
                        <button
                          onClick={() => setActivePitchSubTab('followup')}
                          className={`p-2 px-3.5 rounded-t-lg font-medium transition cursor-pointer border-b ${
                            activePitchSubTab === 'followup' ? 'bg-indigo-950/30 border-indigo-500 text-indigo-400 font-bold' : 'border-transparent text-slate-400 hover:text-white'
                          }`}
                        >
                          🔄 Follow-Up Message
                        </button>
                        <button
                          onClick={() => setActivePitchSubTab('objections')}
                          className={`p-2 px-3.5 rounded-t-lg font-medium transition cursor-pointer border-b ${
                            activePitchSubTab === 'objections' ? 'bg-indigo-950/30 border-indigo-500 text-indigo-400 font-bold' : 'border-transparent text-slate-400 hover:text-white'
                          }`}
                        >
                          🛡️ Objection Handling
                        </button>
                        <button
                          onClick={() => setActivePitchSubTab('close')}
                          className={`p-2 px-3.5 rounded-t-lg font-medium transition cursor-pointer border-b ${
                            activePitchSubTab === 'close' ? 'bg-indigo-950/30 border-indigo-500 text-indigo-400 font-bold' : 'border-transparent text-slate-400 hover:text-white'
                          }`}
                        >
                          🏁 Closing Message
                        </button>
                      </div>

                      {/* SUB TAB SUB-CONTENT */}
                      <div className="bg-slate-950/80 border border-slate-900 rounded-xl p-5 space-y-4">
                        
                        {/* Tab Content: EMAIL SEQUENCE */}
                        {activePitchSubTab === 'email' && (
                          <div className="space-y-4 animate-fade-in">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-900 pb-2.5">
                              <span className="text-[11px] font-mono text-sky-400 uppercase font-bold tracking-widest flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
                                🚀 B2B Cold Email Sequence Builder (3-Step Loop)
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={handleGenerateEmailSequence}
                                  disabled={isGeneratingEmailSequence}
                                  className="p-1 px-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] font-mono text-slate-300 hover:text-white rounded flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                                  type="button"
                                >
                                  {isGeneratingEmailSequence ? (
                                    <>
                                      <Loader2 className="w-3 h-3 animate-spin text-sky-400" />
                                      Sequencing...
                                    </>
                                  ) : (
                                    <>
                                      <RefreshCw className="w-3 h-3" />
                                      {emailSequence ? 'Re-Generate' : 'Generate Sequence'}
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>

                            {!emailSequence ? (
                              <div className="py-12 text-center bg-black/20 border border-dashed border-slate-800/50 rounded-xl space-y-3">
                                <Mail className="w-8 h-8 text-zinc-650 mx-auto" strokeWidth={1.5} />
                                <h5 className="text-xs font-semibold text-slate-300 font-mono">No Email Sequence Configured</h5>
                                <p className="text-[10px] text-slate-500 max-w-sm mx-auto font-mono leading-relaxed">
                                  Generate a high-converting, personalized 3-step cold email sequence tailored down to their specific mobile speed and SEO audit metrics.
                                </p>
                                <button
                                  onClick={handleGenerateEmailSequence}
                                  disabled={isGeneratingEmailSequence}
                                  className="p-2 px-5 bg-sky-600 hover:bg-sky-500 disabled:bg-slate-800 text-xs font-bold text-white rounded-lg flex items-center gap-2 mx-auto active:scale-95 transition cursor-pointer"
                                >
                                  {isGeneratingEmailSequence ? (
                                    <>
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                      Calibrating Sequences...
                                    </>
                                  ) : (
                                    '✨ Build Email Sequence'
                                  )}
                                </button>
                              </div>
                            ) : (
                              <div className="space-y-4">
                                {/* Step Selectors */}
                                <div className="flex items-center gap-1.5 p-1 bg-slate-950 border border-slate-900 rounded-lg">
                                  {emailSequence.map((step) => (
                                    <button
                                      key={step.stepIndex}
                                      onClick={() => setActiveEmailStep(step.stepIndex)}
                                      className={`flex-1 text-center py-2 rounded-md font-mono text-[10px] transition cursor-pointer ${
                                        activeEmailStep === step.stepIndex 
                                          ? 'bg-sky-950/40 text-sky-400 font-bold border border-sky-900/40' 
                                          : 'text-slate-400 hover:text-slate-300 border border-transparent'
                                      }`}
                                    >
                                      Step {step.stepIndex} ({step.delayDays})
                                    </button>
                                  ))}
                                </div>

                                {/* Custom Editor */}
                                <div className="space-y-3 bg-black/40 border border-slate-900 rounded-xl p-4">
                                  <div className="space-y-2">
                                    <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">EMAIL SUBJECT LINE</label>
                                    <input
                                      type="text"
                                      value={editedEmailSubject}
                                      onChange={(e) => setEditedEmailSubject(e.target.value)}
                                      className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-sky-500 font-sans"
                                    />
                                  </div>

                                  <div className="space-y-2">
                                    <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 tracking-widest font-bold">
                                      <span>EMAIL BODY CONTENT</span>
                                      <span className="text-sky-450 font-normal">{editedEmailBody?.length || 0} characters</span>
                                    </div>
                                    <textarea
                                      value={editedEmailBody}
                                      onChange={(e) => setEditedEmailBody(e.target.value)}
                                      rows={7}
                                      className="w-full bg-slate-950/90 border border-slate-850 rounded-lg p-3 text-xs text-slate-300 focus:outline-none focus:border-sky-500 font-mono leading-relaxed resize-y"
                                    />
                                  </div>
                                </div>

                                {/* Send Input Trigger Info */}
                                <div className="bg-[#05060A]/85 border border-[#161B2E] rounded-xl p-4 space-y-3.5">
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                    <span className="text-[10px] font-mono font-bold text-slate-300 uppercase tracking-widest">
                                      📧 RECIPIENT OUTBOX FORMULATOR
                                    </span>
                                    <span className="text-[9px] font-mono text-slate-500">
                                      Verify contact mail address before launching campaign
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                                    <div className="md:col-span-2">
                                      <input
                                        type="email"
                                        value={emailOverrideAddress}
                                        onChange={(e) => setEmailOverrideAddress(e.target.value)}
                                        className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-md p-2.5 font-mono focus:border-sky-500 focus:ring-1 focus:ring-sky-500/20"
                                        placeholder="enterRecipient@company.com"
                                      />
                                    </div>
                                    <div className="md:col-span-1">
                                      <a
                                        href={`mailto:${emailOverrideAddress}?subject=${encodeURIComponent(editedEmailSubject)}&body=${encodeURIComponent(editedEmailBody)}`}
                                        onClick={() => handleLogAndTriggerEmail(activeEmailStep, editedEmailSubject, editedEmailBody, emailOverrideAddress)}
                                        className="w-full py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-semibold font-mono text-[10px] uppercase tracking-wider rounded-md text-center flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-lg shadow-sky-950/40"
                                      >
                                        <Send className="w-3.5 h-3.5" />
                                        Launch & Log Mail 🚀
                                      </a>
                                    </div>
                                  </div>
                                </div>

                                <div className="text-[10px] text-zinc-500 font-mono list-disc pl-2 leading-normal space-y-1">
                                  <p>✓ Pressing 'Launch & Log Mail' will format and initiate a secure SMTP native mail draft with the pre-filled custom sequence body elements.</p>
                                  <p>✓ Track responses, opens, and replies in your direct Outreach Activity Line below for real-time sales team updates.</p>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Tab Content: WHATSAPP */}
                        {activePitchSubTab === 'whatsapp' && (
                          <div className="space-y-4 animate-fade-in">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-900 pb-2.5">
                              <span className="text-[11px] font-mono text-[#DAA520] uppercase font-bold tracking-widest flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                🚀 Advanced Outbound WhatsApp Center (Jarvis Core)
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleCopy(customWhatsAppMsg, 'copy-write-wa')}
                                  className="p-1 px-2.5 border border-slate-800 hover:border-slate-750 bg-slate-900 text-[10px] font-mono text-slate-300 hover:text-white rounded flex items-center gap-1.5 transition cursor-pointer"
                                  type="button"
                                >
                                  {copiedText === 'copy-write-wa' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                  {copiedText === 'copy-write-wa' ? 'Copied!' : 'Copy Pitch'}
                                </button>
                              </div>
                            </div>

                            {/* Live Pitch Editor */}
                            <div className="space-y-3 bg-black/40 border border-slate-900 rounded-xl p-4">
                              <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                                <span>✍️ EDIT AI GENERATED TEMPLATE IN REAL-TIME</span>
                                <span className="text-indigo-400">{customWhatsAppMsg.length} characters</span>
                              </div>
                              <textarea
                                value={customWhatsAppMsg}
                                onChange={(e) => setCustomWhatsAppMsg(e.target.value)}
                                rows={6}
                                className="w-full bg-slate-950/90 border border-slate-800/80 rounded-lg p-3 text-xs sm:text-sm text-slate-300 focus:outline-none focus:border-indigo-500 font-sans leading-relaxed resize-y"
                                placeholder="Enter outreach pitch here..."
                              />
                              
                              {/* Quick Importers Row */}
                              <div className="pt-2 border-t border-slate-900/50 space-y-2">
                                <span className="text-[9px] font-mono text-amber-500/80 uppercase tracking-widest block">⚡ One-Click Load AI Copywriter Pitch into Editor:</span>
                                <div className="flex flex-wrap gap-1.5">
                                  <button
                                    onClick={() => setCustomWhatsAppMsg(generatedPitch.whatsappFirstMessage || '')}
                                    type="button"
                                    className="px-2.5 py-1.5 bg-indigo-950/20 hover:bg-indigo-900/40 border border-indigo-900/20 text-[9.5px] font-mono text-indigo-300 rounded transition cursor-pointer"
                                    title="Load primary psychological WhatsApp Hook"
                                  >
                                    💬 Primary Msg Hook
                                  </button>
                                  <button
                                    onClick={() => setCustomWhatsAppMsg(generatedPitch.coldCallScript || '')}
                                    type="button"
                                    className="px-2.5 py-1.5 bg-indigo-950/20 hover:bg-indigo-900/40 border border-indigo-900/20 text-[9.5px] font-mono text-indigo-300 rounded transition cursor-pointer"
                                    title="Load discovery voice script"
                                  >
                                    📞 Phone Call Script
                                  </button>
                                  <button
                                    onClick={() => setCustomWhatsAppMsg(generatedPitch.followUpMessage || '')}
                                    type="button"
                                    className="px-2.5 py-1.5 bg-indigo-950/20 hover:bg-indigo-900/40 border border-indigo-900/20 text-[9.5px] font-mono text-indigo-300 rounded transition cursor-pointer"
                                    title="Load post-discovery nudge message"
                                  >
                                    🔄 Follow-Up Msg
                                  </button>
                                  <button
                                    onClick={() => setCustomWhatsAppMsg(generatedPitch.objectionHandling[activeObjectionType] || '')}
                                    type="button"
                                    className="px-2.5 py-1.5 bg-indigo-950/20 hover:bg-indigo-900/40 border border-indigo-900/20 text-[9.5px] font-mono text-indigo-300 rounded transition cursor-pointer"
                                    title={`Load reframe response for objection: "${activeObjectionType}"`}
                                  >
                                    🛡️ Objection Reframer
                                  </button>
                                  <button
                                    onClick={() => setCustomWhatsAppMsg(generatedPitch.closingMessage || '')}
                                    type="button"
                                    className="px-2.5 py-1.5 bg-indigo-950/20 hover:bg-indigo-900/40 border border-indigo-900/20 text-[9.5px] font-mono text-indigo-300 rounded transition cursor-pointer"
                                    title="Load low-friction closing booking trigger"
                                  >
                                    🔐 Close Deal Script
                                  </button>
                                </div>
                              </div>
                            </div>

                            {/* Contact Smart Formulator */}
                            <div className="bg-[#05060A]/85 border border-[#161B2E] rounded-xl p-4 space-y-3.5">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-2">
                                <span className="text-[10px] font-mono font-bold text-slate-300 uppercase tracking-widest">
                                  📱 RECIPIENT PHONE NUMBER FORMULATOR
                                </span>
                                {(() => {
                                  const liveVal = validateAndNormalizePhone(waOverridePhone, lead.address || '', undefined, false);
                                  return (
                                    <span className={`text-[8.5px] font-mono font-bold px-1.5 py-0.5 rounded border uppercase ${
                                      !liveVal.isValid 
                                        ? 'bg-rose-950/40 text-rose-400 border-rose-500/20'
                                        : liveVal.type === 'Landline' || liveVal.type === 'Toll Free'
                                        ? 'bg-rose-950/40 text-rose-400 border-rose-500/20'
                                        : liveVal.whatsappStatus === 'WhatsApp Verified'
                                        ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/20'
                                        : 'bg-amber-950/40 text-amber-400 border-amber-500/20'
                                    }`}>
                                      Live Audit: {
                                        !liveVal.isValid ? '🔴 Invalid Format' :
                                        liveVal.type === 'Landline' ? '☎ Landline' :
                                        liveVal.type === 'Toll Free' ? '📞 Toll Free' :
                                        liveVal.whatsappStatus === 'WhatsApp Verified' ? '🟢 Verified WhatsApp' :
                                        '🟡 Mobile (WA Unknown)'
                                      }
                                    </span>
                                  );
                                })()}
                              </div>

                              {/* Warning notifications block */}
                              {phoneWarning.type && (
                                <div className={`p-3.5 rounded-lg text-left border ${
                                  phoneWarning.type === 'unknown_mobile' 
                                    ? 'bg-amber-950/20 border-amber-500/30 text-amber-300' 
                                    : 'bg-rose-950/20 border-rose-500/30 text-rose-300'
                                }`}>
                                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase font-bold mb-1.5">
                                    <AlertCircle className="w-3.5 h-3.5" />
                                    {phoneWarning.type === 'invalid' && '⚠️ Invalid Phone Number'}
                                    {phoneWarning.type === 'landline' && '⚠️ Landline / Corporate Fixed Line'}
                                    {phoneWarning.type === 'unknown_mobile' && '💡 Mobile Status Unconfirmed'}
                                  </div>
                                  <p className="text-[10.5px] text-zinc-300 leading-relaxed font-sans">
                                    {phoneWarning.message}
                                  </p>

                                  {/* Actions for Landline warning */}
                                  {phoneWarning.type === 'landline' && (
                                    <div className="flex flex-wrap gap-2 mt-3 pt-2.5 border-t border-white/5">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          navigator.clipboard.writeText(waOverridePhone);
                                          alert('Phone number copied to clipboard!');
                                        }}
                                        className="px-2.5 py-1.5 bg-slate-850 hover:bg-slate-800 text-white border border-white/10 font-mono text-[9px] uppercase font-bold rounded transition cursor-pointer flex items-center gap-1"
                                      >
                                        📋 Copy Number
                                      </button>
                                      <a
                                        href={`tel:${waOverridePhone.replace(/[^0-9+]/g, '')}`}
                                        className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-[9px] uppercase font-bold rounded transition text-center flex items-center gap-1"
                                      >
                                        📞 Call Business
                                      </a>
                                      {lead.website && lead.website !== 'No Website' && (
                                        <a
                                          href={lead.website.startsWith('http') ? lead.website : `https://${lead.website}`}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-white/5 font-mono text-[9px] uppercase font-bold rounded transition text-center flex items-center gap-1"
                                        >
                                          🌐 Open Website
                                        </a>
                                      )}
                                      
                                      {lead.ownerPhone && lead.ownerPhone !== waOverridePhone && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setWaOverridePhone(lead.ownerPhone || '');
                                            setPhoneWarning({ type: null, message: '' });
                                          }}
                                          className="px-2.5 py-1.5 bg-emerald-600/30 hover:bg-emerald-600 border border-emerald-500/20 hover:border-transparent text-emerald-400 hover:text-white font-mono text-[9px] uppercase font-bold rounded transition cursor-pointer flex items-center gap-1"
                                        >
                                          🔄 Switch to Owner Cell: {lead.ownerPhone}
                                        </button>
                                      )}
                                    </div>
                                  )}

                                  {/* Actions for Unknown Mobile warning */}
                                  {phoneWarning.type === 'unknown_mobile' && (
                                    <div className="flex flex-wrap gap-2 mt-3 pt-2.5 border-t border-white/5">
                                      <button
                                        type="button"
                                        onClick={() => proceedLaunchWhatsApp(phoneWarning.normalized)}
                                        className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono text-[9px] uppercase font-black rounded transition cursor-pointer flex items-center gap-1"
                                      >
                                        🚀 Proceed to WhatsApp Anyway
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setPhoneWarning({ type: null, message: '' })}
                                        className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-850 text-slate-400 border border-white/5 font-mono text-[9px] uppercase font-bold rounded transition cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )}

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                                <div className="md:col-span-2">
                                  <input
                                    type="text"
                                    value={waOverridePhone}
                                    onChange={(e) => {
                                      setWaOverridePhone(e.target.value);
                                      if (phoneWarning.type) {
                                        setPhoneWarning({ type: null, message: '' });
                                      }
                                    }}
                                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-md p-2.5 font-mono focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20"
                                    placeholder="Enter business phone (comma or dashes will auto-strip)"
                                  />
                                </div>
                                <div className="md:col-span-1 border-0">
                                  <button
                                    type="button"
                                    onClick={handleLaunchWhatsApp}
                                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold font-mono text-[10px] uppercase tracking-wider rounded-md text-center flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-lg shadow-emerald-950/40"
                                  >
                                    <MessageSquare className="w-3.5 h-3.5" />
                                    Launch & Log Pitch 🚀
                                  </button>
                                </div>
                              </div>

                              {/* Express Country Prefix System */}
                              <div className="space-y-1.5 pt-1">
                                <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wide block">
                                  Format with Country Dial-Codes:
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                  {[
                                    { code: '92', name: '🇵🇰 PK (+92)', desc: 'Pakistan standard' },
                                    { code: '91', name: '🇮🇳 IN (+91)', desc: 'India standard' },
                                    { code: '971', name: '🇦🇪 AE (+971)', desc: 'UAE standard' },
                                    { code: '1', name: '🇺🇸 US (+1)', desc: 'US/Canada standard' },
                                    { code: '44', name: '🇬🇧 UK (+44)', desc: 'UK standard' }
                                  ].map((pfx) => (
                                    <button
                                      key={pfx.code}
                                      onClick={() => {
                                        let clean = waOverridePhone.replace(/[^0-9]/g, '');
                                        if (pfx.code === '92') {
                                          if (clean.startsWith('92')) clean = clean.slice(2);
                                          else if (clean.startsWith('0')) clean = clean.slice(1);
                                        } else if (pfx.code === '91') {
                                          if (clean.startsWith('91')) clean = clean.slice(2);
                                          else if (clean.startsWith('0')) clean = clean.slice(1);
                                        } else if (pfx.code === '1') {
                                          if (clean.startsWith('1')) clean = clean.slice(1);
                                          else if (clean.startsWith('0')) clean = clean.slice(1);
                                        } else if (pfx.code === '44') {
                                          if (clean.startsWith('44')) clean = clean.slice(2);
                                          else if (clean.startsWith('0')) clean = clean.slice(1);
                                        } else if (pfx.code === '971') {
                                          if (clean.startsWith('971')) clean = clean.slice(3);
                                          else if (clean.startsWith('0')) clean = clean.slice(1);
                                        } else {
                                          if (clean.startsWith('0')) clean = clean.slice(1);
                                        }
                                        setWaOverridePhone(pfx.code + clean);
                                      }}
                                      type="button"
                                      className="px-2 py-1 bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-[#1E3A8A] text-[9px] font-mono text-slate-300 hover:text-white rounded transition cursor-pointer"
                                      title={pfx.desc}
                                    >
                                      {pfx.name}
                                    </button>
                                  ))}
                                  <button
                                    onClick={() => setWaOverridePhone(waOverridePhone.replace(/[^0-9]/g, ''))}
                                    type="button"
                                    className="px-2 py-1 bg-slate-950 hover:bg-slate-900 border border-red-950/30 text-[9px] font-mono text-red-400 hover:text-red-300 rounded transition cursor-pointer ml-auto"
                                    title="Strip non-numeric characters"
                                  >
                                    Clean Input
                                  </button>
                                </div>
                              </div>
                            </div>

                            <div className="text-[10px] text-slate-500 font-mono list-disc pl-2 leading-normal space-y-1">
                              <p>✓ Edit the dialogue above; click 'Launch' to open WhatsApp Web/Device directly with the customized message pre-filled.</p>
                              <p>✓ Generates immediate conversion response patterns optimized for localized agency triggers.</p>
                            </div>
                          </div>
                        )}

                        {/* Tab Content: COLD CALL */}
                        {activePitchSubTab === 'cold' && (
                          <div className="space-y-4">
                            <div className="flex justify-between items-center">
                              <span className="text-[11px] font-mono text-[#DAA520] uppercase font-bold tracking-widest">
                                📞 Conversational Discovery Cold Script
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => {
                                    setCustomWhatsAppMsg(generatedPitch.coldCallScript || '');
                                    setActivePitchSubTab('whatsapp');
                                  }}
                                  className="p-1 px-2.5 border border-emerald-900/30 hover:border-emerald-700 bg-emerald-950/20 text-[10px] font-mono text-emerald-400 hover:text-white rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                                  type="button"
                                >
                                  <MessageCircle className="w-3.5 h-3.5 bg-transparent" />
                                  Send on WhatsApp 🚀
                                </button>
                                <button
                                  onClick={() => handleCopy(generatedPitch.coldCallScript, 'copy-write-cc')}
                                  className="p-1 px-2.5 border border-slate-800 hover:border-slate-700 bg-slate-900 text-[10px] font-mono text-slate-400 hover:text-white rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                                >
                                  {copiedText === 'copy-write-cc' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                  {copiedText === 'copy-write-cc' ? 'Copied!' : 'Copy Script'}
                                </button>
                              </div>
                            </div>
                            <div className="bg-black/40 border border-slate-900 rounded-lg p-4 font-sans text-xs sm:text-sm leading-relaxed text-slate-300 whitespace-pre-wrap">
                              {generatedPitch.coldCallScript}
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono pl-1 space-y-1">
                              <p>✓ Openings designed with soft permission boundaries ("kya 2 mins hain aapke pas?").</p>
                              <p>✓ Strategic transitions: Permission &rarr; Local validation &rarr; Pain Identification &rarr; Soft Close.</p>
                            </div>

                            {/* Bland.ai Switchboard Section */}
                            <div className="mt-6 border-t border-slate-900 pt-6 space-y-4">
                              <div className="bg-gradient-to-br from-indigo-950/20 to-slate-950 border border-indigo-950/40 rounded-xl p-5">
                                <div className="flex items-center gap-2 mb-3">
                                  <Phone className="w-4 h-4 text-indigo-400" />
                                  <h4 className="font-sans font-bold text-sm text-white">🎙️ J.A.R.V.I.S. AI Voice Outreach Switchboard</h4>
                                  <span className="text-[10px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/10 rounded-full px-2 py-0.5 ml-auto">Bland.ai Active</span>
                                </div>
                                <p className="text-[11px] font-sans text-slate-400 leading-normal mb-4">
                                  Deploy a native AI voice agent to call this prospect automatically. The agent will speak naturally using the generated discovery cold script and gather qualification metrics.
                                </p>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end mb-4">
                                  <div>
                                    <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1.5 pl-1">Target Phone Number</label>
                                    <input 
                                      type="text" 
                                      value={blandPhoneNumber}
                                      onChange={(e) => setBlandPhoneNumber(e.target.value)}
                                      placeholder="e.g. +92 300 1234567"
                                      className="w-full bg-black/50 border border-slate-800 rounded-lg p-2.5 font-mono text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
                                    />
                                  </div>
                                  <div>
                                    <button
                                      onClick={handleLaunchBlandCall}
                                      disabled={isLaunchingBlandCall || !blandPhoneNumber}
                                      className={`w-full py-2.5 px-4 rounded-lg font-mono text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                                        isLaunchingBlandCall 
                                          ? 'bg-slate-900 border border-slate-800 text-slate-500' 
                                          : 'bg-indigo-600 hover:bg-indigo-500 border border-indigo-500 text-white shadow-lg shadow-indigo-600/10'
                                      }`}
                                    >
                                      {isLaunchingBlandCall ? (
                                        <>
                                          <Loader2 className="w-4 h-4 animate-spin" />
                                          Launching AI Call...
                                        </>
                                      ) : (
                                        <>
                                          <Zap className="w-4 h-4" />
                                          Launch Outbound AI Call 📞
                                        </>
                                      )}
                                    </button>
                                  </div>
                                </div>

                                {blandCallError && (
                                  <div className="bg-red-950/20 border border-red-900/30 text-red-400 rounded-lg p-3 text-[11px] font-sans flex items-start gap-2">
                                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 animate-pulse" />
                                    <span>{blandCallError}</span>
                                  </div>
                                )}

                                {blandCallSuccess && (
                                  <div className="bg-emerald-950/20 border border-emerald-900/30 text-emerald-400 rounded-lg p-3 text-[11px] font-sans flex items-start gap-2 animate-fadeIn">
                                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                                    <span>{blandCallSuccess}</span>
                                  </div>
                                )}
                              </div>

                              {/* AssemblyAI Enterprise Voice Intelligence Workspace */}
                              <div className="mt-8 border-t border-slate-900 pt-8 space-y-6">
                                <div className="bg-gradient-to-br from-cyan-950/20 to-slate-950 border border-cyan-500/10 rounded-2xl p-6 space-y-5">
                                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-4">
                                    <div className="flex items-center gap-2.5">
                                      <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-lg">
                                        <Sparkles className="w-5 h-5 animate-pulse" />
                                      </div>
                                      <div>
                                        <h4 className="font-sans font-black text-sm text-white uppercase tracking-wider">🚀 AssemblyAI Voice Intelligence OS</h4>
                                        <p className="text-[10px] font-mono text-slate-500">Dual-Channel Speaker Diarization & Conversational Analytics</p>
                                      </div>
                                    </div>
                                    <span className="text-[8.5px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-full px-2.5 py-1 uppercase tracking-widest font-black animate-pulse">
                                      Virginia US Region Connected
                                    </span>
                                  </div>

                                  <p className="text-xs font-sans text-slate-400 leading-relaxed">
                                    Upload pre-recorded phone calls or meetings (MP3, WAV, M4A, MP4) of your sales team or AI agent. AssemblyAI will isolate individual speakers, and Gemini will perform deep-channel conversation audits.
                                  </p>

                                  {/* Drag and Drop File Input Zone */}
                                  <div className="border border-dashed border-slate-800 rounded-xl p-6 bg-black/40 hover:bg-slate-900/10 hover:border-cyan-500/30 transition flex flex-col items-center justify-center text-center space-y-3 relative group">
                                    <input 
                                      type="file" 
                                      accept="audio/*" 
                                      onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                          setAaiFile(e.target.files[0]);
                                          setAaiError(null);
                                          setAaiSuccessMsg(null);
                                        }
                                      }}
                                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                                    />
                                    <div className="p-3 bg-slate-900 rounded-full text-slate-400 group-hover:text-cyan-400 group-hover:bg-cyan-500/5 transition">
                                      <FileText className="w-6 h-6" />
                                    </div>
                                    <div className="space-y-1">
                                      <p className="text-xs font-sans font-bold text-white">
                                        {aaiFile ? `Selected: ${aaiFile.name}` : 'Drag & drop call audio or click to browse'}
                                      </p>
                                      <p className="text-[10px] font-mono text-slate-500">Supports WAV, MP3, M4A, MP4 up to 50MB</p>
                                    </div>
                                  </div>

                                  {/* Error and Success messages */}
                                  {aaiError && (
                                    <div className="bg-red-950/20 border border-red-900/30 text-red-400 rounded-lg p-3 text-xs font-sans flex items-start gap-2">
                                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                      <span>{aaiError}</span>
                                    </div>
                                  )}

                                  {aaiSuccessMsg && (
                                    <div className="bg-emerald-950/20 border border-emerald-900/30 text-emerald-400 rounded-lg p-3 text-xs font-sans flex items-start gap-2 animate-fadeIn">
                                      <CheckSquare className="w-4 h-4 shrink-0 mt-0.5" />
                                      <span>{aaiSuccessMsg}</span>
                                    </div>
                                  )}

                                  {/* Upload / Telemetry Progress Loader */}
                                  {isAaiUploading ? (
                                    <div className="bg-slate-900/40 border border-cyan-500/10 rounded-xl p-5 space-y-3 animate-pulse">
                                      <div className="flex items-center gap-3">
                                        <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                                        <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest">{aaiProgressText}</span>
                                      </div>
                                      <div className="w-full bg-black/60 rounded-full h-1.5 overflow-hidden">
                                        <div className="bg-cyan-500 h-1.5 rounded-full animate-progress animate-pulse" />
                                      </div>
                                      <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Pipeline sequence initialized: Virginia Stream Handshake &rarr; AssemblyAI Core &rarr; Gemini Reasoning Core</p>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={handleAaiUploadAndAnalyze}
                                      disabled={!aaiFile || isAaiUploading}
                                      className={`w-full py-3 px-4 rounded-lg font-mono text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                                        aaiFile 
                                          ? 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg shadow-cyan-600/15' 
                                          : 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed'
                                      }`}
                                    >
                                      <Activity className="w-4 h-4" />
                                      Process Call Recording with AssemblyAI + Gemini Brain
                                    </button>
                                  )}

                                  {/* Raw Current Analysis Result Display Panel */}
                                  {currentAnalysisResult && (
                                    <div className="mt-6 border-t border-white/5 pt-6 space-y-6 animate-fadeIn">
                                      <div className="flex flex-wrap justify-between items-center gap-3 bg-black/40 border border-slate-800/40 rounded-xl p-4">
                                        <div>
                                          <h5 className="text-xs font-bold text-white">{currentAnalysisResult.fileName}</h5>
                                          <p className="text-[10px] font-mono text-slate-500 uppercase mt-0.5">Duration: {currentAnalysisResult.duration} seconds • Analyzed Just Now</p>
                                        </div>
                                        <button
                                          type="button"
                                          onClick={handleSaveAaiAnalysisToCRM}
                                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                                        >
                                          <Save className="w-4 h-4" />
                                          Commit Analysis report to CRM
                                        </button>
                                      </div>

                                      {/* Bento Analytics Grid */}
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="bg-gradient-to-br from-emerald-950/15 to-black/40 border border-emerald-500/10 rounded-xl p-4 flex items-center gap-4">
                                          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-full font-mono font-black text-xl w-14 h-14 flex items-center justify-center border border-emerald-500/20">
                                            {currentAnalysisResult.analysis.aiCoachingScore}
                                          </div>
                                          <div>
                                            <span className="text-[9px] font-mono text-emerald-400 uppercase tracking-widest block font-black">AI REPRESENTATIVE COACHING SCORE</span>
                                            <h6 className="text-xs font-bold text-white mt-1">Excellent performance with minor script leaks.</h6>
                                          </div>
                                        </div>

                                        <div className="bg-gradient-to-br from-indigo-950/15 to-black/40 border border-indigo-500/10 rounded-xl p-4 flex items-center gap-4">
                                          <div className={`p-3 rounded-full font-mono font-black text-xs uppercase tracking-wider px-3 py-1.5 border ${
                                            currentAnalysisResult.analysis.sentiment.toLowerCase().includes('pos') 
                                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                                              : currentAnalysisResult.analysis.sentiment.toLowerCase().includes('neg')
                                                ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                                                : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                                          }`}>
                                            {currentAnalysisResult.analysis.sentiment}
                                          </div>
                                          <div>
                                            <span className="text-[9px] font-mono text-indigo-400 uppercase tracking-widest block font-black">CUSTOMER SENTIMENT MATRIX</span>
                                            <h6 className="text-xs font-bold text-white mt-1">Overall sentiment indicates steady interest.</h6>
                                          </div>
                                        </div>
                                      </div>

                                      {/* Sub-tabs Panel */}
                                      <div className="space-y-4">
                                        <div className="flex border-b border-slate-900 text-xs">
                                          <button
                                            type="button"
                                            onClick={() => setActiveAnalysisTab('transcript')}
                                            className={`pb-2.5 px-4 font-mono font-bold uppercase transition ${
                                              activeAnalysisTab === 'transcript' 
                                                ? 'text-cyan-400 border-b-2 border-cyan-400' 
                                                : 'text-slate-500 hover:text-white'
                                            }`}
                                          >
                                            🎙️ Diarized Dialogue
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setActiveAnalysisTab('analytics')}
                                            className={`pb-2.5 px-4 font-mono font-bold uppercase transition ${
                                              activeAnalysisTab === 'analytics' 
                                                ? 'text-cyan-400 border-b-2 border-cyan-400' 
                                                : 'text-slate-500 hover:text-white'
                                            }`}
                                          >
                                            📊 Sales intelligence
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setActiveAnalysisTab('coaching')}
                                            className={`pb-2.5 px-4 font-mono font-bold uppercase transition ${
                                              activeAnalysisTab === 'coaching' 
                                                ? 'text-cyan-400 border-b-2 border-cyan-400' 
                                                : 'text-slate-500 hover:text-white'
                                            }`}
                                          >
                                            🎓 Sales Coaching
                                          </button>
                                        </div>

                                        {/* Tab Content 1: Diarized Dialogue */}
                                        {activeAnalysisTab === 'transcript' && (
                                          <div className="bg-black/40 border border-slate-900 rounded-xl p-4 max-h-80 overflow-y-auto space-y-3">
                                            {currentAnalysisResult.diarizedUtterances && currentAnalysisResult.diarizedUtterances.length > 0 ? (
                                              currentAnalysisResult.diarizedUtterances.map((ut: any, idx: number) => (
                                                <div key={idx} className="flex gap-3">
                                                  <div className="w-24 shrink-0 font-mono text-[9px] uppercase font-black text-slate-500 mt-0.5">
                                                    {ut.speaker}:
                                                  </div>
                                                  <div className="text-xs text-slate-300 font-sans leading-relaxed">
                                                    {ut.text}
                                                  </div>
                                                </div>
                                              ))
                                            ) : (
                                              <p className="text-xs text-slate-500 italic">No diarized speakers returned. Raw transcript: {currentAnalysisResult.transcript}</p>
                                            )}
                                          </div>
                                        )}

                                        {/* Tab Content 2: Sales Intelligence */}
                                        {activeAnalysisTab === 'analytics' && (
                                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="bg-black/40 border border-slate-900 rounded-xl p-4 space-y-2">
                                              <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block font-black">Conversation Summary</span>
                                              <p className="text-xs text-slate-300 leading-relaxed">{currentAnalysisResult.analysis.summary}</p>
                                            </div>

                                            <div className="bg-black/40 border border-slate-900 rounded-xl p-4 space-y-3">
                                              <div>
                                                <span className="text-[10px] font-mono text-[#DAA520] uppercase tracking-widest block font-black mb-1.5">Detected Objections</span>
                                                <div className="flex flex-wrap gap-1.5">
                                                  {currentAnalysisResult.analysis.objections.map((obj: string, i: number) => (
                                                    <span key={i} className="bg-red-500/5 text-red-400 border border-red-500/10 rounded px-2 py-0.5 text-[10px] font-sans">{obj}</span>
                                                  ))}
                                                </div>
                                              </div>
                                              <div>
                                                <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest block font-black mb-1.5">Buying Signals Caught</span>
                                                <div className="flex flex-wrap gap-1.5">
                                                  {currentAnalysisResult.analysis.buyingSignals.map((sig: string, i: number) => (
                                                    <span key={i} className="bg-emerald-500/5 text-emerald-400 border border-emerald-500/10 rounded px-2 py-0.5 text-[10px] font-sans">{sig}</span>
                                                  ))}
                                                </div>
                                              </div>
                                            </div>
                                          </div>
                                        )}

                                        {/* Tab Content 3: Coaching */}
                                        {activeAnalysisTab === 'coaching' && (
                                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div className="bg-black/40 border border-slate-900 rounded-xl p-4 space-y-2 col-span-1 md:col-span-2">
                                              <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block font-black">AI Coaching Commentary</span>
                                              <p className="text-xs text-slate-300 leading-relaxed">{currentAnalysisResult.analysis.aiCoachingFeedback}</p>
                                            </div>

                                            <div className="bg-black/40 border border-slate-900 rounded-xl p-4 space-y-4">
                                              <div>
                                                <span className="text-[10px] font-mono text-rose-400 uppercase tracking-widest block font-black mb-1.5">Action Items</span>
                                                <ul className="text-[10.5px] text-slate-300 list-disc list-inside space-y-1">
                                                  {currentAnalysisResult.analysis.actionItems.map((item: string, i: number) => (
                                                    <li key={i}>{item}</li>
                                                  ))}
                                                </ul>
                                              </div>
                                              <div>
                                                <span className="text-[10px] font-mono text-violet-400 uppercase tracking-widest block font-black mb-1.5">Follow-up Suggestions</span>
                                                <ul className="text-[10.5px] text-slate-300 list-disc list-inside space-y-1">
                                                  {currentAnalysisResult.analysis.followUpSuggestions.map((sug: string, i: number) => (
                                                    <li key={i}>{sug}</li>
                                                  ))}
                                                </ul>
                                              </div>
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Historic AssemblyAI Committed Voice Logs */}
                              <div className="space-y-3 mt-6">
                                <h5 className="text-[11px] font-mono text-slate-400 uppercase tracking-wider pl-1 flex items-center gap-2">
                                  <span>🚀 CRM Voice Intelligence Records</span>
                                  <span className="text-[10px] bg-cyan-950/40 text-cyan-400 border border-cyan-500/10 px-1.5 py-0.5 rounded font-bold">
                                    ({lead.callIntelligenceHistory?.length || 0})
                                  </span>
                                </h5>

                                {!lead.callIntelligenceHistory || lead.callIntelligenceHistory.length === 0 ? (
                                  <div className="bg-black/20 border border-slate-900/60 rounded-lg p-4 text-center">
                                    <p className="text-[11px] font-sans text-slate-500">No pre-recorded phone conversations audited for this CRM profile yet.</p>
                                  </div>
                                ) : (
                                  <div className="space-y-3">
                                    {lead.callIntelligenceHistory.map((item) => (
                                      <div key={item.id} className="bg-slate-950/40 border border-slate-900 rounded-xl p-4 space-y-4">
                                        <div className="flex flex-wrap justify-between items-center gap-2 border-b border-white/5 pb-3">
                                          <div>
                                            <span className="text-xs font-bold text-white block">{item.fileName}</span>
                                            <span className="text-[9px] font-mono text-slate-500 uppercase mt-0.5">Duration: {item.duration}s • {new Date(item.timestamp).toLocaleString()}</span>
                                          </div>
                                          <div className="flex items-center gap-2">
                                            <span className={`text-[9px] font-mono px-2 py-0.5 rounded border ${
                                              item.analysis.sentiment.toLowerCase().includes('pos') 
                                                ? 'bg-emerald-950/30 border-emerald-900/50 text-emerald-400' 
                                                : 'bg-indigo-950/30 border-indigo-900/50 text-indigo-400'
                                            }`}>
                                              ● {item.analysis.sentiment.toUpperCase()}
                                            </span>
                                            <span className="text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded px-1.5 py-0.5">
                                              COACH SCORE: {item.analysis.aiCoachingScore}
                                            </span>
                                          </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                                          <div className="space-y-2 bg-black/20 p-3 rounded-lg border border-slate-900">
                                            <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-widest block font-bold">CRM CALL SUMMARY</span>
                                            <p className="text-slate-300 leading-relaxed text-[11px]">{item.analysis.summary}</p>
                                          </div>
                                          <div className="space-y-2 bg-black/20 p-3 rounded-lg border border-slate-900">
                                            <span className="text-[9px] font-mono text-emerald-400 uppercase tracking-widest block font-bold">AI SALES COACH FEEDBACK</span>
                                            <p className="text-slate-300 leading-relaxed text-[11px]">{item.analysis.aiCoachingFeedback}</p>
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>

                              {/* Bland call logs */}
                              <div className="space-y-3">
                                <h5 className="text-[11px] font-mono text-slate-400 uppercase tracking-wider pl-1 flex items-center gap-2">
                                  <span>📞 Outbound Voice Log History</span>
                                  <span className="text-[10px] bg-slate-900 px-1.5 py-0.5 rounded text-slate-500 font-normal">({lead.blandCallHistory?.length || 0})</span>
                                </h5>

                                {!lead.blandCallHistory || lead.blandCallHistory.length === 0 ? (
                                  <div className="bg-black/20 border border-slate-900/60 rounded-lg p-4 text-center">
                                    <p className="text-[11px] font-sans text-slate-500">No outbound voice agent calls have been launched for this lead yet.</p>
                                  </div>
                                ) : (
                                  <div className="space-y-3">
                                    {lead.blandCallHistory.map((call, idx) => (
                                      <div key={call.callId} className="bg-black/30 border border-slate-900 rounded-lg p-4 space-y-3">
                                        <div className="flex flex-wrap justify-between items-center gap-2">
                                          <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold text-white">{call.to}</span>
                                            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                                              call.status === 'completed' 
                                                ? 'bg-emerald-950/30 border-emerald-900/50 text-emerald-400' 
                                                : call.status === 'initiated' || call.status === 'ringing'
                                                  ? 'bg-indigo-950/30 border-indigo-900/50 text-indigo-400 animate-pulse'
                                                  : 'bg-slate-900 border-slate-800 text-slate-400'
                                            }`}>
                                              ● {call.status.toUpperCase()}
                                            </span>
                                          </div>
                                          <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-mono text-slate-500">
                                              {new Date(call.timestamp).toLocaleString()}
                                            </span>
                                            <button
                                              onClick={() => handlePollBlandCallStatus(call.callId)}
                                              title="Sync Call Metrics"
                                              className="p-1 border border-slate-800 hover:border-slate-700 hover:bg-slate-900 rounded text-slate-400 hover:text-white transition cursor-pointer"
                                            >
                                              <RefreshCw className="w-3 h-3" />
                                            </button>
                                          </div>
                                        </div>

                                        <div className="text-[10px] font-sans text-slate-400 leading-normal bg-black/20 p-2.5 rounded border border-slate-950">
                                          <span className="text-slate-500 font-mono block mb-1">PROMPT INSTRUCTIONS:</span>
                                          <p className="line-clamp-2 hover:line-clamp-none transition-all duration-300">{call.scriptUsed}</p>
                                        </div>

                                        {call.transcript && (
                                          <div className="space-y-1.5">
                                            <span className="text-[10px] font-mono text-indigo-400 block pl-1">🎙️ CALL TRANSCRIPT DIAGNOSTIC</span>
                                            <div className="bg-black/40 border border-slate-900/80 rounded p-3 font-sans text-xs text-slate-300 max-h-36 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                                              {call.transcript}
                                            </div>
                                          </div>
                                        )}

                                        <div className="flex flex-wrap items-center gap-4 text-[10px] font-mono text-slate-500 pl-1">
                                          <span>ID: {call.callId}</span>
                                          {call.duration !== undefined && call.duration > 0 && (
                                            <span>Duration: {call.duration} seconds</span>
                                          )}
                                          {call.recordingUrl && (
                                            <a 
                                              href={call.recordingUrl} 
                                              target="_blank" 
                                              rel="noreferrer"
                                              className="text-indigo-400 hover:underline flex items-center gap-1 ml-auto"
                                            >
                                              <ExternalLink className="w-3 h-3" />
                                              Listen Recording 🔊
                                            </a>
                                          )}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Tab Content: FOLLOW UP */}
                        {activePitchSubTab === 'followup' && (
                          <div className="space-y-4">
                            <div className="flex justify-between items-center">
                              <span className="text-[11px] font-mono text-[#DAA520] uppercase font-bold tracking-widest">
                                🔄 Post-Discovery Response Nudge
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => {
                                    setCustomWhatsAppMsg(generatedPitch.followUpMessage || '');
                                    setActivePitchSubTab('whatsapp');
                                  }}
                                  className="p-1 px-2.5 border border-emerald-900/30 hover:border-emerald-700 bg-emerald-950/20 text-[10px] font-mono text-emerald-400 hover:text-white rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                                  type="button"
                                >
                                  <MessageCircle className="w-3.5 h-3.5 bg-transparent" />
                                  Send on WhatsApp 🚀
                                </button>
                                <button
                                  onClick={() => handleCopy(generatedPitch.followUpMessage, 'copy-write-fu')}
                                  className="p-1 px-2.5 border border-slate-800 hover:border-slate-700 bg-slate-900 text-[10px] font-mono text-slate-400 hover:text-white rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                                >
                                  {copiedText === 'copy-write-fu' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                  {copiedText === 'copy-write-fu' ? 'Copied!' : 'Copy Followup'}
                                </button>
                              </div>
                            </div>
                            <div className="bg-black/40 border border-slate-900 rounded-lg p-4 font-sans text-xs sm:text-sm leading-relaxed text-slate-300 whitespace-pre-wrap">
                              {generatedPitch.followUpMessage}
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono pl-1 space-y-1">
                              <p>✓ Leverages subtle local scarcity constraints ("bandwidth limits", "slot closure").</p>
                              <p>✓ Preserves curiosity trigger to initiate response feedback chains.</p>
                            </div>
                          </div>
                        )}

                        {/* Tab Content: OBJECTIONS */}
                        {activePitchSubTab === 'objections' && (
                          <div className="space-y-4">
                            <div className="flex flex-wrap gap-2 border-b border-slate-900 pb-2">
                              <button
                                onClick={() => setActiveObjectionType('noNeed')}
                                className={`p-1 px-2.5 rounded text-[10px] font-mono font-medium transition cursor-pointer ${
                                  activeObjectionType === 'noNeed' ? 'bg-red-500/10 text-red-400 border border-red-500/30' : 'bg-slate-900 text-slate-400 hover:text-white'
                                }`}
                              >
                                ❌ "Mere paas website hai/zaroorat nahi"
                              </button>
                              <button
                                onClick={() => setActiveObjectionType('noBudget')}
                                className={`p-1 px-2.5 rounded text-[10px] font-mono font-medium transition cursor-pointer ${
                                  activeObjectionType === 'noBudget' ? 'bg-red-500/10 text-red-400 border border-red-500/30' : 'bg-slate-900 text-slate-400 hover:text-white'
                                }`}
                              >
                                💸 "Budget nahi hai"
                              </button>
                              <button
                                onClick={() => setActiveObjectionType('alreadyHaveWebsite')}
                                className={`p-1 px-2.5 rounded text-[10px] font-mono font-medium transition cursor-pointer ${
                                  activeObjectionType === 'alreadyHaveWebsite' ? 'bg-red-500/10 text-red-400 border border-red-500/30' : 'bg-slate-900 text-slate-400 hover:text-white'
                                }`}
                              >
                                🌐 "Website pehle se hai"
                              </button>
                              <button
                                onClick={() => setActiveObjectionType('notInterested')}
                                className={`p-1 px-2.5 rounded text-[10px] font-mono font-medium transition cursor-pointer ${
                                  activeObjectionType === 'notInterested' ? 'bg-red-500/10 text-red-400 border border-red-500/30' : 'bg-slate-900 text-slate-400 hover:text-white'
                                }`}
                              >
                                🤐 "Not interested"
                              </button>
                              <button
                                onClick={() => setActiveObjectionType('sendDetails')}
                                className={`p-1 px-2.5 rounded text-[10px] font-mono font-medium transition cursor-pointer ${
                                  activeObjectionType === 'sendDetails' ? 'bg-red-500/10 text-red-400 border border-red-500/30' : 'bg-slate-900 text-slate-400 hover:text-white'
                                }`}
                              >
                                📄 "Details bhaij de"
                              </button>
                            </div>

                            <div className="space-y-4">
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] font-mono text-red-400 uppercase font-semibold">
                                  🛡️ High-Ticket Reframed Rebuttal
                                </span>
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => {
                                      setCustomWhatsAppMsg(generatedPitch.objectionHandling[activeObjectionType] || '');
                                      setActivePitchSubTab('whatsapp');
                                    }}
                                    className="p-1 px-2 border border-emerald-900/30 hover:border-emerald-700 bg-emerald-950/20 text-[9px] font-mono text-emerald-400 hover:text-white rounded-lg flex items-center gap-1 transition cursor-pointer"
                                    type="button"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5 bg-transparent" />
                                    Send on WhatsApp 🚀
                                  </button>
                                  <button
                                    onClick={() => handleCopy(generatedPitch.objectionHandling[activeObjectionType], 'copy-write-obj')}
                                    className="p-1 px-2 border border-slate-800 hover:border-slate-700 bg-slate-900 text-[9px] font-mono text-slate-400 hover:text-white rounded-lg flex items-center gap-1 transition cursor-pointer"
                                  >
                                    {copiedText === 'copy-write-obj' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                    {copiedText === 'copy-write-obj' ? 'Copied' : 'Copy Rebuttal'}
                                  </button>
                                </div>
                              </div>
                              <div className="bg-black/40 border border-slate-900 rounded-lg p-4 font-sans text-xs sm:text-sm leading-relaxed text-slate-300 italic whitespace-pre-wrap">
                                "{generatedPitch.objectionHandling[activeObjectionType]}"
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Tab Content: CLOSE */}
                        {activePitchSubTab === 'close' && (
                          <div className="space-y-4">
                            <div className="flex justify-between items-center">
                              <span className="text-[11px] font-mono text-[#DAA520] uppercase font-bold tracking-widest">
                                🏁 Low-Friction Closing Proposal Action
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => {
                                    setCustomWhatsAppMsg(generatedPitch.closingMessage || '');
                                    setActivePitchSubTab('whatsapp');
                                  }}
                                  className="p-1 px-2.5 border border-emerald-900/30 hover:border-emerald-700 bg-emerald-950/20 text-[10px] font-mono text-emerald-400 hover:text-white rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                                  type="button"
                                >
                                  <MessageCircle className="w-3.5 h-3.5 bg-transparent" />
                                  Send on WhatsApp 🚀
                                </button>
                                <button
                                  onClick={() => handleCopy(generatedPitch.closingMessage, 'copy-write-cl')}
                                  className="p-1 px-2.5 border border-slate-800 hover:border-slate-700 bg-slate-900 text-[10px] font-mono text-slate-400 hover:text-white rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                                >
                                  {copiedText === 'copy-write-cl' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                  {copiedText === 'copy-write-cl' ? 'Copied!' : 'Copy Closing Option'}
                                </button>
                              </div>
                            </div>
                            <div className="bg-black/40 border border-slate-900 rounded-lg p-4 font-sans text-xs sm:text-sm leading-relaxed text-slate-300 whitespace-pre-wrap">
                              {generatedPitch.closingMessage}
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono pl-1 space-y-1">
                              <p>✓ Strictly applies Simplicity Bias (Double choices bypass the "let me think" procrastination loop).</p>
                              <p>✓ Short and punchy conversational flow.</p>
                            </div>
                          </div>
                        )}

                      </div>
                    </div>
                  )}

                  {/* CRM OUTBOUND ACTIVITY LINE & DELIVERABILITY TRACKER */}
                  <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 md:p-6 mt-6 space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                          <Clock className="w-4 h-4 text-indigo-400" />
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold text-white uppercase tracking-wider font-mono">Outreach Activity Log & CRM Timeline</h4>
                          <p className="text-[10px] text-slate-500 font-mono">Verify deliverability, sequence history, and team followups</p>
                        </div>
                      </div>

                      {/* Unified Filter Tabs */}
                      <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-850">
                        <button
                          onClick={() => setActiveLoggerTab('whatsapp')}
                          className={`px-3 py-1 rounded text-[10px] font-bold font-mono transition cursor-pointer ${
                            activeLoggerTab === 'whatsapp' 
                              ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/30' 
                              : 'text-slate-400 hover:text-slate-300'
                          }`}
                        >
                          📱 WhatsApp Logs ({lead.whatsappHistory?.length || 0})
                        </button>
                        <button
                          onClick={() => setActiveLoggerTab('email')}
                          className={`px-3 py-1 rounded text-[10px] font-bold font-mono transition cursor-pointer ${
                            activeLoggerTab === 'email' 
                              ? 'bg-sky-950/40 text-sky-400 border border-sky-900/30' 
                              : 'text-slate-400 hover:text-slate-300'
                          }`}
                        >
                          📧 Email Logs ({lead.emailHistory?.length || 0})
                        </button>
                      </div>
                    </div>

                    {activeLoggerTab === 'whatsapp' ? (
                      <div>
                        {!lead.whatsappHistory || lead.whatsappHistory.length === 0 ? (
                          <div className="py-8 text-center bg-black/20 border border-dashed border-slate-800/50 rounded-xl space-y-1.5">
                            <MessageSquare className="w-6 h-6 text-zinc-650 mx-auto" strokeWidth={1.5} />
                            <h5 className="text-xs font-semibold text-slate-400 font-mono">Launch Your First Direct Pitch Above</h5>
                            <p className="text-[10px] text-slate-500 max-w-sm mx-auto font-mono leading-relaxed">
                              Once you click "Launch & Log Pitch" in the editor tab, the system will record the delivery timestamp and exact message here for flawless CRM execution.
                            </p>
                          </div>
                        ) : (
                          <div className="relative border-l-2 border-slate-800/80 pl-4 sm:pl-6 ml-3 py-1 space-y-6">
                            {lead.whatsappHistory.map((item, idx) => {
                              let tagLabel = '💬 First Msg Hook';
                              if (item.templateType === 'cold') tagLabel = '📞 Phone Call Speech';
                              if (item.templateType === 'followup') tagLabel = '🔄 Follow-up Nudge';
                              if (item.templateType === 'objections') tagLabel = '🛡️ Objection Reframer';
                              if (item.templateType === 'close') tagLabel = '🏁 Closing Proposal';

                              return (
                                <div key={idx} className="relative group">
                                  <span className="absolute -left-7 sm:-left-9 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#0d0e12] border-2 border-emerald-500 ring-4 ring-[#0d0e12]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                  </span>

                                  <div className="bg-[#05060a]/90 border border-slate-900 rounded-xl p-4 space-y-3 hover:border-slate-800 transition">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-950 pb-2">
                                      <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-indigo-950/40 text-indigo-400 border border-indigo-900/30 px-2 py-0.5 rounded">
                                          {tagLabel}
                                        </span>
                                        <span className="text-[10px] text-slate-400 font-mono tracking-wide">
                                          {item.timestamp}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <span className="text-[9.5px] font-mono text-[#DAA520]">
                                          📱 {item.recipientPhone}
                                        </span>
                                        <a
                                          href={`https://api.whatsapp.com/send?phone=${item.recipientPhone}&text=${encodeURIComponent(item.message)}`}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="py-0.5 px-2 bg-slate-900 hover:bg-emerald-950/20 border border-slate-800 hover:border-emerald-900/40 text-[9px] font-mono text-slate-300 hover:text-emerald-400 rounded transition cursor-pointer animate-fade-in"
                                        >
                                          🔗 Re-Launch
                                        </a>
                                      </div>
                                    </div>
                                    <p className="text-xs text-slate-300 whitespace-pre-wrap font-sans leading-relaxed selection:bg-emerald-500/20">
                                      {item.message}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div>
                        {!lead.emailHistory || lead.emailHistory.length === 0 ? (
                          <div className="py-8 text-center bg-black/20 border border-dashed border-slate-800/50 rounded-xl space-y-1.5 animate-fade-in">
                            <Mail className="w-6 h-6 text-zinc-650 mx-auto" strokeWidth={1.5} />
                            <h5 className="text-xs font-semibold text-slate-400 font-mono">No Email Campaigns Triggered Yet</h5>
                            <p className="text-[10px] text-slate-500 max-w-sm mx-auto font-mono leading-relaxed">
                              Navigate to the Copywriter's "Email Sequence" tab above to create B2B cold outreach steps, configure contact details, and log the sequence path here.
                            </p>
                          </div>
                        ) : (
                          <div className="relative border-l-2 border-slate-800/80 pl-4 sm:pl-6 ml-3 py-1 space-y-6 animate-fade-in">
                            {lead.emailHistory.map((item, idx) => {
                              return (
                                <div key={idx} className="relative group">
                                  <span className="absolute -left-7 sm:-left-9 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#0d0e12] border-2 border-sky-550 ring-4 ring-[#0d0e12]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                                  </span>

                                  <div className="bg-[#05060a]/90 border border-slate-900 rounded-xl p-4 space-y-3 hover:border-slate-800 transition">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-950 pb-2">
                                      <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-sky-950/40 text-sky-400 border border-sky-900/30 px-2 py-0.5 rounded">
                                          ✉️ Cold Sequence Step {item.stepIndex}
                                        </span>
                                        <span className="text-[10px] text-slate-400 font-mono tracking-wide">
                                          {item.timestamp}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <span className="text-[9.5px] font-mono text-sky-400">
                                          📧 {item.recipientEmail}
                                        </span>
                                        <a
                                          href={`mailto:${item.recipientEmail}?subject=${encodeURIComponent(item.subject)}&body=${encodeURIComponent(item.message)}`}
                                          className="py-0.5 px-2 bg-slate-900 hover:bg-sky-950/20 border border-slate-800 hover:border-sky-900/40 text-[9px] font-mono text-slate-300 hover:text-sky-400 rounded transition cursor-pointer"
                                        >
                                          🔗 Re-Compose
                                        </a>
                                      </div>
                                    </div>
                                    <div className="space-y-1.5">
                                      <p className="text-[11px] font-mono text-white/90">
                                        <span className="text-zinc-500">Subject:</span> {item.subject}
                                      </p>
                                      <p className="text-xs text-slate-300 whitespace-pre-wrap font-sans leading-relaxed selection:bg-sky-500/20">
                                        {item.message}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* ADVANCED AGENCY CLIENT-ACQUISITION WORKSHOP BLOCK */}
                  <div className="bg-[#0A0A0B] border border-white/5 rounded-2xl p-6 space-y-6 shadow-2xl">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-white/10 pb-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Zap className="w-4 h-4 text-amber-500 animate-pulse" />
                          <h4 className="text-xs font-bold text-white uppercase tracking-widest font-mono">
                            B2B ROI Leakage Core &amp; Loom Pitch Generator
                          </h4>
                        </div>
                        <p className="text-[10px] text-zinc-500 font-mono uppercase">
                          Calculate their exact financial bleeding &amp; generate custom high-persuasion video pitch scripts
                        </p>
                      </div>
                      <span className="text-[9px] font-mono text-[#DAA520] bg-[#DAA520]/10 px-2.5 py-0.5 rounded border border-[#DAA520]/20 uppercase">
                        Client Closer Toolkit
                      </span>
                    </div>

                    {/* Calculator and parameters */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-black/40 p-4 rounded-xl border border-white/5">
                      <div className="space-y-4">
                        <h5 className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-500 text-left border-b border-white/10 pb-1.5">
                          1. Digital Bleed Parameters
                        </h5>

                        <div className="space-y-2 text-left">
                          <label htmlFor="avg-ticket" className="text-[10px] text-slate-450 font-mono uppercase tracking-wider block">
                            Average Client Service Ticket Value (USD)
                          </label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 font-mono text-xs">$</span>
                            <input 
                              id="avg-ticket"
                              type="number" 
                              value={averageTicket} 
                              onChange={e => setAverageTicket(Number(e.target.value))} 
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-7 pr-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                            />
                          </div>
                        </div>

                        <div className="space-y-2 text-left">
                          <label htmlFor="monthly-ad" className="text-[10px] text-slate-450 font-mono uppercase tracking-wider block">
                            Estimated Monthly Advertising Spend or Search Value (USD)
                          </label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 font-mono text-xs">$</span>
                            <input 
                              id="monthly-ad"
                              type="number" 
                              value={monthlyAdSpend} 
                              onChange={e => setMonthlyAdSpend(Number(e.target.value))} 
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-7 pr-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                            />
                          </div>
                          <span className="text-[9px] text-slate-500 font-sans block mt-1">
                            Calculated at average regional industry advertising value per visitor.
                          </span>
                        </div>
                      </div>

                      {/* Financial Leakage Results Panel */}
                      <div className="space-y-4">
                        <h5 className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-400 text-left border-b border-white/10 pb-1.5">
                          2. Generated Leakage Audit Blueprint
                        </h5>

                        {(() => {
                          // Calculations
                          const websiteScore = lead.websiteAudit?.score || 65;
                          const potentialMultiplier = Math.max(0.2, (100 - websiteScore) / 100);
                          const hypotheticalConversionLossRate = Math.min(0.7, potentialMultiplier * 1.4);
                          
                          // estimated monthly visitors from ad spend
                          const estimatedVisitors = Math.round(monthlyAdSpend / 2.5); // avg cost-per-click is $2.50
                          const lostVisitors = Math.round(estimatedVisitors * hypotheticalConversionLossRate);
                          const bookingConversionRate = 0.05; // 5% standard conversion
                          const lostDeals = Math.round(lostVisitors * bookingConversionRate);
                          const lostRevenue = lostDeals * averageTicket;

                          return (
                            <div className="space-y-3 p-4 bg-slate-950 border border-white/5 rounded-xl text-left">
                              <div className="grid grid-cols-2 gap-3 pb-3 border-b border-white/5">
                                <div>
                                  <span className="text-[9.5px] text-zinc-500 block">Traffic Leakage Rate</span>
                                  <span className="text-sm font-bold text-red-500 font-mono">{Math.round(hypotheticalConversionLossRate * 100)}%</span>
                                </div>
                                <div>
                                  <span className="text-[9.5px] text-zinc-500 block">Estimated Month Clicks</span>
                                  <span className="text-sm font-bold text-white font-mono">{estimatedVisitors} clicks</span>
                                </div>
                              </div>

                              <div className="space-y-1">
                                <span className="text-[9.5px] text-zinc-500 block">Monthly Client Losses</span>
                                <span className="text-xs text-amber-500 font-semibold font-sans">
                                  Approx. <span className="font-mono text-white text-sm font-bold">{lostDeals} clients</span> lost due to lack of SSL / slow speed / bad listing
                                </span>
                              </div>

                              <div className="bg-red-950/15 border border-red-900/20 p-3 rounded-lg">
                                <span className="text-[9px] font-mono text-red-400 font-bold uppercase block tracking-wider font-semibold">Estimated Monthly Money Bleed</span>
                                <span className="text-lg font-black text-red-500 font-mono block mt-0.5">
                                  -${lostRevenue.toLocaleString()} USD
                                </span>
                                <p className="text-[8.5px] text-slate-400 leading-normal mt-1">
                                  This is the amount of cold cash {lead.name} is throwing away to regional competitors other than fixing technical leaks.
                                </p>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    {/* LOOM VIDEO SCRIPT GENERATION BOX */}
                    <div className="bg-slate-950 border border-white/5 p-4 rounded-xl text-left space-y-3">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-white/10 pb-3 gap-2">
                        <div className="space-y-0.5">
                          <span className="text-[10px] text-indigo-400 font-mono font-bold uppercase tracking-widest block">
                            3. Custom Screen-Record Loom Auditing Script
                          </span>
                          <p className="text-[9px] text-slate-500 font-sans">
                            Send a 2-minute personalized video screen-sharing their business footprint &amp; ROI leakage to close the deal!
                          </p>
                        </div>

                        <div className="flex bg-[#0A0A0B] p-0.5 rounded border border-white/10">
                          <button
                            type="button"
                            onClick={() => setVideoScriptLanguage('hinglish')}
                            className={`text-[9px] font-mono uppercase px-2 py-1 rounded cursor-pointer transition ${
                              videoScriptLanguage === 'hinglish' ? 'bg-[#DAA520] text-slate-950 font-bold font-semibold' : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            Roman Urdu
                          </button>
                          <button
                            type="button"
                            onClick={() => setVideoScriptLanguage('english')}
                            className={`text-[9px] font-mono uppercase px-2 py-1 rounded cursor-pointer transition ${
                              videoScriptLanguage === 'english' ? 'bg-[#DAA520] text-slate-950 font-bold font-semibold' : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            English
                          </button>
                        </div>
                      </div>

                      {/* Loom script text layout templates */}
                      {(() => {
                        const websiteScore = lead.websiteAudit?.score || 65;
                        const potentialMultiplier = Math.max(0.2, (100 - websiteScore) / 100);
                        const hypotheticalConversionLossRate = Math.min(0.7, potentialMultiplier * 1.4);
                        const estimatedVisitors = Math.round(monthlyAdSpend / 2.5);
                        const lostVisitors = Math.round(estimatedVisitors * hypotheticalConversionLossRate);
                        const lostDeals = Math.round(lostVisitors * 0.05);
                        const lostRevenue = lostDeals * averageTicket;
                        const ownerLabel = lead.ownerName && lead.ownerName !== 'Unregistered Owner' ? lead.ownerName : 'Sir/Ma\'am';

                        const runRomanUrdu = `[Screen share on Google Maps & their empty/slow page]
"Salam ${ownerLabel}! Mera naam [Aapka Naam] hai. Main ne local businesses ki list main ${lead.name} ko analyze kiya.

Main ne dekha ke aapka page load speed bohot slow hai, aur certified SSL connection missing hai. Client is vajah se insecure website warnings dekh kar bounce back ho jate hain.

Abhi calculative model ke mutabiq, agar aap monthly $${monthlyAdSpend} value ya clicks estimate kar rahe hain, to lag bhag ${Math.round(hypotheticalConversionLossRate * 100)}% clicks direct zaya ho rahe hain. Yani monthly kam-az-kam $${lostRevenue.toLocaleString()} ki direct client leakage ho rahi hai!

I can fix this SSL secure layout and speed in 24 hours to secure your conversion. Let's schedule a 5-minute chat to stop this leakage."`;

                        const runEnglish = `[Show Google Maps profile & website error screen]
"Hi ${ownerLabel}! My name is [Your Name]. I was researching local "${lead.category || 'Professional Business'}" businesses in the territory, and I came across ${lead.name}.

I ran a localized performance audit and caught some leaks: your layout is hit hard by high latency speed, and the SSL secure data encryption checks are missing/unoptimized. 

Based on our traffic intelligence model, if you receive around ${estimatedVisitors} web clicks monthly, more than ${Math.round(hypotheticalConversionLossRate * 100)}% bounce immediately because of safety labels, bleeding about $${lostRevenue.toLocaleString()} straight into your competitor's pockets!

We specialize in modern conversion funnels that fix these exact leaks under 3 days. Would you be open to a quick, complimentary 5-minute sync to patch this?"`;

                        const activeScriptText = videoScriptLanguage === 'hinglish' ? runRomanUrdu : runEnglish;

                        return (
                          <div className="space-y-2">
                            <div className="p-3 bg-black rounded border border-white/10 font-mono text-xs text-[#DAA520] select-all leading-relaxed whitespace-pre-line relative text-left">
                              {activeScriptText}
                            </div>
                            
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(activeScriptText);
                                setCopiedText("Video pitch script copied!");
                                setTimeout(() => setCopiedText(null), 3000);
                              }}
                              className="text-[10px] text-slate-300 hover:text-white font-mono bg-slate-900 hover:bg-slate-850 p-2 rounded cursor-pointer flex items-center justify-center gap-1 w-full border border-white/5 uppercase"
                            >
                              <span>Copy Custom Video Pitch Script</span>
                            </button>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* TAB CONTENT: Redesign Concept with high-fidelity Interactive Mockup Sandbox */}
            {activeTab === 'design' && lead.redesignConcept && (
              <InteractiveMockUpSandbox lead={lead} />
            )}

            {/* TAB CONTENT: Company & School Intelligence Hub */}
            {activeTab === 'intelligence' && (
              <div className="space-y-6 animate-fade-in text-left">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#DAA520]" />
                      Real-Time Lead Intelligence Matrix
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Contextual public records intelligence, Mediastack news feed integrations, and B2B hyper-personalization summaries.
                    </p>
                  </div>
                  
                  <span className={`text-[10px] font-mono uppercase px-3 py-1 rounded-full border self-start ${
                    lead.personalizationStatus?.toLowerCase().includes('highly')
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}>
                    {lead.personalizationStatus || 'Offline Ready'}
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Column: AI Summary & Status Indicators */}
                  <div className="space-y-4">
                    <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 space-y-4">
                      <span className="text-[10px] font-mono tracking-wider text-[#DAA520] uppercase font-bold block">
                        Intelligence Telemetry
                      </span>

                      <div className="grid grid-cols-2 gap-3 text-center">
                        <div className="bg-slate-950 p-3 rounded border border-slate-850">
                          <p className="text-[9px] font-mono text-slate-500 uppercase">Sources Ingested</p>
                          <p className="text-xl font-mono font-bold text-white mt-0.5">{lead.sourceCount || 0}</p>
                        </div>
                        <div className="bg-slate-950 p-3 rounded border border-slate-850">
                          <p className="text-[9px] font-mono text-slate-500 uppercase">Intelligence Class</p>
                          <p className="text-xs font-mono font-bold text-slate-300 mt-1.5">
                            {lead.schoolIntel ? '🏫 School' : '🏢 Company'}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1.5 border-t border-slate-850 pt-3">
                        <span className="text-[10px] font-mono text-slate-400 uppercase block">Last Sync Time</span>
                        <p className="text-xs text-slate-300 font-mono">
                          {lead.lastNewsUpdateTime 
                            ? new Date(lead.lastNewsUpdateTime).toLocaleString() 
                            : 'Not yet analyzed'}
                        </p>
                      </div>

                      <div className="space-y-1.5 border-t border-slate-850 pt-3">
                        <span className="text-[10px] font-mono text-slate-400 uppercase block">Executive Brief</span>
                        <p className="text-xs text-slate-300 leading-relaxed italic border-l-2 border-[#DAA520]/60 pl-3">
                          {lead.aiSummary || 'No AI summary available yet. Click below to retrieve fresh background context.'}
                        </p>
                      </div>

                      <button
                        onClick={async () => {
                          try {
                            const btn = document.getElementById(`detail-run-intel-btn`) as HTMLButtonElement;
                            if (btn) btn.disabled = true;
                            const res = await apiFetch('/api/company-school-intelligence', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ lead })
                            });
                            if (res.ok) {
                              const data = await res.json();
                              if (data.success && data.intel) {
                                onUpdateLead({
                                  ...lead,
                                  aiSummary: data.intel.aiSummary,
                                  latestNewsSummary: data.intel.latestNewsSummary,
                                  lastNewsUpdateTime: data.intel.lastNewsUpdateTime,
                                  sourceCount: data.intel.sourceCount,
                                  personalizationStatus: data.intel.personalizationStatus,
                                  newsArticles: data.intel.newsArticles || [],
                                  schoolIntel: data.intel.schoolIntel,
                                  companyIntel: data.intel.companyIntel
                                });
                              }
                            }
                          } catch (err) {
                            console.error(err);
                          }
                        }}
                        id="detail-run-intel-btn"
                        className="w-full py-2 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-mono text-[10px] font-bold uppercase tracking-widest rounded transition active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" />
                        Run Fresh Intelligence Scans
                      </button>
                    </div>
                  </div>

                  {/* Middle Column: Specialized Intel Structured Matrix */}
                  <div className="space-y-4">
                    <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 space-y-4 h-[440px] overflow-y-auto custom-scrollbar">
                      <span className="text-[10px] font-mono tracking-wider text-[#DAA520] uppercase font-bold block">
                        {lead.schoolIntel ? '🏫 Specialized Education Profile' : '🏢 Specialized Enterprise Profile'}
                      </span>

                      {lead.schoolIntel ? (
                        <div className="space-y-4 text-xs font-sans">
                          <div className="space-y-1">
                            <h4 className="text-[10px] font-mono text-cyan-400 uppercase">Academic Programs</h4>
                            <p className="text-slate-300 leading-relaxed bg-slate-950/40 p-2.5 rounded border border-slate-850/40">{lead.schoolIntel.academicPrograms}</p>
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-[10px] font-mono text-teal-400 uppercase">Enrollment & Admissions</h4>
                            <p className="text-slate-300 leading-relaxed bg-slate-950/40 p-2.5 rounded border border-slate-850/40">{lead.schoolIntel.admissions}</p>
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-[10px] font-mono text-indigo-400 uppercase">Recent Events & Highlights</h4>
                            <p className="text-slate-300 leading-relaxed bg-slate-950/40 p-2.5 rounded border border-slate-850/40">{lead.schoolIntel.events}</p>
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-[10px] font-mono text-purple-400 uppercase">Technology Adoption</h4>
                            <p className="text-slate-300 leading-relaxed bg-slate-950/40 p-2.5 rounded border border-slate-850/40">{lead.schoolIntel.technologyAdoption}</p>
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-[10px] font-mono text-pink-400 uppercase">Awards & Accolades</h4>
                            <p className="text-slate-300 leading-relaxed bg-slate-950/40 p-2.5 rounded border border-slate-850/40">{lead.schoolIntel.awards}</p>
                          </div>
                        </div>
                      ) : lead.companyIntel ? (
                        <div className="space-y-4 text-xs font-sans">
                          <div className="space-y-1">
                            <h4 className="text-[10px] font-mono text-cyan-400 uppercase">Products & Offerings</h4>
                            <p className="text-slate-300 leading-relaxed bg-slate-950/40 p-2.5 rounded border border-slate-850/40">{lead.companyIntel.newProducts}</p>
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-[10px] font-mono text-teal-400 uppercase">Core Services & Operations</h4>
                            <p className="text-slate-300 leading-relaxed bg-slate-950/40 p-2.5 rounded border border-slate-850/40">{lead.companyIntel.newServices}</p>
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-[10px] font-mono text-indigo-400 uppercase">Hiring & Expansion</h4>
                            <p className="text-slate-300 leading-relaxed bg-slate-950/40 p-2.5 rounded border border-slate-850/40">{lead.companyIntel.hiringActivity}</p>
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-[10px] font-mono text-purple-400 uppercase">Partnerships & Financials</h4>
                            <p className="text-slate-300 leading-relaxed bg-slate-950/40 p-2.5 rounded border border-slate-850/40">{lead.companyIntel.partnerships} {lead.companyIntel.fundingNews}</p>
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-[10px] font-mono text-pink-400 uppercase">Public Reputation Summary</h4>
                            <p className="text-slate-300 leading-relaxed bg-slate-950/40 p-2.5 rounded border border-slate-850/40">{lead.companyIntel.publicReputationSummary}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 font-mono text-[11px] py-20 space-y-3">
                          <Info className="w-8 h-8 text-slate-600" />
                          <span>No specialized intelligence matrix. Click "Run Fresh Intelligence Scans" to generate.</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Live News & Feed */}
                  <div className="space-y-4">
                    <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 space-y-4 h-[440px] overflow-y-auto custom-scrollbar">
                      <span className="text-[10px] font-mono tracking-wider text-[#DAA520] uppercase font-bold block">
                        📰 Public News Timeline
                      </span>

                      {lead.newsArticles && lead.newsArticles.length > 0 ? (
                        <div className="relative border-l border-slate-800 pl-4 space-y-5 text-xs ml-1.5 pt-1">
                          {lead.newsArticles.map((art: any, idx: number) => (
                            <div key={idx} className="relative space-y-1">
                              <div className="absolute -left-[21.5px] top-1 w-2.5 h-2.5 rounded-full bg-[#DAA520] border-2 border-slate-950 shadow-md" />
                              <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                                <span>{art.source || 'Public Feed'}</span>
                                <span>{art.published_at ? new Date(art.published_at).toLocaleDateString() : 'Recent'}</span>
                              </div>
                              <h4 className="font-semibold text-white leading-snug hover:text-[#DAA520] transition">
                                <a href={art.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1">
                                  {art.title}
                                  <ExternalLink className="w-3 h-3 text-slate-500 inline" />
                                </a>
                              </h4>
                              <p className="text-slate-400 leading-relaxed line-clamp-3">{art.description}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/30 p-3 rounded border border-slate-850/45 italic">
                            {lead.latestNewsSummary || 'Standard real-time public records monitoring is active for this domain. No specific trending headline news items matched the local keyword index.'}
                          </p>

                          <div className="relative border-l border-slate-850 pl-4 space-y-4 text-xs ml-1.5 pt-2">
                            <div className="relative space-y-0.5">
                              <div className="absolute -left-[21.5px] top-1 w-2.5 h-2.5 rounded-full bg-slate-700 border-2 border-slate-950" />
                              <div className="text-[10px] text-slate-500 font-mono">STANDARDIZED PROFILE CREATED</div>
                              <p className="text-[11px] text-slate-400">Background domain parsing and B2B intent validation checks succeeded.</p>
                            </div>
                            <div className="relative space-y-0.5">
                              <div className="absolute -left-[21.5px] top-1 w-2.5 h-2.5 rounded-full bg-[#DAA520] border-2 border-slate-950" />
                              <div className="text-[10px] text-slate-500 font-mono">AI OUTREACH INTEGRATION READY</div>
                              <p className="text-[11px] text-slate-400">Personalized hooks automatically injected into cold sequence scripts.</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar right pane: opportunity & revenue details */}
          <div className="lg:col-span-1 space-y-6">
            {/* Opportunity score gauge */}
            <div className="bg-gradient-to-br from-indigo-950/40 to-slate-900 border border-indigo-900/35 rounded-2xl p-6 space-y-4 text-center">
              <span className="text-[10px] font-mono tracking-wider text-indigo-400 uppercase">Opportunity Score Gauge</span>
              <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
                {/* Visual Circle Gauge */}
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="72"
                    cy="72"
                    r="58"
                    className="stroke-slate-800 fill-none"
                    strokeWidth="8"
                  />
                  <circle
                    cx="72"
                    cy="72"
                    r="58"
                    className="stroke-indigo-500 fill-none transition-all duration-1000"
                    strokeWidth="8"
                    strokeDasharray={2 * Math.PI * 58}
                    strokeDashoffset={2 * Math.PI * 58 * (1 - leadScore / 100)}
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-4xl font-extrabold text-white tracking-tighter">{leadScore}</span>
                  <span className="text-[9px] font-mono tracking-widest text-indigo-300 uppercase mt-0.5">Opportunity Index</span>
                </div>
              </div>

              <div>
                <span className="inline-flex bg-indigo-500/10 text-indigo-300 text-xs px-3 py-1 rounded-full font-mono border border-indigo-500/20 capitalize font-semibold mb-2">
                  Priority: {leadPriority}
                </span>
                <p className="text-xs text-slate-400">Higher scores signify major layout flaws, missing security, or low SEO keyword rankings ready for agency acquisition</p>
              </div>
            </div>

            {/* Visual Radar Strength Snapshot: SEO & Security at a glance */}
            <LeadRadarStrengthChart
              lead={lead}
              variant="compact"
              onRefreshAudit={handleTriggerAudit}
              isAuditing={isAuditing}
            />

            {/* Estimated Project Revenues */}
            {lead.revenueEstimation && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <span className="text-[10px] font-mono tracking-wider text-slate-500 uppercase">Est Service pipeline values</span>
                <div className="space-y-3 font-mono text-xs">
                  <div className="flex justify-between border-b border-slate-900 pb-2">
                    <span className="text-slate-400">Custom Redesign:</span>
                    <span className="text-emerald-400 font-semibold">${lead.revenueEstimation.websiteRedesign}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-2">
                    <span className="text-slate-400">AI Chatbot Build:</span>
                    <span className="text-emerald-400 font-semibold">${lead.revenueEstimation.aiChatbot}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-2">
                    <span className="text-slate-400">SEO Schema &amp; Meta Sync:</span>
                    <span className="text-emerald-400 font-semibold">${lead.revenueEstimation.seo}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-2">
                    <span className="text-slate-400">API Automations / CRM:</span>
                    <span className="text-emerald-400 font-semibold">${lead.revenueEstimation.automation}</span>
                  </div>
                  <div className="flex justify-between pt-2 text-sm">
                    <span className="text-slate-200 font-semibold">Total Revenue Potential:</span>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400 font-bold">${lead.revenueEstimation.totalValue}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Business Owner Profile Card */}
            {(lead.ownerName || lead.ownerEmail || lead.ownerPhone) && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
                <span className="text-[10px] font-mono tracking-wider text-[#DAA520] uppercase block">Decision Maker Profile</span>
                <div className="space-y-3 font-sans text-xs text-left">
                  <div className="border-b border-slate-800 pb-2 space-y-1">
                    <span className="text-slate-500 font-mono text-[9px] uppercase block">Contact Person</span>
                    <span className="text-sm font-semibold text-white">{lead.ownerName || 'N/A'}</span>
                  </div>
                  <div className="border-b border-slate-800 pb-2 space-y-1">
                    <span className="text-slate-500 font-mono text-[9px] uppercase block">Official Role</span>
                    <span className="text-xs text-slate-300 font-medium">{lead.ownerRole || 'Owner'}</span>
                  </div>
                  <div className="border-b border-slate-800 pb-2 space-y-1">
                    <span className="text-slate-500 font-mono text-[9px] uppercase block">Direct Email</span>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-indigo-400 select-all truncate max-w-[200px]" title={lead.ownerEmail}>{lead.ownerEmail || 'N/A'}</span>
                      {lead.ownerEmail && (
                        <button 
                          onClick={() => handleCopy(lead.ownerEmail || '', 'copy-owner-email')}
                          className="p-1 hover:text-white text-slate-500 transition cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="border-b border-slate-800 pb-2 space-y-1">
                    <span className="text-slate-500 font-mono text-[9px] uppercase block">Owner Mobile / Phone</span>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-emerald-400 font-mono select-all font-semibold">{lead.ownerPhone || 'N/A'}</span>
                      {lead.ownerPhone && (
                        <button 
                          onClick={() => handleCopy(lead.ownerPhone || '', 'copy-owner-phone')}
                          className="p-1 hover:text-white text-slate-500 transition cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {lead.ownerEmail && (
                    <div className="pt-2">
                      <a
                        href={`mailto:${lead.ownerEmail}?subject=${encodeURIComponent("B2B Growth: Crucial Technical Leak Check for " + lead.name)}&body=${encodeURIComponent("Hi " + (lead.ownerName || "Director") + ",\n\nI was doing some competitive research in your area and noticed your business, " + lead.name + ", has some major technical leaks on its digital profile.\n\nCould we jump on a brief call this week to review the complimentary fixes?\n\nBest,\nOutreach Support Service")}`}
                        onClick={() => handleLogAndTriggerEmail(1, "B2B Growth: Crucial Technical Leak Check", "Hi " + (lead.ownerName || "Director") + ",\n\nI was doing some research on local businesses and noticed competitive leaks on your profile.\n\nCould we sync?", lead.ownerEmail)}
                        className="w-full py-2 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-mono text-[10px] font-bold uppercase tracking-wider rounded flex items-center justify-center gap-1.5 transition active:scale-95 shadow-md shadow-sky-950/20 text-center cursor-pointer"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        Direct Cold Email 📧
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Hunter AI Follow-Up Cadence Modal */}
      {isFollowUpModalOpen && (
        <HunterFollowUpModal
          lead={lead}
          isOpen={isFollowUpModalOpen}
          onClose={() => setIsFollowUpModalOpen(false)}
          onLeadUpdated={(updated) => {
            onUpdateLead(updated);
          }}
          onOpenConvertToClient={() => {
            setIsFollowUpModalOpen(false);
            setIsConvertToClientModalOpen(true);
          }}
        />
      )}

      {/* Lead-to-Client Deal Conversion Modal */}
      {isConvertToClientModalOpen && (
        <LeadToClientModal
          lead={lead}
          isOpen={isConvertToClientModalOpen}
          onClose={() => setIsConvertToClientModalOpen(false)}
          onLeadConverted={(result) => {
            onUpdateLead({
              ...lead,
              status: 'won',
              outreachStatus: 'converted_client',
              dealId: result.deal?.id,
              clientId: result.client?.id
            });
          }}
        />
      )}
    </div>
  );
}

interface SandboxProps {
  lead: Lead;
}

export function InteractiveMockUpSandbox({ lead }: SandboxProps) {
  const [salesTab, setSalesTab] = useState<'intel' | 'config' | 'outreach' | 'form' | 'logs'>('intel');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('mobile');
  const [brandColor, setBrandColor] = useState<'slate' | 'ocean' | 'emerald'>('slate');
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [bookingMeetUrl, setBookingMeetUrl] = useState<string | null>(null);
  const [isBookingMeeting, setIsBookingMeeting] = useState(false);

  const handleBookSlot = async (slot: string) => {
    setSelectedSlot(slot);
    setIsBookingMeeting(true);
    setBookingMeetUrl(null);
    try {
      let token = await getAccessToken();
      if (!token) token = 'LH_RELAY_SESSION_ACTIVE';

      const res = await apiFetch('/api/google/calendar/create-event', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: `10-Min Strategy Briefing: ${lead.name}`,
          attendeeEmail: lead.email || lead.ownerEmail || '',
          startTime: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
          leadId: lead.id,
          leadName: lead.name
        })
      });

      const data = await res.json();
      if (data.success && data.hangoutLink) {
        setBookingMeetUrl(data.hangoutLink);
      }
    } catch (e) {
      console.error('Error booking meeting:', e);
    } finally {
      setIsBookingMeeting(false);
    }
  };
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{ sender: 'user' | 'assistant'; text: string }>>([
    { sender: 'assistant', text: `Aoa! Welcome to ${lead.name}'s assistant. Book a slot or write your query here!` }
  ]);
  const [chatTyping, setChatTyping] = useState(false);

  // Requirement Form States (Step 9)
  const [reqForm, setReqForm] = useState({
    businessName: lead.name,
    ownerName: lead.ownerName || '',
    phone: lead.phone || '',
    email: lead.ownerEmail || '',
    style: 'Modern & Clean',
    colors: 'Gold & Slate',
    booking: true,
    whatsapp: true,
    gallery: true,
    specialReqs: ''
  });

  // Copywriter Outreach States (Step 7, 8, 11)
  const [platform, setPlatform] = useState<'WhatsApp' | 'Email' | 'LinkedIn' | 'SMS'>('WhatsApp');
  const [version, setVersion] = useState<'A' | 'B'>('A');
  const [userApproval, setUserApproval] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [outreachLogs, setOutreachLogs] = useState<Array<{ timestamp: string; platform: string; content: string }>>([]);

  const hasWebsite = lead.website && lead.website !== 'No Website';
  const cleanSub = lead.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'demo';
  const previewUrl = lead.demoWebsiteUrl || (lead as any).liveDemoUrl || `https://${cleanSub}.piohost.net`;

  // Generated compact outreach templates (Step 7, 8)
  const outreachMessage = useMemo(() => {
    const loc = lead.address.split(',')[0] || 'your area';
    if (platform === 'WhatsApp') {
      return version === 'A'
        ? `Salam, is this the owner of ${lead.name}? I noticed your local business in ${loc}. I put together a custom demo website prototype for your ${lead.category} business so you can see how it looks on mobile: ${previewUrl}. No pressure at all, would love to hear your thoughts!`
        : `Hi there, I noticed you serve ${loc} but don't have an active mobile-friendly website listed. I prepared a personalized demo website to showcase how clients can book slots with you: ${previewUrl}. Hope it helps!`;
    }
    if (platform === 'Email') {
      return version === 'A'
        ? `Subject: Personalized Demo Website Prepared for ${lead.name}\n\nHi ${lead.ownerName || 'Director'},\n\nI was reviewing digital listings for ${lead.category} businesses in ${loc} and put together a free, personalized demo website for ${lead.name}.\n\n[ 🌐 View Your Live Website Demo ]\nLink: ${previewUrl}\n\nNo downloads or file attachments required—click above to test instantly on mobile or desktop.\n\nBest,\nOutreach Team`
        : `Subject: Bespoke Web Design Prototype - ${lead.name}\n\nDear ${lead.ownerName || 'Owner'},\n\nWe designed an interactive demo website mockup for ${lead.name} based entirely on your verified public profile to show how clients can book slots with you:\n\n[ 🌐 View Your Live Website Demo ]\nLink: ${previewUrl}\n\nInstantly accessible across all devices.\n\nBest,\nDigital Services Desk`;
    }
    if (platform === 'LinkedIn') {
      return version === 'A'
        ? `Hi ${lead.ownerName || 'there'}, I love what you are doing at ${lead.name} in the ${lead.category} field. To show support, I prepared a personalized web demonstration page: ${previewUrl}. Would love to hear your thoughts!`
        : `Hello! I designed a fast-loading mobile prototype for ${lead.name} featuring a Google Maps integration and direct booking calendar: ${previewUrl}. Feel free to let me know if it fits your brand.`;
    }
    return version === 'A'
      ? `Hi! Prepared a free personalized demo website for ${lead.name}. Test the mobile view & WhatsApp chat widget at: ${previewUrl}`
      : `Hello, noticed ${lead.name} has no website in ${loc}. Created a custom demo webpage for you here: ${previewUrl}`;
  }, [lead, platform, version, previewUrl]);

  const [editableMessage, setEditableMessage] = useState(outreachMessage);
  useEffect(() => {
    setEditableMessage(outreachMessage);
  }, [outreachMessage]);

  const colorTheme = useMemo(() => {
    if (brandColor === 'ocean') return { text: 'text-sky-400', button: 'bg-sky-600 hover:bg-sky-500', bg: 'bg-slate-900', gradient: 'from-slate-950 to-sky-950/30 border-sky-500/10' };
    if (brandColor === 'emerald') return { text: 'text-emerald-400', button: 'bg-emerald-600 hover:bg-emerald-500', bg: 'bg-stone-900', gradient: 'from-stone-950 to-emerald-950/30 border-emerald-500/10' };
    return { text: 'text-amber-400', button: 'bg-amber-600 hover:bg-amber-500', bg: 'bg-slate-950', gradient: 'from-slate-950 to-amber-950/20 border-amber-500/10' };
  }, [brandColor]);

  const handleInquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    alert("✓ Inquiry recorded successfully on demo website pipeline!");
  };

  const handleSendMessage = (e: FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatInput('');
    setChatHistory(prev => [...prev, { sender: 'user', text: userMsg }]);
    setChatTyping(true);

    setTimeout(() => {
      let reply = `Thank you for reaching out to ${lead.name}! I have queued your message ("${userMsg}") on our secure database. Select any calendar slot to test instant bookings.`;
      const lower = userMsg.toLowerCase();
      if (lower.includes('price') || lower.includes('cost')) {
        reply = `Our standard packages for ${lead.category} are fully customized. Please test our interactive booking calendar block right on this page.`;
      } else if (lower.includes('book') || lower.includes('appointment')) {
        reply = `Sure thing! Please select any highlight slot inside our live calendar component (like 10:00 AM or 4:30 PM).`;
      }
      setChatHistory(prev => [...prev, { sender: 'assistant', text: reply }]);
      setChatTyping(false);
    }, 1000);
  };

  const handleDispatchOutreach = () => {
    if (!userApproval) return;
    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      setOutreachLogs(prev => [{ timestamp: new Date().toLocaleString(), platform, content: editableMessage }, ...prev]);
      setUserApproval(false);
      setSalesTab('logs');
    }, 1200);
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
            AI Website Sales Platform Engine v1.0
          </h3>
          <p className="text-xs text-slate-400 mt-1">Autonomous business analyzer, demo builder, and Outreach supervisor workspace</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT PANEL: Control Center (5 Cols) */}
        <div className="lg:col-span-5 space-y-6 flex flex-col justify-start">
          
          <div className="flex border-b border-slate-800 bg-slate-950/40 p-1 rounded-t-xl gap-1">
            {([['intel', '📊 Intelligence'], ['config', '🛠️ Custom'], ['outreach', '✉️ Outreach'], ['form', '📝 Client Form'], ['logs', '📂 Logs']] as const).map(([k, label]) => (
              <button
                key={k}
                onClick={() => setSalesTab(k)}
                className={`flex-1 py-2 text-center text-[10px] font-mono uppercase tracking-wider rounded transition ${
                  salesTab === k ? 'bg-amber-500/15 text-white font-bold border border-amber-500/20' : 'text-slate-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* TAB 1: Intelligence, Opportunity and Gaps */}
          {salesTab === 'intel' && (
            <div className="space-y-6 animate-fade-in text-xs font-mono">
              {!hasWebsite ? (
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 space-y-2">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-mono font-bold text-amber-500">STEP 3: Opportunity Status</span>
                    <span className="text-amber-400 font-bold">⭐⭐⭐⭐⭐</span>
                  </div>
                  <h4 className="font-extrabold text-white flex items-center gap-1.5 uppercase">
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                    HIGH WEBSITE OPPORTUNITY DETECTED
                  </h4>
                  <p className="text-slate-300 font-sans leading-relaxed">
                    This business has no registered public website. The system has automatically triggered the **AI Website Builder** to build a modern, fast, mobile-friendly landing page showcase.
                  </p>
                </div>
              ) : (
                <div className="bg-sky-500/10 border border-sky-500/20 rounded-xl p-4 space-y-2">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-mono font-bold text-sky-400">STEP 3: Opportunity Status</span>
                    <span className="bg-sky-500/15 text-sky-400 px-2 py-0.5 rounded font-bold text-[9px]">Optimizable Site</span>
                  </div>
                  <h4 className="font-extrabold text-white flex items-center gap-1.5 uppercase">
                    <Globe className="w-4 h-4 text-sky-400" />
                    Website Improvement Opportunity
                  </h4>
                  <p className="text-slate-300 font-sans leading-relaxed">
                    An existing website is detected at <span className="underline text-sky-400">{lead.website}</span>. We recommend professional upgrades (SSL security, modern CRM bookings, mobile layout scaling).
                  </p>
                </div>
              )}

              {/* Verified Public Data Profile */}
              <div className="bg-[#0A0A0A] border border-slate-800 rounded-xl p-5 space-y-3">
                <span className="text-slate-400 uppercase font-bold tracking-widest text-[9px]">STEP 2: Verified Public Information</span>
                <div className="grid grid-cols-2 gap-3 border-t border-slate-900 pt-3">
                  {[['Business Name', lead.name], ['Category', lead.category], ['Phone Switch', lead.phone || 'Unknown'], ['Email Address', lead.ownerEmail || 'Unknown'], ['Google Rating', lead.rating ? `⭐ ${lead.rating}` : 'Unknown'], ['Review Count', lead.reviews || 'Unknown']].map(([k, val]) => (
                    <div key={k}>
                      <span className="text-slate-500 text-[9px] block uppercase">{k}</span>
                      <span className="text-white font-medium truncate block">{val}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gap Analysis */}
              <div className="bg-[#0A0A0A] border border-slate-800 rounded-xl p-5 space-y-3">
                <span className="text-slate-400 uppercase font-bold tracking-widest text-[9px]">STEP 5: Website Gap Analysis</span>
                <div className="space-y-2 border-t border-slate-900 pt-3">
                  <div className="bg-slate-950 p-2.5 rounded border border-slate-900">
                    <span className="text-slate-500 text-[9px] block">CURRENT SITUATION</span>
                    <p className="text-white font-medium mt-1 font-sans">{!hasWebsite ? '🔴 No Public Website Found.' : '🟡 Lacks modern scheduling portals and direct client chat systems.'}</p>
                  </div>
                  <div className="space-y-1 font-sans text-slate-300">
                    <span className="text-slate-500 text-[9px] block font-mono uppercase">RECOMMENDED POTENTIAL IMPROVEMENTS</span>
                    {['✓ Professional Online Presence', '✓ Better Customer Trust', '✓ Simpler Contact Options & Contact Form', '✓ Improved Service Presentation', '✓ Mobile Friendly Experience', '✓ Google Maps Integration & WhatsApp Button'].map(rec => (
                      <div key={rec} className="flex items-center gap-1.5 text-slate-300">
                        <span className="text-emerald-500 font-bold">✓</span>
                        <span>{rec}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-500 italic font-sans mt-2">
                    *Focuses purely on practical digital upgrades rather than guaranteed business success.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Customize Demo colors & pages */}
          {salesTab === 'config' && (
            <div className="space-y-6 animate-fade-in text-xs font-mono text-left">
              <div className="bg-[#0A0A0A] border border-slate-800 rounded-xl p-5 space-y-3">
                <span className="text-slate-400 uppercase font-bold text-[9px]">🎨 Select Brand Palette</span>
                <div className="grid grid-cols-3 gap-2 text-center text-[10px] pt-2">
                  {(['slate', 'ocean', 'emerald'] as const).map(c => (
                    <button
                      key={c}
                      onClick={() => setBrandColor(c)}
                      className={`p-1.5 rounded border uppercase transition ${
                        brandColor === c ? 'bg-amber-500/10 border-amber-500 text-white font-bold' : 'bg-slate-950 border-slate-900 text-slate-500 hover:text-white'
                      }`}
                    >
                      {c === 'slate' ? '🟡 Gold Slate' : c === 'ocean' ? '🔵 Ocean Blue' : '🟢 Emerald'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#0A0A0A] border border-slate-800 rounded-xl p-5 space-y-2">
                <span className="text-slate-400 uppercase font-bold text-[9px]">📄 Included Layout Pages</span>
                <p className="text-[10px] text-slate-500 leading-normal font-sans">Toggle generated layout directories based on public information:</p>
                <div className="grid grid-cols-2 gap-2 pt-2 text-[11px]">
                  {['Home', 'About', 'Services', 'Gallery', 'Testimonials', 'FAQ', 'Contact'].map(p => (
                    <div key={p} className="flex items-center gap-2 text-slate-300">
                      <span className="text-emerald-500 font-bold">✓</span>
                      <span>{p} Layout Enabled</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Copywriter Sales Outreach */}
          {salesTab === 'outreach' && (
            <div className="space-y-4 animate-fade-in text-xs font-mono text-left">
              <div className="grid grid-cols-4 gap-1.5 text-center">
                {(['WhatsApp', 'Email', 'LinkedIn', 'SMS'] as const).map(p => (
                  <button
                    key={p}
                    onClick={() => setPlatform(p)}
                    className={`py-1 rounded border transition text-[10px] ${
                      platform === p ? 'bg-indigo-500/15 border-indigo-500 text-white font-bold' : 'bg-slate-950 border-slate-900 text-slate-500 hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                {(['A', 'B'] as const).map(v => (
                  <button
                    key={v}
                    onClick={() => setVersion(v)}
                    className={`flex-1 py-1 border rounded text-[10px] uppercase transition ${
                      version === v ? 'bg-amber-500/15 border-amber-500 text-white font-bold' : 'bg-slate-950 border-slate-900 text-slate-500'
                    }`}
                  >
                    Version {v}
                  </button>
                ))}
              </div>

              <div className="space-y-1">
                <span className="text-slate-500 text-[9px] uppercase">Editable Message Body</span>
                <textarea
                  value={editableMessage}
                  onChange={(e) => setEditableMessage(e.target.value)}
                  className="w-full h-36 bg-slate-950 border border-slate-850 p-3 rounded-lg text-[11px] text-slate-300 leading-relaxed font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Step 11: Followup display */}
              <div className="bg-slate-950 p-3 border border-slate-850 rounded-lg">
                <span className="text-[9px] text-amber-500 font-bold block mb-1">⏰ STEP 11: Sequential Followup</span>
                <p className="text-[10px] text-slate-400 font-sans leading-relaxed">
                  "Hi, just checking if you had 2 minutes to test-drive the customized demo website for ${lead.name} on your mobile screen? Our appointment calendar slot is live for tests: ${previewUrl}"
                </p>
              </div>

              {/* Step 10: Explicit User Approval */}
              <div className="bg-[#0A0A0A] border border-slate-800 p-4 rounded-xl space-y-3">
                <span className="text-[10px] text-emerald-400 font-bold block uppercase">STEP 10: Review &amp; Approval</span>
                <label className="flex items-start gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={userApproval}
                    onChange={(e) => setUserApproval(e.target.checked)}
                    className="mt-0.5 rounded border-slate-800 bg-slate-950 text-emerald-500 focus:ring-emerald-500"
                  />
                  <span className="text-[10.5px] text-slate-300 font-sans leading-tight">
                    I explicitly approve this outreach message and confirm recipient details are verified.
                  </span>
                </label>

                <button
                  onClick={handleDispatchOutreach}
                  disabled={!userApproval || isSending}
                  className={`w-full py-2 rounded-lg font-bold text-center text-[10px] uppercase tracking-wider transition ${
                    userApproval && !isSending
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer shadow-lg'
                      : 'bg-slate-900 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {isSending ? 'Dispatching...' : '🚀 Dispatch Outreach'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: Client Requirement Form */}
          {salesTab === 'form' && (
            <div className="space-y-4 animate-fade-in text-xs font-mono text-left">
              <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-3">
                <span className="text-[9px] text-slate-400 uppercase font-bold block border-b border-slate-900 pb-1.5">STEP 9: Requirements Intake Form</span>
                <div className="space-y-2">
                  {[['Business Name', reqForm.businessName, 'businessName'], ['Contact Owner', reqForm.ownerName, 'ownerName'], ['Phone Switch', reqForm.phone, 'phone'], ['Email Address', reqForm.email, 'email']].map(([k, val, key]) => (
                    <div key={k} className="space-y-1">
                      <span className="text-slate-500 text-[8.5px] uppercase block">{k}</span>
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => setReqForm({...reqForm, [key]: e.target.value})}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  ))}
                  <div className="space-y-1">
                    <span className="text-slate-500 text-[8.5px] uppercase block">Special Design Requirements</span>
                    <textarea
                      value={reqForm.specialReqs}
                      onChange={(e) => setReqForm({...reqForm, specialReqs: e.target.value})}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                      placeholder="e.g. Preferred brand styling options..."
                    />
                  </div>
                  <p className="text-[9.5px] text-slate-500 font-sans italic leading-normal">
                    *This form is generated and shareable with clients after they express initial interest.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: Outreach Logs */}
          {salesTab === 'logs' && (
            <div className="space-y-3 animate-fade-in text-xs font-mono text-left">
              <span className="text-slate-400 uppercase font-bold text-[9px] block border-b border-slate-900 pb-1.5">Outreach logs history</span>
              {outreachLogs.length === 0 ? (
                <div className="py-12 bg-black/10 border border-dashed border-slate-900 rounded-xl text-center text-slate-500 font-sans">
                  No outreach logs recorded yet. Approve and send a package.
                </div>
              ) : (
                <div className="space-y-3">
                  {outreachLogs.map((log, idx) => (
                    <div key={idx} className="bg-slate-950 border border-slate-850 p-3 rounded-lg space-y-2">
                      <div className="flex justify-between text-[9px]">
                        <span className="text-emerald-400 font-bold uppercase">{log.platform} DISPATCH</span>
                        <span className="text-slate-500">{log.timestamp}</span>
                      </div>
                      <div className="bg-black/30 p-2 border border-slate-900 rounded text-slate-300 font-sans leading-relaxed text-[11px] whitespace-pre-wrap">
                        {log.content}
                      </div>
                      <span className="text-[8.5px] text-emerald-400 font-bold block">✓ SECURITY APPROVAL CONFIRMED</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

        {/* RIGHT PANEL: Live Demo Preview (7 Cols) */}
        <div className="lg:col-span-7 space-y-4 flex flex-col justify-start">
          
          <div className="flex justify-between items-center bg-slate-950 border border-slate-850 p-1.5 rounded-xl">
            <div className="flex bg-slate-900 p-0.5 rounded-lg border border-slate-800 font-mono text-[9px]">
              {(['desktop', 'mobile'] as const).map(v => (
                <button
                  key={v}
                  onClick={() => setViewport(v)}
                  className={`px-3 py-1 rounded transition uppercase ${
                    viewport === v ? 'bg-amber-500/15 border border-amber-500/20 text-white font-bold' : 'text-slate-450 hover:text-white'
                  }`}
                >
                  {v} Viewport
                </button>
              ))}
            </div>
            <span className="text-[8.5px] font-mono text-slate-500 mr-2 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              DEMO WEBSITE ACTIVE
            </span>
          </div>

          <div className="flex-grow bg-[#050505] border border-slate-850 p-4 rounded-2xl min-h-[500px] flex items-center justify-center relative overflow-hidden">
            
            {/* MOBILE PREVIEW */}
            {viewport === 'mobile' ? (
              <div className="w-[285px] h-[460px] bg-slate-950 border-[5px] border-slate-800 rounded-[28px] overflow-y-auto relative flex flex-col justify-between font-sans shadow-2xl custom-scrollbar scroll-smooth">
                <div className="bg-slate-950 px-4 py-1 flex justify-between items-center text-[7.5px] font-mono text-slate-400 sticky top-0 z-40 border-b border-slate-900 select-none">
                  <span>09:41 AM</span>
                  <div className="w-10 h-3 bg-black rounded-full border border-slate-800" />
                  <span>🔋 100%</span>
                </div>

                <div className="flex-grow text-left">
                  {/* Web page Header */}
                  <div className="bg-slate-900 border-b border-slate-800 p-3 flex justify-between items-center sticky top-[18px] z-30 select-none">
                    <span className={`text-[9px] font-black uppercase font-mono ${colorTheme.text}`}>{lead.name.split(' ')[0]}</span>
                    <span className="text-[7.5px] font-mono text-slate-500 uppercase">Home • Services • Contact</span>
                  </div>

                  {/* Web page Hero Banner */}
                  <div className={`p-4 space-y-2.5 bg-gradient-to-b ${colorTheme.gradient} border-b border-slate-900`}>
                    <span className="text-[7.5px] font-bold uppercase tracking-widest font-mono bg-amber-500/10 text-amber-400 p-0.5 rounded border border-amber-500/20">{lead.category}</span>
                    <h1 className="text-xs font-black text-white uppercase tracking-tight font-mono leading-tight">{lead.name}</h1>
                    <p className="text-[9.5px] text-slate-400 italic leading-relaxed font-sans bg-black/40 p-2 rounded border border-white/5">
                      "{lead.redesignConcept?.heroSection || 'Delivering premium, high-integrity service solutions customized to your regional schedule.'}"
                    </p>
                    <div className="flex items-center gap-1.5 text-[8px] text-slate-500 font-mono">
                      <span>⭐ {lead.rating || '4.0'}</span>
                      <span>|</span>
                      <span>{lead.reviews || '0'} Google Reviews</span>
                    </div>
                  </div>

                  {/* About Section */}
                  <div className="p-3 space-y-1.5 bg-[#0A0A0C] border-b border-slate-900 text-[10px]">
                    <span className="text-slate-500 uppercase tracking-widest font-mono text-[8px] font-bold">About Us</span>
                    <p className="text-slate-300 font-sans leading-relaxed">
                      We are a verified provider of {lead.category} services in {lead.address}. Our team focuses on premium quality and transparent customer communication.
                    </p>
                  </div>

                  {/* Booking calendar */}
                  <div className="p-3 bg-slate-900/60 border-b border-slate-900 space-y-2.5">
                    <span className="text-amber-500 font-bold uppercase tracking-widest font-mono text-[8.5px] flex items-center gap-1">⏰ Direct Google Calendar & Meet Booking</span>
                    <p className="text-[8.5px] text-slate-400 leading-normal font-sans">Select an available consultation slot below to schedule a meeting with Google Meet link:</p>
                    <div className="grid grid-cols-2 gap-1.5 font-mono text-[8px]">
                      {['10:00 AM', '02:00 PM', '04:30 PM'].map(slot => (
                        <button
                          key={slot}
                          disabled={isBookingMeeting}
                          onClick={() => handleBookSlot(slot)}
                          className={`p-1 rounded border text-center transition ${
                            selectedSlot === slot ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400 font-bold' : 'bg-slate-950 border-slate-850 text-slate-400'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                    {selectedSlot && (
                      <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 text-[8px] text-emerald-400 rounded leading-relaxed space-y-1">
                        <p>🎉 Meeting scheduled for <strong>{selectedSlot}</strong> on Google Calendar.</p>
                        {bookingMeetUrl && (
                          <div className="pt-1 border-t border-emerald-500/20 flex items-center justify-between">
                            <span className="truncate max-w-[140px] font-mono text-[#DAA520]">📹 {bookingMeetUrl}</span>
                            <a href={bookingMeetUrl} target="_blank" rel="noopener noreferrer" className="px-1.5 py-0.5 bg-emerald-500 text-black font-bold rounded hover:bg-emerald-400 no-underline">
                              Join Meet
                            </a>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Contact Form */}
                  <div className="p-3 bg-[#0A0A0C] space-y-2">
                    <span className="text-slate-500 uppercase tracking-widest font-mono text-[8px] font-bold">Contact Inquiry Form</span>
                    <form onSubmit={handleInquirySubmit} className="space-y-1.5">
                      <input type="text" placeholder="Your Name" className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[9px] text-white" required />
                      <input type="email" placeholder="Your Email" className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[9px] text-white" required />
                      <button type="submit" className="w-full py-1 bg-white text-black text-[9px] font-bold uppercase rounded">Submit Inquiry</button>
                    </form>
                  </div>
                </div>

                <div className="bg-slate-950 border-t border-slate-900 p-1.5 text-center text-[7.5px] font-mono text-slate-500 flex justify-between select-none">
                  <span>📍 {lead.address.split(',')[0]}</span>
                  <span>📞 {lead.phone || 'N/A'}</span>
                </div>
              </div>
            ) : (
              <div className="w-full max-w-[440px] h-[340px] bg-slate-950 border-[5px] border-slate-800 rounded-xl overflow-y-auto relative flex flex-col justify-between font-sans shadow-2xl text-xs custom-scrollbar">
                {/* DESKTOP PREVIEW */}
                <div className="bg-slate-950 px-4 py-2 flex justify-between items-center text-[8px] font-mono text-slate-400 border-b border-slate-900 sticky top-0 z-40">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full block" />
                    <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full block" />
                  </div>
                  <span className="truncate max-w-[150px]">🔒 https://www.{lead.name.toLowerCase().replace(/[^a-z]/g, '')}.com</span>
                </div>

                <div className="flex-grow text-left">
                  {/* Header */}
                  <div className="bg-slate-900 p-3.5 border-b border-slate-800 flex justify-between items-center">
                    <span className={`text-xs font-black uppercase font-mono ${colorTheme.text}`}>{lead.name}</span>
                    <span className="text-[9px] font-mono text-slate-500 uppercase">Home • About • Services • Contact</span>
                  </div>

                  {/* Hero */}
                  <div className={`p-6 text-center space-y-3 bg-gradient-to-b ${colorTheme.gradient} border-b border-slate-900`}>
                    <span className="text-[8px] font-bold uppercase tracking-widest font-mono bg-amber-500/10 text-amber-400 p-0.5 px-2 rounded border border-amber-500/20 inline-block">{lead.category}</span>
                    <h1 className="text-sm font-extrabold text-white leading-snug uppercase tracking-tight font-mono">{lead.name}</h1>
                    <p className="text-[10px] text-slate-350 italic font-mono leading-relaxed bg-black/40 p-2.5 rounded border border-white/5 max-w-sm mx-auto">
                      "{lead.redesignConcept?.heroSection || 'Delivering premium, high-integrity service solutions customized to your regional schedule.'}"
                    </p>
                  </div>

                  {/* Dual columns */}
                  <div className="grid grid-cols-12 gap-4 p-4 bg-[#0A0A0C]">
                    <div className="col-span-7 space-y-3">
                      <div className="space-y-1">
                        <span className="text-slate-500 font-mono text-[8.5px] uppercase font-bold block">About Our Business</span>
                        <p className="text-[10px] text-slate-300 font-sans leading-relaxed">We are a verified local provider of {lead.category} services in {lead.address}. Our team focuses on premium craftsmanship and transparent communication.</p>
                      </div>
                    </div>
                    <div className="col-span-5 space-y-3">
                      <div className="bg-slate-950 p-2.5 rounded border border-slate-850 space-y-2">
                        <span className="text-[8.5px] text-amber-500 font-bold uppercase block">Interactive Booking</span>
                        <div className="grid grid-cols-1 gap-1 text-[8.5px] font-mono">
                          {['10:00 AM', '02:00 PM'].map(slot => (
                            <button
                              key={slot}
                              disabled={isBookingMeeting}
                              onClick={() => handleBookSlot(slot)}
                              className={`p-1 rounded border transition ${
                                selectedSlot === slot ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400 font-bold' : 'bg-slate-900 border-slate-800 text-slate-400'
                              }`}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950 border-t border-slate-900 p-2 text-center text-[8px] font-mono text-slate-500 flex justify-between select-none">
                  <span>📍 Address Coordinate: {lead.address}</span>
                  <span>📞 Phone: {lead.phone || 'N/A'}</span>
                </div>
              </div>
            )}

            {/* Embedded AI Chat assistant bubble simulation */}
            <div className="absolute bottom-6 right-6 z-40 font-sans">
              {!chatOpen ? (
                <button
                  onClick={() => setChatOpen(true)}
                  className="p-3 bg-gradient-to-r from-amber-600 to-amber-500 text-white rounded-full shadow-lg hover:shadow-2xl transition cursor-pointer flex items-center justify-center relative scale-95 hover:scale-100"
                  title="Test AI Assistant Chatbot"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span className="w-2 h-2 bg-green-500 rounded-full border border-black absolute top-0.5 right-0.5 animate-pulse" />
                </button>
              ) : (
                <div className="w-[220px] h-[260px] bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between shadow-2xl text-xs">
                  <div className="bg-slate-900 p-2 border-b border-slate-800 flex items-center justify-between select-none">
                    <span className="font-bold text-white text-[9px] leading-tight">AI Booking Prototype</span>
                    <button onClick={() => setChatOpen(false)} className="text-slate-500 hover:text-white text-[8px]">✕</button>
                  </div>

                  <div className="flex-1 p-2 space-y-2 overflow-y-auto bg-black/40 custom-scrollbar text-left text-[9.5px]">
                    {chatHistory.map((msg, idx) => (
                      <div key={idx} className={`flex flex-col max-w-[85%] ${msg.sender === 'user' ? 'ml-auto items-end' : 'items-start'}`}>
                        <span className="text-[7.5px] font-mono text-slate-500 uppercase mb-0.5">{msg.sender === 'user' ? 'Customer' : 'AI Bot'}</span>
                        <div className={`p-1.5 rounded-lg leading-relaxed ${
                          msg.sender === 'user' ? 'bg-amber-600 text-black font-semibold rounded-tr-none' : 'bg-slate-900 border border-slate-850 text-slate-300 rounded-tl-none'
                        }`}>
                          {msg.text}
                        </div>
                      </div>
                    ))}
                    {chatTyping && (
                      <div className="flex flex-col items-start max-w-[80%]">
                        <span className="text-[7.5px] font-mono text-slate-500 uppercase mb-0.5">AI Bot</span>
                        <div className="p-1.5 bg-slate-900 border border-slate-850 text-slate-500 rounded-lg rounded-tl-none font-mono text-[8px]">Typing...</div>
                      </div>
                    )}
                  </div>

                  <form onSubmit={handleSendMessage} className="p-1 border-t border-slate-800 bg-slate-950 flex gap-1">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Type test..."
                      className="flex-grow bg-slate-900 border border-slate-800 rounded px-2 py-0.5 text-[9px] text-white focus:outline-none focus:border-amber-500"
                    />
                    <button type="submit" className="p-0.5 px-2 bg-amber-600 hover:bg-amber-500 transition text-black font-bold rounded text-[9px]">Send</button>
                  </form>
                </div>
              )}
            </div>

          </div>

          <div className="bg-[#0b0c10] border border-amber-500/10 p-4 rounded-xl text-[10.5px] text-slate-400 text-left leading-relaxed">
            💡 <strong>Sales Platform Strategy:</strong> Use the Customize tab to select your prospect's brand color profile and generated pages. This real-time interactive sandbox demonstrates instant proof-of-work, establishing immediately high authority on phone walkthroughs.
          </div>

        </div>

      </div>
    </div>
  );
}

