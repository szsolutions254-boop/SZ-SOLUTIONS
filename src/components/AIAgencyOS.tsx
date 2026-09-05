/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Flame, Sparkles, Send, User, Briefcase, Plus, RefreshCw, Terminal, 
  Webhook, HelpCircle, Activity, Globe, CheckCircle2, Clock, Mail, 
  Trash, ArrowRight, Shield, Database, Coins, Code, Clipboard, Receipt, 
  Settings, Users, Layers, ExternalLink, BarChart2, Server, ShieldCheck, Check, Rocket
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Lead as FirestoreLead } from '../types';
import { apiFetch } from '../utils/api';

interface Lead {
  id: string;
  user_id: string;
  name: string;
  niche: string;
  contact: string;
  status: 'new' | 'contacted' | 'converted';
}

interface Client {
  id: string;
  user_id: string;
  name: string;
  business_type: string;
  budget: number;
  requirements: string;
  status: 'active' | 'completed';
}

interface Project {
  id: string;
  client_id: string;
  title: string;
  status: 'in-progress' | 'completed';
  ai_plan: {
    tagline?: string;
    strategy?: string;
    kpi?: string;
  };
  final_report?: string;
}

interface Task {
  id: string;
  project_id: string;
  department: 'sales' | 'marketing' | 'dev' | 'creative' | 'support' | 'finance';
  ai_agent: string;
  status: 'pending' | 'in-progress' | 'completed';
  result: {
    action?: string;
    output?: string;
    metric?: string;
  };
}

interface AiLog {
  id: string;
  message: string;
  type: string;
  created_at: string;
}

