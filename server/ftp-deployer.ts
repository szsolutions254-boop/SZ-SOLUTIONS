/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as ftp from 'basic-ftp';
import * as fs from 'fs';
import * as path from 'path';

export interface FtpConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  secure: boolean | 'implicit';
  basePath: string;
}

export interface DeploymentRequest {
  leadId?: string;
  clientName: string;
  domain: string;
  industry?: string;
  siteTitle?: string;
  customHtml?: string;
  customCss?: string;
  customJs?: string;
  pages?: Array<{ slug: string; title: string; html: string }>;
}

export interface DeploymentLog {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success';
  message: string;
  details?: any;
}

export interface DeploymentRecord {
  id: string;
  leadId?: string;
  clientName: string;
  domain: string;
  remoteDir: string;
  liveUrl: string;
  status: 'PENDING' | 'BUILDING' | 'CONNECTING' | 'UPLOADING' | 'VERIFYING' | 'SUCCESS' | 'FAILED' | 'ROLLED_BACK';
  progressPercent: number;
  filesUploaded: number;
  totalFiles: number;
  uploadedFileNames: string[];
  createdAt: string;
  completedAt?: string;
  logs: DeploymentLog[];
  errorMessage?: string;
  serverHost: string;
  previewUrl: string;
}

// In-Memory Storage for Deployment History
const deploymentHistoryStore = new Map<string, DeploymentRecord>();

/**
 * Get FTP Credentials safely from environment variables with production defaults
 */
export function getFtpConfig(): FtpConfig {
  return {
    host: process.env.FTP_HOST || '',
    port: parseInt(process.env.FTP_PORT || '21', 10),
    user: process.env.FTP_USER || '',
    password: process.env.FTP_PASSWORD || '',
    secure: process.env.FTP_SECURE === 'true' ? true : false,
    basePath: process.env.FTP_BASE_PATH || '/demos'
  };
}

/**
 * Sanitizes domain/client name for safe remote path generation
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/https?:\/\//g, '')
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'demo-site';
}

/**
 * Class representing the Production FTP Deployment Engine
 */
export class ProductionFtpDeployer {
  private config: FtpConfig;

  constructor(customConfig?: Partial<FtpConfig>) {
    const envConfig = getFtpConfig();
    this.config = {
      ...envConfig,
      ...customConfig
    };
  }

  /**
   * Test connection to SmarterASP.NET FTP server
   */
  async testConnection(): Promise<{ success: boolean; message: string; remoteFiles?: string[]; host: string }> {
    const client = new ftp.Client(30000); // 30s timeout
    client.ftp.verbose = false;

    try {
      await client.access({
        host: this.config.host,
        port: this.config.port,
        user: this.config.user,
        password: this.config.password,
        secure: this.config.secure
      });

      const list = await client.list();
      const remoteFiles = list.map(item => item.name);
      client.close();

      return {
        success: true,
        message: `Successfully authenticated to SmarterASP.NET FTP (${this.config.host}) as user ${this.config.user}`,
        remoteFiles,
        host: this.config.host
      };
    } catch (err: any) {
      client.close();
      console.error('[FTP Deployer] Connection test failed:', err);
      return {
        success: false,
        message: `FTP Connection failed: ${err.message || err}`,
        host: this.config.host
      };
    }
  }

