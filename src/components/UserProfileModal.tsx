/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { 
  X, User as UserIcon, Building2, Shield, Settings, Key, Bell, LogOut, 
  Sparkles, CheckCircle2, ChevronRight, Laptop, Cpu, Globe, Database
} from 'lucide-react';

interface UserProfileModalProps {
  user: User;
  workspaceName?: string;
  onClose: () => void;
  onLogout: () => void;
  onOpenSettings?: () => void;
}

export default function UserProfileModal({
  user,
  workspaceName = 'SZ Solutions OS',
  onClose,
  onLogout,
  onOpenSettings
}: UserProfileModalProps) {
  const [activeSubTab, setActiveSubTab] = useState<'profile' | 'workspace' | 'api_keys'>('profile');

  const displayName = user.displayName || user.email?.split('@')[0] || 'Agency Partner';
  const role = user.email?.toLowerCase() === 'szsolutions254@gmail.com' ? 'Super Administrator' : 'Growth Partner';
  const photoURL = user.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop';

  return (
    <div className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 font-sans select-none animate-fade-in">
      <div className="bg-slate-950 border border-white/10 w-full max-w-lg rounded-3xl shadow-2xl shadow-cyan-500/10 overflow-hidden text-left relative flex flex-col">
        
        {/* Top Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src={photoURL}
                alt={displayName}
                className="w-14 h-14 rounded-2xl object-cover border-2 border-cyan-400/80 shadow-lg shadow-cyan-500/20"
              />
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-slate-950" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-white">{displayName}</h3>
                <span className="text-[9px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-1.5 py-0.5 rounded font-mono font-bold">
                  VERIFIED
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">{user.email}</p>
              <span className="text-[10px] text-amber-400 font-mono font-bold block mt-1">
                🏢 {workspaceName} • {role}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl border border-slate-700 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center border-b border-white/5 bg-slate-900/50 px-4 font-mono text-xs">
          <button
            onClick={() => setActiveSubTab('profile')}
            className={`px-4 py-3 border-b-2 font-bold transition cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'profile'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <UserIcon className="w-3.5 h-3.5" />
            <span>Profile</span>
          </button>

          <button
            onClick={() => setActiveSubTab('workspace')}
            className={`px-4 py-3 border-b-2 font-bold transition cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'workspace'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Workspace</span>
          </button>

          <button
            onClick={() => setActiveSubTab('api_keys')}
            className={`px-4 py-3 border-b-2 font-bold transition cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'api_keys'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>API Keys</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-6 space-y-4 font-mono text-xs">
          {activeSubTab === 'profile' && (
            <div className="space-y-3">
              <div className="p-3 bg-black/40 border border-white/5 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Account Provider</span>
                  <span className="text-white font-bold block mt-0.5">Google OAuth 2.0 Gateway</span>
                </div>
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              </div>

              <div className="p-3 bg-black/40 border border-white/5 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Security Role</span>
                  <span className="text-amber-400 font-bold block mt-0.5">{role}</span>
                </div>
                <Shield className="w-5 h-5 text-amber-400" />
              </div>

              <div className="p-3 bg-black/40 border border-white/5 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">User ID (UID)</span>
                  <span className="text-slate-300 text-[10px] block mt-0.5 truncate max-w-[260px]">{user.uid}</span>
                </div>
                <Database className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
          )}

          {activeSubTab === 'workspace' && (
            <div className="space-y-3">
              <div className="p-4 bg-black/40 border border-white/5 rounded-2xl space-y-2">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Active Enterprise Node</span>
                <p className="text-white font-extrabold text-sm">{workspaceName}</p>
                <p className="text-[10px] text-slate-400 font-sans">
                  Synchronized with Cloud SQL, Google Sheets CRM &amp; Resend SMTP Dispatcher.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
                  <span className="text-slate-400 block">Lead Limit</span>
                  <strong className="text-white text-sm">UNLIMITED</strong>
                </div>
                <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
                  <span className="text-slate-400 block">AI Models</span>
                  <strong className="text-cyan-400 text-sm">GEMINI 2.5 PRO</strong>
                </div>
              </div>
            </div>
          )}

          {activeSubTab === 'api_keys' && (
            <div className="space-y-3">
              <div className="p-3 bg-black/40 border border-white/5 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Gemini API Key</span>
                  <span className="text-emerald-400 font-bold block mt-0.5">●●●●●●●●●●●● (Server Bound)</span>
                </div>
                <Sparkles className="w-5 h-5 text-emerald-400" />
              </div>

              <div className="p-3 bg-black/40 border border-white/5 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Resend SMTP Key</span>
                  <span className="text-emerald-400 font-bold block mt-0.5">Active Sync</span>
                </div>
                <Globe className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="p-6 border-t border-white/10 bg-slate-950 flex items-center justify-between">
          <button
            onClick={onLogout}
            className="px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 font-bold text-xs uppercase tracking-wider rounded-xl transition flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out OS</span>
          </button>

          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer shadow-lg shadow-cyan-500/20"
          >
            <span>Close Menu</span>
          </button>
        </div>

      </div>
    </div>
  );
}