export default function AIAgencyOS({ currentUser }: { currentUser?: FirebaseUser | null }) {
  // Real-time Firestore Leads & Stats State
  const [firestoreLeads, setFirestoreLeads] = useState<FirestoreLead[]>([]);
  const [isFirestoreLoading, setIsFirestoreLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!currentUser) {
      setFirestoreLeads([]);
      return;
    }
    setIsFirestoreLoading(true);
    try {
      const q = query(collection(db, 'leads'), where('userId', '==', currentUser.uid));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const loaded: FirestoreLead[] = [];
        snapshot.forEach((doc) => {
          loaded.push(doc.data() as FirestoreLead);
        });
        setFirestoreLeads(loaded);
        setIsFirestoreLoading(false);
      }, (error) => {
        setIsFirestoreLoading(false);
        try {
          handleFirestoreError(error, OperationType.LIST, 'leads');
        } catch (e) {
          console.error("Firestore permission or access error:", e);
        }
      });
      return () => unsubscribe();
    } catch (err) {
      console.error("Firestore loading error:", err);
      setIsFirestoreLoading(false);
    }
  }, [currentUser]);

  // Auth simulation state
  const [currentUserEmail, setCurrentUserEmail] = useState<string>("szsolutions254@gmail.com");
  const [currentUserName, setCurrentUserName] = useState<string>("Premium Growth Admin");
  const [currentUserId, setCurrentUserId] = useState<string>("user-1");
  const [authEmailInput, setAuthEmailInput] = useState<string>("");
  const [authNameInput, setAuthNameInput] = useState<string>("");
  const [showAuthForm, setShowAuthForm] = useState<boolean>(false);

  // Core business database state
  const [leads, setLeads] = useState<Lead[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [aiLogs, setAiLogs] = useState<AiLog[]>([]);

  // UI state
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [ceoCommand, setCeoCommand] = useState<string>("");
  const [isCeoRunning, setIsCeoRunning] = useState<boolean>(false);
  const [ceoFeedback, setCeoFeedback] = useState<string | null>(null);

  // Forms state
  const [newLeadName, setNewLeadName] = useState("");
  const [newLeadNiche, setNewLeadNiche] = useState("");
  const [newLeadContact, setNewLeadContact] = useState("");
  const [isAddingLead, setIsAddingLead] = useState(false);

  const [intakeBusinessName, setIntakeBusinessName] = useState("");
  const [intakeBusinessType, setIntakeBusinessType] = useState("");
  const [intakeBudget, setIntakeBudget] = useState("2000");
  const [intakeRequirements, setIntakeRequirements] = useState("");
  const [isIntakeRunning, setIsIntakeRunning] = useState(false);

  const [isLoadingMainData, setIsLoadingMainData] = useState(false);
  const [isProjectGenerating, setIsProjectGenerating] = useState(false);
  const [isProjectDelivering, setIsProjectDelivering] = useState(false);
  const [viewingLogType, setViewingLogType] = useState<string>("all");

  const [webhookUrlCopied, setWebhookUrlCopied] = useState<string | null>(null);

  // Deployment Workflow state
  const [deploymentProgress, setDeploymentProgress] = useState<number>(100);
  const [activeDeploymentStage, setActiveDeploymentStage] = useState<number>(5);
  const [isDeployingWorkflow, setIsDeployingWorkflow] = useState<boolean>(false);
  const [deploymentLogMessage, setDeploymentLogMessage] = useState<string>('All 5 deployment stages verified and active on edge CDN.');

  const DEPLOYMENT_STAGES = [
    {
      id: 1,
      name: 'AI Analysis',
      description: 'Code synthesis, strategy auditing & structural blueprinting',
      icon: Sparkles,
    },
    {
      id: 2,
      name: 'File Generation',
      description: 'Bundling TSX/Tailwind assets, UI components & static builds',
      icon: Code,
    },
    {
      id: 3,
      name: 'Cloud Deployment',
      description: 'Container image building, edge serverless dispatch & routing',
      icon: Server,
    },
    {
      id: 4,
      name: 'DNS Propagation',
      description: 'Global CDN edge node cache sync & CNAME resolution',
      icon: Globe,
    },
    {
      id: 5,
      name: 'SSL Verification',
      description: 'TLS 1.3 handshake, certificate issuance & HTTPS active status',
      icon: ShieldCheck,
    },
  ];

  const startDeploymentWorkflow = async (projectId: string) => {
    setIsDeployingWorkflow(true);
    setDeploymentProgress(0);
    setActiveDeploymentStage(1);
    setDeploymentLogMessage('Initiating AI Analysis stage...');

    const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

    // Stage 1: AI Analysis
    setDeploymentProgress(10);
    setDeploymentLogMessage('Stage 1 [AI Analysis]: Synthesizing site architecture, SEO tags, and conversion funnels...');
    await delay(700);
    setDeploymentProgress(20);

    // Stage 2: File Generation
    setActiveDeploymentStage(2);
    setDeploymentLogMessage('Stage 2 [File Generation]: Bundling responsive React components, Tailwind CSS assets, and metadata...');
    await delay(800);
    setDeploymentProgress(45);

    // Stage 3: Cloud Deployment
    setActiveDeploymentStage(3);
    setDeploymentLogMessage('Stage 3 [Cloud Deployment]: Shipping Docker container & deploying serverless routes to Cloud Run edge...');
    await delay(900);
    setDeploymentProgress(70);

    // Stage 4: DNS Propagation
    setActiveDeploymentStage(4);
    setDeploymentLogMessage('Stage 4 [DNS Propagation]: Propagating CNAME records across 240+ global Cloudflare edge POPs...');
    await delay(750);
    setDeploymentProgress(90);

    // Stage 5: SSL Verification
    setActiveDeploymentStage(5);
    setDeploymentLogMessage('Stage 5 [SSL Verification]: Issuing Let\'s Encrypt SAN TLS 1.3 certificate & enforcing HTTPS...');
    await delay(750);
    setDeploymentProgress(100);

    setDeploymentLogMessage('Deployment Workflow Completed! Site is live with full SSL & CDN optimization.');
    setIsDeployingWorkflow(false);

    // Trigger delivery compilation
    handleDeliverClientProject(projectId);
  };

  // Fetch full data from server matching user workspace isolation
  const fetchWorkspaceData = async (userId: string) => {
    setIsLoadingMainData(true);
    try {
      const response = await apiFetch(`/api/agency-os/data?userId=${userId}`);
      const data = await response.json();
      if (data.success) {
        setLeads(data.leads || []);
        setClients(data.clients || []);
        setProjects(data.projects || []);
        setTasks(data.tasks || []);
        setAiLogs(data.ai_logs || []);
        
        // Auto select first project
        if (data.projects && data.projects.length > 0 && !selectedProjectId) {
          setSelectedProjectId(data.projects[0].id);
        }
      }
    } catch (err) {
      console.error("Workspace loading exception: ", err);
    } finally {
      setIsLoadingMainData(false);
    }
  };

  useEffect(() => {
    fetchWorkspaceData(currentUserId);
  }, [currentUserId]);

  // Auth registration/Sign-in trigger
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmailInput.trim()) return;

    try {
      const response = await apiFetch('/api/agency-os/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authEmailInput, name: authNameInput })
      });
      const data = await response.json();
      if (data.success) {
        setCurrentUserId(data.userId);
        setCurrentUserEmail(data.user.email);
        setCurrentUserName(data.user.name);
        setAuthEmailInput("");
        setAuthNameInput("");
        setShowAuthForm(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add individual lead manually
  const handleAddLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadName.trim() || !newLeadContact.trim()) return;

    setIsAddingLead(true);
    try {
      const response = await apiFetch('/api/agency-os/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUserId,
          name: newLeadName,
          niche: newLeadNiche,
          contact: newLeadContact
        })
      });
      const data = await response.json();
      if (data.success) {
        setNewLeadName("");
        setNewLeadNiche("");
        setNewLeadContact("");
        fetchWorkspaceData(currentUserId);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAddingLead(false);
    }
  };

  // Dispatch live command to CEO AI agent
  const handleDispatchCeo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ceoCommand.trim()) return;

    setIsCeoRunning(true);
    setCeoFeedback(null);
    try {
      const response = await apiFetch('/api/ceo-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          command: ceoCommand,
          userId: currentUserId,
          projectId: selectedProjectId
        })
      });
      const data = await response.json();
      if (data.success) {
        setCeoFeedback(`CEO AI dispatched execution strategy successfully. Mapped and generated ${data.tasks?.length || 6} individual professional department actions.`);
        setCeoCommand("");
        fetchWorkspaceData(currentUserId);
      } else {
        setCeoFeedback(`CEO Failure: ${data.error || 'Server error'}`);
      }
    } catch (err: any) {
      setCeoFeedback(`Connection Timeout/Error: ${err.message}`);
    } finally {
      setIsCeoRunning(false);
    }
  };

  // Intake pipeline creation trigger
  const handleClientIntake = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!intakeBusinessName.trim() || !intakeBusinessType.trim()) return;

    setIsIntakeRunning(true);
    try {
      const response = await apiFetch('/api/client-intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUserId,
          businessName: intakeBusinessName,
          businessType: intakeBusinessType,
          budget: Number(intakeBudget),
          requirements: intakeRequirements,
          preferences: 'Premium High Load Conversions'
        })
      });
      const data = await response.json();
      if (data.success) {
        setIntakeBusinessName("");
        setIntakeBusinessType("");
        setIntakeRequirements("");
        fetchWorkspaceData(currentUserId);
        if (data.projectId) {
          setSelectedProjectId(data.projectId);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsIntakeRunning(false);
    }
  };

  // Compile full plan JSON strategy for client
  const handleRecompileProjectPlan = async (clientId: string) => {
    setIsProjectGenerating(true);
    try {
      const res = await apiFetch('/api/generate-project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId })
      });
      const data = await res.json();
      if (data.success) {
        fetchWorkspaceData(currentUserId);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsProjectGenerating(false);
    }
  };

  // Mark project completed & compile Senior Partner report
  const handleDeliverClientProject = async (projectId: string) => {
    setIsProjectDelivering(true);
    try {
      const res = await apiFetch('/api/deliver-project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId })
      });
      const data = await res.json();
      if (data.success) {
        fetchWorkspaceData(currentUserId);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsProjectDelivering(false);
    }
  };

  // Trigger webhooks mockup simulation locally
  const simulateWebhookInflow = async (urlStr: string, payload: any) => {
    try {
      const res = await apiFetch(urlStr, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        fetchWorkspaceData(currentUserId);
        alert(`Webhook Simulated Successfully!\nMessage: ${data.message || 'Updated Server Database'}`);
      }
    } catch (err: any) {
      alert(`Webhook simulation failed: ${err.message}`);
    }
  };

  const copyWebhookUrl = (text: string) => {
    navigator.clipboard.writeText(text);
    setWebhookUrlCopied(text);
    setTimeout(() => setWebhookUrlCopied(null), 2000);
  };

  // Firestore statistics calculations
  const fLeadsCount = firestoreLeads.length;
  const fWonCount = firestoreLeads.filter(l => l.status === 'won').length;
  const fNegotiationCount = firestoreLeads.filter(l => l.status === 'negotiation').length;
  const fContactedCount = firestoreLeads.filter(l => l.status === 'contacted').length;
  const fNewCount = firestoreLeads.filter(l => l.status === 'new').length;
  const fMeetingCount = firestoreLeads.filter(l => l.status === 'meeting').length;
  const fProposalSentCount = firestoreLeads.filter(l => l.status === 'proposal_sent').length;
  const fRepliedCount = firestoreLeads.filter(l => l.status === 'replied').length;
  const fLostCount = firestoreLeads.filter(l => l.status === 'lost').length;

  let totalEmails = 0;
  let totalWhatsApps = 0;
  let emailOpened = 0;
  let emailReplied = 0;

  firestoreLeads.forEach(l => {
    totalEmails += l.emailHistory?.length || 0;
    totalWhatsApps += l.whatsappHistory?.length || 0;
    l.emailHistory?.forEach(e => {
      if (e.status === 'opened') emailOpened++;
      if (e.status === 'replied') emailReplied++;
    });
  });

  const totalOutreaches = totalEmails + totalWhatsApps;
  const pipelineValue = firestoreLeads.reduce((acc, l) => acc + (l.revenueEstimation?.totalValue || 0), 0);
  const conversionRate = fLeadsCount ? ((fWonCount / fLeadsCount) * 100).toFixed(1) : '0';
  const responseRate = totalOutreaches ? (((emailReplied + fRepliedCount) / totalOutreaches) * 100).toFixed(1) : '0';

  // Math totals calculation
  const totalLeadsCount = leads.length;
  const activeClientsCount = clients.filter(c => c.status === 'active').length;
  const completedProjectsCount = projects.filter(p => p.status === 'completed').length;
  const totalMonthlyRetainer = clients.reduce((acc, c) => acc + (c.budget || 0), 0);

  // Selected Active state helpers
  const activeProject = projects.find(p => p.id === selectedProjectId);
  const activeProjectClient = activeProject ? clients.find(c => c.id === activeProject.client_id) : null;
  const filteredTasks = tasks.filter(t => t.project_id === selectedProjectId);
  const selectedTaskObj = tasks.find(t => t.id === selectedTaskId) || (filteredTasks.length > 0 ? filteredTasks[0] : null);

  // Filter logs
  const filteredLogs = aiLogs.filter(log => {
    if (viewingLogType === 'all') return true;
    return log.type === viewingLogType;
  });

  return (
    <div className="space-y-8 animate-fade-in text-slate-100">
      
      {/* Header Bar */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] uppercase tracking-widest font-mono bg-violet-500/10 text-violet-400 border border-violet-500/20">
              Autonomous Hub
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono text-emerald-400 uppercase tracking-widest">Active Sim Node</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-wider uppercase font-sans mt-1">
            AI Agency OS <span className="font-light text-slate-400">| Workspaces Console</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Simulate a full autonomous agency layout combining the CEO AI brain, client ingestion funnels, department code creation pipelines, and live action triggers.
          </p>
        </div>

        {/* Tenant Auth section */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full xl:w-auto">
          {showAuthForm ? (
            <form onSubmit={handleAuthSubmit} className="bg-slate-900 border border-white/10 rounded-xl p-3 flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <input 
                type="text" 
                placeholder="Name" 
                required
                value={authNameInput}
                onChange={e => setAuthNameInput(e.target.value)}
                className="bg-black/60 border border-white/10 text-xs px-2.5 py-1.5 rounded-lg text-white focus:outline-none focus:border-violet-500"
              />
              <input 
                type="email" 
                placeholder="Workspace Email" 
                required
                value={authEmailInput}
                onChange={e => setAuthEmailInput(e.target.value)}
                className="bg-black/60 border border-white/10 text-xs px-2.5 py-1.5 rounded-lg text-white focus:outline-none focus:border-violet-500"
              />
              <div className="flex gap-1.5">
                <button type="submit" className="bg-violet-600 hover:bg-violet-700 px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold text-white uppercase tracking-wider cursor-pointer transition">
                  Load OS
                </button>
                <button type="button" onClick={() => setShowAuthForm(false)} className="bg-white/5 hover:bg-white/10 px-2 rounded-lg text-xs cursor-pointer">
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-slate-950 border border-white/10 rounded-2xl p-4 flex justify-between items-center gap-4 w-full xl:w-80">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-violet-600/15 flex items-center justify-center border border-violet-500/30 font-mono text-xs font-bold text-violet-400">
                  {currentUserName.charAt(0)}
                </div>
                <div>
                  <p className="text-[11px] font-mono text-slate-500 uppercase leading-none">Isolated Workspace</p>
                  <p className="text-xs font-bold text-white leading-tight mt-1">{currentUserName}</p>
                  <p className="text-[10px] text-violet-400 leading-none">{currentUserEmail}</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAuthForm(true)}
                className="px-2.5 py-1.5 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-mono text-slate-300 transition uppercase tracking-wider cursor-pointer"
              >
                Switch
              </button>
            </div>
          )}
          
          <button 
            onClick={() => fetchWorkspaceData(currentUserId)}
            className="p-3 bg-slate-900 border border-white/10 hover:bg-slate-800 rounded-2xl flex items-center justify-center transition text-slate-300 cursor-pointer"
            title="Refresh current database matrices"
          >
            <RefreshCw className={`w-4 h-4 ${isLoadingMainData ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Top statistics cards (Financial & CRM metrics synced from db tables) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0A0A0A] border border-white/5 p-5 rounded-2xl flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:scale-110 transition transition-all duration-300 text-slate-300">
            <Users className="w-16 h-16" />
          </div>
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
            <Users className="w-5 h-5 text-violet-300 animate-pulse" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest leading-none">Total Leads Scored</p>
            <p className="text-xl font-bold text-white mt-1.5 font-sans leading-none">{totalLeadsCount}</p>
          </div>
        </div>

        <div className="bg-[#0A0A0A] border border-white/5 p-5 rounded-2xl flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:scale-110 transition transition-all duration-300 text-slate-300">
            <Briefcase className="w-16 h-16" />
          </div>
          <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-orange-300" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest leading-none">Active Client Retainers</p>
            <p className="text-xl font-bold text-white mt-1.5 font-sans leading-none">{activeClientsCount}</p>
          </div>
        </div>

        <div className="bg-[#0A0A0A] border border-white/5 p-5 rounded-2xl flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:scale-110 transition transition-all duration-300 text-slate-300">
            <CheckCircle2 className="w-16 h-16" />
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-emerald-300" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest leading-none">Delivered Campaign runs</p>
            <p className="text-xl font-bold text-white mt-1.5 font-sans leading-none">{completedProjectsCount}</p>
          </div>
        </div>

        <div className="bg-[#0A0A0A] border border-[#DAA520]/25 p-5 rounded-2xl flex items-center gap-4 relative overflow-hidden group bg-gradient-to-br from-black to-[#B8860B]/5 shadow-[0_4px_20px_rgba(218,165,32,0.03)]">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:scale-110 transition transition-all duration-300 text-[#DAA520]">
            <Coins className="w-16 h-16" />
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#DAA520]/15 border border-[#DAA520]/30 flex items-center justify-center">
            <Coins className="w-5 h-5 text-[#DAA520]" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-[#DAA520] uppercase tracking-widest leading-none">Estimated OS MRR</p>
            <p className="text-xl font-bold text-emerald-400 mt-1.5 font-mono leading-none">
              ${totalMonthlyRetainer.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Real-Time Firestore Summary Stats Widget */}
      <div className="bg-[#07070a]/90 border border-amber-500/10 rounded-2xl p-6 relative overflow-hidden shadow-lg shadow-amber-500/[0.02]">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none text-amber-500">
          <Database className="w-24 h-24" />
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#DAA520]">
                Direct Firestore CRM Feed
              </h2>
            </div>
            <p className="text-[11px] text-slate-400 mt-1 font-sans">
              Real-time synchronization across live search console pipelines, active negotiations, and multi-channel outreach trackers.
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            {isFirestoreLoading && (
              <span className="flex items-center gap-1.5 text-[10px] font-mono text-[#DAA520] uppercase bg-[#DAA520]/5 px-2 py-1 rounded border border-[#DAA520]/20">
                <RefreshCw className="w-3 h-3 animate-spin" /> Synchronizing...
              </span>
            )}
            <span className="text-[10px] font-mono uppercase bg-slate-900 border border-white/10 px-2.5 py-1 rounded text-slate-400">
              Region: Multi-Tenant Cloud
            </span>
          </div>
        </div>

        {!currentUser ? (
          <div className="text-center py-6 border border-dashed border-white/5 rounded-xl bg-black/20">
            <Database className="w-8 h-8 text-slate-600 mx-auto mb-2 animate-bounce" />
            <p className="text-xs font-mono text-slate-400">
              Firestore offline. Please authenticate with Google via the main Intelligence tab to enable live cloud CRM statistics.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            
            {/* Column 1: Scanned Leads Summary & Status Funnel */}
            <div className="bg-black/40 border border-white/5 rounded-xl p-4 space-y-4">
              <div className="flex items-center gap-2 text-slate-300">
                <Layers className="w-4 h-4 text-violet-400" />
                <span className="text-xs font-mono font-semibold uppercase tracking-wider">Lead Funnel Status</span>
              </div>
              
              <div>
                <div className="text-3xl font-black text-white tracking-tight">{fLeadsCount}</div>
                <div className="text-[10px] font-mono text-slate-500 uppercase mt-0.5">Total Scored Leads</div>
              </div>

              {/* Status breakdown with mini-meters */}
              <div className="space-y-2 pt-2 border-t border-white/5">
                {[
                  { label: 'New Listings', count: fNewCount, color: 'bg-blue-500/50' },
                  { label: 'Contacted', count: fContactedCount, color: 'bg-yellow-500/50' },
                  { label: 'Replied / Warm', count: fRepliedCount, color: 'bg-orange-500/50' },
                  { label: 'Meetings Set', count: fMeetingCount, color: 'bg-purple-500/50' },
                  { label: 'Proposal Sent', count: fProposalSentCount, color: 'bg-indigo-500/50' },
                  { label: 'Negotiations', count: fNegotiationCount, color: 'bg-pink-500/50' },
                  { label: 'Closed Won', count: fWonCount, color: 'bg-emerald-500/50' },
                  { label: 'Closed Lost', count: fLostCount, color: 'bg-red-500/50' },
                ].map((item) => {
                  const percentage = fLeadsCount ? (item.count / fLeadsCount) * 100 : 0;
                  return (
                    <div key={item.label} className="space-y-1">
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-slate-400">{item.label}</span>
                        <span className="text-white font-bold">{item.count}</span>
                      </div>
                      <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                        <div className={`h-full ${item.color}`} style={{ width: `${percentage}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Column 2: Conversions & Near-Term pipeline */}
            <div className="bg-black/40 border border-white/5 rounded-xl p-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-mono font-semibold uppercase tracking-wider">Active Client Conversions</span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-2xl font-black text-emerald-400">{fWonCount}</div>
                    <div className="text-[9px] font-mono text-slate-500 uppercase leading-none mt-1">Converted Clients</div>
                  </div>
                  <div>
                    <div className="text-2xl font-black text-[#DAA520]">{fNegotiationCount}</div>
                    <div className="text-[9px] font-mono text-slate-500 uppercase leading-none mt-1">In Negotiation</div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 space-y-3">
                  <div>
                    <div className="flex justify-between items-center text-[10px] font-mono mb-1">
                      <span className="text-slate-400">Total Conversion Rate</span>
                      <span className="text-emerald-400 font-bold">{conversionRate}%</span>
                    </div>
                    <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500/50" style={{ width: `${conversionRate}%` }} />
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal font-sans">
                    Conversion Rate represents the percentage of scored public business contacts successfully converted to won client statuses.
                  </p>
                </div>
              </div>

              <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-lg p-2.5 text-[10px] text-emerald-400/90 font-mono mt-4">
                🚀 {fWonCount} active contract runs currently recorded inside the Firestore live cluster.
              </div>
            </div>

            {/* Column 3: Outreach Performance Metrics */}
            <div className="bg-black/40 border border-white/5 rounded-xl p-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-slate-300">
                  <Mail className="w-4 h-4 text-orange-400" />
                  <span className="text-xs font-mono font-semibold uppercase tracking-wider">Outreach Performance</span>
                </div>

                <div>
                  <div className="text-3xl font-black text-white tracking-tight">{totalOutreaches}</div>
                  <div className="text-[10px] font-mono text-slate-500 uppercase mt-0.5">Total Outbound Outreaches</div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/5">
                  <div className="bg-slate-900/60 p-2 rounded-lg border border-white/5">
                    <div className="text-xs font-mono font-bold text-white">{totalEmails}</div>
                    <div className="text-[9px] font-mono text-slate-500 uppercase leading-none mt-1">Cold Emails</div>
                  </div>
                  <div className="bg-slate-900/60 p-2 rounded-lg border border-white/5">
                    <div className="text-xs font-mono font-bold text-white">{totalWhatsApps}</div>
                    <div className="text-[9px] font-mono text-slate-500 uppercase leading-none mt-1">WhatsApp Sent</div>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-slate-400">Emails Opened:</span>
                    <span className="text-white font-bold">{emailOpened}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-slate-400">Total Replies Received:</span>
                    <span className="text-orange-400 font-bold">{emailReplied + fRepliedCount}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-slate-400">Overall Reply Rate:</span>
                    <span className="text-[#DAA520] font-bold">{responseRate}%</span>
                  </div>
                </div>
              </div>

              <div className="text-[9px] text-slate-500 font-mono mt-4 pt-2 border-t border-white/5">
                Last outreach recorded: {firestoreLeads.length > 0 ? "Synced" : "Awaiting initial campaigns"}
              </div>
            </div>

            {/* Column 4: Pipeline Worth & Growth Score */}
            <div className="bg-black/40 border border-white/5 rounded-xl p-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-slate-300">
                  <BarChart2 className="w-4 h-4 text-pink-400" />
                  <span className="text-xs font-mono font-semibold uppercase tracking-wider">Opportunity Pipeline</span>
                </div>

                <div>
                  <div className="text-2xl font-mono font-black text-amber-400">${pipelineValue.toLocaleString()}</div>
                  <div className="text-[10px] font-mono text-slate-500 uppercase mt-0.5">Est. Total Contract Worth</div>
                </div>

                <div className="pt-2 border-t border-white/5 space-y-2">
                  <p className="text-[10px] text-slate-400 leading-relaxed font-sans">
                    Accumulated B2B financial estimates computed automatically during audit phases (includes high-margin landing redesigns, conversational agents, and local SEO campaigns).
                  </p>
                  
                  <div className="p-2.5 bg-amber-500/5 border border-amber-500/10 rounded-lg text-[10px] font-mono text-[#DAA520]">
                    💡 Focus on <strong>Extreme Priority</strong> leads to optimize closing latency.
                  </div>
                </div>
              </div>

              <div className="text-[9px] text-slate-500 font-mono mt-4 pt-2 border-t border-white/5 text-right">
                CRM DB Status: <span className="text-emerald-400 font-bold">ONLINE</span>
              </div>
            </div>

          </div>
        )}
      </div>

      {/* Main Split Matrix Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Interactive panel (Intakes, Dispatchers, Webhook Reference) */}
        <div className="xl:col-span-4 space-y-6 flex flex-col justify-between">
          
          {/* Section A: CEO AI Master command console */}
          <div className="bg-slate-950 border border-white/10 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3">
              <div className="w-6 h-6 rounded-md bg-violet-600/20 border border-violet-500/30 flex items-center justify-center">
                <Flame className="w-3.5 h-3.5 text-violet-400" />
              </div>
              <h3 className="text-xs font-mono font-bold tracking-widest uppercase text-white">CEO AI Brain Director</h3>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
              Enter any macro directive. The CEO AI brain will evaluate it, automatically delegate workflows across the 6 departments, generate realistic results, and post execution results to your matrix.
            </p>

            <form onSubmit={handleDispatchCeo} className="space-y-3">
              <textarea
                required
                rows={3}
                value={ceoCommand}
                onChange={e => setCeoCommand(e.target.value)}
                placeholder="e.g., Create a dual-threat Google Maps optimization and cold outreach campaign for Modern Interior Studios..."
                className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs font-sans text-white focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 placeholder-slate-600 transition"
                id="ceo-console-command-area"
              />
              <button
                type="submit"
                disabled={isCeoRunning || leads.length === 0}
                className="w-full h-10 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-mono font-bold text-xs uppercase tracking-widest rounded-lg flex items-center justify-center gap-2 cursor-pointer transition shadow-[0_4px_12px_rgba(124,58,237,0.15)]"
                id="ceo-dispatch-trigger-btn"
              >
                {isCeoRunning ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    CEO AI Planning...
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    Dispatch CEO Directive
                  </>
                )}
              </button>
            </form>

            {ceoFeedback && (
              <div className="p-3 bg-violet-950/15 border border-violet-800/20 rounded-lg text-[10px] font-mono text-violet-300 leading-relaxed animate-fade-in whitespace-pre-wrap">
                {ceoFeedback}
              </div>
            )}
          </div>

          {/* Section B: New manual lead generator */}
          <div className="bg-slate-950 border border-white/10 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-mono font-bold tracking-widest uppercase text-white">Acquire Outbound Lead</h3>
              </div>
              <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.2 rounded uppercase leading-none">
                CRM Table
              </span>
            </div>

            <form onSubmit={handleAddLeadSubmit} className="space-y-3 font-mono">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] uppercase text-slate-500 block mb-1">Company Name</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Apex Gym" 
                    value={newLeadName}
                    onChange={e => setNewLeadName(e.target.value)}
                    className="w-full bg-[#0A0A0A] border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
                <div>
                  <label className="text-[9px] uppercase text-slate-500 block mb-1">Niche/Sector</label>
                  <input 
                    type="text" 
                    placeholder="Healthcare, Gym" 
                    value={newLeadNiche}
                    onChange={e => setNewLeadNiche(e.target.value)}
                    className="w-full bg-[#0A0A0A] border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
              </div>
              <div>
                <label className="text-[9px] uppercase text-slate-500 block mb-1">WhatsApp/Contact Number</label>
                <input 
                  type="text" 
                  required
                  placeholder="+92 300 1234567" 
                  value={newLeadContact}
                  onChange={e => setNewLeadContact(e.target.value)}
                  className="w-full bg-[#0A0A0A] border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={isAddingLead}
                className="w-full h-9 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-lg flex items-center justify-center gap-2 cursor-pointer transition"
              >
                {isAddingLead ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                Register CRM Lead
              </button>
            </form>
          </div>

          {/* Section C: Automated Client Intake Form (Automates full conversion) */}
          <div className="bg-slate-950 border border-white/10 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-orange-400" />
                <h3 className="text-xs font-mono font-bold tracking-widest uppercase text-white">Client Intake Engine</h3>
              </div>
              <span className="text-[9px] font-mono bg-orange-500/10 text-orange-300 border border-orange-500/20 px-1.5 py-0.2 rounded uppercase leading-none">
                Instant Retainer
              </span>
            </div>

            <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
              Submit client requirements below to automatically structure a workspace client record, spawn active project blueprints, and perform initial multi-department task alignment.
            </p>

            <form onSubmit={handleClientIntake} className="space-y-3 font-mono">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[9px] uppercase text-slate-500 block mb-1">Business Name</label>
                  <input 
                    type="text" required placeholder="e.g. Medisec Clinic"
                    value={intakeBusinessName} onChange={e => setIntakeBusinessName(e.target.value)}
                    className="w-full bg-[#0A0A0A] border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-orange-500 transition"
                  />
                </div>
                <div>
                  <label className="text-[9px] uppercase text-slate-500 block mb-1">Business Type</label>
                  <input 
                    type="text" required placeholder="Dental, SaaS, etc"
                    value={intakeBusinessType} onChange={e => setIntakeBusinessType(e.target.value)}
                    className="w-full bg-[#0A0A0A] border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-orange-500 transition"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-1">
                  <label className="text-[9px] uppercase text-slate-500 block mb-1">Budget ($)</label>
                  <input 
                    type="number" required placeholder="2000"
                    value={intakeBudget} onChange={e => setIntakeBudget(e.target.value)}
                    className="w-full bg-[#0A0A0A] border border-white/15 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-orange-500 transition font-mono text-center"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-[9px] uppercase text-slate-500 block mb-1">Target Goals</label>
                  <input 
                    type="text" placeholder="Generate 50 leads from SEO"
                    value={intakeRequirements} onChange={e => setIntakeRequirements(e.target.value)}
                    className="w-full bg-[#0A0A0A] border border-white/15 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-orange-500 transition font-sans"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isIntakeRunning}
                className="w-full h-10 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-bold text-xs uppercase tracking-wider rounded-lg flex items-center justify-center gap-2 cursor-pointer transition shadow-[0_4px_12px_rgba(249,115,22,0.15)]"
              >
                {isIntakeRunning ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Intaking Client...
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    Ingest & Autocommit Project
                  </>
                )}
              </button>
            </form>
          </div>

        </div>

        {/* Right Columns (CRM databases list, Projects status tabs, Multi department task progresses) */}
        <div className="xl:col-span-8 space-y-6">
          
          {/* Section A: Multi-user database tables display */}
          <div className="bg-[#070707] border border-white/5 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-white/5">
            
            {/* Lead CRM list */}
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <h4 className="text-xs font-mono font-bold uppercase text-slate-400 tracking-wider">
                  📂 LEADS DATABASE TABLE
                </h4>
                <span className="text-[10px] text-slate-500">
                  Total records: {leads.length}
                </span>
              </div>

              {leads.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500 font-mono">
                  Database empty. Use sidebar form or dispatch webhook.
                </div>
              ) : (
                <div className="space-y-2 overflow-y-auto max-h-48 pr-1 font-mono">
                  {leads.map(lead => (
                    <div key={lead.id} className="bg-black/60 border border-white/5 p-3 rounded-lg flex items-center justify-between text-xs hover:border-white/10 transition group">
                      <div className="space-y-1">
                        <p className="font-bold text-white font-sans">{lead.name}</p>
                        <p className="text-[10px] text-slate-400 uppercase">niche: {lead.niche}</p>
                        <p className="text-[10px] text-slate-500 leading-none">{lead.contact}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider leading-none border ${
                          lead.status === 'converted' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          lead.status === 'contacted' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                          'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        }`}>
                          {lead.status}
                        </span>
                        
                        {/* Simulation: Mark Converted */}
                        {lead.status !== 'converted' && (
                          <button 
                            onClick={() => simulateWebhookInflow('/webhook/client-converted', { lead_id: lead.id, business_type: lead.niche, budget: 1800 })}
                            className="opacity-0 group-hover:opacity-100 px-2 py-0.5 rounded bg-violet-600 font-bold hover:bg-violet-700 text-[9px] text-white transition uppercase cursor-pointer"
                            title="Mock convert lead via webhook"
                          >
                            Convert
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Clients Database Table */}
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <h4 className="text-xs font-mono font-bold uppercase text-slate-400 tracking-wider">
                  💼 CLIENTS DATABASE TABLE
                </h4>
                <span className="text-[10px] text-slate-500">
                  Total records: {clients.length}
                </span>
              </div>

              {clients.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500 font-mono">
                  No active clients. Submit Client Intake form.
                </div>
              ) : (
                <div className="space-y-2 overflow-y-auto max-h-48 pr-1 font-mono">
                  {clients.map(client => (
                    <div key={client.id} className="bg-black/60 border border-white/5 p-3 rounded-lg flex items-center justify-between text-xs hover:border-white/10 transition">
                      <div className="space-y-1">
                        <p className="font-bold text-white font-sans">{client.name}</p>
                        <p className="text-[10px] text-slate-400 uppercase">Sector: {client.business_type}</p>
                        <p className="text-[10px] text-[#DAA520] font-bold">Retainer: ${client.budget}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider leading-none bg-orange-500/10 text-orange-400 border border-orange-500/20">
                          {client.status}
                        </span>
                        
                        {/* Trigger project plan recompile manually */}
                        <button
                          onClick={() => handleRecompileProjectPlan(client.id)}
                          disabled={isProjectGenerating}
                          className="px-2 py-1 rounded bg-white/5 border border-white/10 hover:border-violet-500 text-[9px] text-slate-300 hover:text-white transition cursor-pointer"
                          title="Trigger Deep AI Strategic Playbook"
                        >
                          Strategy Plan
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Section B: Projects Dashboard tabs & delivery report outputs */}
          <div className="bg-[#080808] border border-white/10 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-4">
              <div>
                <h3 className="text-sm font-bold text-white tracking-wide uppercase font-sans">
                  Active Projects Control Board
                </h3>
                <p className="text-[11px] text-slate-500">
                  Select and inspect campaigns generated automatically from the client base database.
                </p>
              </div>

              {/* Simple Project Selector tabs */}
              <div className="flex gap-2">
                {projects.map(proj => (
                  <button
                    key={proj.id}
                    onClick={() => setSelectedProjectId(proj.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition border cursor-pointer ${
                      selectedProjectId === proj.id 
                        ? 'bg-violet-600 border-violet-500 text-white font-bold shadow-md shadow-violet-600/15'
                        : 'bg-black/50 border-white/5 text-slate-400 hover:text-white hover:border-white/15'
                    }`}
                  >
                    🚀 {proj.title.split(' ')[0]}...
                  </button>
                ))}
              </div>
            </div>

            {activeProject ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* AI Plan display columns */}
                <div className="md:col-span-7 space-y-4">
                  <div className="p-4 rounded-xl bg-black/60 border border-white/5 space-y-3 font-sans">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[9px] font-mono text-violet-400 uppercase tracking-widest block">Project Target Plan</span>
                        <h4 className="text-base font-bold text-white mt-1 leading-tight">{activeProject.title}</h4>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-mono font-bold border ${
                        activeProject.status === 'completed' 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                          : 'bg-violet-500/10 text-violet-400 border-violet-500/20 animate-pulse'
                      }`}>
                        {activeProject.status}
                      </span>
                    </div>

                    <p className="text-xs text-[#DAA520] italic font-medium leading-relaxed">
                      "{activeProject.ai_plan?.tagline || 'Mapping autonomous channels'}"
                    </p>

                    <div className="space-y-4 pt-2 border-t border-white/5 text-xs">
                      <div>
                        <span className="text-[10px] font-mono text-slate-500 uppercase block font-semibold">
                          🧠 CEO Strategic Narrative:
                        </span>
                        <p className="text-slate-300 leading-relaxed font-sans mt-1">
                          {activeProject.ai_plan?.strategy || 'No plan details. Trigger CEO AI console to populate tasks.'}
                        </p>
                      </div>

                      {activeProject.ai_plan?.kpi && (
                        <div>
                          <span className="text-[10px] font-mono text-slate-500 uppercase block font-semibold">
                            📈 Primary KPI Measurement Focus:
                          </span>
                          <p className="text-emerald-400 font-mono mt-1 text-[11px]">
                            {activeProject.ai_plan.kpi}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Operational triggers */}
                    <div className="pt-4 border-t border-white/5 flex gap-2">
                      <button
                        onClick={() => handleDeliverClientProject(activeProject.id)}
                        disabled={isProjectDelivering || activeProject.status === 'completed'}
                        className="flex-1 h-9 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-mono text-xs uppercase font-bold tracking-wider rounded-lg flex items-center justify-center gap-2 cursor-pointer transition shadow-md shadow-emerald-600/10"
                      >
                        {isProjectDelivering ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        Compile ROI Final Delivery
                      </button>
                    </div>
                  </div>
                </div>

                {/* Senior Delivery Report output column */}
                <div className="md:col-span-12 lg:col-span-5 flex flex-col justify-between">
                  <div className="p-4 rounded-xl bg-[#030303] border border-white/5 h-full flex flex-col justify-between space-y-3 font-mono">
                    <div className="flex items-center gap-1.5 border-b border-white/5 pb-2">
                      <Clipboard className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">
                        Client Delivery Sheet (PDF)
                      </span>
                    </div>

                    {activeProject.final_report ? (
                      <div className="text-[10px] text-slate-300 leading-relaxed font-sans max-h-48 overflow-y-auto whitespace-pre-wrap select-text pr-1 bg-black/40 p-3 rounded-lg border border-white/5">
                        {activeProject.final_report}
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col justify-center items-center py-8 text-center text-slate-650 opacity-50 space-y-2">
                        <Terminal className="w-8 h-8 text-slate-500" strokeWidth={1} />
                        <p className="text-[10px] uppercase font-bold text-slate-400">Delivery Report Awaiting Compile</p>
                        <p className="text-[9px] text-slate-500 font-sans max-w-xs">
                          Click the Green 'Compile ROI Final Delivery' button to generate a clean client performance brief.
                        </p>
                      </div>
                    )}

                    <div className="pt-2 border-t border-white/5 text-[9px] text-slate-500 flex justify-between uppercase">
                      <span>Ref Status: {activeProject.status}</span>
                      <span>Output Safe for B2B Client</span>
                    </div>
                  </div>
                </div>

                {/* Deployment Workflow Stages: AI Analysis, File Generation, Cloud Deployment, DNS Propagation, SSL Verification */}
                <div className="md:col-span-12 bg-black/60 border border-violet-500/20 rounded-xl p-4 space-y-4 font-mono shadow-lg shadow-violet-500/[0.03]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400">
                        <Server className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                          Cloud Deployment Workflow Stages
                        </h4>
                        <p className="text-[10px] text-slate-400 font-sans">
                          Real-time stage tracking across AI synthesis, file generation, edge dispatch, DNS, and TLS certificates.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${
                        deploymentProgress === 100
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : 'bg-violet-500/10 text-violet-400 border-violet-500/20 animate-pulse'
                      }`}>
                        {deploymentProgress === 100 ? '✅ 100% Deployed on Edge' : `Deploying (${deploymentProgress}%)`}
                      </span>

                      <button
                        onClick={() => startDeploymentWorkflow(activeProject.id)}
                        disabled={isDeployingWorkflow}
                        className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-bold text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer shadow-sm shadow-violet-600/30"
                      >
                        {isDeployingWorkflow ? (
                          <RefreshCw className="w-3 h-3 animate-spin" />
                        ) : (
                          <Rocket className="w-3 h-3" />
                        )}
                        {isDeployingWorkflow ? 'Deploying...' : 'Run Deployment Workflow'}
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-400 uppercase font-semibold">Workflow Completion Status</span>
                      <span className="text-violet-400 font-bold">{deploymentProgress}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-zinc-900 rounded-full overflow-hidden border border-white/5 p-0.5 relative">
                      <div
                        className="h-full bg-gradient-to-r from-violet-600 via-amber-500 to-emerald-400 rounded-full transition-all duration-500 shadow-[0_0_12px_rgba(168,85,247,0.5)]"
                        style={{ width: `${deploymentProgress}%` }}
                      />
                    </div>
                  </div>

                  {/* Status List for 5 Stages */}
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-1">
                    {DEPLOYMENT_STAGES.map((stage) => {
                      const StageIcon = stage.icon;
                      const isCompleted = deploymentProgress === 100 || stage.id < activeDeploymentStage;
                      const isInProgress = isDeployingWorkflow && stage.id === activeDeploymentStage;

                      return (
                        <div
                          key={stage.id}
                          className={`p-2.5 rounded-xl border flex flex-col justify-between transition-all ${
                            isCompleted
                              ? 'bg-emerald-950/10 border-emerald-500/25 text-emerald-400'
                              : isInProgress
                              ? 'bg-violet-950/20 border-violet-500/50 text-violet-300 ring-1 ring-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.15)]'
                              : 'bg-black/40 border-white/5 text-slate-500'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                              Stage 0{stage.id}
                            </span>
                            {isCompleted ? (
                              <span className="w-4 h-4 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center">
                                <Check className="w-2.5 h-2.5" />
                              </span>
                            ) : isInProgress ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin text-violet-400" />
                            ) : (
                              <Clock className="w-3.5 h-3.5 text-slate-600" />
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 mb-1">
                            <StageIcon className={`w-3.5 h-3.5 shrink-0 ${
                              isCompleted ? 'text-emerald-400' : isInProgress ? 'text-violet-400' : 'text-slate-600'
                            }`} />
                            <span className={`text-[11px] font-bold font-sans truncate ${
                              isCompleted ? 'text-white' : isInProgress ? 'text-white' : 'text-slate-400'
                            }`}>
                              {stage.name}
                            </span>
                          </div>

                          <p className="text-[9px] font-sans text-slate-400 line-clamp-2 leading-tight">
                            {stage.description}
                          </p>

                          <div className="mt-2 pt-1.5 border-t border-white/5 flex items-center justify-between text-[8px] uppercase">
                            <span className="text-slate-500">Status:</span>
                            <span className={`font-bold ${
                              isCompleted ? 'text-emerald-400' : isInProgress ? 'text-violet-400 animate-pulse' : 'text-slate-600'
                            }`}>
                              {isCompleted ? 'Completed' : isInProgress ? 'In Progress' : 'Pending'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Stage Log Message Console */}
                  <div className="p-2.5 bg-black/80 border border-white/5 rounded-lg text-[10px] text-slate-300 font-mono flex items-center gap-2">
                    <Terminal className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                    <span className="text-slate-500 uppercase font-bold text-[9px] shrink-0">Stage Log:</span>
                    <span className="truncate text-slate-200">{deploymentLogMessage}</span>
                  </div>
                </div>

              </div>
            ) : (
              <div className="text-center py-12 text-xs text-slate-500 font-mono">
                No active campaign projects loaded in this tenant database yet. Run Client Intake on the left side first.
              </div>
            )}
          </div>

          {/* Section C: Split matrix of autonomous multi-department results */}
          {activeProject && (
            <div className="bg-[#080808] border border-white/10 rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <div>
                  <h4 className="text-xs font-mono font-bold uppercase text-slate-300 tracking-wider">
                    🏢 MULTI-DEPARTMENT TRANSIT MATRIX (TASKS)
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Tap any active department agent row to review full generated output code logs and B2B deliverables.
                  </p>
                </div>
              </div>

              {filteredTasks.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500 font-mono bg-black/40 rounded-xl border border-white/5">
                  No department tasks listed. Send a command to the "CEO AI Brain" above to trigger automated execution logs!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                  
                  {/* Left Side: clickable rows */}
                  <div className="md:col-span-5 space-y-1.5 overflow-y-auto max-h-64 pr-1">
                    {filteredTasks.map(t => {
                      const isTaskSelect = selectedTaskObj?.id === t.id;
                      const deptName = t.department.toUpperCase();
                      
                      let deptBadge = "bg-violet-500/10 text-violet-400 border-violet-500/20";
                      let deptIcon = "🎨";
                      if (t.department === 'sales') {
                        deptBadge = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
                        deptIcon = "🎯";
                      } else if (t.department === 'marketing') {
                        deptBadge = "bg-blue-500/10 text-blue-400 border-blue-500/20";
                        deptIcon = "📢";
                      } else if (t.department === 'dev') {
                        deptBadge = "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
                        deptIcon = "💻";
                      } else if (t.department === 'support') {
                        deptBadge = "bg-purple-500/10 text-purple-400 border-purple-500/20";
                        deptIcon = "🛡️";
                      } else if (t.department === 'finance') {
                        deptBadge = "bg-orange-500/10 text-orange-400 border-orange-500/20";
                        deptIcon = "💳";
                      }

                      return (
                        <div
                          key={t.id}
                          onClick={() => setSelectedTaskId(t.id)}
                          className={`p-3 rounded-xl border flex items-center justify-between text-xs cursor-pointer transition font-mono ${
                            isTaskSelect 
                              ? 'bg-slate-900 border-violet-500' 
                              : 'bg-black/40 border-white/5 hover:border-white/10'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm">{deptIcon}</span>
                              <span className={`px-1.5 py-0.2 rounded text-[8px] uppercase font-bold tracking-wider border leading-none ${deptBadge}`}>
                                {deptName}
                              </span>
                            </div>
                            <p className="text-[11px] font-sans font-bold text-white mt-1 leading-tight">{t.ai_agent}</p>
                          </div>

                          <span className="font-bold text-[9px] text-emerald-400 uppercase flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Compiled
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right Side: Detailed expanded telemetry outcome */}
                  <div className="md:col-span-7 bg-[#040404] border border-white/5 rounded-xl p-4 flex flex-col justify-between space-y-4">
                    {selectedTaskObj ? (
                      <div className="space-y-3 font-mono text-xs">
                        <div className="flex justify-between items-center border-b border-white/5 pb-2">
                          <span className="text-[10px] text-violet-400 uppercase tracking-widest">
                            ⚡ AI Deliverable Outcome Log
                          </span>
                          <span className="text-[9px] uppercase font-semibold text-slate-500">
                            AGENT Ref: {selectedTaskObj.ai_agent}
                          </span>
                        </div>

                        <div>
                          <span className="text-[9px] text-slate-500 block uppercase font-bold">Action Conducted:</span>
                          <p className="text-white text-xs font-sans font-semibold mt-0.5">
                            {selectedTaskObj.result.action || 'Interactive strategy generation model run'}
                          </p>
                        </div>

                        <div>
                          <span className="text-[9px] text-slate-500 block uppercase font-bold">Compiled Outlay output:</span>
                          <div className="text-[11px] leading-relaxed font-sans bg-black/60 border border-white/5 p-3 rounded-lg text-slate-350 max-h-48 overflow-y-auto whitespace-pre-wrap select-text mt-1 font-mono selection:bg-violet-500/20">
                            {selectedTaskObj.result.output || 'Awaiting compile triggers...'}
                          </div>
                        </div>

                        {selectedTaskObj.result.metric && (
                          <div className="pt-2 border-t border-white/5">
                            <span className="text-[9px] text-slate-500 block uppercase font-bold">Key performance index/Margin:</span>
                            <p className="text-[#DAA520] font-bold text-xs mt-0.5">
                              {selectedTaskObj.result.metric}
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-12 text-slate-500 text-xs font-mono">
                        Select a task from left list pane to view full expanded output metrics.
                      </div>
                    )}
                  </div>

                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* Section D: Immersive visual telemetry terminal & filter log togglers */}
      <div className="bg-[#050505] border border-white/5 rounded-2xl overflow-hidden shadow-[0_0_20px_rgba(124,58,237,0.02)]">
        <div className="px-6 py-4 bg-[#0A0A0A] border-b border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-violet-400 animate-pulse" />
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-white">
              SaaS Live Telemetry Terminal & System Log
            </h3>
          </div>
          
          {/* Term filters */}
          <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
            {['all', 'system', 'sales', 'marketing', 'dev', 'creative', 'support', 'finance'].map(type => (
              <button
                key={type}
                onClick={() => setViewingLogType(type)}
                className={`px-2 py-1 rounded select-none cursor-pointer uppercase font-bold tracking-wider border leading-none transition ${
                  viewingLogType === type 
                    ? 'bg-violet-600 border-violet-500 text-white'
                    : 'bg-black/50 border-white/5 text-slate-400 hover:text-white'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 bg-black font-mono text-xs overflow-y-auto max-h-56 divide-y divide-white/5 scrollbar-thin scrollbar-thumb-slate-800">
          {filteredLogs.length === 0 ? (
            <div className="py-6 text-center text-slate-600 text-[11px]">
              No active security system logs tracked matching filter category.
            </div>
          ) : (
            filteredLogs.slice().reverse().map(log => {
              let typeColor = "text-violet-400";
              if (log.type === 'sales') typeColor = "text-emerald-400";
              else if (log.type === 'marketing') typeColor = "text-blue-400";
              else if (log.type === 'dev') typeColor = "text-yellow-400";
              else if (log.type === 'support') typeColor = "text-purple-400";
              else if (log.type === 'finance') typeColor = "text-orange-400";
              
              return (
                <div key={log.id} className="py-2.5 flex flex-col sm:flex-row justify-between sm:items-center gap-2 text-[11px] selection:bg-violet-500/20">
                  <div className="flex items-start sm:items-center gap-2.5">
                    <span className="text-[10px] text-slate-500">[{new Date(log.created_at).toLocaleTimeString()}]</span>
                    <span className={`text-[10px] uppercase font-bold ${typeColor} font-mono w-24 shrink-0`}>
                      &gt; {log.type || 'system'}
                    </span>
                    <span className="text-slate-300 font-sans leading-relaxed">{log.message}</span>
                  </div>
                  <span className="text-[9px] text-slate-600 self-end sm:self-center">OK</span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Developer Webhooks Integration sandbox */}
      <div className="bg-[#0A0A0A] border border-white/5 rounded-2xl p-6 space-y-4">
        <div className="border-b border-white/5 pb-2">
          <div className="flex items-center gap-2">
            <Webhook className="w-4 h-4 text-violet-400" />
            <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-[#DAA520]">
              Developer Webhook Integration Sandbox (n8n & Zapier Compatible)
            </h4>
          </div>
          <p className="text-slate-450 text-[10px] font-mono uppercase tracking-wider mt-1.5">
            Integrate outer scraping platforms or CRM services directly using the active system endpoints.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-[10px]">
          
          <div className="bg-black/50 border border-white/5 rounded-xl p-4 flex flex-col justify-between space-y-3">
            <div>
              <span className="text-violet-400 font-bold block uppercase text-[9px]">
                1. /webhook/lead-created
              </span>
              <p className="text-slate-400 leading-relaxed mt-1 font-sans text-[11px]">
                Push high-quality contact lists from local outreach scrapers or Maps search directories instantly into the CRM database.
              </p>
            </div>
            
            <div className="pt-2">
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => simulateWebhookInflow('/webhook/lead-created', {
                    name: "Apex Gym Lahore", niche: "Gym & Wellness", contact: "04235821190"
                  })}
                  className="px-2.5 py-1.5 rounded bg-violet-600 hover:bg-violet-700 text-white font-bold tracking-wider uppercase cursor-pointer"
                >
                  Simulate Webhook Call
                </button>
                <button 
                  onClick={() => copyWebhookUrl(`${window.location.origin}/webhook/lead-created`)}
                  className="px-2 py-1 bg-white/5 border border-white/10 text-slate-400 hover:text-white rounded"
                  title="Copy Endpoint URL"
                >
                  {webhookUrlCopied === `${window.location.origin}/webhook/lead-created` ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>

          <div className="bg-black/50 border border-white/5 rounded-xl p-4 flex flex-col justify-between space-y-3">
            <div>
              <span className="text-violet-400 font-bold block uppercase text-[9px]">
                2. /webhook/new-message
              </span>
              <p className="text-slate-400 leading-relaxed mt-1 font-sans text-[11px]">
                Capture client support events or live message streams from external WhatsApp lines or emails to log actions globally.
              </p>
            </div>
            
            <div className="pt-2">
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => simulateWebhookInflow('/webhook/new-message', {
                    from: "Modern Loft Studio Client", message: "Can we reallocate some Meta ad budget to Google Local listings?"
                  })}
                  className="px-2.5 py-1.5 rounded bg-violet-600 hover:bg-violet-700 text-white font-bold tracking-wider uppercase cursor-pointer"
                >
                  Simulate Webhook Call
                </button>
                <button 
                  onClick={() => copyWebhookUrl(`${window.location.origin}/webhook/new-message`)}
                  className="px-2 py-1 bg-white/5 border border-white/10 text-slate-400 hover:text-white rounded"
                  title="Copy Endpoint URL"
                >
                  {webhookUrlCopied === `${window.location.origin}/webhook/new-message` ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>

          <div className="bg-black/50 border border-white/5 rounded-xl p-4 flex flex-col justify-between space-y-3">
            <div>
              <span className="text-violet-400 font-bold block uppercase text-[9px]">
                3. /webhook/client-converted
              </span>
              <p className="text-slate-400 leading-relaxed mt-1 font-sans text-[11px]">
                Convert an existing lead profile into an active workspace client retainer automatically, assigning all agency resources.
              </p>
            </div>
            
            <div className="pt-2">
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => simulateWebhookInflow('/webhook/client-converted', {
                    lead_id: leads[0]?.id || "lead-1", business_type: "Medical Services", budget: 3500
                  })}
                  className="px-2.5 py-1.5 rounded bg-violet-600 hover:bg-violet-700 text-white font-bold tracking-wider uppercase cursor-pointer"
                >
                  Simulate Webhook Call
                </button>
                <button 
                  onClick={() => copyWebhookUrl(`${window.location.origin}/webhook/client-converted`)}
                  className="px-2 py-1 bg-white/5 border border-white/10 text-slate-400 hover:text-white rounded"
                  title="Copy Endpoint URL"
                >
                  {webhookUrlCopied === `${window.location.origin}/webhook/client-converted` ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
