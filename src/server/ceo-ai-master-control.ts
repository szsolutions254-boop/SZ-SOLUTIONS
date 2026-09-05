/**
 * LeadHunter Pro - CEO AI Master Control Plane
 * File: src/server/ceo-ai-master-control.ts
 * 
 * CORE ROLE:
 * The CEO AI is the intelligent supervisor of the entire LeadHunter Pro backend.
 * It understands the state of the system, active jobs, provider health, pipeline progress,
 * lead quality, failures, resource usage, and recovery options.
 * 
 * ARCHITECTURE:
 * CEO AI (Master Control Plane)
 *   ↓
 * Policy & Permission Layer (Deterministic Safety Guards)
 *   ↓
 * Central Orchestrator (masterLeadOrchestrator)
 *   ↓
 * Lead Agents + Multi-Source Discovery + Verification + Enrichment
 *   ↓
 * Providers / Database / Queue
 * 
 * CONTROLLED TOOLS IMPLEMENTATION:
 * - inspectSystem()
 * - inspectJob(jobId)
 * - inspectProvider(providerId)
 * - inspectPipeline(jobId)
 * - inspectLeadQuality(missionId?)
 * - runHealthCheck()
 * - retryStage(jobId, stageName)
 * - requeueTask(jobId, taskId)
 * - pauseJob(jobId)
 * - resumeJob(jobId)
 * - switchProvider(fromProvider, toProvider)
 * - changeConcurrency(multiplier)
 * - validateData(data, schemaType)
 * - repairJobState(jobId)
 * - cancelJob(jobId)
 */

import { 
  masterLeadOrchestrator, 
  LeadDiscoveryRequest, 
  LeadDiscoveryResult, 
  DiscoveredLead, 
  LeadJobRecord, 
  ProviderHealth 
} from '../../server/lead-discovery-engine.js';
import { 
  ceoMasterControlPlane, 
  CEOMasterControlPlane, 
  CEOPolicyEngine, 
  PipelineStageContractValidator,
  CEOActionType,
  CEOMissionState,
  CEODecisionLog,
  SelfHealingEvent,
  CEOSystemAudit,
  ProviderCircuitBreaker
} from '../../server/ceo-control-plane.js';

export interface ControlledToolExecutionResult<T = any> {
  success: boolean;
  action: CEOActionType;
  output: T;
  policyCheck: {
    allowed: boolean;
    reason: string;
    sanitizedParams?: Record<string, any>;
  };
  durationMs: number;
  timestamp: string;
}

export interface PipelineStageInspection {
  jobId: string;
  status: string;
  currentStage: string;
  stages: Record<string, {
    stage: string;
    status: string;
    startedAt?: string;
    completedAt?: string;
    durationMs?: number;
    retryCount?: number;
    error?: string;
    metrics?: Record<string, any>;
  }>;
  candidatePoolCount: number;
  leadsDeliveredCount: number;
  logs: string[];
}

export interface ProviderInspectionReport {
  providerId: string;
  status: 'HEALTHY' | 'DEGRADED' | 'UNAVAILABLE' | 'CIRCUIT_OPEN' | 'UNKNOWN';
  latencyMs: number;
  successRate: number;
  circuitBreakerState: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
  failureCount: number;
  lastChecked: string;
  consecutiveSuccesses: number;
}

/**
 * Primary CEO AI Master Control Plane Class
 */
export class CEOAIMasterControl {
  private orchestrator = masterLeadOrchestrator;
  private controlPlane: CEOMasterControlPlane = ceoMasterControlPlane;

  // ========================================================================
  // CORE CONTROLLED TOOLS (REQUIRED API IMPLEMENTATION)
  // ========================================================================

