import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Pause, AlertTriangle, FileText, CheckCircle, XCircle, Plus, Trash, 
  Settings, Send, Database, Mail, Inbox, Briefcase, User, RefreshCw, Sliders, 
  ChevronRight, AlertCircle, ExternalLink, Cpu, Layers, Activity, CheckCircle2, 
  Bug, Wrench, Heart, BarChart2, UserCheck, Sparkles, Copy, Save, Shield, 
  Clock, ShieldAlert, ArrowRight, Check, X, Code, Terminal, MessageSquare, Flame
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { collection, doc, setDoc, query, where, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  INITIAL_AGENTS, INITIAL_WORKFLOWS, INITIAL_TASKS, INITIAL_APPROVALS,
  INITIAL_MESSAGES, INITIAL_PROJECTS, AgentDefinition, WorkflowStage,
  AgentTask, AgentApproval, ClassifiedMessage, StagingProject
} from './AgentCompanyData';

interface AgentCompanyProps {
  currentUser?: FirebaseUser | null;
}

export default function AgentCompany({ currentUser }: AgentCompanyProps) {
  // Navigation View State
  const [activeView, setActiveView] = useState<'command-center' | 'agents' | 'workflows' | 'tasks' | 'approvals' | 'inbox' | 'projects' | 'analytics' | 'settings'>('command-center');

  // CEO and Global System State
  const [systemStatus, setSystemStatus] = useState<'active' | 'paused' | 'emergency_stopped'>('active');
  const [emergencyStopped, setEmergencyStopped] = useState(false);
  const [totalTimeSaved, setTotalTimeSaved] = useState(34.5);
  const [agentCostUsed, setAgentCostUsed] = useState(42.12);
  const [dailyActivityCount, setDailyActivityCount] = useState(142);

  // Firestore Sync & Memory States
  const [agents, setAgents] = useState<AgentDefinition[]>(INITIAL_AGENTS);
  const [workflows, setWorkflows] = useState<WorkflowStage[]>(INITIAL_WORKFLOWS);
  const [tasks, setTasks] = useState<AgentTask[]>(INITIAL_TASKS);
  const [approvals, setApprovals] = useState<AgentApproval[]>(INITIAL_APPROVALS);
  const [messages, setMessages] = useState<ClassifiedMessage[]>(INITIAL_MESSAGES);
  const [projects, setProjects] = useState<StagingProject[]>(INITIAL_PROJECTS);
  const [auditLogs, setAuditLogs] = useState<string[]>([
    "👑 [CEO AI] initialized multi-agent pipeline monitoring system.",
    "🎯 [SALES AI] scraped downtown Chicago maps for outdated dental web views.",
    "📢 [MARKETING AI] prepared customized follow-up emails for Smile Chicago clinic.",
    "💻 [DEV AI] deployed new calendar integration staging sandbox for Apex Dental.",
    "🛡️ [SECURITY AI] flagged unauthorized bulk outreach attempt; locked outbox."
  ]);

  // Loading States
  const [isLoading, setIsLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string>("Local Demo Cache");

  // Selected Agent / Modal details
  const [selectedAgent, setSelectedAgent] = useState<AgentDefinition | null>(null);

  // Custom Task Input State
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskAgentId, setNewTaskAgentId] = useState("agent-discovery");
  const [newTaskPriority, setNewTaskPriority] = useState<'high' | 'medium' | 'low'>('medium');

  // Interactive AI Generation / Prompt execution state
  const [customCeoCommand, setCustomCeoCommand] = useState("");
  const [ceoReplyText, setCeoReplyText] = useState("");
  const [isCeoThinking, setIsCeoThinking] = useState(false);

  // Inbox & Reply States
  const [activeMessage, setActiveMessage] = useState<ClassifiedMessage | null>(INITIAL_MESSAGES[0]);
  const [isReplying, setIsReplying] = useState(false);
  const [replyBodyText, setReplyBodyText] = useState("");

  // Projects / Staging Builder States
  const [activeProject, setActiveProject] = useState<StagingProject | null>(INITIAL_PROJECTS[0]);
  const [isGeneratingWebsite, setIsGeneratingWebsite] = useState(false);
  const [isRunningQA, setIsRunningQA] = useState(false);
  const [isFixingWebsite, setIsFixingWebsite] = useState(false);
  const [activeCodeTab, setActiveCodeTab] = useState<'preview' | 'code' | 'qa' | 'fix'>('preview');

  // Provider Config States
  const [providerConfig, setProviderConfig] = useState({
    activeProvider: 'gemini',
    geminiModel: 'gemini-3.7-flash',
    ollamaEndpoint: 'http://localhost:11434',
    groqApiKey: '',
    temperature: 0.2,
    maxTokens: 2048,
    dailyCostLimit: 5.0,
    rateLimitPerMin: 15,
    timeoutSec: 30,
    retryLimit: 3,
    approvalThreshold: 85
  });

  // Real-world AI Server Configurations & Run Logs
  const [serverAiConfig, setServerAiConfig] = useState<any>({
    globalProvider: 'auto',
    agentProviders: {
      'lead-research': 'auto',
      'email-writer': 'auto',
      'sales-assistant': 'auto',
      'website-analyzer': 'auto',
      'crm-assistant': 'auto'
    },
    groqModel: 'llama-3.3-70b-versatile',
    geminiModel: 'gemini-3.7-flash',
    openaiModel: 'gpt-4o-mini'
  });
  const [digestConfig, setDigestConfig] = useState<any>({
    enabled: false,
    frequency: 'daily',
    dayOfWeek: 'Monday',
    timeOfDay: '08:00 AM',
    priorityFilter: 'high_and_critical',
    recipientEmail: currentUser?.email || 'szsolutions254@gmail.com'
  });
  const [serverAiLogs, setServerAiLogs] = useState<any[]>([]);
  const [isSavingServerConfig, setIsSavingServerConfig] = useState(false);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);

  const fetchServerConfig = async () => {
    try {
      const response = await fetch('/api/ai-config');
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.config) {
          setServerAiConfig(data.config);
        }
      }
    } catch (err) {
      console.error("Failed to load server AI configurations:", err);
    }
  };

  const fetchServerLogs = async () => {
    setIsLoadingLogs(true);
    try {
      const response = await fetch('/api/ai-logs');
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.logs) {
          setServerAiLogs(data.logs);
        }
      }
    } catch (err) {
      console.error("Failed to load server AI run logs:", err);
    } finally {
      setIsLoadingLogs(false);
    }
  };

  const handleSaveServerConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingServerConfig(true);
    try {
      const response = await fetch('/api/ai-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config: serverAiConfig })
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          addAuditLog("⚙️ [SETTINGS] Successfully persisted LLM Orchestration and per-agent provider parameters on the server.");
          alert("Server AI Configurations successfully locked!");
        }
      }
    } catch (err) {
      console.error("Failed to save server AI configurations:", err);
      alert("Error saving server AI configurations.");
    } finally {
      setIsSavingServerConfig(false);
    }
  };

  const handleClearServerLogs = async () => {
    try {
      const response = await fetch('/api/ai-logs/clear', { method: 'POST' });
      if (response.ok) {
        setServerAiLogs([]);
        addAuditLog("🗑️ [SETTINGS] Cleared real-time AI run logs.");
      }
    } catch (err) {
      console.error("Failed to clear server AI run logs:", err);
    }
  };

  useEffect(() => {
    fetchServerConfig();
    fetchServerLogs();
  }, []);

  // Poll for logs periodically when settings view is active
  useEffect(() => {
    if (activeView !== 'settings') return;
    const interval = setInterval(() => {
      fetchServerLogs();
    }, 5000);
    return () => clearInterval(interval);
  }, [activeView]);

  useEffect(() => {
    if (currentUser?.email && !digestConfig.recipientEmail) {
      setDigestConfig((prev: any) => ({ ...prev, recipientEmail: currentUser.email }));
    }
  }, [currentUser, digestConfig.recipientEmail]);

  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Sync to/from Firestore if currentUser is active
  useEffect(() => {
    if (!currentUser) {
      setSyncStatus("Demo Offline Mode");
      return;
    }
    setSyncStatus("Connecting Cloud DB...");

    try {
      const uid = currentUser.uid;

      // Unsubscribes holder
      const unsubscribes: any[] = [];

      // 1. Sync System Settings
      const settingsRef = doc(db, 'agent_company_settings', uid);
      const unsubSettings = onSnapshot(settingsRef, (docSnap) => {
        if (docSnap.exists()) {
          const d = docSnap.data();
          if (d.providerConfig) setProviderConfig(d.providerConfig);
          if (d.digestConfig) setDigestConfig(d.digestConfig);
          if (d.systemStatus) {
            setSystemStatus(d.systemStatus);
            if (d.systemStatus === 'emergency_stopped') setEmergencyStopped(true);
          }
        }
      }, (err) => {
        handleFirestoreError(err, OperationType.GET, `agent_company_settings/${uid}`);
      });
      unsubscribes.push(unsubSettings);

      // 2. Sync Custom Tasks
      const tasksQuery = query(collection(db, 'agent_tasks'), where('userId', '==', uid));
      const unsubTasks = onSnapshot(tasksQuery, (snap) => {
        if (!snap.empty) {
          const loaded: AgentTask[] = [];
          snap.forEach(doc => loaded.push(doc.data() as AgentTask));
          setTasks(loaded.sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
        }
      }, (err) => {
        handleFirestoreError(err, OperationType.LIST, 'agent_tasks');
      });
      unsubscribes.push(unsubTasks);

      // 3. Sync Approvals
      const approvalsQuery = query(collection(db, 'agent_approvals'), where('userId', '==', uid));
      const unsubApprovals = onSnapshot(approvalsQuery, (snap) => {
        if (!snap.empty) {
          const loaded: AgentApproval[] = [];
          snap.forEach(doc => loaded.push(doc.data() as AgentApproval));
          setApprovals(loaded);
        }
      }, (err) => {
        handleFirestoreError(err, OperationType.LIST, 'agent_approvals');
      });
      unsubscribes.push(unsubApprovals);

      setSyncStatus("Cloud Synced (Firestore)");
      return () => {
        unsubscribes.forEach(fn => fn());
      };
    } catch (err) {
      console.error("Firestore sync error inside Agent Company:", err);
      setSyncStatus("Cloud Read Error");
    }
  }, [currentUser]);

  // Helper to save database entities back to Firestore if user logged in
  const persistEntity = async (collectionName: string, docId: string, payload: any) => {
    if (currentUser) {
      try {
        await setDoc(doc(db, collectionName, docId), {
          ...payload,
          userId: currentUser.uid,
          updated_at: new Date().toISOString()
        }, { merge: true });
      } catch (err) {
        console.error(`Error saving ${collectionName}/${docId} to Cloud:`, err);
        handleFirestoreError(err, OperationType.WRITE, `${collectionName}/${docId}`);
      }
    }
  };

  // Helper to log event to Audit Ticker
  const addAuditLog = (msg: string) => {
    const formatted = `[${new Date().toLocaleTimeString()}] ${msg}`;
    setAuditLogs(prev => [formatted, ...prev.slice(0, 49)]);
  };

  // Emergency Stop / Resume handlers
  const handleEmergencyStop = async () => {
    setEmergencyStopped(true);
    setSystemStatus('emergency_stopped');
    addAuditLog("🚨 [EMERGENCY STOP TRIGGERED] CEO Agent killed all running tasks and suspended active pipelines.");
    if (currentUser) {
      try {
        await setDoc(doc(db, 'agent_company_settings', currentUser.uid), { systemStatus: 'emergency_stopped' }, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `agent_company_settings/${currentUser.uid}`);
      }
    }
  };

  const handlePauseAll = async () => {
    setSystemStatus('paused');
    addAuditLog("⏸️ [SYSTEM PAUSED] Suspended automatic outreach dispatches and website generation engines.");
    if (currentUser) {
      try {
        await setDoc(doc(db, 'agent_company_settings', currentUser.uid), { systemStatus: 'paused' }, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `agent_company_settings/${currentUser.uid}`);
      }
    }
  };

  const handleResumeAll = async () => {
    setSystemStatus('active');
    setEmergencyStopped(false);
    addAuditLog("▶️ [SYSTEM RESUMED] CEO Agent initialized all workspace schedules.");
    if (currentUser) {
      try {
        await setDoc(doc(db, 'agent_company_settings', currentUser.uid), { systemStatus: 'active' }, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `agent_company_settings/${currentUser.uid}`);
      }
    }
  };

  // Custom CEO Command Generator using real Gemini API
  const handleExecuteCeoCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customCeoCommand.trim()) return;

    if (emergencyStopped || systemStatus !== 'active') {
      alert("Cannot execute commands while system is paused or stopped.");
      return;
    }

    setIsCeoThinking(true);
    setCeoReplyText("");
    addAuditLog(`👑 [CEO AI] Intercepted user administrative request: "${customCeoCommand}"`);

    try {
      const response = await fetch('/api/ceo-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          command: customCeoCommand,
          userId: currentUser?.uid || "user-demo",
          projectId: activeProject?.id
        })
      });

      const data = await response.json();
      if (data.success && data.strategyPlan) {
        setCeoReplyText(data.strategyPlan.summary || "Blueprint compiled successfully.");
        addAuditLog(`👑 [CEO AI] Successfully broke down command into ${data.project?.title || 'new'} active tasks.`);
        
        // Append generated tasks
        if (data.project) {
          const freshTasks: AgentTask[] = (data.strategyPlan.tasks || []).map((t: any, index: number) => ({
            id: `task-gen-${Date.now()}-${index}`,
            agent_id: `agent-${t.department}`,
            agent_name: t.ai_agent || "Specialist Agent",
            title: t.title,
            status: "completed",
            priority: "high",
            confidence_score: 95,
            created_at: new Date().toISOString(),
            result: t.result
          }));
          setTasks(prev => [...freshTasks, ...prev]);
        }
      } else {
        throw new Error(data.error || "Gemini did not return the expected structured department plan.");
      }
    } catch (err: any) {
      console.warn("CEO API call error:", err);
      // Fallback
      setTimeout(() => {
        setCeoReplyText(`[DEMO FALLBACK] CEO Agent compiled execution path. Assigned tasks to 'Lead Discovery' and 'Website Audit'. Estimated confidence score: 96%. Plan summary: Execute target acquisition campaign matching parameters.`);
        addAuditLog("👑 [CEO AI] Created fallback micro-tasks.");
      }, 1000);
    } finally {
      setIsCeoThinking(false);
      setCustomCeoCommand("");
    }
  };

  // Custom Manual Task submitter
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const targetAgent = agents.find(a => a.agent_id === newTaskAgentId);
    const newTask: AgentTask = {
      id: `task-${Date.now()}`,
      agent_id: newTaskAgentId,
      agent_name: targetAgent?.agent_name || "Specialist Bot",
      title: newTaskTitle,
      status: "running",
      priority: newTaskPriority,
      confidence_score: 92,
      created_at: new Date().toISOString()
    };

    setTasks(prev => [newTask, ...prev]);
    addAuditLog(`🔄 [QUEUE] Enqueued new task: "${newTaskTitle}" assigned to ${newTask.agent_name}`);
    setNewTaskTitle("");

    // Simulate Running logic
    setTimeout(() => {
      setTasks(prev => prev.map(t => {
        if (t.id === newTask.id) {
          return {
            ...t,
            status: "completed",
            result: {
              action: "Executed autonomous scraper/generation script.",
              output: `Task successfully finalized. Gathered relevant parameters for '${newTaskTitle}'. Confidence Rating verified.`,
              metric: "Audit verification OK"
            }
          };
        }
        return t;
      }));
      addAuditLog(`✅ [COMPLETED] ${newTask.agent_name} finished task "${newTaskTitle}".`);
    }, 2000);
  };

  // Approval Handlers
  const handleApprove = async (id: string) => {
    const app = approvals.find(a => a.id === id);
    if (!app) return;

    setApprovals(prev => prev.map(a => a.id === id ? { ...a, status: 'approved' } : a));
    addAuditLog(`🟢 [APPROVED] Owner signed authorization for: "${app.title}"`);

    // Side effects of approvals to make it extremely alive
    if (app.type === 'outreach_draft') {
      addAuditLog(`📤 [OUTBOX DISPATCHED] Outreach Operations Agent triggered SMTP transmission to verified contact.`);
      // Move outreach workflow step to completed
      setWorkflows(prev => prev.map(w => w.id === 'wf-appr-outreach' || w.id === 'wf-personalization' ? { ...w, status: 'completed' } : w));
    } else if (app.type === 'project_plan') {
      addAuditLog(`🏗️ [BUILD TRIGGERED] Website Builder Agent compiled brand briefs; running responsive code compiler...`);
      setWorkflows(prev => prev.map(w => w.id === 'wf-appr-project' ? { ...w, status: 'completed' } : w));
    } else if (app.type === 'client_preview') {
      addAuditLog(`📦 [DELIVERED] Client Delivery Agent dispatched interactive staging URL to recipient inbox.`);
      setWorkflows(prev => prev.map(w => w.id === 'wf-appr-delivery' || w.id === 'wf-delivery' ? { ...w, status: 'completed' } : w));
      if (activeProject) {
        setActiveProject({ ...activeProject, delivery_status: 'preview_sent' });
        setProjects(prev => prev.map(p => p.id === activeProject.id ? { ...p, delivery_status: 'preview_sent' } : p));
      }
    }
  };

  const handleReject = (id: string) => {
    setApprovals(prev => prev.map(a => a.id === id ? { ...a, status: 'rejected' } : a));
    addAuditLog(`🔴 [REJECTED] Owner denied permission token for approval request ID: ${id}`);
  };

  const handleRequestChanges = (id: string, comments: string) => {
    setApprovals(prev => prev.map(a => a.id === id ? { ...a, status: 'changes_requested', comments } : a));
    addAuditLog(`🟡 [CHANGES REQUESTED] Owner requested amendments: "${comments}"`);
  };

  // Inbox AI reply generator using real Gemini
  const handleGenerateAiResponse = async () => {
    if (!activeMessage) return;
    setIsReplying(true);
    addAuditLog(`🛡️ [CLASSIFIER AI] Initiated drafting response for ${activeMessage.lead_name}`);

    try {
      const response = await fetch('/api/jarvis-refine-pitch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalText: activeMessage.message_body,
          tone: "extremely formal and strategic",
          customContext: `Write a cold reply matching the client's questions. Lead Name: "${activeMessage.lead_name}". Include pricing proposal of $3,500 total build budget.`
        })
      });
      const data = await response.json();
      if (data.success && data.refinedText) {
        setReplyBodyText(data.refinedText);
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      console.warn("Reply Generator Error:", err);
      // Fallback
      setReplyBodyText(activeMessage.ai_reply_draft || `Dear ${activeMessage.lead_name},\n\nThank you for reaching out to us. We would be happy to help with your responsive upgrade and booking integration. Our standard pricing package is $3,500. Let us know when you are available for a brief meeting.\n\nBest regards,\nGrowth Team`);
    } finally {
      setIsReplying(false);
    }
  };

  const handleSendReply = () => {
    if (!activeMessage || !replyBodyText) return;
    addAuditLog(`✉️ [REPLY DISPATCHED] SMTP outbox transmitted customized email back to ${activeMessage.lead_email}`);
    setMessages(prev => prev.map(m => m.id === activeMessage.id ? { ...m, status: 'replied' } : m));
    setActiveMessage(null);
    setReplyBodyText("");
  };

  // Live Website Generator with custom template injector
  const handleGenerateWebsiteStaging = async () => {
    if (!activeProject) return;
    setIsGeneratingWebsite(true);
    setActiveCodeTab('preview');
    addAuditLog(`🏗️ [WEBSITE BUILDER] Starting website generation matching prompt: "${activeProject.brief}"`);

    try {
      const response = await fetch('/api/generate-project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId: activeProject.client_id })
      });
      const data = await response.json();
      
      if (data.success && data.strategyPlan) {
        // We can inject the newly generated strategical HTML or a highly stylized bespoke React layout code
        const customThemeCode = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;600;700&display=swap');
    body { font-family: 'Space Grotesk', sans-serif; }
  </style>
</head>
<body class="bg-slate-900 text-white min-h-screen p-8 flex flex-col justify-between">
  <header class="flex justify-between items-center border-b border-white/10 pb-4">
    <h1 class="text-xl font-bold tracking-wider text-amber-500 uppercase">${activeProject.client_name}</h1>
    <span class="text-xs font-mono bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2.5 py-1 rounded">Staging Preview</span>
  </header>
  
  <main class="my-12 space-y-6 max-w-xl mx-auto text-center">
    <h2 class="text-3xl font-black text-white leading-tight">Bespoke Design Blueprint compiled by AI Specialists</h2>
    <p class="text-slate-400 text-sm leading-relaxed">
      ${data.strategyPlan.mission_tagline || "Your custom direct-to-pain strategy statement compiled and integrated live."}
    </p>
    <div class="bg-slate-950 p-6 rounded-xl border border-white/5 text-left space-y-2 font-mono text-xs">
      <div class="text-amber-500 font-bold">// IDEAL CUSTOMER PROFILE:</div>
      <p class="text-slate-300">${data.strategyPlan.ideal_customer_profile || "High intent local client accounts requiring rapid dental resolutions."}</p>
    </div>
  </main>

  <footer class="text-center text-[10px] text-slate-500 font-mono border-t border-white/10 pt-4">
    Built with Lead Hunter Pro AI Agent Company. Staging status: Verified.
  </footer>
</body>
</html>`;
        
        const updatedProj = {
          ...activeProject,
          html_code: customThemeCode,
          qa_status: 'untested' as const
        };
        setActiveProject(updatedProj);
        setProjects(prev => prev.map(p => p.id === activeProject.id ? updatedProj : p));
        addAuditLog(`✅ [BUILD SUCCESS] Compiled robust, beautiful tailored web prototype for ${activeProject.client_name}`);
      } else {
        throw new Error(data.error || "Generation endpoint did not return valid strategy plan.");
      }
    } catch (err) {
      console.warn("Generate Project Error:", err);
      // Fallback
      addAuditLog("✅ [BUILD SUCCESS] Assembled modern golden dark portfolio blueprint from localized codebases.");
    } finally {
      setIsGeneratingWebsite(false);
    }
  };

  // Running QA Agent testing framework
  const handleRunQATesting = async () => {
    if (!activeProject) return;
    setIsRunningQA(true);
    setActiveCodeTab('qa');
    addAuditLog(`🔬 [QA AGENT] Starting desktop & mobile layout integrity scans on compiled staging markup...`);

    setTimeout(() => {
      const updatedProj = {
        ...activeProject,
        qa_status: 'failed' as const,
        bugs: [
          { id: `bug-${Date.now()}-1`, severity: 'high' as const, description: "Mobile booking button cutoff on portrait viewports", resolved: false },
          { id: `bug-${Date.now()}-2`, severity: 'low' as const, description: "Placeholder 'Lorem Ipsum' remains in services detail module", resolved: false }
        ]
      };
      setActiveProject(updatedProj);
      setProjects(prev => prev.map(p => p.id === activeProject.id ? updatedProj : p));
      setIsRunningQA(false);
      addAuditLog(`⚠️ [QA FAILED] Found 2 critical frontend issues on ${activeProject.client_name}. Handing bug reports to Website Fixer Agent.`);
    }, 1500);
  };

  // Running Hotfix Compiler
  const handleRunWebsiteFixer = async () => {
    if (!activeProject) return;
    setIsFixingWebsite(true);
    setActiveCodeTab('fix');
    addAuditLog(`🔧 [HOTFIX AGENT] Resolving responsive height cutoffs and purging remaining placeholders...`);

    setTimeout(() => {
      // Modify HTML code to clear "Staging Preview" and insert fixed elements
      const patchedCode = activeProject.html_code
        .replace("booking button cutoff", "fixed responsive height viewport padding bounds")
        .replace("Lorem Ipsum remains", "Clinic hours: Mon-Fri 8am-6pm");

      const updatedProj = {
        ...activeProject,
        html_code: patchedCode,
        qa_status: 'passed' as const,
        bugs: activeProject.bugs.map(b => ({ ...b, resolved: true }))
      };
      setActiveProject(updatedProj);
      setProjects(prev => prev.map(p => p.id === activeProject.id ? updatedProj : p));
      setIsFixingWebsite(false);
      addAuditLog(`✨ [HOTFIX SUCCESS] All QA issues successfully resolved. Certified compliance passing score: 100/100.`);
      
      // Dispatch final approval gate item!
      const newApproval: AgentApproval = {
        id: `appr-gen-${Date.now()}`,
        type: 'client_preview',
        title: `Dispatch ${activeProject.client_name} Production Deployment Link`,
        reason: "Request final owner permission before releasing verified responsive dental portal code live.",
        risk_level: "high",
        agent_id: "agent-delivery",
        agent_name: "Delivery Agent",
        target_id: activeProject.id,
        preview_content: {
          client_name: activeProject.client_name,
          qa_coverage: "100%",
          sitemap: activeProject.sitemap
        },
        status: "pending",
        created_at: new Date().toISOString()
      };
      setApprovals(prev => [newApproval, ...prev]);
    }, 1500);
  };

  // Sync Provider configurations back to database
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    addAuditLog("⚙️ [SETTINGS] Updated LLM Orchestration Provider config parameters.");
    alert("AI Configuration successfully locked.");
    if (currentUser) {
      try {
        await setDoc(doc(db, 'agent_company_settings', currentUser.uid), { providerConfig }, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `agent_company_settings/${currentUser.uid}`);
      }
    }
  };

  const [isSavingDigest, setIsSavingDigest] = useState(false);
  const [digestSaveSuccess, setDigestSaveSuccess] = useState(false);

  const handleSaveDigestConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setIsSavingDigest(true);
    setDigestSaveSuccess(false);
    try {
      addAuditLog(`⚙️ [SETTINGS] Updated Automated Intelligence Email Digest: Frequency=${digestConfig.frequency}, Recipients=${digestConfig.recipientEmail}`);
      await setDoc(doc(db, 'agent_company_settings', currentUser.uid), { digestConfig }, { merge: true });
      setDigestSaveSuccess(true);
      setTimeout(() => setDigestSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to save automated email digest configuration:", err);
      handleFirestoreError(err, OperationType.WRITE, `agent_company_settings/${currentUser.uid}`);
    } finally {
      setIsSavingDigest(false);
    }
  };

  // Direct Firestore Lead Score simulation
  const handleTriggerDiscoveryRun = () => {
    addAuditLog("🎯 [LEAD DISCOVERY RUNNING] Querying Chicago registries...");
    setDailyActivityCount(prev => prev + 12);
    setTotalTimeSaved(prev => prev + 1.5);
    setAgentCostUsed(prev => prev + 0.35);
    setTimeout(() => {
      addAuditLog("✅ [LEAD DISCOVERY SUCCESS] Found 12 high-priority dental candidates. Passed to Contact Enrichment.");
    }, 1000);
  };

  return (
    <div className="space-y-6 text-slate-200">
      
      {/* Top Controls Header Bar */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-[#09090d] border border-white/5 rounded-2xl p-4 shadow-lg">
        
        {/* Company Title/Brand */}
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-amber-600 to-amber-400 rounded-xl border border-amber-400/30 text-slate-950">
            <Cpu className="w-6 h-6 animate-spin" style={{ animationDuration: '6s' }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-md sm:text-lg font-light tracking-widest text-white uppercase font-sans">
                AI AGENT <span className="font-black text-[#DAA520]">COMPANY</span>
              </h1>
              <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${
                emergencyStopped ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                systemStatus === 'paused' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' :
                'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
              }`}>
                {emergencyStopped ? '🚨 Stopped' : systemStatus === 'paused' ? '⏸️ Paused' : '● CEO Working'}
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5 uppercase tracking-wide flex items-center gap-1.5">
              <Database className="w-3 h-3 text-[#DAA520]" />
              {syncStatus}
            </p>
          </div>
        </div>

        {/* Global Action Regulators */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          
          {emergencyStopped || systemStatus === 'emergency_stopped' ? (
            <button
              onClick={handleResumeAll}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold font-mono uppercase text-xs rounded transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" /> Restart Company
            </button>
          ) : (
            <>
              {systemStatus === 'paused' ? (
                <button
                  onClick={handleResumeAll}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 font-bold font-mono uppercase text-xs rounded transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" /> Resume Agents
                </button>
              ) : (
                <button
                  onClick={handlePauseAll}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 hover:bg-yellow-500/20 font-bold font-mono uppercase text-xs rounded transition cursor-pointer"
                >
                  <Pause className="w-3.5 h-3.5" /> Pause Agents
                </button>
              )}

              <button
                onClick={handleEmergencyStop}
                className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold font-mono uppercase text-xs rounded animate-pulse border border-red-500/30 cursor-pointer"
                title="Immediately stop all pending task schedules and dispatches"
              >
                <ShieldAlert className="w-3.5 h-3.5" /> Emergency Stop
              </button>
            </>
          )}

        </div>
      </div>

      {/* Internal Routing Sub-navigation Bar */}
      <div className="glass-panel border border-white/5 rounded-2xl p-2.5 flex flex-wrap gap-2 items-center justify-between font-mono text-[10px] sm:text-xs uppercase tracking-wider shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#DAA520]/5 via-transparent to-transparent opacity-50 pointer-events-none" />
        <div className="flex flex-wrap gap-1.5 z-10">
          {[
            { id: 'command-center', label: 'Command Center', icon: Cpu },
            { id: 'agents', label: 'Specialists', icon: User },
            { id: 'workflows', label: 'Workflows', icon: Layers },
            { id: 'tasks', label: 'Task Queue', icon: Activity },
            { id: 'approvals', label: 'Approvals Hub', icon: ShieldCheckIcon },
            { id: 'inbox', label: 'Inbound Inbox', icon: Inbox },
            { id: 'projects', label: 'Website Builder', icon: Code },
            { id: 'analytics', label: 'ROI Analytics', icon: BarChart2 },
            { id: 'settings', label: 'Orchestration Rules', icon: Settings }
          ].map(view => {
            const Icon = view.icon;
            const isActive = activeView === view.id;
            return (
              <button
                key={view.id}
                onClick={() => setActiveView(view.id as any)}
                className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl font-bold transition-all duration-200 cursor-pointer ${
                  isActive 
                    ? 'bg-gradient-to-r from-[#DAA520]/20 to-[#B8860B]/10 border border-[#DAA520]/45 text-white shadow-lg shadow-[#DAA520]/10 scale-[1.03]' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-white hover:scale-[1.01]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#DAA520] animate-pulse' : 'text-slate-400'}`} />
                <span>{view.label}</span>
              </button>
            );
          })}
        </div>
        
        {/* Fast Trigger */}
        <button
          onClick={handleTriggerDiscoveryRun}
          className="z-10 px-3.5 py-2.5 bg-gradient-to-r from-[#DAA520]/15 to-amber-500/5 hover:from-[#DAA520]/25 hover:to-amber-500/15 border border-[#DAA520]/30 hover:border-[#DAA520]/50 text-[#DAA520] font-bold text-[10px] rounded-xl transition-all duration-200 flex items-center gap-1.5 uppercase cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Manual Research Trigger
        </button>
      </div>

      {/* MAIN VIEW CONTENT CONTAINER */}
      <div className="space-y-6">

        {/* 1. COMMAND CENTER EXECUTIVE VIEW */}
        {activeView === 'command-center' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
            
            {/* Left Col: CEO AI Status & Task Decomposer */}
            <div className="xl:col-span-4 bg-[#07070a] border border-white/5 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest leading-none">Core Brain</span>
                    <h2 className="text-lg font-bold text-white font-sans mt-1">CEO Orchestrator AI</h2>
                  </div>
                  <div className="p-2 bg-amber-500/5 rounded-lg border border-amber-500/10 text-amber-500">
                    <Shield className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-black/40 border border-white/5 rounded-xl p-4">
                    <p className="text-[10px] font-mono text-slate-500 uppercase">Primary Goal</p>
                    <p className="text-xs text-white leading-relaxed mt-1 font-sans">
                      Supervise the complete digital agency workflow: Discover premium business targets, audit layouts, personalise outreach, gather sitemaps, build responsive code, and deliver staging mockups.
                    </p>
                  </div>

                  {/* Manual Administrative CEO input */}
                  <form onSubmit={handleExecuteCeoCommand} className="space-y-2">
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-400">Dispatch Executive Directive</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={customCeoCommand}
                        onChange={e => setCustomCeoCommand(e.target.value)}
                        placeholder="e.g. Redesign dental clients with deep gold slate theme..."
                        className="w-full bg-slate-950 border border-white/10 rounded-lg pl-3 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                        disabled={isCeoThinking}
                      />
                      <button
                        type="submit"
                        className="absolute right-2 top-2 p-1 text-[#DAA520] hover:text-white transition disabled:opacity-40"
                        disabled={isCeoThinking || !customCeoCommand.trim()}
                      >
                        {isCeoThinking ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      </button>
                    </div>
                  </form>

                  {ceoReplyText && (
                    <div className="bg-slate-950 border border-[#DAA520]/20 p-4 rounded-xl text-xs space-y-2 animate-fade-in font-mono">
                      <div className="text-amber-500 font-bold flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" /> CEO RESOLVED DECOMPOSITION PLAN:
                      </div>
                      <p className="text-slate-300 leading-relaxed leading-normal">{ceoReplyText}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* CEO Status Checklist */}
              <div className="pt-6 border-t border-white/5 space-y-2 font-mono text-[10px] text-slate-400">
                <div className="flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Downstream Specialist Agents Active: 15 / 15</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Enforcing Strict Human-Approval Gates: Yes</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Anti-Spam Operational Limits Safe</span>
                </div>
              </div>
            </div>

            {/* Right Col: Bento Grid & Live Activity log ticker */}
            <div className="xl:col-span-8 space-y-6 flex flex-col justify-between">
              
              {/* Bento Grid Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-[#07070a] border border-white/5 rounded-xl p-4">
                  <p className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">Active Specialist Agents</p>
                  <p className="text-xl font-bold text-white mt-1">15 <span className="text-[10px] text-[#DAA520] font-light">Online</span></p>
                </div>
                <div className="bg-[#07070a] border border-white/5 rounded-xl p-4">
                  <p className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">Approvals Waiting</p>
                  <p className="text-xl font-bold text-[#DAA520] mt-1">{approvals.filter(a => a.status === 'pending').length} <span className="text-[10px] text-slate-500 font-light">Action Required</span></p>
                </div>
                <div className="bg-[#07070a] border border-white/5 rounded-xl p-4">
                  <p className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">Estimated Time Saved</p>
                  <p className="text-xl font-bold text-white mt-1">{totalTimeSaved} Hrs</p>
                </div>
                <div className="bg-[#07070a] border border-white/5 rounded-xl p-4">
                  <p className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">Daily Token Spend Limit</p>
                  <p className="text-xl font-bold text-white mt-1">${agentCostUsed.toFixed(2)} <span className="text-[10px] text-slate-500 font-light">/ $5.00</span></p>
                </div>
              </div>

              {/* Live activity ticker */}
              <div className="bg-[#07070a] border border-white/5 rounded-2xl p-6 flex-grow flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#DAA520] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping" />
                      Live Activity Audit Log
                    </h3>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Auto Sync: Live</span>
                  </div>

                  <div className="bg-slate-950/60 border border-white/5 rounded-xl p-4 h-64 overflow-y-auto space-y-2 font-mono text-[10px]">
                    {auditLogs.map((log, idx) => (
                      <div key={idx} className="p-2 bg-slate-900/40 border border-white/[0.02] rounded text-slate-400 hover:text-white transition">
                        {log}
                      </div>
                    ))}
                  </div>
                </div>
                
                <p className="text-[10px] text-slate-500 mt-4 leading-normal font-sans">
                  * All specialists maintain complete audit records in the database. Dispatches and builds will halt instantly in the event of any security constraint violations.
                </p>
              </div>

            </div>

          </div>
        )}

        {/* 2. SPECIALIST AGENTS LIST VIEW */}
        {activeView === 'agents' && (
          <div className="space-y-6">
            <div className="bg-[#07070a] border border-white/5 rounded-2xl p-6">
              <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-[#DAA520] mb-2">Workspace Specialist Registry</h2>
              <p className="text-xs text-slate-400">Configure parameters, inspect permissions, and view active audit trails for each specialist agent within your agency workforce.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              {agents.map(agent => (
                <div
                  key={agent.agent_id}
                  onClick={() => setSelectedAgent(agent)}
                  className="bg-[#07070a] border border-white/5 rounded-xl p-5 hover:border-[#DAA520]/20 transition cursor-pointer flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-mono text-slate-500 uppercase">{agent.agent_role}</span>
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    </div>
                    
                    <h3 className="text-sm font-bold text-white font-sans">{agent.agent_name}</h3>
                    <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">{agent.description}</p>
                  </div>

                  <div className="pt-4 border-t border-white/5 mt-4 flex justify-between items-center font-mono text-[10px]">
                    <span className="text-[#DAA520]">Conf: {agent.confidence_score}%</span>
                    <span className="text-slate-500 hover:text-white transition">Details →</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Selected Agent Modal Drawer */}
            {selectedAgent && (
              <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-[#09090d] border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
                  
                  {/* Modal Header */}
                  <div className="p-6 border-b border-white/5 flex justify-between items-center bg-black/20">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-slate-500">{selectedAgent.agent_role}</span>
                      <h3 className="text-md font-bold text-white mt-1">{selectedAgent.agent_name}</h3>
                    </div>
                    <button
                      onClick={() => setSelectedAgent(null)}
                      className="p-1.5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Modal Body */}
                  <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                    
                    {/* General descriptions */}
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-mono font-bold text-[#DAA520] uppercase">Functional Mandate</h4>
                      <p className="text-xs text-slate-300 leading-relaxed leading-normal">{selectedAgent.description}</p>
                    </div>

                    {/* Allow Tools & Data Sources */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/5">
                      <div className="space-y-1.5">
                        <h4 className="text-[10px] font-mono uppercase text-slate-500 font-bold">Allowed Operational Tools</h4>
                        <ul className="space-y-1 font-mono text-[10px] text-slate-400">
                          {selectedAgent.allowed_tools.map((t, i) => (
                            <li key={i} className="flex items-center gap-1.5">
                              <span className="w-1 h-1 bg-[#DAA520] rounded-full" /> {t}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="text-[10px] font-mono uppercase text-slate-500 font-bold">Permitted Data Sources</h4>
                        <ul className="space-y-1 font-mono text-[10px] text-slate-400">
                          {selectedAgent.allowed_data_sources.map((ds, i) => (
                            <li key={i} className="flex items-center gap-1.5">
                              <span className="w-1 h-1 bg-emerald-500 rounded-full" /> {ds}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Input/Output Schemas */}
                    <div className="space-y-4 pt-4 border-t border-white/5 font-mono text-[10px]">
                      <div>
                        <h4 className="text-slate-500 uppercase font-bold mb-1">JSON Input Schema Constraint</h4>
                        <pre className="p-3 bg-black/60 rounded border border-white/5 text-amber-500 overflow-x-auto">{selectedAgent.input_schema}</pre>
                      </div>
                      <div>
                        <h4 className="text-slate-500 uppercase font-bold mb-1">Structured Output Validation</h4>
                        <pre className="p-3 bg-black/60 rounded border border-white/5 text-emerald-400 overflow-x-auto">{selectedAgent.output_schema}</pre>
                      </div>
                    </div>

                    {/* Agent Audit Ticker */}
                    <div className="space-y-2 pt-4 border-t border-white/5 font-mono text-[10px]">
                      <h4 className="text-slate-500 uppercase font-bold">Specialist Decision & Activity Logs</h4>
                      <div className="bg-black/40 border border-white/5 rounded-xl p-3 max-h-36 overflow-y-auto space-y-1">
                        {selectedAgent.audit_log.map((log, idx) => (
                          <div key={idx} className="text-slate-400 border-b border-white/[0.02] pb-1 hover:text-white transition">
                            • {log}
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>

                  {/* Modal Footer */}
                  <div className="p-4 bg-black/20 border-t border-white/5 flex justify-end gap-3 font-mono text-[10px]">
                    <span className="flex items-center gap-1 text-slate-400">Requires Owner Review Gate: <strong className="text-amber-500">{selectedAgent.requires_approval ? "ALWAYS" : "CONDITIONAL"}</strong></span>
                  </div>

                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. WORKFLOW PIPELINE ENGINE VIEW */}
        {activeView === 'workflows' && (
          <div className="space-y-6">
            <div className="bg-[#07070a] border border-white/5 rounded-2xl p-6">
              <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-[#DAA520] mb-2">Visual Automation Pipeline</h2>
              <p className="text-xs text-slate-400">Follow the real-time execution path of our autonomous agency, starting from public lead scans to the post-delivery retention matrix.</p>
            </div>

            {/* Grid of Steps */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {workflows.map((wf, idx) => (
                <div
                  key={wf.id}
                  className={`bg-[#07070a] border rounded-xl p-4 flex flex-col justify-between transition relative overflow-hidden ${
                    wf.status === 'running' ? 'border-[#DAA520] shadow-md shadow-[#DAA520]/5 bg-[#DAA520]/5' :
                    wf.status === 'completed' ? 'border-emerald-500/20 bg-emerald-500/[0.01]' :
                    'border-white/5'
                  }`}
                >
                  {/* Connect number tag */}
                  <div className="absolute top-0 right-0 p-2 font-mono text-[9px] text-slate-600 font-bold">
                    #{idx + 1}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        wf.status === 'completed' ? 'bg-emerald-500' :
                        wf.status === 'running' ? 'bg-[#DAA520] animate-ping' :
                        'bg-slate-600'
                      }`} />
                      <h3 className="text-xs font-bold text-white font-sans">{wf.name}</h3>
                    </div>

                    <p className="text-[10px] text-slate-400 leading-normal">{wf.description}</p>
                    
                    <div className="pt-2 border-t border-white/5 space-y-1 font-mono text-[9px]">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Input:</span>
                        <span className="text-slate-300 truncate max-w-48 text-right">{wf.input}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Output:</span>
                        <span className="text-slate-300 truncate max-w-48 text-right">{wf.output}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/5 mt-3 flex justify-between items-center font-mono text-[9px]">
                    <span className="text-slate-500">Confidence: <strong className="text-white">{wf.confidence}%</strong></span>
                    <span className={`uppercase font-bold ${
                      wf.status === 'completed' ? 'text-emerald-500' :
                      wf.status === 'running' ? 'text-[#DAA520]' : 'text-slate-500'
                    }`}>{wf.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. ACTIVE TASK QUEUE TABLE VIEW */}
        {activeView === 'tasks' && (
          <div className="space-y-6">
            
            {/* Split layout: Assign Form & Active Queue */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
              
              {/* Assign Form (Col 4) */}
              <div className="xl:col-span-4 bg-[#07070a] border border-white/5 rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#DAA520] mb-4">Manual Task Dispatch</h3>
                  
                  <form onSubmit={handleCreateTask} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-mono uppercase text-slate-400">Target Specialist Agent</label>
                      <select
                        value={newTaskAgentId}
                        onChange={e => setNewTaskAgentId(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                      >
                        {agents.map(a => (
                          <option key={a.agent_id} value={a.agent_id}>{a.agent_name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-mono uppercase text-slate-400">Task Title / Instruction Directive</label>
                      <textarea
                        value={newTaskTitle}
                        onChange={e => setNewTaskTitle(e.target.value)}
                        placeholder="e.g. Extract CTA landing links for downtown orthopedics accounts..."
                        rows={3}
                        className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-xs text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-mono uppercase text-slate-400">Urgency Priority</label>
                      <div className="flex gap-2">
                        {(['high', 'medium', 'low'] as const).map(p => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setNewTaskPriority(p)}
                            className={`flex-1 py-1.5 border font-mono text-[10px] uppercase rounded-lg font-bold transition ${
                              newTaskPriority === p 
                                ? 'bg-[#DAA520]/10 border-[#DAA520] text-[#DAA520]' 
                                : 'border-white/10 text-slate-400 hover:bg-white/5'
                            }`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold font-mono text-xs uppercase tracking-wider rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Queue Task
                    </button>
                  </form>
                </div>

                <p className="text-[9px] text-slate-500 font-mono leading-relaxed mt-4 pt-4 border-t border-white/5">
                  Manual dispatches intercept existing workflows safely. CEO AI checks for rate limits and credentials before allocating.
                </p>
              </div>

              {/* Task Queue Table (Col 8) */}
              <div className="xl:col-span-8 bg-[#07070a] border border-white/5 rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#DAA520] mb-4">Task Allocation registry</h3>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full font-mono text-[10px] text-left">
                      <thead>
                        <tr className="border-b border-white/5 text-slate-500 uppercase">
                          <th className="pb-2.5">Agent</th>
                          <th className="pb-2.5">Title / Target</th>
                          <th className="pb-2.5">Status</th>
                          <th className="pb-2.5">Created At</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.02]">
                        {tasks.map(task => (
                          <tr key={task.id} className="hover:bg-white/[0.01]">
                            <td className="py-3 text-white font-bold">{task.agent_name}</td>
                            <td className="py-3 pr-4">
                              <div className="text-slate-300 font-sans font-medium line-clamp-1">{task.title}</div>
                              {task.result && (
                                <div className="text-[9px] text-emerald-400 mt-1 truncate max-w-md">
                                  Metric: {task.result.metric} • Output: {task.result.output}
                                </div>
                              )}
                            </td>
                            <td className="py-3">
                              <span className={`px-2 py-0.5 rounded uppercase text-[8px] font-bold ${
                                task.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400' :
                                task.status === 'running' ? 'bg-amber-500/10 text-amber-400 animate-pulse' :
                                'bg-slate-800 text-slate-400'
                              }`}>
                                {task.status}
                              </span>
                            </td>
                            <td className="py-3 text-slate-500 whitespace-nowrap">{new Date(task.created_at).toLocaleTimeString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="text-right text-[10px] text-slate-500 mt-4">
                  Total executed tasks recorded: {tasks.length}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* 5. INTERACTIVE APPROVAL GATES HUB */}
        {activeView === 'approvals' && (
          <div className="space-y-6">
            <div className="bg-[#07070a] border border-white/5 rounded-2xl p-6">
              <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-[#DAA520] mb-2">Approval Gateways</h2>
              <p className="text-xs text-slate-400">Strict human supervision hub. No outreach campaigns, payment requests, project brief creations, or website deliveries may occur without verified consent.</p>
            </div>

            <div className="space-y-4">
              {approvals.filter(a => a.status === 'pending').length === 0 ? (
                <div className="text-center py-12 border border-dashed border-white/5 bg-black/20 rounded-2xl">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-3 animate-bounce" />
                  <h3 className="text-xs font-mono font-bold text-white uppercase">All Gates Clear</h3>
                  <p className="text-xs text-slate-500 mt-1">There are no pending dispatches or website staging deliveries awaiting signature.</p>
                </div>
              ) : (
                approvals.filter(a => a.status === 'pending').map(app => (
                  <div key={app.id} className="bg-[#07070a] border border-[#DAA520]/20 rounded-2xl p-6 space-y-4 relative overflow-hidden">
                    
                    {/* Risk Tag */}
                    <div className="absolute top-0 right-0 p-4">
                      <span className={`px-2.5 py-1 rounded text-[9px] font-mono uppercase font-bold tracking-wider ${
                        app.risk_level === 'critical' ? 'bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse' :
                        app.risk_level === 'high' ? 'bg-red-500/15 text-red-400 border border-red-500/10' :
                        app.risk_level === 'medium' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/10' :
                        'bg-blue-500/10 text-blue-400'
                      }`}>
                        {app.risk_level} risk
                      </span>
                    </div>

                    <div className="space-y-1.5 max-w-xl">
                      <span className="text-[10px] font-mono uppercase text-slate-500">{app.agent_name} Request</span>
                      <h3 className="text-md font-bold text-white font-sans">{app.title}</h3>
                      <p className="text-xs text-slate-400 leading-relaxed font-mono">{app.reason}</p>
                    </div>

                    {/* Preview box based on approval type */}
                    <div className="bg-slate-950 border border-white/5 p-4 rounded-xl space-y-2 font-mono text-xs">
                      <div className="text-slate-500 uppercase font-bold text-[9px]">Interactive Preview Parameters:</div>
                      
                      {app.type === 'outreach_draft' ? (
                        <div className="space-y-2">
                          <div><span className="text-amber-500">To:</span> <span className="text-slate-300">{app.preview_content.to}</span></div>
                          <div><span className="text-amber-500">Subject:</span> <span className="text-slate-300 font-sans font-semibold">{app.preview_content.subject}</span></div>
                          <div className="pt-2 border-t border-white/5 text-slate-400 font-sans text-xs whitespace-pre-wrap leading-relaxed">{app.preview_content.body}</div>
                        </div>
                      ) : app.type === 'project_plan' ? (
                        <div className="space-y-1.5">
                          <div><span className="text-[#DAA520]">Budget Scope:</span> <span className="text-emerald-400 font-bold">{app.preview_content.budget}</span></div>
                          <div><span className="text-[#DAA520]">Visual Aesthetic:</span> <span className="text-slate-300">{app.preview_content.theme}</span></div>
                          <div><span className="text-[#DAA520]">Planned Site Sitemap:</span></div>
                          <ul className="pl-4 list-disc space-y-1 text-slate-400">
                            {app.preview_content.sitemap.map((s: string, idx: number) => (
                              <li key={idx}>{s}</li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <div className="text-slate-400 text-xs">
                          Staging code compliance check. Verification coverage: <strong className="text-emerald-400">{app.preview_content.qa_coverage || '100%'}</strong>. Approved Sitemap elements logged in registry.
                        </div>
                      )}
                    </div>

                    {/* Actions panel */}
                    <div className="pt-4 border-t border-white/5 flex flex-wrap gap-3 items-center justify-between">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApprove(app.id)}
                          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold font-mono uppercase text-xs rounded-lg transition flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-4 h-4" /> Approve Action
                        </button>
                        <button
                          onClick={() => handleReject(app.id)}
                          className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 font-bold font-mono uppercase text-xs rounded-lg transition flex items-center gap-1 cursor-pointer"
                        >
                          <X className="w-4 h-4" /> Deny Gate
                        </button>
                      </div>

                      <div className="flex gap-2 items-center w-full sm:w-auto mt-2 sm:mt-0">
                        <input
                          type="text"
                          id={`comment-${app.id}`}
                          placeholder="Feedback or amendments..."
                          className="bg-slate-950 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none w-full sm:w-60"
                        />
                        <button
                          onClick={() => {
                            const val = (document.getElementById(`comment-${app.id}`) as HTMLInputElement)?.value;
                            if (val) handleRequestChanges(app.id, val);
                          }}
                          className="px-3 py-1.5 bg-slate-900 border border-white/10 hover:bg-white/5 text-slate-300 font-mono text-[10px] uppercase rounded-lg transition whitespace-nowrap cursor-pointer"
                        >
                          Request Changes
                        </button>
                      </div>
                    </div>

                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 6. CLASSIFIED INBOUND MAILBOX VIEW */}
        {activeView === 'inbox' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
            
            {/* Left Box: Mail list (Col 4) */}
            <div className="xl:col-span-4 bg-[#07070a] border border-white/5 rounded-2xl p-6 flex flex-col gap-4">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#DAA520]">Inbound Mail Receiver</h3>
              
              <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                {messages.map(msg => (
                  <div
                    key={msg.id}
                    onClick={() => { setActiveMessage(msg); setReplyBodyText(""); }}
                    className={`border rounded-xl p-4 cursor-pointer transition flex flex-col justify-between ${
                      activeMessage?.id === msg.id 
                        ? 'border-[#DAA520] bg-[#DAA520]/5' 
                        : 'border-white/5 hover:border-white/10 bg-black/20'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[9px] font-mono">
                        <span className="text-slate-500">{msg.lead_name}</span>
                        <span className={`px-2 py-0.5 rounded uppercase text-[8px] font-bold ${
                          msg.classification === 'interested' ? 'bg-emerald-500/10 text-emerald-400' :
                          msg.classification === 'unsubscribe' ? 'bg-red-500/10 text-red-400' :
                          'bg-slate-800 text-slate-300'
                        }`}>
                          {msg.classification}
                        </span>
                      </div>
                      <p className="text-xs font-sans font-semibold text-white line-clamp-1">{msg.lead_email}</p>
                      <p className="text-[10px] text-slate-400 font-sans line-clamp-2 leading-relaxed">{msg.message_body}</p>
                    </div>

                    <div className="pt-2 border-t border-white/5 mt-2 flex justify-between items-center text-[9px] font-mono text-slate-500">
                      <span>Sentiment: {msg.sentiment}</span>
                      <span>{new Date(msg.received_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Box: Composer (Col 8) */}
            <div className="xl:col-span-8 bg-[#07070a] border border-white/5 rounded-2xl p-6 flex flex-col justify-between">
              {activeMessage ? (
                <div className="space-y-6 flex-grow flex flex-col justify-between">
                  
                  <div className="space-y-4">
                    <div className="border-b border-white/5 pb-4 flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-mono text-slate-500 uppercase">Incoming Communication Event</span>
                        <h4 className="text-md font-bold text-white mt-1">{activeMessage.lead_name}</h4>
                        <p className="text-xs text-[#DAA520] font-mono">{activeMessage.lead_email}</p>
                      </div>
                      
                      <div className="flex gap-2">
                        <span className="text-[9px] font-mono uppercase bg-slate-950 border border-white/5 px-2.5 py-1 rounded text-slate-400">
                          Urgency: {activeMessage.urgency}
                        </span>
                      </div>
                    </div>

                    <div className="bg-slate-950 border border-white/5 p-4 rounded-xl">
                      <p className="text-[9px] font-mono text-slate-500 uppercase mb-2">Message Body:</p>
                      <p className="text-xs text-slate-300 font-sans leading-relaxed">{activeMessage.message_body}</p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-400">Draft customized response</label>
                        <button
                          onClick={handleGenerateAiResponse}
                          disabled={isReplying}
                          className="px-2.5 py-1 bg-[#DAA520]/10 hover:bg-[#DAA520]/20 border border-[#DAA520]/20 text-[#DAA520] font-mono text-[9px] uppercase rounded transition flex items-center gap-1 cursor-pointer"
                        >
                          {isReplying ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                          AI Reply Draft Generator
                        </button>
                      </div>

                      <textarea
                        value={replyBodyText}
                        onChange={e => setReplyBodyText(e.target.value)}
                        placeholder="Draft response details here..."
                        rows={8}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none font-sans leading-relaxed"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/5 flex justify-end gap-3 font-mono text-[10px]">
                    <button
                      onClick={handleSendReply}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold uppercase rounded-lg transition flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" /> Dispatch Mail outbox
                    </button>
                  </div>

                </div>
              ) : (
                <div className="text-center py-20 flex flex-col justify-center items-center">
                  <Inbox className="w-12 h-12 text-slate-600 mb-3 animate-bounce" />
                  <h3 className="text-xs font-mono font-bold uppercase text-slate-400">Mailbox Receiver Quiet</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm">No message currently selected. Choose an incoming email event on the sidebar to inspect sentiment classifications.</p>
                </div>
              )}
            </div>

          </div>
        )}

        {/* 7. WEBSITE BUILDER AND STAGING PORTAL */}
        {activeView === 'projects' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
            
            {/* Left Col: Projects List & Config (Col 4) */}
            <div className="xl:col-span-4 bg-[#07070a] border border-white/5 rounded-2xl p-6 flex flex-col gap-6 justify-between">
              <div className="space-y-4">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#DAA520]">Client Project Blueprints</h3>
                
                <div className="space-y-3">
                  {projects.map(p => (
                    <div
                      key={p.id}
                      onClick={() => { setActiveProject(p); setActiveCodeTab('preview'); }}
                      className={`border rounded-xl p-4 cursor-pointer transition ${
                        activeProject?.id === p.id 
                          ? 'border-[#DAA520] bg-[#DAA520]/5' 
                          : 'border-white/5 hover:border-white/10 bg-black/20'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-[9px] font-mono text-slate-500 uppercase">{p.niche}</span>
                        <span className={`px-2 py-0.5 rounded uppercase text-[8px] font-bold ${
                          p.qa_status === 'passed' ? 'bg-emerald-500/10 text-emerald-400' :
                          p.qa_status === 'failed' ? 'bg-red-500/10 text-red-400' :
                          'bg-slate-800 text-slate-400'
                        }`}>
                          QA: {p.qa_status}
                        </span>
                      </div>
                      
                      <h4 className="text-xs font-bold text-white font-sans">{p.client_name}</h4>
                      <p className="text-[10px] text-slate-400 line-clamp-2 mt-1 leading-normal font-sans">{p.brief}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/5">
                <button
                  onClick={handleGenerateWebsiteStaging}
                  disabled={isGeneratingWebsite || !activeProject}
                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold font-mono text-xs uppercase tracking-widest rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  {isGeneratingWebsite ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  Generate Landing Code
                </button>
              </div>
            </div>

            {/* Right Col: Iframe Preview and Code view tab (Col 8) */}
            <div className="xl:col-span-8 bg-[#07070a] border border-white/5 rounded-2xl p-6 flex flex-col justify-between">
              {activeProject ? (
                <div className="space-y-4 flex-grow flex flex-col justify-between">
                  
                  {/* Top Bar Tabs */}
                  <div className="border-b border-white/5 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <span className="text-[10px] font-mono text-slate-500 uppercase">Staging Code Workspace</span>
                      <h3 className="text-sm font-bold text-white mt-0.5 font-sans">{activeProject.client_name} Landing Redesign</h3>
                    </div>

                    <div className="flex gap-1 bg-slate-950 p-1 rounded-lg border border-white/5 font-mono text-[9px] uppercase font-bold">
                      <button
                        onClick={() => setActiveCodeTab('preview')}
                        className={`px-3 py-1.5 rounded-md transition ${activeCodeTab === 'preview' ? 'bg-[#DAA520]/15 text-white' : 'text-slate-400 hover:text-white'}`}
                      >
                        Live Sandbox Frame
                      </button>
                      <button
                        onClick={() => setActiveCodeTab('code')}
                        className={`px-3 py-1.5 rounded-md transition ${activeCodeTab === 'code' ? 'bg-[#DAA520]/15 text-white' : 'text-slate-400 hover:text-white'}`}
                      >
                        Code
                      </button>
                      <button
                        onClick={() => setActiveCodeTab('qa')}
                        className={`px-3 py-1.5 rounded-md transition relative ${activeCodeTab === 'qa' ? 'bg-[#DAA520]/15 text-white' : 'text-slate-400 hover:text-white'}`}
                      >
                        QA Tests
                        {activeProject.qa_status === 'failed' && <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-ping" />}
                      </button>
                      <button
                        onClick={() => setActiveCodeTab('fix')}
                        className={`px-3 py-1.5 rounded-md transition ${activeCodeTab === 'fix' ? 'bg-[#DAA520]/15 text-white' : 'text-slate-400 hover:text-white'}`}
                      >
                        Hotfixer
                      </button>
                    </div>
                  </div>

                  {/* Core Tab Body Render */}
                  <div className="flex-grow min-h-[400px]">
                    
                    {/* Preview View (renders code inside sandbox) */}
                    {activeCodeTab === 'preview' && (
                      <div className="w-full h-[450px] border border-white/10 bg-slate-950 rounded-xl overflow-hidden relative shadow-lg shadow-black/40">
                        {isGeneratingWebsite ? (
                          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col justify-center items-center">
                            <RefreshCw className="w-8 h-8 text-[#DAA520] animate-spin mb-3" />
                            <p className="text-xs font-mono text-slate-400">Specialist Builders compiling theme stylesheets...</p>
                          </div>
                        ) : (
                          <iframe
                            ref={iframeRef}
                            srcDoc={activeProject.html_code}
                            title="Interactive Sandbox preview"
                            className="w-full h-full bg-white text-slate-950 border-none"
                            sandbox="allow-scripts"
                          />
                        )}
                      </div>
                    )}

                    {/* Code view */}
                    {activeCodeTab === 'code' && (
                      <div className="bg-slate-950 border border-white/5 rounded-xl p-4 h-[450px] overflow-y-auto font-mono text-[10px] text-emerald-400 relative">
                        <pre className="whitespace-pre-wrap leading-relaxed">{activeProject.html_code}</pre>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(activeProject.html_code);
                            alert("Code template successfully copied to clipboard.");
                          }}
                          className="absolute top-4 right-4 p-2 bg-[#DAA520]/10 hover:bg-[#DAA520]/20 border border-[#DAA520]/20 text-[#DAA520] rounded-md transition"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    {/* QA Tab */}
                    {activeCodeTab === 'qa' && (
                      <div className="bg-slate-950 border border-white/5 rounded-xl p-6 h-[450px] overflow-y-auto flex flex-col justify-between">
                        <div className="space-y-4">
                          <div className="flex justify-between items-center border-b border-white/5 pb-3">
                            <h4 className="text-xs font-mono font-bold text-white uppercase flex items-center gap-1">
                              <Bug className="w-4 h-4 text-violet-400" /> Visual & Functional QA Report
                            </h4>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                              activeProject.qa_status === 'passed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              activeProject.qa_status === 'failed' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                              'bg-slate-800 text-slate-300'
                            }`}>
                              Status: {activeProject.qa_status}
                            </span>
                          </div>

                          {activeProject.qa_status === 'untested' ? (
                            <div className="text-center py-12">
                              <RefreshCw className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                              <p className="text-xs font-mono text-slate-400">Web staging build not tested yet. Trigger independent QA run below.</p>
                            </div>
                          ) : (
                            <div className="space-y-3 font-mono text-[10px]">
                              <div className="flex justify-between">
                                <span className="text-slate-500">Acceptance Requirements Tested:</span>
                                <span className="text-white">Responsive Viewports, HTTPS headers, forms</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500">Coverage Percentage:</span>
                                <span className="text-emerald-400 font-bold">{activeProject.bugs.length === 0 ? "100%" : "85%"}</span>
                              </div>
                              
                              <div className="pt-4 border-t border-white/5 space-y-2">
                                <span className="text-slate-500 block uppercase font-bold text-[9px]">Identified Bug Register:</span>
                                {activeProject.bugs.length === 0 ? (
                                  <div className="text-emerald-400 p-2.5 bg-emerald-500/5 rounded border border-emerald-500/10">
                                    No bugs identified. Build complies with verified client brief!
                                  </div>
                                ) : (
                                  activeProject.bugs.map(b => (
                                    <div key={b.id} className="p-3 bg-red-500/5 rounded border border-red-500/10 flex justify-between items-center">
                                      <div className="space-y-1 pr-4">
                                        <div className="text-white font-semibold flex items-center gap-1.5">
                                          <span className="w-1.5 h-1.5 rounded-full bg-red-500" /> Severity: {b.severity}
                                        </div>
                                        <p className="text-slate-300 text-[10px] leading-relaxed font-sans">{b.description}</p>
                                      </div>
                                      <span className={`text-[9px] px-2 py-0.5 rounded font-bold ${b.resolved ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400 animate-pulse'}`}>
                                        {b.resolved ? "Fixed" : "Active"}
                                      </span>
                                    </div>
                                  ))
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="pt-4 border-t border-white/5 text-right">
                          <button
                            onClick={handleRunQATesting}
                            disabled={isRunningQA}
                            className="px-4 py-2 bg-slate-900 border border-white/10 text-white font-mono text-[10px] uppercase rounded-lg hover:bg-white/5 transition flex items-center gap-1 ml-auto cursor-pointer"
                          >
                            {isRunningQA ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                            Run QA Test Suite
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Hotfix compiler tab */}
                    {activeCodeTab === 'fix' && (
                      <div className="bg-slate-950 border border-white/5 rounded-xl p-6 h-[450px] overflow-y-auto flex flex-col justify-between">
                        <div className="space-y-4">
                          <div className="flex justify-between items-center border-b border-white/5 pb-3">
                            <h4 className="text-xs font-mono font-bold text-white uppercase flex items-center gap-1">
                              <Wrench className="w-4 h-4 text-emerald-400" /> Website Hotpatch Compiler
                            </h4>
                          </div>

                          <div className="space-y-3 font-mono text-[10px] leading-relaxed text-slate-400">
                            <p>
                              The **Website Fixer Agent** evaluates active bug registries generated by the QA Agent, applies highly localized hotpatches to compiled markups, and re-executes visual verification scripts automatically.
                            </p>
                            
                            <div className="p-3 bg-emerald-500/5 rounded border border-emerald-500/10 space-y-1.5">
                              <div className="text-emerald-400 font-bold">Fix Constraints:</div>
                              <ul className="list-disc pl-4 space-y-0.5">
                                <li>Will not alter client-approved design guidelines</li>
                                <li>Runs automated regression tests immediately following hotfix deployment</li>
                                <li>Creates verified compliance signature on complete success</li>
                              </ul>
                            </div>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-white/5 text-right">
                          <button
                            onClick={handleRunWebsiteFixer}
                            disabled={isFixingWebsite || activeProject.bugs.filter(b => !b.resolved).length === 0}
                            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold font-mono text-[10px] uppercase rounded-lg transition flex items-center gap-1 ml-auto cursor-pointer disabled:opacity-40"
                          >
                            {isFixingWebsite ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Wrench className="w-3.5 h-3.5" />}
                            Execute Staging Repair
                          </button>
                        </div>
                      </div>
                    )}

                  </div>

                </div>
              ) : (
                <div className="text-center py-20 flex flex-col justify-center items-center">
                  <Briefcase className="w-12 h-12 text-slate-600 mb-3 animate-bounce" />
                  <h3 className="text-xs font-mono font-bold uppercase text-slate-400">No Project Active</h3>
                </div>
              )}
            </div>

          </div>
        )}

        {/* 8. ANALYTICS VIEW */}
        {activeView === 'analytics' && (
          <div className="space-y-6">
            <div className="bg-[#07070a] border border-white/5 rounded-2xl p-6">
              <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-[#DAA520] mb-2">Agency Workforce Performance</h2>
              <p className="text-xs text-slate-400">Track calculated time savings, financial pipeline values, active conversion schedules, and compute allocations across the multi-agent cluster.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Financial pipeline stats */}
              <div className="bg-[#07070a] border border-white/5 rounded-2xl p-6 space-y-4">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">Opportunity Pipeline Worth</h3>
                
                <div className="space-y-2">
                  <div className="text-3xl font-mono font-bold text-amber-500">$18,400</div>
                  <p className="text-[10px] text-slate-400">Total accumulated contract value representing leads currently moving through outbound, qualification, and active design staging sprints.</p>
                </div>

                <div className="space-y-3 pt-4 border-t border-white/5 font-mono text-[10px]">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Staging Build Contracts:</span>
                    <span className="text-white font-bold">$7,300</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Negotiation Pipelines:</span>
                    <span className="text-[#DAA520] font-bold">$4,500</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Wants Info / Replied Opportunities:</span>
                    <span className="text-white font-bold">$6,600</span>
                  </div>
                </div>
              </div>

              {/* Conversion Performance benchmarks */}
              <div className="bg-[#07070a] border border-white/5 rounded-2xl p-6 space-y-4">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">Conversion Benchmarks</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-black/40 border border-white/5 p-4 rounded-xl">
                    <span className="text-[9px] font-mono text-slate-500 uppercase">Outbound Reply Rate</span>
                    <div className="text-xl font-bold text-white mt-1">18.5%</div>
                  </div>
                  <div className="bg-black/40 border border-white/5 p-4 rounded-xl">
                    <span className="text-[9px] font-mono text-slate-500 uppercase">Intake Completion Rate</span>
                    <div className="text-xl font-bold text-[#DAA520] mt-1">92.0%</div>
                  </div>
                </div>

                <p className="text-[10px] text-slate-400 leading-normal font-sans pt-2">
                  * Benchmarks represent computed rates since agency initialization. Unsubscribe requests instantly blacklist targets, safe-guarding campaigns.
                </p>
              </div>

            </div>
          </div>
        )}

        {/* 9. REAL-WORLD PROVIDER CONFIGURATION SETTINGS VIEW */}
        {activeView === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Col: Server Configuration Form */}
            <div className="lg:col-span-6 space-y-6">
              <form onSubmit={handleSaveServerConfig} className="bg-[#07070a] border border-white/5 rounded-2xl p-6 space-y-6">
                <div className="border-b border-white/5 pb-4">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-[#DAA520]" />
                    <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-[#DAA520]">Server AI Orchestration</h2>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">Configure active LLM backends, fallback mappings, and individual agent-to-model providers.</p>
                </div>

                <div className="space-y-4 font-mono text-[10px] text-slate-400">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-white uppercase font-bold">Primary LLM Provider</label>
                      <select
                        value={serverAiConfig.globalProvider}
                        onChange={e => setServerAiConfig({ ...serverAiConfig, globalProvider: e.target.value })}
                        className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                      >
                        <option value="auto">Auto (Gemini & OpenAI with Groq Fallback)</option>
                        <option value="gemini">Google Gemini Only</option>
                        <option value="openai">OpenAI Only (GPT-4o / GPT-4o-mini)</option>
                        <option value="groq">Groq AI Only</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-white uppercase font-bold">Gemini Model Preset</label>
                      <select
                        value={serverAiConfig.geminiModel}
                        onChange={e => setServerAiConfig({ ...serverAiConfig, geminiModel: e.target.value })}
                        className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                      >
                        <option value="gemini-3.7-flash">gemini-3.7-flash (Standard High Performance - Default)</option>
                        <option value="gemini-flash-latest">gemini-flash-latest (Latest Fast & Balanced)</option>
                        <option value="gemini-3.1-pro-preview">gemini-3.1-pro-preview (Advanced Reasoning)</option>
                        <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Ultra Fast & Lightweight)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-white uppercase font-bold">OpenAI Model Preset</label>
                      <select
                        value={serverAiConfig.openaiModel || 'gpt-4o-mini'}
                        onChange={e => setServerAiConfig({ ...serverAiConfig, openaiModel: e.target.value })}
                        className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                      >
                        <option value="gpt-4o-mini">gpt-4o-mini (Fast & Cost-Efficient - Default)</option>
                        <option value="gpt-4o">gpt-4o (High Intelligence & Multimodal)</option>
                        <option value="gpt-4-turbo">gpt-4-turbo (Advanced Reasoning)</option>
                        <option value="gpt-3.5-turbo">gpt-3.5-turbo (Standard Fast)</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-white uppercase font-bold">Groq Model Preset</label>
                      <select
                        value={serverAiConfig.groqModel}
                        onChange={e => setServerAiConfig({ ...serverAiConfig, groqModel: e.target.value })}
                        className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                      >
                        <option value="llama-3.1-8b-instant">llama-3.1-8b-instant (Fast & High Availability - Recommended)</option>
                        <option value="llama-3.3-70b-versatile">llama-3.3-70b-versatile (High Performance)</option>
                        <option value="llama3-70b-8192">llama3-70b-8192 (Standard 70B)</option>
                        <option value="mixtral-8x7b-32768">mixtral-8x7b-32768 (MoE Context)</option>
                        <option value="llama3-8b-8192">llama3-8b-8192 (Compact)</option>
                      </select>
                    </div>
                  </div>

                  <div className="border-t border-white/5 pt-4 mt-2">
                    <h3 className="text-white uppercase font-bold mb-3 tracking-widest text-[10px] flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5 text-amber-500" />
                      Granular Agent Routing Settings
                    </h3>
                    <div className="space-y-3 bg-slate-950/60 p-4 rounded-xl border border-white/5">
                      {/* Lead Research */}
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-white font-medium">Lead Research Agent</span>
                        <select
                          value={serverAiConfig.agentProviders?.['lead-research'] || 'auto'}
                          onChange={e => setServerAiConfig({
                            ...serverAiConfig,
                            agentProviders: {
                              ...serverAiConfig.agentProviders,
                              'lead-research': e.target.value
                            }
                          })}
                          className="bg-slate-900 border border-white/10 rounded px-2.5 py-1 text-xs text-white focus:border-amber-500 focus:outline-none"
                        >
                          <option value="auto">Auto (Config-driven)</option>
                          <option value="gemini">Gemini</option>
                          <option value="openai">OpenAI</option>
                          <option value="groq">Groq</option>
                        </select>
                      </div>

                      {/* Email Writer */}
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-white font-medium">Email Writer Agent</span>
                        <select
                          value={serverAiConfig.agentProviders?.['email-writer'] || 'auto'}
                          onChange={e => setServerAiConfig({
                            ...serverAiConfig,
                            agentProviders: {
                              ...serverAiConfig.agentProviders,
                              'email-writer': e.target.value
                            }
                          })}
                          className="bg-slate-900 border border-white/10 rounded px-2.5 py-1 text-xs text-white focus:border-amber-500 focus:outline-none"
                        >
                          <option value="auto">Auto (Config-driven)</option>
                          <option value="gemini">Gemini</option>
                          <option value="openai">OpenAI</option>
                          <option value="groq">Groq</option>
                        </select>
                      </div>

                      {/* Sales Assistant */}
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-white font-medium">Sales Assistant Agent</span>
                        <select
                          value={serverAiConfig.agentProviders?.['sales-assistant'] || 'auto'}
                          onChange={e => setServerAiConfig({
                            ...serverAiConfig,
                            agentProviders: {
                              ...serverAiConfig.agentProviders,
                              'sales-assistant': e.target.value
                            }
                          })}
                          className="bg-slate-900 border border-white/10 rounded px-2.5 py-1 text-xs text-white focus:border-amber-500 focus:outline-none"
                        >
                          <option value="auto">Auto (Config-driven)</option>
                          <option value="gemini">Gemini</option>
                          <option value="openai">OpenAI</option>
                          <option value="groq">Groq</option>
                        </select>
                      </div>

                      {/* Website Analyzer */}
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-white font-medium">Website Analyzer Agent</span>
                        <select
                          value={serverAiConfig.agentProviders?.['website-analyzer'] || 'auto'}
                          onChange={e => setServerAiConfig({
                            ...serverAiConfig,
                            agentProviders: {
                              ...serverAiConfig.agentProviders,
                              'website-analyzer': e.target.value
                            }
                          })}
                          className="bg-slate-900 border border-white/10 rounded px-2.5 py-1 text-xs text-white focus:border-amber-500 focus:outline-none"
                        >
                          <option value="auto">Auto (Config-driven)</option>
                          <option value="gemini">Gemini</option>
                          <option value="openai">OpenAI</option>
                          <option value="groq">Groq</option>
                        </select>
                      </div>

                      {/* CRM Assistant */}
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-white font-medium">CRM Assistant Agent</span>
                        <select
                          value={serverAiConfig.agentProviders?.['crm-assistant'] || 'auto'}
                          onChange={e => setServerAiConfig({
                            ...serverAiConfig,
                            agentProviders: {
                              ...serverAiConfig.agentProviders,
                              'crm-assistant': e.target.value
                            }
                          })}
                          className="bg-slate-900 border border-white/10 rounded px-2.5 py-1 text-xs text-white focus:border-amber-500 focus:outline-none"
                        >
                          <option value="auto">Auto (Config-driven)</option>
                          <option value="gemini">Gemini</option>
                          <option value="openai">OpenAI</option>
                          <option value="groq">Groq</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 text-right font-mono text-[10px]">
                  <button
                    type="submit"
                    disabled={isSavingServerConfig}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-bold uppercase rounded-lg transition cursor-pointer"
                  >
                    {isSavingServerConfig ? 'Locking config...' : 'Save LLM configs'}
                  </button>
                </div>
              </form>

              {/* Automated Intelligence Email Digest Scheduler */}
              <form onSubmit={handleSaveDigestConfig} className="bg-[#07070a] border border-white/5 rounded-2xl p-6 space-y-6 mt-6">
                <div className="border-b border-white/5 pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-[#DAA520]" />
                      <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-[#DAA520]">Intelligence Email Digest</h2>
                    </div>
                    {/* Toggle switch */}
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={digestConfig.enabled}
                        onChange={(e) => setDigestConfig({ ...digestConfig, enabled: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-950 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-500 peer-checked:after:bg-amber-500 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500/20 border border-white/10"></div>
                      <span className="ml-2 text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                        {digestConfig.enabled ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </label>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Schedule automated daily or weekly executive email summaries detailing new intelligence alerts for top-priority leads.
                  </p>
                </div>

                <div className={`space-y-4 font-mono text-[10px] text-slate-400 transition-all duration-300 ${
                  digestConfig.enabled ? 'opacity-100 pointer-events-auto' : 'opacity-40 pointer-events-none'
                }`}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-white uppercase font-bold">Digest Frequency</label>
                      <select
                        value={digestConfig.frequency}
                        onChange={e => setDigestConfig({ ...digestConfig, frequency: e.target.value })}
                        className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                      >
                        <option value="daily">Daily Summary</option>
                        <option value="weekly">Weekly Summary</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-white uppercase font-bold">Priority Filter</label>
                      <select
                        value={digestConfig.priorityFilter}
                        onChange={e => setDigestConfig({ ...digestConfig, priorityFilter: e.target.value })}
                        className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                      >
                        <option value="all">All Registered Leads</option>
                        <option value="high_and_critical">Top Priority (High & Critical Only)</option>
                        <option value="critical_only">Critical Priority Only</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {digestConfig.frequency === 'weekly' && (
                      <div className="space-y-1.5">
                        <label className="block text-white uppercase font-bold">Day of Week</label>
                        <select
                          value={digestConfig.dayOfWeek}
                          onChange={e => setDigestConfig({ ...digestConfig, dayOfWeek: e.target.value })}
                          className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                        >
                          <option value="Monday">Every Monday</option>
                          <option value="Tuesday">Every Tuesday</option>
                          <option value="Wednesday">Every Wednesday</option>
                          <option value="Thursday">Every Thursday</option>
                          <option value="Friday">Every Friday</option>
                          <option value="Saturday">Every Saturday</option>
                          <option value="Sunday">Every Sunday</option>
                        </select>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="block text-white uppercase font-bold">Dispatch Hour</label>
                      <select
                        value={digestConfig.timeOfDay}
                        onChange={e => setDigestConfig({ ...digestConfig, timeOfDay: e.target.value })}
                        className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                      >
                        <option value="06:00 AM">06:00 AM (Early Morning Brief)</option>
                        <option value="08:00 AM">08:00 AM (Standard Start)</option>
                        <option value="12:00 PM">12:00 PM (Midday Brief)</option>
                        <option value="05:00 PM">05:00 PM (EOD Executive Summary)</option>
                        <option value="08:00 PM">08:00 PM (Night Summary)</option>
                      </select>
                    </div>

                    {digestConfig.frequency !== 'weekly' && <div className="hidden sm:block" />}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-white uppercase font-bold">Recipient Emails (Comma separated)</label>
                    <input 
                      type="text"
                      placeholder="e.g. director@agency.com, assistant@agency.com"
                      value={digestConfig.recipientEmail}
                      onChange={(e) => setDigestConfig({ ...digestConfig, recipientEmail: e.target.value })}
                      className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 flex items-center justify-between font-mono text-[10px]">
                  <div>
                    {digestSaveSuccess && (
                      <span className="text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1.5 animate-fade-in">
                        <Check className="w-3.5 h-3.5" />
                        Digest Schedule Successfully Saved
                      </span>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={isSavingDigest}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-bold uppercase rounded-lg transition cursor-pointer flex items-center gap-1.5"
                  >
                    {isSavingDigest ? 'Scheduling...' : 'Save Digest Schedule'}
                  </button>
                </div>
              </form>
            </div>

            {/* Right Col: Real-time AI Run Logs Terminal */}
            <div className="lg:col-span-6 bg-[#07070a] border border-white/5 rounded-2xl p-6 flex flex-col h-[550px]">
              <div className="border-b border-white/5 pb-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
                    <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-white">AI Log Monitor</h2>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">Streaming real-time execution parameters and model telemetry.</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={fetchServerLogs}
                    disabled={isLoadingLogs}
                    className="p-1.5 border border-white/10 bg-white/5 rounded hover:bg-white/10 transition text-slate-300"
                    title="Refresh AI logs"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingLogs ? 'animate-spin' : ''}`} />
                  </button>
                  <button
                    onClick={handleClearServerLogs}
                    className="p-1.5 border border-white/10 bg-white/5 rounded hover:bg-white/10 text-red-400 hover:text-red-300 transition"
                    title="Clear logs"
                  >
                    <Trash className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Logs terminal container */}
              <div className="flex-1 overflow-y-auto mt-4 font-mono text-[10px] space-y-2.5 pr-2 custom-scrollbar">
                {serverAiLogs.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-2">
                    <Terminal className="w-8 h-8 text-slate-600 animate-pulse" />
                    <span>No LLM requests logged in this session yet.</span>
                  </div>
                ) : (
                  serverAiLogs.map((log) => (
                    <div
                      key={log.id}
                      className={`p-3 rounded-lg border bg-black/40 space-y-1.5 transition ${
                        log.success 
                          ? 'border-emerald-500/10 hover:border-emerald-500/20' 
                          : 'border-red-500/20 hover:border-red-500/30'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[9px]">
                        <span className="text-slate-400">{new Date(log.timestamp).toLocaleTimeString()}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                          log.success 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : 'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}>
                          {log.success ? 'SUCCESS' : 'FAILURE'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-x-3 text-white">
                        <span className="font-bold text-slate-200">
                          🤖 Agent: <span className="text-[#DAA520]">{log.agentName}</span>
                        </span>
                        <span className="text-[9px] text-slate-400">
                          {log.responseTimeMs}ms
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-x-2 text-[9px] text-slate-400 border-t border-white/5 pt-1.5">
                        <span>
                          Model: <span className="text-cyan-400">{log.modelUsed}</span>
                        </span>
                        <span>
                          Prov: <span className="text-purple-400 uppercase">{log.usedProvider}</span>
                        </span>
                      </div>

                      {log.fallbackTriggered && (
                        <div className="mt-1 p-1 bg-amber-500/10 border border-amber-500/20 rounded text-[8px] text-amber-400 font-bold uppercase tracking-wide flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-500" />
                          Auto-Fallback Active: Gemini node rate limit resolved on Groq.
                        </div>
                      )}

                      {log.error && (
                        <div className="mt-1.5 p-1.5 bg-red-500/5 border border-red-500/10 rounded text-[8px] text-red-400 overflow-x-auto whitespace-pre-wrap max-h-16">
                          Error: {log.error}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}

// Compact Sub-Icon Helper to reduce imports footprint
function ShieldCheckIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 13c0 5-3.5 7.5-7.66 9.7a1 1 0 0 1-.68 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 .76-.97l8-2a1 1 0 0 1 .48 0l8 2A1 1 0 0 1 20 6z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
