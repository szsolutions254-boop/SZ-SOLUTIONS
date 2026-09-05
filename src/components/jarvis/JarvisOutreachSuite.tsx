import React, { useState } from 'react';
import { MessageCircle, PhoneCall, Copy, Check, Languages, Loader2, FileText, Send, Sparkles } from 'lucide-react';

interface JarvisOutreachSuiteProps {
  phone: string;
  setPhone: (val: string) => void;
  whatsAppMsg: string;
  setWhatsAppMsg: (val: string) => void;
  emailMsg?: string;
  onAddLog: (msg: string) => void;
  onSpeak: (text: string) => void;
  playSfx: (type: 'beep' | 'chirp' | 'success') => void;
  className?: string;
}

export default function JarvisOutreachSuite({
  phone,
  setPhone,
  whatsAppMsg,
  setWhatsAppMsg,
  emailMsg,
  onAddLog,
  onSpeak,
  playSfx,
  className = ''
}: JarvisOutreachSuiteProps) {
  const [selectedLanguage, setSelectedLanguage] = useState<'Urdu' | 'Roman Hindi' | 'Punjabi' | 'Arabic' | 'Bengali'>('Urdu');
  const [translatedPitch, setTranslatedPitch] = useState<string>('');
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    playSfx('chirp');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Clean phone number for WhatsApp link
  let cleanPhone = phone.replace(/[^0-9]/g, '');
  if (cleanPhone.startsWith('0')) cleanPhone = '92' + cleanPhone.slice(1);
  const hasValidPhone = cleanPhone.length >= 7;
  const waUrl = hasValidPhone 
    ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(whatsAppMsg)}` 
    : '#';

  // Translation Handler
  const handleTranslate = async () => {
    if (!whatsAppMsg.trim()) return;
    setIsTranslating(true);
    onAddLog(`[JARVIS MULTILINGUAL] Translating copy into ${selectedLanguage}...`);
    try {
      const res = await fetch('/api/jarvis-translate-multilingual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPitch: whatsAppMsg, targetLanguage: selectedLanguage })
      });
      const data = await res.json();
      if (res.ok && data.success && data.translatedPitch) {
        setTranslatedPitch(data.translatedPitch);
        onAddLog(`✓ [JARVIS] Localized ${selectedLanguage} copy ready.`);
        onSpeak(`${selectedLanguage} translation compiled.`);
        playSfx('success');
      } else {
        onAddLog(`✖ [TRANSLATE_ERR] Translation server error: ${data.error || 'Check quota'}`);
      }
    } catch (err: any) {
      onAddLog(`✖ [CON_ERROR] Translation failure: ${err.message}`);
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className={`bg-[#030612]/95 border border-cyan-500/20 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl backdrop-blur-md text-left ${className}`}>
      
      {/* Phone Number Input & WhatsApp Link Header */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-[9px] font-mono text-slate-400">
          <span className="uppercase tracking-widest font-bold text-cyan-400 flex items-center gap-1">
            <PhoneCall className="w-3.5 h-3.5" />
            RECIPIENT CONTACT OUTREACH ROUTER
          </span>
          <span className="text-slate-500">FORMATTED FOR DIRECT DISPATCH</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="sm:col-span-2">
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter mobile phone number (+92...)"
              className="w-full bg-black/80 border border-cyan-500/30 focus:border-cyan-400 p-2.5 text-xs text-white rounded-xl font-mono"
            />
          </div>

          <div className="sm:col-span-1">
            {hasValidPhone ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => playSfx('beep')}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold rounded-xl text-center text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer shadow-lg shadow-emerald-950/40"
              >
                <MessageCircle className="w-4 h-4 text-white" />
                Dispatch WhatsApp
              </a>
            ) : (
              <button
                disabled
                type="button"
                className="w-full py-2.5 bg-slate-900 border border-white/5 text-slate-500 rounded-xl font-mono text-center text-[9px] uppercase tracking-wider font-bold cursor-not-allowed"
              >
                ⚠️ Invalid Digits
              </button>
            )}
          </div>
        </div>

        {/* Country Code Prefix Pills */}
        <div className="flex flex-wrap gap-1.5 items-center">
          {[
            { code: '92', label: '🇵🇰 PK (+92)' },
            { code: '91', label: '🇮🇳 IN (+91)' },
            { code: '1', label: '🇺🇸 US (+1)' }
          ].map(pfx => (
            <button
              key={pfx.code}
              type="button"
              onClick={() => {
                let clean = phone.replace(/[^0-9]/g, '');
                if (clean.startsWith('0')) clean = clean.slice(1);
                else if (clean.startsWith(pfx.code)) clean = clean.slice(pfx.code.length);
                setPhone(pfx.code + clean);
                playSfx('beep');
              }}
              className="px-2 py-0.5 bg-black hover:bg-slate-900 border border-cyan-500/20 rounded-lg text-[9px] font-mono text-cyan-300 transition"
            >
              {pfx.label}
            </button>
          ))}
          {hasValidPhone && (
            <a
              href={`tel:${phone}`}
              className="ml-auto px-2.5 py-0.5 bg-cyan-950/40 border border-cyan-500/30 text-cyan-300 rounded-lg text-[9px] font-mono uppercase tracking-wider font-bold flex items-center gap-1"
            >
              <PhoneCall className="w-3 h-3 text-cyan-400" />
              GSM Dial
            </a>
          )}
        </div>
      </div>

      {/* Primary WhatsApp Message Template Editor */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-[9px] font-mono text-slate-400">
          <span className="uppercase font-bold text-slate-300">OUTBOUND PITCH COPYWRITING ENGINE</span>
          <button
            type="button"
            onClick={() => handleCopy(whatsAppMsg, 'wa')}
            className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
          >
            {copiedId === 'wa' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            Copy Template
          </button>
        </div>
        <textarea
          value={whatsAppMsg}
          onChange={(e) => setWhatsAppMsg(e.target.value)}
          rows={4}
          className="w-full bg-black/90 border border-cyan-500/25 focus:border-cyan-400 rounded-xl p-3 text-xs text-slate-100 leading-relaxed font-sans"
        />
      </div>

      {/* Multilingual Localization Generator */}
      <div className="bg-[#040a08] border border-emerald-500/25 rounded-xl p-3.5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-500/15 pb-2">
          <span className="text-[9.5px] font-mono text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Languages className="w-4 h-4 text-emerald-400" />
            AI LOCALIZED COPY TRANSLATOR
          </span>

          <div className="flex items-center gap-2">
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value as any)}
              className="bg-black border border-emerald-500/30 text-emerald-300 font-mono text-[9px] rounded-lg px-2 py-1 focus:outline-none focus:border-emerald-400 cursor-pointer"
            >
              <option value="Urdu">Urdu (اردو - Nastaliq)</option>
              <option value="Roman Hindi">Roman Hindi (Hinglish)</option>
              <option value="Punjabi">Punjabi (Shahmukhi)</option>
              <option value="Arabic">Arabic (العربية)</option>
              <option value="Bengali">Bengali (বাংলা)</option>
            </select>

            <button
              type="button"
              onClick={handleTranslate}
              disabled={isTranslating}
              className="text-[9.5px] font-mono bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-500/40 px-3 py-1 rounded-lg transition flex items-center gap-1.5 disabled:opacity-50"
            >
              {isTranslating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Translate Copy ✍️'}
            </button>
          </div>
        </div>

        {translatedPitch ? (
          <div className="space-y-2 animate-fadeIn">
            <div className="flex justify-between items-center text-[8.5px] text-slate-500 font-mono uppercase">
              <span>{selectedLanguage} Localized Copy</span>
              <button
                type="button"
                onClick={() => handleCopy(translatedPitch, 'tr')}
                className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
              >
                {copiedId === 'tr' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                Copy {selectedLanguage}
              </button>
            </div>
            <div
              dir={['Urdu', 'Arabic', 'Punjabi'].includes(selectedLanguage) ? 'rtl' : 'ltr'}
              className={`p-3 bg-black border border-emerald-500/20 rounded-xl text-emerald-300 text-xs leading-relaxed whitespace-pre-wrap ${
                ['Urdu', 'Arabic', 'Punjabi'].includes(selectedLanguage) ? 'text-right' : 'text-left'
              }`}
            >
              {translatedPitch}
            </div>
          </div>
        ) : (
          <p className="text-[9px] font-mono text-slate-500 italic">
            Select target language and click "Translate Copy" to generate culturally optimized pitch.
          </p>
        )}
      </div>

      {/* Cold Email Copy Preview */}
      {emailMsg && (
        <div className="bg-black/80 border border-cyan-500/20 rounded-xl p-3 space-y-2">
          <div className="flex justify-between items-center border-b border-white/10 pb-1.5">
            <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" />
              COLD EMAIL OUTBOUND COPY SPECIFICATION
            </span>
            <button
              type="button"
              onClick={() => handleCopy(emailMsg, 'em')}
              className="text-[9px] font-mono bg-cyan-950/50 hover:bg-cyan-900/60 border border-cyan-500/30 text-cyan-300 px-2 py-0.5 rounded transition flex items-center gap-1"
            >
              {copiedId === 'em' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              Copy Email
            </button>
          </div>
          <pre className="text-[9.5px] text-slate-300 leading-relaxed font-mono whitespace-pre-wrap max-h-36 overflow-y-auto bg-black p-2.5 rounded-lg border border-white/5">
            {emailMsg}
          </pre>
        </div>
      )}
    </div>
  );
}