  /**
   * Generates production-ready HTML/CSS/JS web asset files locally for deployment
   */
  private async buildWebsiteFiles(req: DeploymentRequest, buildDir: string, log: (msg: string, level?: any) => void): Promise<{ totalFiles: number; fileList: string[] }> {
    log(`Building demo website package for ${req.clientName} (${req.domain})...`, 'info');

    if (!fs.existsSync(buildDir)) {
      fs.mkdirSync(buildDir, { recursive: true });
    }

    const companyTitle = req.siteTitle || req.clientName || 'Modern Business';
    const cleanDomain = req.domain || 'example.com';
    const industry = req.industry || 'Technology & Services';

    // Index Page Generation
    const indexHtml = req.customHtml || `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${companyTitle} | Official Website</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="style.css">
  <meta name="description" content="Welcome to ${companyTitle}. Premium solutions in ${industry}.">
</head>
<body class="bg-slate-950 text-slate-100 font-sans antialiased selection:bg-cyan-500 selection:text-slate-950">
  <!-- NAVIGATION -->
  <nav class="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center font-black text-slate-950 text-xl shadow-lg shadow-cyan-500/20">
          ${companyTitle.charAt(0)}
        </div>
        <div>
          <span class="text-lg font-bold tracking-tight text-white">${companyTitle}</span>
          <span class="block text-xs font-mono text-cyan-400">Verified ${industry}</span>
        </div>
      </div>
      <div class="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
        <a href="#services" class="hover:text-cyan-400 transition">Services</a>
        <a href="#about" class="hover:text-cyan-400 transition">About Us</a>
        <a href="#testimonials" class="hover:text-cyan-400 transition">Client Reviews</a>
        <a href="#contact" class="hover:text-cyan-400 transition">Contact</a>
      </div>
      <a href="#contact" class="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition shadow-md shadow-cyan-500/20">
        Get Started
      </a>
    </div>
  </nav>

  <!-- HERO SECTION -->
  <header class="py-24 px-6 relative overflow-hidden text-center">
    <div class="absolute inset-0 bg-gradient-to-b from-cyan-500/10 via-transparent to-transparent pointer-events-none"></div>
    <div class="max-w-4xl mx-auto space-y-6 relative z-10">
      <span class="px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-widest bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 font-semibold">
        🚀 Next-Gen ${industry} Leader
      </span>
      <h1 class="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight">
        Elevate Your Operations with <span class="bg-gradient-to-r from-cyan-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">${companyTitle}</span>
      </h1>
      <p class="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
        Delivering tailored, high-performance solutions for global enterprises and ambitious organizations across ${industry}.
      </p>
      <div class="pt-4 flex items-center justify-center gap-4 flex-wrap">
        <a href="#contact" class="px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-extrabold text-base transition shadow-xl shadow-cyan-500/20">
          Schedule Free Consultation
        </a>
        <a href="#services" class="px-8 py-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold text-base transition">
          Explore Services
        </a>
      </div>
    </div>
  </header>

  <!-- FEATURES / SERVICES -->
  <section id="services" class="py-20 px-6 border-t border-slate-900 bg-slate-900/40">
    <div class="max-w-7xl mx-auto space-y-12">
      <div class="text-center space-y-3">
        <h2 class="text-3xl font-extrabold text-white">Core Expertise</h2>
        <p class="text-slate-400 text-sm">Industry-tested methodologies designed for growth</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div class="p-8 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 hover:border-cyan-500/50 transition group">
          <div class="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold text-xl group-hover:scale-110 transition">⚡</div>
          <h3 class="text-xl font-bold text-white">Rapid Execution</h3>
          <p class="text-slate-400 text-sm leading-relaxed">Streamlined workflows optimized for speed, precision, and reliable outcome delivery.</p>
        </div>
        <div class="p-8 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 hover:border-indigo-500/50 transition group">
          <div class="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold text-xl group-hover:scale-110 transition">🛡️</div>
          <h3 class="text-xl font-bold text-white">Enterprise Security</h3>
          <p class="text-slate-400 text-sm leading-relaxed">Rigorous compliance and protection protocols keeping your data and systems safe.</p>
        </div>
        <div class="p-8 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 hover:border-purple-500/50 transition group">
          <div class="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center font-bold text-xl group-hover:scale-110 transition">📊</div>
          <h3 class="text-xl font-bold text-white">Data-Driven Results</h3>
          <p class="text-slate-400 text-sm leading-relaxed">Continuous performance tracking and transparent reporting to maximize your ROI.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- FOOTER -->
  <footer class="py-12 border-t border-slate-900 bg-slate-950 text-center text-xs text-slate-500 font-mono">
    <p>© ${new Date().getFullYear()} ${companyTitle} (${cleanDomain}). Hosted on SmarterASP.NET Windows Infrastructure.</p>
    <p class="mt-1 text-slate-600">Deployed via LeadHunter Pro Production Deployment Engine</p>
  </footer>

  <script src="script.js"></script>
</body>
</html>`;

    // CSS file
    const styleCss = req.customCss || `/* Custom Website Stylesheet */
body {
  scroll-behavior: smooth;
}
`;

    // JS file
    const scriptJs = req.customJs || `// Interactive Website Scripts
console.log("${companyTitle} Demo Website Loaded Successfully");
`;

    // Write files
    fs.writeFileSync(path.join(buildDir, 'index.html'), indexHtml, 'utf-8');
    fs.writeFileSync(path.join(buildDir, 'style.css'), styleCss, 'utf-8');
    fs.writeFileSync(path.join(buildDir, 'script.js'), scriptJs, 'utf-8');

    // Create manifest.json
    const manifest = {
      client: req.clientName,
      domain: req.domain,
      deployedAt: new Date().toISOString(),
      generator: 'LeadHunter Pro Production FTP Engine v2.5'
    };
    fs.writeFileSync(path.join(buildDir, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf-8');

    // Extra pages if provided
    if (req.pages && req.pages.length > 0) {
      for (const page of req.pages) {
        fs.writeFileSync(path.join(buildDir, `${page.slug}.html`), page.html, 'utf-8');
      }
    }

    const fileList = fs.readdirSync(buildDir);
    log(`Built ${fileList.length} files successfully in build directory.`, 'success');

    return {
      totalFiles: fileList.length,
      fileList
    };
  }

  /**
   * Execute full FTP deployment workflow
   */
  async deployWebsite(req: DeploymentRequest): Promise<DeploymentRecord> {
    const deploymentId = `dep_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const slug = slugify(req.domain || req.clientName);
    const remoteSubDir = `${this.config.basePath.replace(/\/$/, '')}/${slug}`;

    // Live URL construct for SmarterASP.NET preview or host path
    const liveUrl = `http://${this.config.host}/${slug}/`;
    const previewUrl = `http://${this.config.host}/${slug}/index.html`;

    const logs: DeploymentLog[] = [];
    const addLog = (message: string, level: DeploymentLog['level'] = 'info', details?: any) => {
      const entry: DeploymentLog = {
        timestamp: new Date().toISOString(),
        level,
        message,
        details
      };
      logs.push(entry);
      console.log(`[FTP Deployer] [${level.toUpperCase()}] ${message}`);
    };

    const record: DeploymentRecord = {
      id: deploymentId,
      leadId: req.leadId,
      clientName: req.clientName,
      domain: req.domain,
      remoteDir: remoteSubDir,
      liveUrl,
      previewUrl,
      status: 'PENDING',
      progressPercent: 0,
      filesUploaded: 0,
      totalFiles: 0,
      uploadedFileNames: [],
      createdAt: new Date().toISOString(),
      logs,
      serverHost: this.config.host
    };

    deploymentHistoryStore.set(deploymentId, record);

    const tmpBuildDir = path.join(process.cwd(), 'tmp', 'deployments', deploymentId);

    try {
      // 1. BUILD PHASE
      record.status = 'BUILDING';
      record.progressPercent = 15;
      addLog(`Initiating build pipeline for target ${req.clientName} (${slug})...`);

      const buildResult = await this.buildWebsiteFiles(req, tmpBuildDir, (msg, lvl) => addLog(msg, lvl));
      record.totalFiles = buildResult.totalFiles;
      record.progressPercent = 30;

      // 2. CONNECT PHASE
      record.status = 'CONNECTING';
      addLog(`Connecting to FTP Server: ${this.config.host}:${this.config.port} (User: ${this.config.user})...`);

      const client = new ftp.Client(35000); // 35s timeout
      client.ftp.verbose = false;

      // Track progress
      client.trackProgress(info => {
        if (info.type === 'upload') {
          record.filesUploaded++;
          record.progressPercent = Math.min(90, 30 + Math.floor((record.filesUploaded / record.totalFiles) * 60));
          if (info.name) {
            record.uploadedFileNames.push(info.name);
            addLog(`Uploaded file: ${info.name} (${info.bytes} bytes)`, 'info');
          }
        }
      });

      // Retry mechanism up to 3 attempts
      let connected = false;
      let lastError: any = null;

      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          addLog(`FTP Connection Attempt ${attempt}/3...`);
          await client.access({
            host: this.config.host,
            port: this.config.port,
            user: this.config.user,
            password: this.config.password,
            secure: this.config.secure
          });
          connected = true;
          addLog(`FTP Authentication successful on attempt ${attempt}.`, 'success');
          break;
        } catch (connErr: any) {
          lastError = connErr;
          addLog(`Attempt ${attempt} failed: ${connErr.message || connErr}. Retrying in 2s...`, 'warn');
          await new Promise(r => setTimeout(r, 2000));
        }
      }

      if (!connected) {
        throw new Error(`FTP Connection failed after 3 retries: ${lastError?.message || lastError}`);
      }

      // 3. CREATE DIRECTORY
      record.status = 'UPLOADING';
      addLog(`Ensuring remote directory exists: ${remoteSubDir}...`);
      await client.ensureDir(remoteSubDir);

      // 4. UPLOAD FILES
      addLog(`Uploading build directory contents to ${remoteSubDir}...`);
      await client.uploadFromDir(tmpBuildDir, remoteSubDir);
      record.progressPercent = 90;
      addLog(`File transfer complete. Verifying uploaded assets...`, 'success');

      // 5. VERIFY UPLOAD
      record.status = 'VERIFYING';
      const remoteListing = await client.list(remoteSubDir);
      const remoteNames = remoteListing.map(item => item.name);
      addLog(`Remote verification check: ${remoteNames.length} items found on server (${remoteNames.join(', ')}).`, 'info');

      client.close();

      // Clean up local temp directory
      try {
        fs.rmSync(tmpBuildDir, { recursive: true, force: true });
      } catch (e) {
        // ignore
      }

      // SUCCESS
      record.status = 'SUCCESS';
      record.progressPercent = 100;
      record.completedAt = new Date().toISOString();
      addLog(`🚀 Deployment finished successfully! Demo website live at: ${liveUrl}`, 'success');

      return record;
    } catch (err: any) {
      console.error('[FTP Deployer] Deployment error:', err);
      record.status = 'FAILED';
      record.errorMessage = err.message || 'FTP Upload process failed.';
      addLog(`Deployment failed: ${record.errorMessage}`, 'error');

      // Attempt cleanup
      try {
        if (fs.existsSync(tmpBuildDir)) {
          fs.rmSync(tmpBuildDir, { recursive: true, force: true });
        }
      } catch (e) {
        // ignore
      }

      return record;
    }
  }

