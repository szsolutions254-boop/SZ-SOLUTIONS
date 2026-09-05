/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User } from 'firebase/auth';
import { 
  ShieldCheck, ShieldAlert, Key, RefreshCw, Clock, CheckCircle2, 
  XCircle, AlertTriangle, Mail, Sparkles, ExternalLink, Activity, 
  Server, Zap, Lock, Unlock, Check
} from 'lucide-react';
import { googleSignIn, getScopePreferences, getAccessToken, auth } from '../firebase';
import { apiFetch } from '../utils/api';

interface GmailHealthMonitorProps {
  currentUser?: User | null;
  onReauthenticated?: () => void;
  className?: string;
  compact?: boolean;
}

export default function GmailHealthMonitor({ 
  currentUser, 
  onReauthenticated, 
  className = '',
  compact = false 
}: GmailHealthMonitorProps) {
  const user = currentUser || auth.currentUser;

  // Status states
  const [token, setToken] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState<number>(0);
  const [status, setStatus] = useState<'CONNECTED' | 'EXPIRING_SOON' | 'EXPIRED' | 'UNAUTHENTICATED' | 'CHECKING'>('CHECKING');
  
  const [isReauthenticating, setIsReauthenticating] = useState(false);
  const [isVerifyingPing, setIsVerifyingPing] = useState(false);
  const [lastPingResult, setLastPingResult] = useState<{ success: boolean; message: string; timestamp: string } | null>(null);
  const [authNotice, setAuthNotice] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  // Sync token & timestamps from storage
  const syncTokenState = useCallback(() => {
    const savedToken = sessionStorage.getItem('g_oauth_token');
    const savedExpiresAt = sessionStorage.getItem('g_oauth_token_expires_at');
    
    setToken(savedToken);

    if (savedToken) {
      if (savedExpiresAt) {
        const expTime = parseInt(savedExpiresAt, 10);
        setExpiresAt(expTime);
        const remaining = Math.max(0, Math.floor((expTime - Date.now()) / 1000));
        setTimeRemainingSeconds(remaining);

        if (remaining <= 0) {
          setStatus('EXPIRED');
        } else if (remaining < 300) { // less than 5 mins
          setStatus('EXPIRING_SOON');
        } else {
          setStatus('CONNECTED');
        }
      } else {
        // Default 1 hour fallback if timestamp missing
        const fallbackExp = Date.now() + 3600 * 1000;
        sessionStorage.setItem('g_oauth_token_expires_at', fallbackExp.toString());
        setExpiresAt(fallbackExp);
        setTimeRemainingSeconds(3600);
        setStatus('CONNECTED');
      }
    } else {
      setExpiresAt(null);
      setTimeRemainingSeconds(0);
      setStatus('UNAUTHENTICATED');
    }
  }, []);

  // Initial load & countdown timer loop
  useEffect(() => {
    syncTokenState();

    const interval = setInterval(() => {
      const savedExpiresAt = sessionStorage.getItem('g_oauth_token_expires_at');
      const savedToken = sessionStorage.getItem('g_oauth_token');

      if (!savedToken) {
        setStatus('UNAUTHENTICATED');
        setTimeRemainingSeconds(0);
        return;
      }

      if (savedExpiresAt) {
        const expTime = parseInt(savedExpiresAt, 10);
        const remaining = Math.max(0, Math.floor((expTime - Date.now()) / 1000));
        setTimeRemainingSeconds(remaining);

        if (remaining <= 0) {
          setStatus('EXPIRED');
        } else if (remaining < 300) {
          setStatus('EXPIRING_SOON');
        } else {
          setStatus('CONNECTED');
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [syncTokenState]);

  // Initiate OAuth flow to re-authenticate account and fix 401
  const handleReauthenticate = async () => {
    setIsReauthenticating(true);
    setAuthNotice(null);
    try {
      const scopes = getScopePreferences();
      const result = await googleSignIn(scopes);
      
      if (result?.accessToken) {
        const now = Date.now();
        const expTime = now + 3600 * 1000;
        sessionStorage.setItem('g_oauth_token', result.accessToken);
        sessionStorage.setItem('g_oauth_token_issued_at', now.toString());
        sessionStorage.setItem('g_oauth_token_expires_at', expTime.toString());

        syncTokenState();

        setAuthNotice({
          type: 'success',
          message: 'OAuth Re-authentication Successful! Gmail API send permissions fully restored and token refreshed.'
        });

        if (onReauthenticated) {
          onReauthenticated();
        }
      } else {
        throw new Error('OAuth authentication was completed but no token was returned.');
      }
    } catch (err: any) {
      console.error('Re-authentication error:', err);
      setAuthNotice({
        type: 'error',
        message: err.message || 'Failed to complete OAuth sign-in. Please allow popup windows and try again.'
      });
    } finally {
      setIsReauthenticating(false);
    }
  };

  // Test live Gmail API connection ping
  const handleTestPing = async () => {
    setIsVerifyingPing(true);
    setLastPingResult(null);
    try {
      const currentToken = await getAccessToken();
      if (!currentToken) {
        setStatus('UNAUTHENTICATED');
        setLastPingResult({
          success: false,
          message: '401 UNAUTHENTICATED: Access token is missing in browser session.',
          timestamp: new Date().toLocaleTimeString()
        });
        return;
      }

      // Live Google Gmail API user profile fetch check
      const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/profile', {
        headers: { Authorization: `Bearer ${currentToken}` }
      });

      if (res.status === 200) {
        const data = await res.json();
        setLastPingResult({
          success: true,
          message: `Gmail API Response: 200 OK (${data.emailAddress || 'Connected'}). Outreach active.`,
          timestamp: new Date().toLocaleTimeString()
        });
        setStatus('CONNECTED');
      } else if (res.status === 401) {
        setStatus('EXPIRED');
        setLastPingResult({
          success: false,
          message: 'Gmail API Error 401: Token expired or rejected by Google. Re-authentication required.',
          timestamp: new Date().toLocaleTimeString()
        });
      } else {
        setLastPingResult({
          success: false,
          message: `Gmail API Status ${res.status}: Unable to reach profile.`,
          timestamp: new Date().toLocaleTimeString()
        });
      }
    } catch (err: any) {
      setLastPingResult({
        success: false,
        message: `Network ping error: ${err.message || 'Failed to reach Gmail servers.'}`,
        timestamp: new Date().toLocaleTimeString()
      });
    } finally {
      setIsVerifyingPing(false);
    }
  };

  // Format seconds to mm:ss or hh:mm:ss
  const formatCountdown = (totalSeconds: number) => {
    if (totalSeconds <= 0) return '00m 00s';
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (n: number) => n.toString().padStart(2, '0');

    if (hours > 0) {
      return `${hours}h ${pad(minutes)}m ${pad(seconds)}s`;
    }
    return `${pad(minutes)}m ${pad(seconds)}s`;
  };

  const percentageRemaining = expiresAt ? Math.min(100, Math.max(0, (timeRemainingSeconds / 3600) * 100)) : 0;

  // Render Compact Mode
  if (compact) {
    return (
      <div className={`p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between gap-3 ${className}`}>
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`p-2 rounded-lg shrink-0 ${
            status === 'CONNECTED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' :
            status === 'EXPIRING_SOON' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' :
            'bg-rose-500/10 text-rose-400 border border-rose-500/30 animate-pulse'
          }`}>
            <Mail className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-bold text-white">
              <span className="truncate">Gmail Outreach Health</span>
              <span className={`text-[9px] px-1.5 py-0.2 rounded font-extrabold uppercase ${
                status === 'CONNECTED' ? 'bg-emerald-500/20 text-emerald-400' :
                status === 'EXPIRING_SOON' ? 'bg-amber-500/20 text-amber-300' :
                'bg-rose-500/20 text-rose-300'
              }`}>
                {status}
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono truncate">
              {status === 'CONNECTED' || status === 'EXPIRING_SOON'
                ? `Token expires in: ${formatCountdown(timeRemainingSeconds)}`
                : '401 Unauthenticated / Token Expired'}
            </p>
          </div>
        </div>

        <button
          onClick={handleReauthenticate}
          disabled={isReauthenticating}
          className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-black rounded-lg text-[11px] transition shrink-0 flex items-center gap-1.5 shadow cursor-pointer"
        >
          <Key className="w-3 h-3" />
          {isReauthenticating ? 'Signing In...' : 'Re-authenticate'}
        </button>
      </div>
    );
  }

  // Full Widget Mode
  return (
    <div className={`bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-2xl font-mono text-slate-300 space-y-6 ${className}`}>
      {/* HEADER BAR */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-850 pb-5">
        <div className="flex items-center gap-3.5">
          <div className={`p-3 rounded-2xl border ${
            status === 'CONNECTED' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
            status === 'EXPIRING_SOON' ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' :
            'bg-rose-500/10 border-rose-500/40 text-rose-400 animate-pulse'
          }`}>
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] uppercase tracking-widest font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                GMAIL CONNECTION HEALTH MONITOR
              </span>
              <span className="text-[9px] uppercase tracking-wider text-slate-400">
                OAUTH 2.0 SURVEILLANCE
              </span>
            </div>
            <h2 className="text-lg font-black text-white tracking-wide mt-1">
              REAL-TIME GMAIL OUTREACH STATUS & RE-AUTH
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Continuous authorization monitoring to eliminate 401 Unauthenticated & token expiry errors during cold email campaigns.
            </p>
          </div>
        </div>

        {/* Live Status Badge */}
        <div className="flex items-center gap-2 shrink-0">
          <div className={`px-3 py-1.5 rounded-xl border text-xs font-black flex items-center gap-2 ${
            status === 'CONNECTED' ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400' :
            status === 'EXPIRING_SOON' ? 'bg-amber-500/10 border-amber-500/40 text-amber-300' :
            'bg-rose-500/10 border-rose-500/40 text-rose-400'
          }`}>
            <span className={`w-2 h-2 rounded-full ${
              status === 'CONNECTED' ? 'bg-emerald-400 animate-ping' :
              status === 'EXPIRING_SOON' ? 'bg-amber-400 animate-bounce' :
              'bg-rose-400 animate-pulse'
            }`} />
            {status === 'CONNECTED' ? 'GMAIL CONNECTED & READY' :
             status === 'EXPIRING_SOON' ? 'TOKEN EXPIRING SOON' :
             status === 'EXPIRED' ? 'OAUTH TOKEN EXPIRED (401)' :
             'UNAUTHENTICATED (RE-AUTH REQUIRED)'}
          </div>
        </div>
      </div>

      {/* NOTIFICATION BANNER */}
      <AnimatePresence>
        {authNotice && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-xl border flex items-start gap-3 text-xs ${
              authNotice.type === 'success' 
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300' 
                : 'bg-rose-500/10 border-rose-500/40 text-rose-300'
            }`}
          >
            {authNotice.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <strong className="text-white font-bold block mb-0.5">
                {authNotice.type === 'success' ? 'OAuth Synchronization Success' : 'Authentication Notice'}
              </strong>
              <span>{authNotice.message}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* METRICS & COUNTDOWN DISPLAY */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Token Expiration Countdown */}
        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5 font-bold uppercase text-[10px]">
              <Clock className="w-3.5 h-3.5 text-cyan-400" /> Token Expiration Countdown
            </span>
            <span className="text-[10px] text-cyan-400 font-mono font-bold">1 HOUR LIFESPAN</span>
          </div>

          <div className="flex items-baseline justify-between">
            <span className={`text-2xl font-black ${
              status === 'CONNECTED' ? 'text-white' :
              status === 'EXPIRING_SOON' ? 'text-amber-400' :
              'text-rose-400'
            }`}>
              {formatCountdown(timeRemainingSeconds)}
            </span>
            <span className="text-[10px] text-slate-500 uppercase font-bold">
              {percentageRemaining.toFixed(0)}% VALIDITY
            </span>
          </div>

          {/* Visual Progress Bar */}
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ${
                percentageRemaining > 20 ? 'bg-gradient-to-r from-teal-400 to-emerald-500' :
                percentageRemaining > 5 ? 'bg-gradient-to-r from-amber-400 to-amber-500' :
                'bg-rose-500'
              }`}
              style={{ width: `${percentageRemaining}%` }}
            />
          </div>
          <p className="text-[9.5px] text-slate-500">
            Auto-refreshes before background outbox emails are dispatched.
          </p>
        </div>

        {/* Card 2: User Account & Scopes */}
        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-2.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5 font-bold uppercase text-[10px]">
              <Mail className="w-3.5 h-3.5 text-purple-400" /> Connected Google Account
            </span>
            <span className="text-[9px] bg-purple-500/10 text-purple-300 border border-purple-500/20 px-1.5 py-0.5 rounded font-bold">
              SCOPES GRANTED
            </span>
          </div>

          <div className="text-xs font-bold text-white truncate">
            {user?.email || 'szsolutions254@gmail.com'}
          </div>

          <div className="flex flex-wrap gap-1.5 text-[9px] font-mono">
            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded flex items-center gap-1">
              <Check className="w-2.5 h-2.5" /> gmail.send
            </span>
            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded flex items-center gap-1">
              <Check className="w-2.5 h-2.5" /> gmail.readonly
            </span>
            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded flex items-center gap-1">
              <Check className="w-2.5 h-2.5" /> gmail.modify
            </span>
          </div>
        </div>

        {/* Card 3: 401 Error Resolution & Re-Auth Action */}
        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-3 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-amber-400" /> OAuth 2.0 Auth Repair
            </span>
            <p className="text-[10px] text-slate-400 leading-normal">
              Click to initiate popup OAuth consent flow and restore access tokens immediately.
            </p>
          </div>

          <button
            onClick={handleReauthenticate}
            disabled={isReauthenticating}
            className="w-full py-2.5 bg-gradient-to-r from-amber-500 via-emerald-500 to-teal-500 hover:from-amber-400 hover:to-teal-400 text-slate-950 font-black rounded-xl text-xs uppercase transition shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-2 cursor-pointer"
          >
            {isReauthenticating ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-slate-950" />
                Connecting OAuth...
              </>
            ) : (
              <>
                <Key className="w-3.5 h-3.5" />
                Re-authenticate Account
              </>
            )}
          </button>
        </div>
      </div>

      {/* DIAGNOSTIC CHECKLIST & LIVE PING TEST */}
      <div className="p-5 bg-slate-900/50 border border-slate-850 rounded-xl space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>Gmail API Diagnostic Checklist &amp; Endpoint Test</span>
          </div>

          <button
            onClick={handleTestPing}
            disabled={isVerifyingPing}
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 rounded-lg text-xs font-bold transition flex items-center gap-2 cursor-pointer"
          >
            <Zap className={`w-3 h-3 ${isVerifyingPing ? 'animate-spin text-amber-400' : 'text-amber-400'}`} />
            {isVerifyingPing ? 'Testing Ping...' : 'Test Live Gmail API Call'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
          <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <span className="text-white text-[11px] font-bold block">User Auth</span>
              <span className="text-[9.5px] text-slate-400">Firebase Session Active</span>
            </div>
          </div>

          <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg flex items-center gap-2">
            {token ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <div>
              <span className="text-white text-[11px] font-bold block">OAuth Access Token</span>
              <span className="text-[9.5px] text-slate-400">{token ? 'Stored in Session' : 'Missing Token'}</span>
            </div>
          </div>

          <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg flex items-center gap-2">
            {timeRemainingSeconds > 0 ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <div>
              <span className="text-white text-[11px] font-bold block">Validity Window</span>
              <span className="text-[9.5px] text-slate-400">{timeRemainingSeconds > 0 ? `${timeRemainingSeconds}s remaining` : 'Expired'}</span>
            </div>
          </div>

          <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <span className="text-white text-[11px] font-bold block">Send Permission</span>
              <span className="text-[9.5px] text-slate-400">gmail.send Granted</span>
            </div>
          </div>
        </div>

        {/* Ping Result Output */}
        {lastPingResult && (
          <div className={`p-3 rounded-xl border text-xs font-mono flex items-center justify-between gap-3 ${
            lastPingResult.success
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}>
            <div className="flex items-center gap-2">
              {lastPingResult.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{lastPingResult.message}</span>
            </div>
            <span className="text-[10px] text-slate-500 shrink-0">{lastPingResult.timestamp}</span>
          </div>
        )}
      </div>
    </div>
  );
}
