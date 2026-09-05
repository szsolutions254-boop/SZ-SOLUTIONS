/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Flame, CheckCircle2, X, DollarSign, Briefcase, 
  Rocket, Sparkles, Building2, User, Phone, Mail, 
  ShieldCheck, AlertCircle, ArrowRight
} from 'lucide-react';
import { Lead } from '../types';
import { apiFetch } from '../utils/api';

interface LeadToClientModalProps {
  lead: Lead;
  isOpen: boolean;
  onClose: () => void;
  onLeadConverted?: (result: { client: any; deal: any; project: any }) => void;
  onNavigateToAgencyOS?: () => void;
}

export default function LeadToClientModal({
  lead,
  isOpen,
  onClose,
  onLeadConverted,
  onNavigateToAgencyOS
}: LeadToClientModalProps) {
  const [currency, setCurrency] = useState<'PKR' | 'USD'>('PKR');
  const [selectedPackage, setSelectedPackage] = useState<string>('Performance Suite');
  const [quotedValue, setQuotedValue] = useState<number>(45000);
  const [finalValue, setFinalValue] = useState<number>(35000);
  const [paymentTerms, setPaymentTerms] = useState<string>('50% Upfront, 50% on Handover');
  const [contactPerson, setContactPerson] = useState<string>(lead?.ownerName || lead?.name || '');
  const [contactPhone, setContactPhone] = useState<string>(lead?.ownerPhone || lead?.phone || '');
  const [contactEmail, setContactEmail] = useState<string>(lead?.ownerEmail || lead?.email || '');
  const [requirements, setRequirements] = useState<string>(
    `High speed mobile redesign + WhatsApp booking auto-responder + Google Maps rank optimization for ${lead?.name || 'Client'}.`
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [conversionSuccess, setConversionSuccess] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen || !lead) return null;

  const handlePackageSelect = (pkgName: string, defaultQuoted: number, defaultFinal: number) => {
    setSelectedPackage(pkgName);
    if (currency === 'PKR') {
      setQuotedValue(defaultQuoted);
      setFinalValue(defaultFinal);
    } else {
      setQuotedValue(Math.round(defaultQuoted / 280));
      setFinalValue(Math.round(defaultFinal / 280));
    }
  };

  const handleCurrencyChange = (newCur: 'PKR' | 'USD') => {
    if (newCur === currency) return;
    if (newCur === 'USD') {
      setQuotedValue(Math.round(quotedValue / 280) || 150);
      setFinalValue(Math.round(finalValue / 280) || 120);
    } else {
      setQuotedValue(Math.round(quotedValue * 280) || 45000);
      setFinalValue(Math.round(finalValue * 280) || 35000);
    }
    setCurrency(newCur);
  };

  const handleConvertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await apiFetch('/api/leads/convert-to-client', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: lead.id,
          dealPackage: selectedPackage,
          service: 'Digital Modernization & Conversion Engine',
          quotedValue: Number(quotedValue),
          finalValue: Number(finalValue),
          currency,
          salesperson: 'Hunter AI Closer',
          requirements,
          businessType: lead.category || lead.niche || 'Local Services',
          contactPerson,
          phone: contactPhone,
          email: contactEmail,
          location: lead.address || lead.city
        })
      });

      const data = await res.json();
      if (data.success) {
        setConversionSuccess(data);
        if (onLeadConverted) {
          onLeadConverted(data);
        }
      } else {
        setErrorMsg(data.error || 'Conversion failed. Please try again.');
      }
    } catch (err: any) {
      setErrorMsg(`Network exception: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-slate-900 border border-emerald-500/40 rounded-2xl shadow-2xl shadow-emerald-500/10 text-slate-100 flex flex-col"
        >
          {/* Header */}
          <div className="sticky top-0 z-10 flex items-center justify-between p-5 bg-slate-900/95 backdrop-blur border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/40 text-emerald-400">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-100 tracking-tight">Convert Lead to Client</h2>
                <p className="text-xs text-slate-400">
                  Close deal for <span className="font-semibold text-slate-200">{lead.name}</span> & auto-provision Agency OS
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {conversionSuccess ? (
            <div className="p-8 text-center space-y-6">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                <Rocket className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-slate-100">Deal Closed & Converted!</h3>
                <p className="text-sm text-slate-300 max-w-md mx-auto">
                  {conversionSuccess.message || 'Client record linked and onboarding project auto-provisioned in AI Agency OS.'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700 max-w-md mx-auto text-left text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Client ID:</span>
                  <span className="font-mono text-emerald-300 font-bold">{conversionSuccess.client?.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Deal Value:</span>
                  <span className="font-bold text-amber-300">{currency} {Number(finalValue).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Project Plan:</span>
                  <span className="text-slate-200">{conversionSuccess.project?.title}</span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-3 pt-4">
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                >
                  Close Window
                </button>
                {onNavigateToAgencyOS && (
                  <button
                    onClick={() => {
                      onClose();
                      onNavigateToAgencyOS();
                    }}
                    className="px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2"
                  >
                    <span>Open in AI Agency OS</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleConvertSubmit} className="p-6 space-y-6 flex-1">
              {errorMsg && (
                <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Package Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Select Deal Package
                  </label>
                  <div className="flex rounded-lg border border-slate-700 p-0.5 bg-slate-800/80">
                    <button
                      type="button"
                      onClick={() => handleCurrencyChange('PKR')}
                      className={`px-2.5 py-1 text-xs rounded-md font-bold transition-all ${
                        currency === 'PKR' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                      }`}
                    >
                      PKR (Rs)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCurrencyChange('USD')}
                      className={`px-2.5 py-1 text-xs rounded-md font-bold transition-all ${
                        currency === 'USD' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                      }`}
                    >
                      USD ($)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { name: 'Starter Growth', quoted: 30000, final: 25000, desc: 'Fast Mobile Site' },
                    { name: 'Performance Suite', quoted: 55000, final: 45000, desc: 'Site + WhatsApp AI' },
                    { name: 'Enterprise Dominance', quoted: 95000, final: 85000, desc: 'Full Domination Pack' }
                  ].map((pkg) => (
                    <button
                      key={pkg.name}
                      type="button"
                      onClick={() => handlePackageSelect(pkg.name, pkg.quoted, pkg.final)}
                      className={`p-3 rounded-xl text-left border transition-all ${
                        selectedPackage === pkg.name
                          ? 'bg-emerald-500/15 border-emerald-500 text-emerald-200 shadow-sm shadow-emerald-500/20'
                          : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      <div className="font-bold text-xs text-slate-100 truncate">{pkg.name}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{pkg.desc}</div>
                      <div className="mt-2 text-xs font-bold text-emerald-400">
                        {currency} {currency === 'PKR' ? pkg.final.toLocaleString() : Math.round(pkg.final / 280)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Deal Financials */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">
                    Quoted Pitch Value ({currency})
                  </label>
                  <input
                    type="number"
                    value={quotedValue}
                    onChange={(e) => setQuotedValue(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm font-semibold focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-emerald-400 flex items-center justify-between">
                    <span>Final Agreed Deal Value ({currency})</span>
                    <span className="text-[10px] text-slate-400">Revenue to Book</span>
                  </label>
                  <input
                    type="number"
                    value={finalValue}
                    onChange={(e) => setFinalValue(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-emerald-500/50 rounded-xl text-emerald-300 text-sm font-bold focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              {/* Client & Contact Info */}
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Client Primary Contact
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Contact Name</label>
                    <input
                      type="text"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Phone / WhatsApp</label>
                    <input
                      type="text"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Email</label>
                    <input
                      type="text"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-200"
                    />
                  </div>
                </div>
              </div>

              {/* Requirements & Notes */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  Deliverables & Project Requirements
                </label>
                <textarea
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  rows={3}
                  className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <Rocket className="w-4 h-4" />
                  {isSubmitting ? 'Converting...' : `🚀 Confirm Deal (${currency} ${Number(finalValue).toLocaleString()})`}
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