  /**
   * Rollback / Remove deployment from remote FTP server
   */
  async rollbackDeployment(deploymentId: string): Promise<{ success: boolean; message: string }> {
    const record = deploymentHistoryStore.get(deploymentId);
    if (!record) {
      return { success: false, message: 'Deployment record not found.' };
    }

    const client = new ftp.Client(30000);
    try {
      await client.access({
        host: this.config.host,
        port: this.config.port,
        user: this.config.user,
        password: this.config.password,
        secure: this.config.secure
      });

      if (record.remoteDir) {
        await client.removeDir(record.remoteDir);
        record.status = 'ROLLED_BACK';
        record.logs.push({
          timestamp: new Date().toISOString(),
          level: 'warn',
          message: `Deployment rolled back and remote directory ${record.remoteDir} removed.`
        });
      }

      client.close();
      return {
        success: true,
        message: `Successfully rolled back deployment ${deploymentId} and removed remote directory.`
      };
    } catch (err: any) {
      client.close();
      return {
        success: false,
        message: `Rollback failed: ${err.message || err}`
      };
    }
  }
}

/**
 * Access Deployment History
 */
export function getDeploymentHistory(): DeploymentRecord[] {
  return Array.from(deploymentHistoryStore.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getDeploymentById(id: string): DeploymentRecord | undefined {
  return deploymentHistoryStore.get(id);
}
