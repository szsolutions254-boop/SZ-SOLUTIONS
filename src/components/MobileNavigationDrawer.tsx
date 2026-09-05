import React from 'react';
import { 
  Activity, Search, Globe, Mail, Zap, Users, Briefcase, 
  LayoutGrid, Cpu, Award, Send, Laptop, Shield, X, ChevronRight, PhoneCall, UploadCloud, Flame
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MobileNavigationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  onSelectTab: (tab: any) => void;
  user: any;
  appLogo: string;
}

export default function MobileNavigationDrawer({
  isOpen,
  onClose,
  activeTab,
  onSelectTab,
  user,
  appLogo
}: MobileNavigationDrawerProps) {
  const navItems = [
    { id: 'dashboard', label: 'Intelligence Hub', icon: Activity, badge: 'Active' },
    { id: 'hunter', label: 'Hunter Console', icon: Search, badge: 'Live' },
    { id: 'followup-center', label: 'Follow-Up Engine ⚡', icon: Flame, badge: 'Cadence' },
    { id: 'vapi-sales', label: 'Vapi Voice SDR 📞', icon: PhoneCall, badge: 'Vapi AI' },
    { id: 'security', label: 'Security AI 🛡️', icon: Shield, badge: 'VT AI' },
    { id: 'website-studio', label: 'AI Web Studio V3', icon: LayoutGrid, badge: 'V3 AI' },
    { id: 'seo-os', label: 'AI SEO OS', icon: Globe },
    { id: 'copywriter', label: 'AI Copywriter', icon: Mail },
    { id: 'scheduler', label: 'Automations', icon: Zap, badge: 'Auto' },
    { id: 'signups', label: 'Signups Directory', icon: Users },
    { id: 'marketing', label: 'Marketing Solver', icon: Briefcase },
    { id: 'agency-os', label: 'AI Agency OS', icon: LayoutGrid },
    { id: 'agent-company', label: 'AI Agent Company', icon: Cpu },
    { id: 'sales-os', label: 'AI Sales OS 🎯', icon: Award },
    { id: 'resend-email', label: 'Cold Outreach 📧', icon: Send, badge: 'SMTP' },
    { id: 'ftp-deployer', label: 'FTP Deployment', icon: UploadCloud, badge: 'Deploy' },
    { id: 'workspace-hub', label: 'Google Work Hub', icon: Laptop }
  ];

  if (user?.email?.toLowerCase() === 'szsolutions254@gmail.com') {
    navItems.push({ id: 'owner-console', label: 'Owner Console 👑', icon: Shield, badge: 'Root' });
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] md:hidden flex">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Drawer Content */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative w-[85%] max-w-[320px] bg-zinc-950 border-r border-white/10 h-full flex flex-col justify-between p-5 z-10 font-sans text-slate-200"
          >
            {/* Header */}
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
                <div className="flex items-center gap-3">
                  <img
                    src={appLogo}
                    alt="Lead Hunter Logo"
                    className="w-9 h-9 rounded-xl object-cover border border-[#DAA520]/40 shadow-lg"
                  />
                  <div>
                    <h2 className="text-xs font-bold tracking-wider text-white uppercase font-sans">
                      LEADHUNTER <span className="text-[#DAA520]">PRO</span>
                    </h2>
                    <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest block">
                      V7.0 ENTERPRISE
                    </span>
                  </div>
                </div>

                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg bg-white/5 text-zinc-400 hover:text-white border border-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Workspace Badge */}
              <div className="mb-4 p-2.5 rounded-xl bg-white/5 border border-white/5 font-mono text-[10px]">
                <span className="text-zinc-500 uppercase font-bold block text-[8px]">Active Node</span>
                <span className="text-white font-bold block truncate mt-0.5">🎯 US_PK_CRAWLER_PRIMARY</span>
              </div>

              {/* Nav Items */}
              <nav className="space-y-1.5 max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onSelectTab(item.id);
                        onClose();
                      }}
                      className={`w-full py-2.5 px-3.5 rounded-xl flex items-center justify-between text-left transition ${
                        isActive
                          ? 'bg-amber-500/15 text-white font-bold border-l-2 border-[#DAA520]'
                          : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#DAA520]' : 'text-zinc-400'}`} />
                        <span className="text-xs font-mono tracking-wider uppercase">{item.label}</span>
                      </div>
                      {item.badge ? (
                        <span className="text-[8px] font-mono font-bold bg-amber-500/20 text-[#DAA520] px-1.5 py-0.5 rounded border border-amber-500/30">
                          {item.badge}
                        </span>
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Footer */}
            <div className="pt-4 border-t border-white/10 text-center font-mono text-[10px] text-zinc-500 space-y-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Engine Live
                </span>
                <span className="text-zinc-400">{user?.email?.split('@')[0]}</span>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