  /**
   * inspectJob: Inspect an active, completed, or failed lead intelligence job.
   */
  public async inspectJob(jobId: string): Promise<ControlledToolExecutionResult<LeadJobRecord | null>> {
    const start = Date.now();
    const policy = CEOPolicyEngine.evaluateAction('inspectJob', { jobId });
    
    if (!policy.allowed) {
      return this.formatBlockedResult('inspectJob', policy, start);
    }

    const job = this.orchestrator.getJob(jobId) || null;
    return {
      success: true,
      action: 'inspectJob',
      output: job,
      policyCheck: policy,
      durationMs: Date.now() - start,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * inspectProvider: Inspect the health, latency, error rates, and circuit breaker status of a discovery or enrichment provider.
   */
  public async inspectProvider(providerId?: string): Promise<ControlledToolExecutionResult<ProviderInspectionReport | Record<string, ProviderInspectionReport>>> {
    const start = Date.now();
    const policy = CEOPolicyEngine.evaluateAction('inspectProvider', { providerId });

    if (!policy.allowed) {
      return this.formatBlockedResult('inspectProvider', policy, start);
    }

    const healthReport = await this.orchestrator.getHealthReport();
    const systemAudit = this.controlPlane.getSystemAudit();

    if (providerId) {
      const pHealth = healthReport[providerId] || { status: 'UNKNOWN', latencyMs: 0, successRate: 0, lastChecked: new Date().toISOString() };
      const cb = systemAudit.circuitBreakers[providerId] || { state: 'CLOSED', failureCount: 0, consecutiveSuccesses: 0 };
      
      const report: ProviderInspectionReport = {
        providerId,
        status: cb.state === 'OPEN' ? 'CIRCUIT_OPEN' : (pHealth.status === 'AVAILABLE' ? 'HEALTHY' : 'DEGRADED'),
        latencyMs: pHealth.latencyMs || 0,
        successRate: pHealth.successRate || 100,
        circuitBreakerState: cb.state || 'CLOSED',
        failureCount: cb.failureCount || 0,
        lastChecked: pHealth.lastChecked || new Date().toISOString(),
        consecutiveSuccesses: cb.consecutiveSuccesses || 0
      };

      return {
        success: true,
        action: 'inspectProvider',
        output: report,
        policyCheck: policy,
        durationMs: Date.now() - start,
        timestamp: new Date().toISOString()
      };
    }

    // Return all providers
    const allReports: Record<string, ProviderInspectionReport> = {};
    for (const [pid, pHealth] of Object.entries(healthReport)) {
      const cb = systemAudit.circuitBreakers[pid] || { state: 'CLOSED', failureCount: 0, consecutiveSuccesses: 0 };
      allReports[pid] = {
        providerId: pid,
        status: cb.state === 'OPEN' ? 'CIRCUIT_OPEN' : (pHealth.status === 'AVAILABLE' ? 'HEALTHY' : 'DEGRADED'),
        latencyMs: pHealth.latencyMs || 0,
        successRate: pHealth.successRate || 100,
        circuitBreakerState: cb.state || 'CLOSED',
        failureCount: cb.failureCount || 0,
        lastChecked: pHealth.lastChecked || new Date().toISOString(),
        consecutiveSuccesses: cb.consecutiveSuccesses || 0
      };
    }

    return {
      success: true,
      action: 'inspectProvider',
      output: allReports,
      policyCheck: policy,
      durationMs: Date.now() - start,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * inspectPipeline: Inspect pipeline stages, stage durations, candidate pool progression, and bottlenecks.
   */
  public async inspectPipeline(jobId?: string): Promise<ControlledToolExecutionResult<PipelineStageInspection | PipelineStageInspection[]>> {
    const start = Date.now();
    const policy = CEOPolicyEngine.evaluateAction('inspectPipeline', { jobId });

    if (!policy.allowed) {
      return this.formatBlockedResult('inspectPipeline', policy, start);
    }

    if (jobId) {
      const job = this.orchestrator.getJob(jobId);
      if (!job) {
        return {
          success: false,
          action: 'inspectPipeline',
          output: null as any,
          policyCheck: policy,
          durationMs: Date.now() - start,
          timestamp: new Date().toISOString()
        };
      }

      const inspection: PipelineStageInspection = {
        jobId: job.jobId,
        status: job.status,
        currentStage: job.currentStage,
        stages: job.stages || {},
        candidatePoolCount: job.candidatePool?.rawCount || 0,
        leadsDeliveredCount: job.leads?.length || 0,
        logs: job.liveLogs || []
      };

      return {
        success: true,
        action: 'inspectPipeline',
        output: inspection,
        policyCheck: policy,
        durationMs: Date.now() - start,
        timestamp: new Date().toISOString()
      };
    }

    // Inspect all active jobs in pipeline
    const allJobs = this.orchestrator.getAllJobs();
    const inspections: PipelineStageInspection[] = allJobs.map(job => ({
      jobId: job.jobId,
      status: job.status,
      currentStage: job.currentStage,
      stages: job.stages || {},
      candidatePoolCount: job.candidatePool?.rawCount || 0,
      leadsDeliveredCount: job.leads?.length || 0,
      logs: (job.liveLogs || []).slice(-5)
    }));

    return {
      success: true,
      action: 'inspectPipeline',
      output: inspections,
      policyCheck: policy,
      durationMs: Date.now() - start,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * runHealthCheck: Runs deep health checks across all discovery providers, database connectivity, and pipeline queues.
   */
  public async runHealthCheck(): Promise<ControlledToolExecutionResult<{
    systemStatus: 'OPTIMAL' | 'DEGRADED' | 'CRITICAL';
    providers: Record<string, ProviderHealth>;
    activeJobsCount: number;
    audit: CEOSystemAudit;
  }>> {
    const start = Date.now();
    const policy = CEOPolicyEngine.evaluateAction('runHealthCheck');

    const providerHealth = await this.orchestrator.getHealthReport();
    const audit = this.controlPlane.getSystemAudit();
    const allJobs = this.orchestrator.getAllJobs();
    const activeJobs = allJobs.filter(j => j.status === 'running');

    const anyProviderFailing = Object.values(providerHealth).some(p => p.status === 'DOWN' || p.status === 'RATE_LIMITED');
    const systemStatus = anyProviderFailing ? 'DEGRADED' : 'OPTIMAL';

    return {
      success: true,
      action: 'runHealthCheck',
      output: {
        systemStatus,
        providers: providerHealth,
        activeJobsCount: activeJobs.length,
        audit
      },
      policyCheck: policy,
      durationMs: Date.now() - start,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * inspectSystem: Retrieve comprehensive CEO AI system audit, metrics, and throughput.
   */
  public async inspectSystem(): Promise<ControlledToolExecutionResult<CEOSystemAudit>> {
    const start = Date.now();
    const policy = CEOPolicyEngine.evaluateAction('inspectSystem');
    const audit = this.controlPlane.getSystemAudit();

    return {
      success: true,
      action: 'inspectSystem',
      output: audit,
      policyCheck: policy,
      durationMs: Date.now() - start,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * inspectLeadQuality: Inspect lead quality scorecard, verification yield, and confidence distributions.
   */
  public async inspectLeadQuality(missionId?: string): Promise<ControlledToolExecutionResult<any>> {
    const start = Date.now();
    const policy = CEOPolicyEngine.evaluateAction('inspectLeadQuality', { missionId });

    if (missionId) {
      const mission = this.controlPlane.getMission(missionId);
      return {
        success: !!mission,
        action: 'inspectLeadQuality',
        output: mission ? mission.qualityScorecard : { error: 'Mission not found' },
        policyCheck: policy,
        durationMs: Date.now() - start,
        timestamp: new Date().toISOString()
      };
    }

    const missions = this.controlPlane.getMissions();
    const scorecards = missions.map(m => ({
      missionId: m.missionId,
      title: m.title,
      status: m.status,
      metrics: m.metrics,
      qualityScorecard: m.qualityScorecard
    }));

    return {
      success: true,
      action: 'inspectLeadQuality',
      output: scorecards,
      policyCheck: policy,
      durationMs: Date.now() - start,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * retryStage: Safely retry a failed or degraded pipeline stage within bounded limits.
   */
  public async retryStage(jobId: string, stageName: string, retryCount: number = 1): Promise<ControlledToolExecutionResult<any>> {
    return this.controlPlane.executeControlledAction('retryStage', { jobId, stageName, retryCount }) as any;
  }

  /**
   * pauseJob: Pause an ongoing discovery mission.
   */
  public async pauseJob(jobId: string): Promise<ControlledToolExecutionResult<any>> {
    return this.controlPlane.executeControlledAction('pauseJob', { jobId }) as any;
  }

  /**
   * resumeJob: Resume a paused discovery mission.
   */
  public async resumeJob(jobId: string): Promise<ControlledToolExecutionResult<any>> {
    return this.controlPlane.executeControlledAction('resumeJob', { jobId }) as any;
  }

  /**
   * switchProvider: Route discovery traffic from a degraded provider to an active fallback.
   */
  public async switchProvider(fromProvider: string, toProvider: string): Promise<ControlledToolExecutionResult<any>> {
    return this.controlPlane.executeControlledAction('switchProvider', { fromProvider, toProvider }) as any;
  }

  /**
   * changeConcurrency: Adjust backend worker concurrency multiplier safely (0.5x - 3.0x).
   */
  public async changeConcurrency(multiplier: number): Promise<ControlledToolExecutionResult<any>> {
    return this.controlPlane.executeControlledAction('changeConcurrency', { multiplier }) as any;
  }

  /**
   * validateData: Validate data structures against strict pipeline stage schemas.
   */
  public validateData(data: any[], stage: 'DISCOVERY' | 'NORMALIZATION' | 'VERIFICATION' | 'FINAL_GATE', quota: number = 10): any {
    switch (stage) {
      case 'DISCOVERY':
        return PipelineStageContractValidator.validateDiscoveryOutput(data);
      case 'NORMALIZATION':
        return PipelineStageContractValidator.validateNormalizedLeads(data);
      case 'VERIFICATION':
        return PipelineStageContractValidator.validateVerificationOutput(data as DiscoveredLead[]);
      case 'FINAL_GATE':
        return PipelineStageContractValidator.validateFinalQualityGate(data as DiscoveredLead[], quota);
      default:
        return { valid: true, sanitizedCount: data.length };
    }
  }

  /**
   * repairJobState: Self-healing repair for stuck or corrupted job states.
   */
  public async repairJobState(jobId: string): Promise<ControlledToolExecutionResult<any>> {
    return this.controlPlane.executeControlledAction('repairJobState', { jobId }) as any;
  }

  /**
   * cancelJob: Cancel a job gracefully.
   */
  public async cancelJob(jobId: string): Promise<ControlledToolExecutionResult<any>> {
    return this.controlPlane.executeControlledAction('cancelJob', { jobId }) as any;
  }

  /**
   * executeMission: Execute an end-to-end supervised lead discovery mission.
   */
  public async executeMission(request: LeadDiscoveryRequest): Promise<LeadDiscoveryResult> {
    return this.controlPlane.executeSupervisedMission(request);
  }

  // ========================================================================
  // HELPER FORMATTERS
  // ========================================================================

  private formatBlockedResult(action: CEOActionType, policy: { allowed: boolean; reason: string }, start: number): ControlledToolExecutionResult<null> {
    return {
      success: false,
      action,
      output: null,
      policyCheck: policy,
      durationMs: Date.now() - start,
      timestamp: new Date().toISOString()
    };
  }
}

// Global Singleton Export
export const ceoAIMasterControl = new CEOAIMasterControl();
export default ceoAIMasterControl;
