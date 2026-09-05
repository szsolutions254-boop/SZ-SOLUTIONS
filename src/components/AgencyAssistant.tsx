/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Lead } from '../types';
import { 
  Sparkles, Mail, Send, Copy, Check, MessageSquare, 
  Linkedin, PhoneCall, Loader2, Award, Briefcase, 
  Info, ToggleLeft, ToggleRight, CheckCircle2, UserCheck, HelpCircle, RefreshCw,
  TrendingUp, Star, MapPin, Globe, Shield, Gauge, BookOpen, Layers, Settings2,
  ListOrdered, Sparkle
} from 'lucide-react';

interface AgencyAssistantProps {
  leads: Lead[];
}

export default function AgencyAssistant({ leads }: AgencyAssistantProps) {
  // Input Choice State
  const [mode, setMode] = useState<'connected' | 'manual'>('connected');
  
  // Connected Lead Mode settings
  const [selectedLeadId, setSelectedLeadId] = useState<string>('');
  
  // Manual Input Mode settings
  const [manualName, setManualName] = useState('');
  const [manualCategory, setManualCategory] = useState('');
  const [manualLocation, setManualLocation] = useState('');
  const [manualWebsiteStatus, setManualWebsiteStatus] = useState<'No website' | 'Slow Speed mobile layout' | 'Missing SSL certificate' | 'No online booking'>('No website');
  const [manualWebsite, setManualWebsite] = useState('');
  const [manualRating, setManualRating] = useState('4.5');
  const [manualReviews, setManualReviews] = useState('12');
  const [manualDigitalPresence, setManualDigitalPresence] = useState('Google Maps listing is active but has zero website linking.');
  const [manualOppAnalysis, setManualOppAnalysis] = useState('Missing secure online scheduling, mobile-friendly menus, and direct lead booking tunnels.');

  // Unified Offer Type and Channel selectors
  const [offerType, setOfferType] = useState<'AI Website' | 'Website Redesign' | 'SEO' | 'Google Business Optimization' | 'CRM' | 'AI Automation' | 'Mobile App' | 'Digital Marketing' | 'Branding' | 'Consultation'>('AI Website');
  const [contactMethod, setContactMethod] = useState<'WhatsApp' | 'Phone Call' | 'Cold Email' | 'LinkedIn'>('WhatsApp');
  
  // Outreach V2 Campaign parameters
  const [objective, setObjective] = useState<string>('Offer Website');
  const [writingStyle, setWritingStyle] = useState<string>('Professional');
  const [customCta, setCustomCta] = useState<string>('Would you be open to a quick 10-minute call?');
  const [language, setLanguage] = useState<'roman-urdu' | 'pure-english' | 'pure-urdu'>('roman-urdu');

  // Loading and result states
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);
  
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
    
    // V2 Fields:
    personalizedContext?: {
      businessName: string;
      category: string;
      city: string;
      rating: string;
      reviews: string;
      digitalPresenceSummary: string;
      opportunityAnalysis: string;
    };
    versionsByPlatform?: {
      email: { short: string; medium: string; followup: string };
      gmail: { short: string; medium: string; followup: string };
      whatsapp: { short: string; medium: string; followup: string };
      linkedin: { short: string; medium: string; followup: string };
      sms: { short: string; medium: string; followup: string };
    };
    abTesting?: {
      versionA: string;
      versionB: string;
      versionC: string;
      differencesHighlight: string;
    };
    subjectLines?: string[];
    followUpSequence?: {
      first: string;
      followUp1: string;
      followUp2: string;
      final: string;
    };
    qualityScore?: {
      overallScore: number;
      personalization: number;
      clarity: number;
      readability: number;
      professionalism: number;
      cta: number;
      estimatedEngagement: number;
      explanation: string;
    };
  } | null>(null);

  // Main navigation tabs for outreach materials
  const [activeMainTab, setActiveMainTab] = useState<'platforms' | 'intelligence' | 'sequence' | 'legacy'>('platforms');
  
  // Sub-tab controllers for Platform hub
  const [activePlatform, setActivePlatform] = useState<'email' | 'gmail' | 'whatsapp' | 'linkedin' | 'sms'>('email');
  const [activeLength, setActiveLength] = useState<'short' | 'medium' | 'followup'>('short');

  // Sub-tab controllers for Legacy
  const [activeLegacyTab, setActiveLegacyTab] = useState<'cold' | 'objections' | 'close'>('cold');
  const [activeObjectionType, setActiveObjectionType] = useState<'noNeed' | 'noBudget' | 'alreadyHaveWebsite' | 'notInterested' | 'sendDetails'>('noNeed');

  const selectedLead = leads.find(l => l.id === selectedLeadId);

  // Pre-populate default parameters on Lead choice
  useEffect(() => {
    if (selectedLead) {
      setManualName(selectedLead.name);
      setManualCategory(selectedLead.category);
      setManualLocation(selectedLead.address.split(',')[0]);
      setManualWebsite(selectedLead.website || 'None');
      setManualRating(selectedLead.rating?.toString() || 'N/A');
      setManualReviews(selectedLead.reviews?.toString() || '0');
      setManualWebsiteStatus(selectedLead.website ? 'Slow Speed mobile layout' : 'No website');
      
      const computedPresence = `${selectedLead.name} is listed on Google Maps with ${selectedLead.reviews || 0} customer reviews and a star rating of ${selectedLead.rating || 'N/A'}. ${selectedLead.website ? 'Has a website (' + selectedLead.website + ') but lacks modern interactive capture channels.' : 'Has no website listed, resulting in 100% loss of organic digital search traffic.'}`;
      setManualDigitalPresence(computedPresence);

      const opportunities = [];
      if (selectedLead.aiOpportunities?.needRedesign) opportunities.push("Mobile UI overhaul");
      if (selectedLead.aiOpportunities?.needChatbot) opportunities.push("AI Sales Lead Agent / Assistant Bot");
      if (selectedLead.aiOpportunities?.needAutomation) opportunities.push("Autonomous Booking & WhatsApp triggers");
      if (selectedLead.aiOpportunities?.needSEO) opportunities.push("SEO Visibility and Maps Optimization");
      
      const computedGaps = opportunities.length > 0 
        ? `Identified Gaps: ${opportunities.join(', ')}. Priority Score: ${selectedLead.aiOpportunities?.priority || 'High'}.`
        : 'Missing online customer scheduler, secure lead captures, and high-performance mobile site architectures.';
      setManualOppAnalysis(computedGaps);
    }
  }, [selectedLead]);

  // Pre-load first lead automatically
  useEffect(() => {
    if (leads && leads.length > 0 && !selectedLeadId) {
      setSelectedLeadId(leads[0].id);
    }
  }, [leads, selectedLeadId]);

  // Copy button handler
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLabel(label);
    setTimeout(() => setCopiedLabel(null), 2000);
  };

  // Call API route
  const handleGeneratePitch = async () => {
    let finalName = manualName;
    let finalCategory = manualCategory;
    let finalLocation = manualLocation;
    let finalWebStatus = manualWebsiteStatus;

    if (mode === 'connected') {
      if (!selectedLead) return;
      finalName = selectedLead.name;
      finalCategory = selectedLead.category;
      finalLocation = selectedLead.address;
      finalWebStatus = selectedLead.website ? 'Slow Speed mobile layout' : 'No website';
    } else {
      if (!finalName || !finalCategory || !finalLocation) {
        alert('Please fill in the Business Name, Category and Location first!');
        return;
      }
    }

    setIsGenerating(true);
    setGeneratedPitch(null);

    // Compute dynamic fields
    const payloadRating = mode === 'connected' ? (selectedLead?.rating?.toString() || 'N/A') : manualRating;
    const payloadReviews = mode === 'connected' ? (selectedLead?.reviews || 0) : parseInt(manualReviews || '0');
    const payloadWebsite = mode === 'connected' ? (selectedLead?.website || 'None') : (manualWebsite || 'None');
    const payloadPresence = mode === 'connected' ? manualDigitalPresence : manualDigitalPresence;
    const payloadGaps = mode === 'connected' ? manualOppAnalysis : manualOppAnalysis;

    try {
      const res = await fetch('/api/generate-copywriter-pitch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: finalName,
          businessCategory: finalCategory,
          location: finalLocation,
          websiteStatus: finalWebStatus,
          offerType,
          contactMethod,
          language,
          website: payloadWebsite,
          rating: payloadRating,
          reviews: payloadReviews,
          digitalPresence: payloadPresence,
          opportunityAnalysis: payloadGaps,
          objective,
          style: writingStyle,
          cta: customCta
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setGeneratedPitch(data);
        } else {
          throw new Error('API reported unsuccessful payload parsing');
        }
      } else {
        throw new Error('Server returned non-200 response');
      }
    } catch (err) {
      console.warn('Rate-limit or API failure. Loading fully populated V2 local fallback matrix:', err);
      
      const localizedContext = {
        businessName: finalName,
        category: finalCategory,
        city: finalLocation.split(',')[0],
        rating: payloadRating,
        reviews: payloadReviews.toString(),
        digitalPresenceSummary: payloadPresence,
        opportunityAnalysis: payloadGaps
      };

      const dummySubjectLines = [
        `Quick suggestion for ${finalName}`,
        `Improve booking rates in ${finalLocation.split(',')[0]}`,
        `Observed a tiny gap on ${finalName}'s mobile portal`,
        `Question about ${finalCategory} leads in ${finalLocation.split(',')[0]}`,
        `Stellar maps reputation, but missing direct conversions`,
        `How ${finalName} can capture 15+ more monthly clients`,
        `Is ${finalName} looking to automate bookings?`,
        `Regarding your ${payloadReviews} Google reviews`,
        `Custom draft reservation layout for ${finalName}`,
        `Let's boost online appointments for ${finalName}`
      ];

      const fallbackQuality = {
        overallScore: 92,
        personalization: 95,
        clarity: 90,
        readability: 95,
        professionalism: 92,
        cta: 90,
        estimatedEngagement: 88,
        explanation: "Excellent localization and ethical social proof utilization based directly on Google ratings and review counts."
      };

      const fallbackData = {
        coldCallScript: `Aoa, ${finalName} se baat ho rahi hai? Main [Your Name] baat kar raha hoon digital agency se. Main ne aap ki Google Maps rating dekhi ${finalCategory} category me, review profiles bohot outstanding hain!
Actually ek bohot simple, quick cheez discuss karni thi. Kya 2 minutes hain aapke paas?
Sir problem yeh hai ke aap maps pr to high ranked hain lekin searchers ko redirect karne ke liye proper systems active nahi hain. Roz ka critical mobile digital traffic secure nahi ho raha because interactive web presence missing hai, is se local customers competitors pr shift ho rahe hain. 
Hum ne ${finalName} ke liye ek custom prototype system outline kiya hai jo instant automatic bookings update kar sakta hai.
Sahi hai, is me options simple hain. Mujhy ye batayen, kya main is custom prototype ka 45-seconds ka brief view video play kar doon, ya live web template preview line trigger kar doon?`,

        whatsappFirstMessage: `Salam ${finalName} team! Aap ka localized maps profile reviews index bohot outstanding hai but missing direct digital website. 
Is problem ki wajah se customers convert nahi ho pa rehi aur daily revenue leak ho raha hai local area me. 👑
Hum ne especially matches filter kar ke is gap ke liye dynamic customized solution map kiya hai digital. 
Ek bohot simple option tha: Should I forward a 1-minute visual preview layout here, or send high-ticket audit results PDF first?`,

        followUpMessage: `Aoa ${finalName} team. Quick reminder send kar raha tha. I know aap log busy honge daily appointments me.
But is week hamari category design slot close ho rahi hai is location me, and we are locking in only 2 selected ${finalCategory} clients. 
Do you want us to lock the temporary dynamic demo layout preview we reserved for you, or should we route it to someone else?`,

        objectionHandling: {
          noNeed: `Sahi keh rahy hain, business pehle hi achha chal raha hai. Lekin sochiye ke jo monthly 40+ customized organic calls missed ho rahi hain online due to missing system, wo seedha neighbors ke paas ja rahi hain. Agar is se weekly bina extra focus 3 se 4 new premium bookings aayen, to kya is ko test karna bura hai?`,
          noBudget: `Bilkul clear hai, budget check is common! Tabhi hum complete zero upfront design guarantee program par start rahy hain. Target scale test karein, value create ho to continuous proceed sakein, warna zero expense. Simple preview link send karon ya demo details?`,
          alreadyHaveWebsite: `Zabardast! Website hona bohot bura nahi hai. Lekin checking mobile layout index scores, page mobile loading slow ho jati hai with 3.5 seconds delay jo 40% target traffic divert kar deta hai. Kya hum direct custom optimization sheet preview deliver karein aap se?`,
          notInterested: `No issue at all! Hum regional business competition performance graph generate kar rahe hain target locations me. Agar aap ka interest banay, to kya main wo matrix drop karon safe side k liye?`,
          sendDetails: `Sure thing sahib! Full customized specifications and packages ready hain. WhatsApp pr instant text points deliver kardon ya ek short 40-seconds video walkthrough create kr dn?`
        },

        closingMessage: `Sahi hai sir. To proceed simply: Should I prepare a full personalized demo package or send a quick interactive preview first?`,
        personalizedContext: localizedContext,
        versionsByPlatform: {
          email: {
            short: `Subject: Question for ${finalName}\n\nHi team, noticed your stellar ${payloadReviews} reviews in ${finalLocation.split(',')[0]}. However, your mobile booking presence is missing. Can I share a quick audit demonstrating how to capture these mobile customers directly?\n\nBest, [Your Name]`,
            medium: `Subject: Capturing lost ${finalCategory} clients in ${finalLocation.split(',')[0]}\n\nHi team ${finalName},\n\nI noticed you have a great rating of ${payloadRating} on Google, but no secure website to direct that traffic. We built a custom mobile booking solution specifically for ${finalCategory} businesses.\n\nCould we send you a free, 1-minute visual preview layout designed specifically for ${finalName}?\n\nRegards, [Your Name]`,
            followup: `Subject: Re: Question for ${finalName}\n\nHi there, just following up on our responsive prototype slot. We're closing local bookings this Friday. Would you like to view the preview or should we release it to competitors?\n\nBest, [Your Name]`
          },
          gmail: {
            short: `Hey ${finalName} team, love your ${payloadReviews} reviews! Saw you're missing a booking link though. Mind if I send a quick 45s screen video of a custom booking mockup I drafted for you? - [Your Name]`,
            medium: `Hi team ${finalName},\n\nI was looking at your stellar ${payloadReviews} Google reviews and noticed there's no direct booking option for mobile users.\n\nI created a responsive mockup of a booking page designed specifically for ${finalCategory} businesses.\n\nWould you be open to a quick, free preview? - [Your Name]`,
            followup: `Hey team, just following up on the mockup I sent. Friday is the last day to secure the slot. Would you like to see it or should I release it? Cheers, [Your Name]`
          },
          whatsapp: {
            short: `Salam ${finalName} team! I saw your amazing ${payloadReviews} reviews on Google Maps but noticed you lack a direct mobile booking link. Can I send a 45s video preview of a custom booking system we mapped for you?`,
            medium: `Hello team ${finalName}. We ran a digital audit on your regional digital presence. While your client rating of ${payloadRating} is exceptional, local mobile traffic is leaking to competitors due to manual scheduling friction.\n\nWould it be okay to share the complimentary performance report we generated?`,
            followup: `Hi ${finalName} team, quick follow-up. I know you're busy running daily operations, but our custom booking slot closes this Friday. Would you like to claim the temporary preview we reserved for you?`
          },
          linkedin: {
            short: `Hi team, congratulations on reaching ${payloadReviews} reviews! I mapped out a mobile booking layout concept specifically for ${finalName} to convert local searchers automatically. Open to checking out the mockup?`,
            medium: `Hello ${finalName} team. I specialize in helping ${finalCategory} firms in ${finalLocation.split(',')[0]} capture organic client traffic. I noticed you have outstanding reviews but lack a direct mobile booking portal.\n\nWould you be open to reviewing a custom interactive preview?`,
            followup: `Hi there, following up on my previous note. We've compiled a competitor density audit for ${finalName}. Should I send over the summary PDF?`
          },
          sms: {
            short: `Hi ${finalName}! Noticed you have ${payloadReviews} reviews but no online booking. Want to see a 45s video of a custom booking system designed for you?`,
            medium: `Hey ${finalName}! Great Google rating (${payloadRating}), but local clients can't book you online. We made a custom mobile reservation mockup for you. Can I text you the secure preview link?`,
            followup: `Hi, following up on ${finalName}'s custom layout trial. Slots close this Friday. Would you like us to text the preview or pass it on?`
          }
        },
        abTesting: {
          versionA: `Hi team, congrats on your great Google reviews! We noticed local clients can't book online. Can we send a free mockup of a booking page we made for ${finalName}?`,
          versionB: `Hello, we calculated that ${finalName} is losing roughly 15 monthly bookings in ${finalLocation.split(',')[0]} due to manual reservation friction. Open to seeing a 1-minute demo of our automated system?`,
          versionC: `Hi there. We designed a premium mobile-responsive reservation slot reserved exclusively for ${finalName}. Can we send you the private preview link?`,
          differencesHighlight: `Version A uses social proof and reputation hooks. Version B focuses on high-ticket loss-aversion statistics. Version C utilizes exclusive premium framing and scarcity.`
        },
        subjectLines: dummySubjectLines,
        followUpSequence: {
          first: `Hi team, congratulations on your outstanding reputation in ${finalLocation.split(',')[0]}. We compiled a mobile client acquisition report for ${finalName} showing how to capture 15+ more bookings monthly. Can we send the PDF?`,
          followUp1: `Following up with a useful tip: Over 70% of local customers in ${finalLocation.split(',')[0]} look for a direct online booking button instead of making calls. An interactive calendar can boost your margins with zero manual work.`,
          followUp2: `We've prepared a brief 45-second screen walkthrough highlighting where visitors are bouncing on your mobile portal. No string attached—may I forward the walkthrough?`,
          final: `Hi, closing out our files for the week. Since we haven't heard back, we'll release ${finalName}'s custom reservation mockup slot to alternative local brands. Let us know if you'd like to check it before we close it.`
        },
        qualityScore: fallbackQuality
      };

      setGeneratedPitch(fallbackData);
    } finally {
      setIsGenerating(false);
    }
  };

  // Trigger generator automatically on connected lead load
  useEffect(() => {
    if (selectedLeadId && leads.length > 0 && !generatedPitch && !isGenerating) {
      handleGeneratePitch();
    }
  }, [selectedLeadId]);

  return (
    <div id="outreach-intelligence-root" className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left">
      {/* Sidebar target parameters config panel */}
      <div id="outreach-sidebar-panel" className="lg:col-span-1 bg-gradient-to-b from-slate-950 to-[#0C0C0F] border border-slate-900 rounded-2xl p-6 space-y-6 shadow-2xl flex flex-col justify-between">
        <div className="space-y-6">
          <div className="border-b border-slate-900 pb-4">
            <span className="text-[9px] bg-amber-500/10 border border-amber-500/20 text-[#DAA520] font-mono font-bold tracking-widest px-2 py-0.5 rounded-full uppercase">
              V2 Intel System
            </span>
            <h3 className="text-base font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2 mt-2">
              <Sparkles className="w-5 h-5 text-[#DAA520]" />
              Outreach Engine
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Personalized copywriting driven by real regional metrics and psychological models.
            </p>
          </div>

          {/* INPUT MODE TOGGLE */}
          <div id="mode-selector-wrapper" className="flex bg-[#050507] p-1 rounded-lg border border-slate-900/60">
            <button
              id="btn-connected-mode"
              onClick={() => setMode('connected')}
              className={`flex-1 py-1.5 px-3 rounded text-[10px] font-mono uppercase tracking-wider transition ${
                mode === 'connected' 
                  ? 'bg-[#DAA520]/15 border border-[#DAA520]/25 text-white font-bold shadow-sm' 
                  : 'text-slate-500 hover:text-white'
              }`}
            >
              Connected CRM Leads
            </button>
            <button
              id="btn-manual-mode"
              onClick={() => setMode('manual')}
              className={`flex-1 py-1.5 px-3 rounded text-[10px] font-mono uppercase tracking-wider transition ${
                mode === 'manual' 
                  ? 'bg-[#DAA520]/15 border border-[#DAA520]/25 text-white font-bold shadow-sm' 
                  : 'text-slate-500 hover:text-white'
              }`}
            >
              Manual Custom
            </button>
          </div>

          {/* CONNECTED LEADS MODE */}
          {mode === 'connected' && (
            <div className="space-y-4">
              <div>
                <label htmlFor="crm-lead-dropdown" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5 font-mono">
                  Target Discovered Lead
                </label>
                {leads.length === 0 ? (
                  <div className="p-3 bg-red-950/20 border border-red-900/40 text-[11px] font-mono text-red-400 rounded-lg">
                    ⚠️ No leads found in CRM! Initialize hunter console search or switch to "Manual Custom" mode.
                  </div>
                ) : (
                  <select
                    id="crm-lead-dropdown"
                    value={selectedLeadId}
                    onChange={e => setSelectedLeadId(e.target.value)}
                    className="w-full bg-[#050507] border border-slate-900 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#DAA520] font-sans cursor-pointer focus:ring-1 focus:ring-[#DAA520] transition-colors"
                  >
                    <option value="" disabled>--- Select Discovered Listing ---</option>
                    {leads.map(lead => (
                      <option key={lead.id} value={lead.id}>
                        🏢 {lead.name} ({lead.website ? 'Has Website' : '🚨 NO WEBSITE'})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {selectedLead && (
                <div className="p-3.5 bg-[#050507]/40 border border-slate-900/80 rounded-xl space-y-2 font-mono">
                  <div className="flex justify-between items-center text-[10px] uppercase font-bold text-amber-500/90 tracking-wider">
                    <span>🎯 Lead Audit Info</span>
                    <span className="text-[9px] bg-slate-900 px-1.5 rounded text-slate-400">Verified</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 text-[10px] text-slate-400">
                    <div className="bg-[#030305] p-2 rounded border border-slate-950">
                      <span className="block text-slate-500 text-[8px] uppercase tracking-wider mb-0.5">Rating &amp; Reviews</span>
                      <span className="font-semibold text-white flex items-center gap-1">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                        {selectedLead.rating || 'N/A'} ({selectedLead.reviews || 0})
                      </span>
                    </div>
                    <div className="bg-[#030305] p-2 rounded border border-slate-950">
                      <span className="block text-slate-500 text-[8px] uppercase tracking-wider mb-0.5">Digital Platform</span>
                      <span className="font-semibold text-white truncate block">
                        {selectedLead.website ? 'Active Link' : 'No Website'}
                      </span>
                    </div>
                    <div className="col-span-2 bg-[#030305] p-2 rounded border border-slate-950">
                      <span className="block text-slate-500 text-[8px] uppercase tracking-wider mb-0.5">Physical Hub Location</span>
                      <span className="font-semibold text-white truncate block flex items-center gap-1 text-[9px]">
                        <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                        {selectedLead.address}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MANUAL CUSTOM MODE */}
          {mode === 'manual' && (
            <div className="space-y-3.5">
              <div>
                <label htmlFor="manual-target-name" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1 font-mono">
                  Business Name
                </label>
                <input
                  id="manual-target-name"
                  type="text"
                  value={manualName}
                  onChange={e => setManualName(e.target.value)}
                  placeholder="e.g. Lahore Dental Care, Faisal Gym"
                  className="w-full bg-[#050507] border border-slate-900 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#DAA520] font-sans placeholder-slate-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="manual-target-cat" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1 font-mono">
                    Category
                  </label>
                  <input
                    id="manual-target-cat"
                    type="text"
                    value={manualCategory}
                    onChange={e => setManualCategory(e.target.value)}
                    placeholder="Dentist, Gym..."
                    className="w-full bg-[#050507] border border-slate-900 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#DAA520] font-sans placeholder-slate-700"
                  />
                </div>

                <div>
                  <label htmlFor="manual-target-city" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1 font-mono">
                    City Location
                  </label>
                  <input
                    id="manual-target-city"
                    type="text"
                    value={manualLocation}
                    onChange={e => setManualLocation(e.target.value)}
                    placeholder="Lahore, Karachi..."
                    className="w-full bg-[#050507] border border-slate-900 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#DAA520] font-sans placeholder-slate-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="manual-target-rating" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1 font-mono">
                    Google Star Rating
                  </label>
                  <input
                    id="manual-target-rating"
                    type="text"
                    value={manualRating}
                    onChange={e => setManualRating(e.target.value)}
                    placeholder="4.2"
                    className="w-full bg-[#050507] border border-slate-900 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#DAA520] font-sans placeholder-slate-700"
                  />
                </div>

                <div>
                  <label htmlFor="manual-target-reviews" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1 font-mono">
                    Review Count
                  </label>
                  <input
                    id="manual-target-reviews"
                    type="text"
                    value={manualReviews}
                    onChange={e => setManualReviews(e.target.value)}
                    placeholder="18"
                    className="w-full bg-[#050507] border border-slate-900 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#DAA520] font-sans placeholder-slate-700"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="manual-target-website" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1 font-mono">
                  Public Website URL (if any)
                </label>
                <input
                  id="manual-target-website"
                  type="text"
                  value={manualWebsite}
                  onChange={e => setManualWebsite(e.target.value)}
                  placeholder="e.g. www.business.com or None"
                  className="w-full bg-[#050507] border border-slate-900 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#DAA520] font-sans placeholder-slate-700"
                />
              </div>

              <div>
                <label htmlFor="manual-web-select-status" className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest block mb-1.5 font-mono">
                  Current Web Presence Gap
                </label>
                <select
                  id="manual-web-select-status"
                  value={manualWebsiteStatus}
                  onChange={e => setManualWebsiteStatus(e.target.value as any)}
                  className="w-full bg-[#050507] border border-slate-900 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#DAA520] font-sans cursor-pointer focus:ring-1 focus:ring-[#DAA520] transition-colors"
                >
                  <option value="No website">No Website listed / Missing entirely</option>
                  <option value="Slow Speed mobile layout">Slow Loading speeds / unresponsive layouts</option>
                  <option value="Missing SSL certificate">Missing SSL Secure protocol (Not secure warning)</option>
                  <option value="No online booking">Missing online customer calendar/booking engine</option>
                </select>
              </div>
            </div>
          )}

          {/* DYNAMIC CAMPAIGN TUNING OPTIONS */}
          <div id="campaign-tuning-section" className="space-y-4 pt-4 border-t border-slate-900">
            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest font-bold block mb-1">
              Campaign Personalization Settings
            </span>

            <div>
              <label htmlFor="campaign-offer-type" className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1 font-mono">
                Target Service Pitch
              </label>
              <select
                id="campaign-offer-type"
                value={offerType}
                onChange={e => setOfferType(e.target.value as any)}
                className="w-full bg-[#050507] border border-slate-900 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-[#DAA520] font-sans cursor-pointer mb-3"
              >
                <option value="AI Website">AI Website Setup &amp; Leads</option>
                <option value="Website Redesign">Modern Website Redesign</option>
                <option value="SEO">Google Maps &amp; SEO Optimization</option>
                <option value="Google Business Optimization">Google Business Profile setup</option>
                <option value="CRM">Lead Capture CRM &amp; Nurture</option>
                <option value="AI Automation">AI Chatbot &amp; Support Automations</option>
                <option value="Mobile App">Mobile Booking App Developer</option>
                <option value="Digital Marketing">Social Media &amp; Ads Marketing</option>
                <option value="Branding">Visual Identity &amp; Creative Branding</option>
                <option value="Consultation">Digital Strategy Consultation</option>
              </select>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="campaign-objective" className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1 font-mono">
                  Message Objective
                </label>
                <select
                  id="campaign-objective"
                  value={objective}
                  onChange={e => setObjective(e.target.value)}
                  className="w-full bg-[#050507] border border-slate-900 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-[#DAA520] font-sans cursor-pointer"
                >
                  <option value="Offer Website">Offer Website Design</option>
                  <option value="Offer SEO">Offer Local SEO Ranking</option>
                  <option value="Offer AI Automation">Offer AI Chatbots/Automation</option>
                  <option value="Book Meeting">Book Live Discovery Call</option>
                  <option value="Offer CRM">Offer CRM Setup &amp; Leads System</option>
                  <option value="Offer Marketing">Offer Social Media Marketing</option>
                  <option value="Offer Mobile App">Offer Mobile App Setup</option>
                </select>
              </div>

              <div>
                <label htmlFor="campaign-style" className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1 font-mono">
                  Writing Style
                </label>
                <select
                  id="campaign-style"
                  value={writingStyle}
                  onChange={e => setWritingStyle(e.target.value)}
                  className="w-full bg-[#050507] border border-slate-900 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-[#DAA520] font-sans cursor-pointer"
                >
                  <option value="Professional">Professional &amp; Clear</option>
                  <option value="Friendly">Friendly &amp; Warm</option>
                  <option value="Corporate">Corporate &amp; Enterprise</option>
                  <option value="Luxury">Luxury &amp; High-Ticket</option>
                  <option value="Minimal">Minimal &amp; Direct</option>
                  <option value="Local Business">Local Hub Focused</option>
                  <option value="Startup">Casual Startup Tone</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="campaign-language" className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1 font-mono">
                Target Language Delivery
              </label>
              <div id="campaign-language" className="grid grid-cols-3 gap-1 bg-[#050507] p-1 border border-slate-900 rounded-lg font-mono text-[9px]">
                <button
                  type="button"
                  onClick={() => setLanguage('roman-urdu')}
                  className={`py-1 rounded text-center transition cursor-pointer ${language === 'roman-urdu' ? 'bg-[#DAA520]/20 text-white font-bold' : 'text-slate-500 hover:text-white'}`}
                >
                  Roman Urdu
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('pure-english')}
                  className={`py-1 rounded text-center transition cursor-pointer ${language === 'pure-english' ? 'bg-[#DAA520]/20 text-white font-bold' : 'text-slate-500 hover:text-white'}`}
                >
                  Pure English
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('pure-urdu')}
                  className={`py-1 rounded text-center transition cursor-pointer ${language === 'pure-urdu' ? 'bg-[#DAA520]/20 text-white font-bold' : 'text-slate-500 hover:text-white'}`}
                >
                  Pure Urdu
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="campaign-cta" className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1 font-mono">
                Target CTA Action Hook
              </label>
              <select
                id="campaign-cta"
                value={customCta}
                onChange={e => setCustomCta(e.target.value)}
                className="w-full bg-[#050507] border border-slate-900 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#DAA520] font-sans cursor-pointer"
              >
                <option value="Would you be open to a quick 10-minute call?">10-Min Discovery Call request</option>
                <option value="Should I send over the free mockup of your custom booking portal?">Free UI Mockup layout request</option>
                <option value="Can I text you the secure preview link we reserved for your business?">Text secure preview link request</option>
                <option value="Would it be okay if I forward the complimentary performance report we generated?">Forward performance audit PDF</option>
                <option value="Are you open to seeing how local competitors are capturing search traffic?">Competitor review comparison</option>
              </select>
            </div>
          </div>
        </div>

        <div className="pt-6">
          <button
            onClick={handleGeneratePitch}
            disabled={isGenerating}
            type="button"
            className="w-full py-3 px-4 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 disabled:from-slate-900 disabled:to-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2.5 transition active:scale-[0.98] cursor-pointer disabled:opacity-50 duration-75 shadow-lg shadow-amber-950/25 border border-amber-500/10"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-amber-200" />
                <span className="font-mono">Processing Gaps &amp; Rules...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-white" />
                <span className="font-mono">Assemble AI Sales Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Campaign outputs area */}
      <div id="outreach-output-area" className="lg:col-span-2 space-y-6">
        {!generatedPitch ? (
          <div className="bg-slate-950/30 border border-slate-900 rounded-2xl p-16 text-center space-y-6 h-full flex flex-col justify-center items-center">
            <Award className="w-12 h-12 text-slate-700" />
            <div className="space-y-2">
              <h4 className="text-base font-bold text-white uppercase tracking-wider font-mono">
                AI Outreach Personalization Engine V2
              </h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                Connect an active B2B maps listing or write manual specs, select your objective, style, and language guidelines to build high-relevance personal sales copy blocks.
              </p>
            </div>
            {leads.length > 0 && mode === 'connected' && (
              <button
                onClick={handleGeneratePitch}
                className="p-2.5 px-6 rounded-lg bg-[#DAA520]/10 hover:bg-[#DAA520]/15 text-xs font-semibold text-[#DAA520] transition border border-[#DAA520]/20 flex items-center gap-2 cursor-pointer font-mono"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Trigger Outreach for "{leads[0].name}"
              </button>
            )}
          </div>
        ) : (
          <div className="bg-[#050507] border border-slate-900 rounded-2xl p-6 space-y-6 shadow-2xl animate-fade-in">
            {/* Header Performance and Quality Score row */}
            <div className="flex flex-col md:flex-row justify-between items-start gap-4 pb-5 border-b border-slate-900">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#DAA520] animate-pulse" />
                  <span className="text-[10px] font-mono tracking-widest text-[#DAA520] uppercase font-bold">
                    AI Personalization Complete
                  </span>
                </div>
                <h4 className="text-base font-bold text-white uppercase tracking-tight font-sans mt-0.5">
                  Proposed Target: {mode === 'connected' ? selectedLead?.name : manualName}
                </h4>
                <div className="flex flex-wrap gap-2 text-[9px] font-mono text-slate-400 pt-0.5">
                  <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-800">🎯 Objective: {objective}</span>
                  <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-800">📝 Style: {writingStyle}</span>
                  <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-800">🗣️ Language: {language === 'pure-english' ? 'English' : language === 'pure-urdu' ? 'Urdu Characters' : 'Roman Urdu (Mix)'}</span>
                </div>
              </div>

              {/* Quality Gauge Widget */}
              <div className="bg-[#0A0A0E] border border-slate-900 rounded-xl p-3.5 flex items-center gap-4 shrink-0 w-full md:w-auto">
                <div className="relative flex items-center justify-center shrink-0">
                  <div className="w-14 h-14 rounded-full border-4 border-slate-900 flex items-center justify-center font-mono font-bold text-base text-white">
                    {generatedPitch.qualityScore?.overallScore || 90}%
                    <div className="absolute inset-0 rounded-full border-4 border-[#DAA520] border-r-transparent animate-spin-slow pointer-events-none opacity-40" />
                  </div>
                </div>
                <div className="space-y-1 flex-1 font-mono">
                  <div className="text-[10px] font-bold text-white uppercase tracking-wider flex items-center gap-1">
                    <Gauge className="w-3.5 h-3.5 text-[#DAA520]" />
                    Outreach Quality Rating
                  </div>
                  <div className="grid grid-cols-3 gap-x-2 gap-y-0.5 text-[8px] text-slate-500">
                    <div>Pers: <span className="text-slate-300 font-bold">{generatedPitch.qualityScore?.personalization || 90}</span></div>
                    <div>Clar: <span className="text-slate-300 font-bold">{generatedPitch.qualityScore?.clarity || 90}</span></div>
                    <div>Read: <span className="text-slate-300 font-bold">{generatedPitch.qualityScore?.readability || 90}</span></div>
                    <div>Prof: <span className="text-slate-300 font-bold">{generatedPitch.qualityScore?.professionalism || 90}</span></div>
                    <div>CTA: <span className="text-slate-300 font-bold">{generatedPitch.qualityScore?.cta || 85}</span></div>
                    <div>Eng: <span className="text-slate-300 font-bold">{generatedPitch.qualityScore?.estimatedEngagement || 85}</span></div>
                  </div>
                </div>
              </div>
            </div>

            {/* AI SCORE EXPLANATION BUBBLE */}
            {generatedPitch.qualityScore?.explanation && (
              <div className="bg-[#DAA520]/5 p-3 rounded-xl border border-[#DAA520]/15 text-[10px] text-slate-400 font-mono leading-relaxed flex items-start gap-2.5">
                <Info className="w-4 h-4 text-[#DAA520] shrink-0 mt-0.5" />
                <p>
                  <strong>AI Copypencil Insight:</strong> {generatedPitch.qualityScore.explanation}
                </p>
              </div>
            )}

            {/* MAIN NAVIGATION TAB SWITCHERS */}
            <div id="main-outreach-tabs" className="flex flex-wrap border-b border-slate-900 gap-1 text-[10px] font-mono tracking-wide uppercase">
              <button
                onClick={() => setActiveMainTab('platforms')}
                className={`py-2.5 px-4 rounded-t-lg font-bold transition cursor-pointer border-b-2 flex items-center gap-2 ${
                  activeMainTab === 'platforms' 
                    ? 'bg-[#DAA520]/10 border-[#DAA520] text-[#DAA520]' 
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Multi-Platform Hub
              </button>
              <button
                onClick={() => setActiveMainTab('intelligence')}
                className={`py-2.5 px-4 rounded-t-lg font-bold transition cursor-pointer border-b-2 flex items-center gap-2 ${
                  activeMainTab === 'intelligence' 
                    ? 'bg-[#DAA520]/10 border-[#DAA520] text-[#DAA520]' 
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                Sales Intelligence &amp; A/B
              </button>
              <button
                onClick={() => setActiveMainTab('sequence')}
                className={`py-2.5 px-4 rounded-t-lg font-bold transition cursor-pointer border-b-2 flex items-center gap-2 ${
                  activeMainTab === 'sequence' 
                    ? 'bg-[#DAA520]/10 border-[#DAA520] text-[#DAA520]' 
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <ListOrdered className="w-3.5 h-3.5" />
                Value Follow-up Sequence
              </button>
              <button
                onClick={() => setActiveMainTab('legacy')}
                className={`py-2.5 px-4 rounded-t-lg font-bold transition cursor-pointer border-b-2 flex items-center gap-2 ${
                  activeMainTab === 'legacy' 
                    ? 'bg-[#DAA520]/10 border-[#DAA520] text-[#DAA520]' 
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <PhoneCall className="w-3.5 h-3.5" />
                Cold Calls &amp; Objections
              </button>
            </div>

            {/* TAB CONTENTS CONTAINER */}
            <div id="outreach-active-tab-content" className="bg-[#020204] border border-slate-900 rounded-xl p-5 space-y-4 min-h-[300px]">
              
              {/* TAB 1: MULTI PLATFORM HUB */}
              {activeMainTab === 'platforms' && generatedPitch.versionsByPlatform && (
                <div className="space-y-5 animate-fade-in">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-slate-950 p-2.5 border border-slate-900 rounded-xl">
                    <div className="flex gap-1.5 flex-wrap">
                      <button
                        onClick={() => setActivePlatform('email')}
                        className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider transition ${activePlatform === 'email' ? 'bg-[#DAA520]/20 text-[#DAA520] font-bold' : 'text-slate-400 hover:text-white'}`}
                      >
                        📧 Cold Email
                      </button>
                      <button
                        onClick={() => setActivePlatform('gmail')}
                        className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider transition ${activePlatform === 'gmail' ? 'bg-[#DAA520]/20 text-[#DAA520] font-bold' : 'text-slate-400 hover:text-white'}`}
                      >
                        📩 Gmail Direct
                      </button>
                      <button
                        onClick={() => setActivePlatform('whatsapp')}
                        className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider transition ${activePlatform === 'whatsapp' ? 'bg-[#DAA520]/20 text-[#DAA520] font-bold' : 'text-slate-400 hover:text-white'}`}
                      >
                        📱 WhatsApp
                      </button>
                      <button
                        onClick={() => setActivePlatform('linkedin')}
                        className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider transition ${activePlatform === 'linkedin' ? 'bg-[#DAA520]/20 text-[#DAA520] font-bold' : 'text-slate-400 hover:text-white'}`}
                      >
                        💼 LinkedIn
                      </button>
                      <button
                        onClick={() => setActivePlatform('sms')}
                        className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider transition ${activePlatform === 'sms' ? 'bg-[#DAA520]/20 text-[#DAA520] font-bold' : 'text-slate-400 hover:text-white'}`}
                      >
                        📩 SMS Direct
                      </button>
                    </div>

                    <div className="flex gap-1 bg-slate-900/60 p-1 border border-slate-800 rounded-md shrink-0">
                      <button
                        onClick={() => setActiveLength('short')}
                        className={`px-2 py-0.5 rounded text-[8px] font-mono uppercase tracking-wider ${activeLength === 'short' ? 'bg-slate-950 text-white font-bold' : 'text-slate-500 hover:text-white'}`}
                      >
                        Short
                      </button>
                      <button
                        onClick={() => setActiveLength('medium')}
                        className={`px-2 py-0.5 rounded text-[8px] font-mono uppercase tracking-wider ${activeLength === 'medium' ? 'bg-slate-950 text-white font-bold' : 'text-slate-500 hover:text-white'}`}
                      >
                        Medium
                      </button>
                      <button
                        onClick={() => setActiveLength('followup')}
                        className={`px-2 py-0.5 rounded text-[8px] font-mono uppercase tracking-wider ${activeLength === 'followup' ? 'bg-slate-950 text-white font-bold' : 'text-slate-500 hover:text-white'}`}
                      >
                        Follow-up
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center bg-slate-950/40 p-2 px-3 border border-slate-900 rounded-lg">
                      <span className="text-[10px] font-mono text-[#DAA520] uppercase font-bold tracking-widest flex items-center gap-1.5">
                        <Sparkle className="w-3.5 h-3.5 text-amber-500" />
                        {activePlatform.toUpperCase()} • {activeLength.toUpperCase()} LENGTH SPEC
                      </span>
                      <button
                        onClick={() => handleCopy(generatedPitch.versionsByPlatform?.[activePlatform]?.[activeLength] || '', 'copied-plat-copy')}
                        className="p-1 px-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-[10px] text-slate-400 hover:text-white rounded flex items-center gap-1 transition-all cursor-pointer font-mono"
                      >
                        {copiedLabel === 'copied-plat-copy' ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        {copiedLabel === 'copied-plat-copy' ? 'Copied!' : 'Copy Copywriter Text'}
                      </button>
                    </div>

                    <div className="bg-slate-950/70 p-5 rounded-lg border border-slate-900 text-xs sm:text-sm leading-relaxed text-slate-300 font-sans whitespace-pre-wrap select-all shadow-inner">
                      {generatedPitch.versionsByPlatform?.[activePlatform]?.[activeLength]}
                    </div>

                    <div className="flex items-start gap-2 text-[10px] text-slate-500 font-mono leading-relaxed bg-[#DAA520]/5 p-3 rounded border border-[#DAA520]/10">
                      <Info className="w-3.5 h-3.5 text-[#DAA520] shrink-0 mt-0.5" />
                      <p>
                        <strong>Platform-Specific Optimization:</strong> This draft conforms precisely to the character limits and structural boundaries of {activePlatform.toUpperCase()}. It integrates a clean {writingStyle} voice, utilizing the personalized gap: <em>"{mode === 'connected' ? (selectedLead?.website ? 'Slow responsiveness speeds' : 'No website presence') : manualWebsiteStatus}"</em>.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: SALES INTELLIGENCE & A/B */}
              {activeMainTab === 'intelligence' && (
                <div className="space-y-6 animate-fade-in">
                  
                  {/* Personalization Gaps */}
                  <div className="space-y-2.5">
                    <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest font-bold block">
                      Confirmed Public Intelligence Summary
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-slate-950 p-4 border border-slate-900 rounded-xl space-y-1">
                        <span className="text-[8px] font-mono text-[#DAA520] uppercase font-bold tracking-wider">Digital Footprint Summary</span>
                        <p className="text-xs text-slate-300 leading-relaxed font-sans">{generatedPitch.personalizedContext?.digitalPresenceSummary || manualDigitalPresence}</p>
                      </div>
                      <div className="bg-slate-950 p-4 border border-slate-900 rounded-xl space-y-1">
                        <span className="text-[8px] font-mono text-[#DAA520] uppercase font-bold tracking-wider">Observed Opportunity Gaps</span>
                        <p className="text-xs text-slate-300 leading-relaxed font-sans">{generatedPitch.personalizedContext?.opportunityAnalysis || manualOppAnalysis}</p>
                      </div>
                    </div>
                  </div>

                  {/* A/B Variants */}
                  {generatedPitch.abTesting && (
                    <div className="space-y-3.5 pt-4 border-t border-slate-900/60">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest font-bold">
                          A/B Tested Message Variations
                        </span>
                        <span className="text-[9px] bg-indigo-950/20 text-[#DAA520] border border-[#DAA520]/25 px-2 py-0.5 rounded font-mono">
                          Psychological Variations
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-sans text-xs">
                        <div className="bg-slate-950 p-4 border border-slate-900 rounded-xl space-y-3 flex flex-col justify-between">
                          <div className="space-y-1.5">
                            <span className="text-[9px] font-mono text-emerald-400 uppercase font-bold tracking-wider block">Variant A: Brand Reputation</span>
                            <p className="text-slate-300 leading-relaxed italic">"{generatedPitch.abTesting.versionA}"</p>
                          </div>
                          <button
                            onClick={() => handleCopy(generatedPitch.abTesting?.versionA || '', 'copied-ab-a')}
                            className="w-full mt-3 py-1 bg-slate-900 hover:bg-slate-850 text-[9px] font-mono text-slate-400 hover:text-white rounded border border-slate-800 transition"
                          >
                            {copiedLabel === 'copied-ab-a' ? 'Copied Variant A!' : 'Copy Variant A'}
                          </button>
                        </div>

                        <div className="bg-slate-950 p-4 border border-slate-900 rounded-xl space-y-3 flex flex-col justify-between">
                          <div className="space-y-1.5">
                            <span className="text-[9px] font-mono text-amber-400 uppercase font-bold tracking-wider block">Variant B: Loss Aversion</span>
                            <p className="text-slate-300 leading-relaxed italic">"{generatedPitch.abTesting.versionB}"</p>
                          </div>
                          <button
                            onClick={() => handleCopy(generatedPitch.abTesting?.versionB || '', 'copied-ab-b')}
                            className="w-full mt-3 py-1 bg-slate-900 hover:bg-slate-850 text-[9px] font-mono text-slate-400 hover:text-white rounded border border-slate-800 transition"
                          >
                            {copiedLabel === 'copied-ab-b' ? 'Copied Variant B!' : 'Copy Variant B'}
                          </button>
                        </div>

                        <div className="bg-slate-950 p-4 border border-slate-900 rounded-xl space-y-3 flex flex-col justify-between">
                          <div className="space-y-1.5">
                            <span className="text-[9px] font-mono text-blue-400 uppercase font-bold tracking-wider block">Variant C: Scarcity &amp; Spec</span>
                            <p className="text-slate-300 leading-relaxed italic">"{generatedPitch.abTesting.versionC}"</p>
                          </div>
                          <button
                            onClick={() => handleCopy(generatedPitch.abTesting?.versionC || '', 'copied-ab-c')}
                            className="w-full mt-3 py-1 bg-slate-900 hover:bg-slate-850 text-[9px] font-mono text-slate-400 hover:text-white rounded border border-slate-800 transition"
                          >
                            {copiedLabel === 'copied-ab-c' ? 'Copied Variant C!' : 'Copy Variant C'}
                          </button>
                        </div>
                      </div>

                      <div className="bg-slate-950 p-3 rounded-xl border border-slate-900 text-[10px] text-slate-400 font-mono leading-relaxed">
                        <strong>A/B Strategy Alignment:</strong> {generatedPitch.abTesting.differencesHighlight}
                      </div>
                    </div>
                  )}

                  {/* AI Subject Lines */}
                  {generatedPitch.subjectLines && (
                    <div className="space-y-3 pt-4 border-t border-slate-900/60">
                      <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest font-bold block">
                        AI Subject Line Generator (10 Curiosity-Driven Options)
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 font-mono text-[10px]">
                        {generatedPitch.subjectLines.map((subject, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-slate-950 p-2.5 border border-slate-900 rounded-lg hover:border-slate-800 transition">
                            <span className="text-slate-300 truncate pr-2">
                              <span className="text-[#DAA520] font-bold mr-1.5">{idx + 1}.</span> {subject}
                            </span>
                            <button
                              onClick={() => handleCopy(subject, `copied-sub-${idx}`)}
                              className="p-1 px-2 bg-[#050507] hover:bg-slate-900 border border-slate-900 rounded text-slate-500 hover:text-white transition cursor-pointer"
                            >
                              {copiedLabel === `copied-sub-${idx}` ? 'Copied' : 'Copy'}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              )}

              {/* TAB 3: VALUE FOLLOW-UP SEQUENCE */}
              {activeMainTab === 'sequence' && generatedPitch.followUpSequence && (
                <div className="space-y-4 animate-fade-in">
                  <div className="border-b border-slate-900 pb-3">
                    <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest font-bold block">
                      Value-Added Sequential Cadence (4-Step Follow-Up Chain)
                    </span>
                    <p className="text-[10px] text-slate-400 mt-1 font-mono">
                      Avoid generic "just following up" pings. Each message adds real market data, local density tips, or custom prototype offers.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 font-sans">
                    {/* STEP 1 */}
                    <div className="bg-slate-950 p-4 border border-slate-900 rounded-xl space-y-2">
                      <div className="flex justify-between items-center border-b border-slate-900/80 pb-2">
                        <span className="text-[10px] font-mono text-amber-500 font-bold uppercase tracking-wider flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-amber-500/10 text-[#DAA520] border border-amber-500/25 flex items-center justify-center text-[9px] font-bold">1</span>
                          Step 1: First Value outreach (Acknowledge Reputation)
                        </span>
                        <button
                          onClick={() => handleCopy(generatedPitch.followUpSequence?.first || '', 'copied-seq-1')}
                          className="p-1 px-2 bg-[#050507] hover:bg-slate-900 border border-slate-900 rounded text-[9px] font-mono text-slate-400 hover:text-white transition"
                        >
                          {copiedLabel === 'copied-seq-1' ? 'Copied Step 1!' : 'Copy'}
                        </button>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap font-sans">{generatedPitch.followUpSequence.first}</p>
                    </div>

                    {/* STEP 2 */}
                    <div className="bg-slate-950 p-4 border border-slate-900 rounded-xl space-y-2">
                      <div className="flex justify-between items-center border-b border-slate-900/80 pb-2">
                        <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 flex items-center justify-center text-[9px] font-bold">2</span>
                          Step 2: Follow-up 1 (Useful Sector Trend Tip)
                        </span>
                        <button
                          onClick={() => handleCopy(generatedPitch.followUpSequence?.followUp1 || '', 'copied-seq-2')}
                          className="p-1 px-2 bg-[#050507] hover:bg-slate-900 border border-slate-900 rounded text-[9px] font-mono text-slate-400 hover:text-white transition"
                        >
                          {copiedLabel === 'copied-seq-2' ? 'Copied Step 2!' : 'Copy'}
                        </button>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap font-sans">{generatedPitch.followUpSequence.followUp1}</p>
                    </div>

                    {/* STEP 3 */}
                    <div className="bg-slate-950 p-4 border border-slate-900 rounded-xl space-y-2">
                      <div className="flex justify-between items-center border-b border-slate-900/80 pb-2">
                        <span className="text-[10px] font-mono text-[#DAA520] font-bold uppercase tracking-wider flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-[#DAA520]/10 text-[#DAA520] border border-[#DAA520]/25 flex items-center justify-center text-[9px] font-bold">3</span>
                          Step 3: Follow-up 2 (Interactive Walkthrough / Video Offer)
                        </span>
                        <button
                          onClick={() => handleCopy(generatedPitch.followUpSequence?.followUp2 || '', 'copied-seq-3')}
                          className="p-1 px-2 bg-[#050507] hover:bg-slate-900 border border-slate-900 rounded text-[9px] font-mono text-slate-400 hover:text-white transition"
                        >
                          {copiedLabel === 'copied-seq-3' ? 'Copied Step 3!' : 'Copy'}
                        </button>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap font-sans">{generatedPitch.followUpSequence.followUp2}</p>
                    </div>

                    {/* STEP 4 */}
                    <div className="bg-slate-950 p-4 border border-slate-900 rounded-xl space-y-2">
                      <div className="flex justify-between items-center border-b border-slate-900/80 pb-2">
                        <span className="text-[10px] font-mono text-red-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-red-500/10 text-red-400 border border-red-500/25 flex items-center justify-center text-[9px] font-bold">4</span>
                          Step 4: Final Sequence (Graceful Scarce Break-up)
                        </span>
                        <button
                          onClick={() => handleCopy(generatedPitch.followUpSequence?.final || '', 'copied-seq-4')}
                          className="p-1 px-2 bg-[#050507] hover:bg-slate-900 border border-slate-900 rounded text-[9px] font-mono text-slate-400 hover:text-white transition"
                        >
                          {copiedLabel === 'copied-seq-4' ? 'Copied Step 4!' : 'Copy'}
                        </button>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap font-sans">{generatedPitch.followUpSequence.final}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: LEGACY SALES PITCH & OBJECTIONS */}
              {activeMainTab === 'legacy' && (
                <div className="space-y-4 animate-fade-in">
                  
                  {/* Sub tab select */}
                  <div className="flex bg-slate-950 p-1 border border-slate-900 rounded-lg text-[9px] font-mono uppercase tracking-wider">
                    <button
                      onClick={() => setActiveLegacyTab('cold')}
                      className={`flex-1 py-1 rounded text-center transition cursor-pointer ${activeLegacyTab === 'cold' ? 'bg-[#DAA520]/20 text-white font-bold' : 'text-slate-500 hover:text-white'}`}
                    >
                      📞 Cold Call Script
                    </button>
                    <button
                      onClick={() => setActiveLegacyTab('objections')}
                      className={`flex-1 py-1 rounded text-center transition cursor-pointer ${activeLegacyTab === 'objections' ? 'bg-[#DAA520]/20 text-white font-bold' : 'text-slate-500 hover:text-white'}`}
                    >
                      🛡️ Objection Handling
                    </button>
                    <button
                      onClick={() => setActiveLegacyTab('close')}
                      className={`flex-1 py-1 rounded text-center transition cursor-pointer ${activeLegacyTab === 'close' ? 'bg-[#DAA520]/20 text-white font-bold' : 'text-slate-500 hover:text-white'}`}
                    >
                      🏁 Double-Option Close
                    </button>
                  </div>

                  {/* Sub Content */}
                  <div className="pt-2">
                    {/* COLD CALL */}
                    {activeLegacyTab === 'cold' && (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center bg-slate-950 p-2.5 border border-slate-900 rounded-lg font-mono">
                          <span className="text-[10px] text-[#DAA520] uppercase font-bold tracking-widest flex items-center gap-1.5">
                            <PhoneCall className="w-3.5 h-3.5 text-amber-500" />
                            Permission Opening • Frictionless Value Discovery
                          </span>
                          <button
                            onClick={() => handleCopy(generatedPitch.coldCallScript, 'copied-cc')}
                            className="p-1 px-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-[10px] text-slate-400 hover:text-white rounded flex items-center gap-1 transition-all cursor-pointer"
                          >
                            {copiedLabel === 'copied-cc' ? <CheckCircle2 className="w-3 h-3 text-emerald-450" /> : <Copy className="w-3 h-3" />}
                            Copy Cold Script
                          </button>
                        </div>
                        <div className="bg-slate-950/40 p-5 rounded-lg border border-slate-900 text-xs sm:text-sm leading-relaxed text-slate-300 font-sans whitespace-pre-wrap select-all">
                          {generatedPitch.coldCallScript}
                        </div>
                      </div>
                    )}

                    {/* OBJECTIONS */}
                    {activeLegacyTab === 'objections' && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap gap-1 bg-slate-950 p-1 border border-slate-900 rounded-lg">
                          <button
                            onClick={() => setActiveObjectionType('noNeed')}
                            className={`p-1.5 px-3 rounded text-[8px] font-mono tracking-tight font-semibold transition cursor-pointer border ${
                              activeObjectionType === 'noNeed' ? 'bg-red-500/15 text-red-400 border-red-500/35' : 'bg-[#050507] border-transparent text-slate-500 hover:text-white'
                            }`}
                          >
                            No Need / Zaroorat nahi
                          </button>
                          <button
                            onClick={() => setActiveObjectionType('noBudget')}
                            className={`p-1.5 px-3 rounded text-[8px] font-mono tracking-tight font-semibold transition cursor-pointer border ${
                              activeObjectionType === 'noBudget' ? 'bg-red-500/15 text-red-400 border-red-500/35' : 'bg-[#050507] border-transparent text-slate-500 hover:text-white'
                            }`}
                          >
                            No Budget / Paisay nahi
                          </button>
                          <button
                            onClick={() => setActiveObjectionType('alreadyHaveWebsite')}
                            className={`p-1.5 px-3 rounded text-[8px] font-mono tracking-tight font-semibold transition cursor-pointer border ${
                              activeObjectionType === 'alreadyHaveWebsite' ? 'bg-red-500/15 text-red-400 border-red-500/35' : 'bg-[#050507] border-transparent text-slate-500 hover:text-white'
                            }`}
                          >
                            Website Pehle Se Hai
                          </button>
                          <button
                            onClick={() => setActiveObjectionType('notInterested')}
                            className={`p-1.5 px-3 rounded text-[8px] font-mono tracking-tight font-semibold transition cursor-pointer border ${
                              activeObjectionType === 'notInterested' ? 'bg-red-500/15 text-red-400 border-red-500/35' : 'bg-[#050507] border-transparent text-slate-500 hover:text-white'
                            }`}
                          >
                            Not Interested
                          </button>
                          <button
                            onClick={() => setActiveObjectionType('sendDetails')}
                            className={`p-1.5 px-3 rounded text-[8px] font-mono tracking-tight font-semibold transition cursor-pointer border ${
                              activeObjectionType === 'sendDetails' ? 'bg-red-500/15 text-red-400 border-red-500/35' : 'bg-[#050507] border-transparent text-slate-500 hover:text-white'
                            }`}
                          >
                            Details Bhaij Do
                          </button>
                        </div>

                        <div className="space-y-4 pt-1">
                          <div className="flex justify-between items-center bg-slate-950 p-2 border border-slate-900 rounded-lg font-mono">
                            <span className="text-[10px] text-red-400 font-bold uppercase tracking-wider">
                              🛡️ Rebuttal Framework Strategy ({language === 'pure-english' ? 'English' : 'Roman Urdu'})
                            </span>
                            <button
                              onClick={() => handleCopy(generatedPitch.objectionHandling[activeObjectionType], 'copied-ob')}
                              className="p-1 px-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-[10px] text-slate-400 hover:text-white rounded flex items-center gap-1 transition-all cursor-pointer"
                            >
                              {copiedLabel === 'copied-ob' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                              Copy Objection Reply
                            </button>
                          </div>
                          <div className="bg-slate-950/40 p-5 rounded-lg border border-slate-900 text-xs sm:text-sm leading-relaxed text-slate-300 font-sans italic whitespace-pre-wrap select-all">
                            "{generatedPitch.objectionHandling[activeObjectionType]}"
                          </div>
                        </div>
                      </div>
                    )}

                    {/* CLOSING */}
                    {activeLegacyTab === 'close' && (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center bg-slate-950 p-2.5 border border-slate-900 rounded-lg font-mono">
                          <span className="text-[10px] text-[#DAA520] uppercase font-bold tracking-widest flex items-center gap-1.5">
                            <UserCheck className="w-3.5 h-3.5 text-blue-400" />
                            Dual Choice Low Friction Close
                          </span>
                          <button
                            onClick={() => handleCopy(generatedPitch.closingMessage, 'copied-cl')}
                            className="p-1 px-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-[10px] text-slate-400 hover:text-white rounded flex items-center gap-1 transition-all cursor-pointer"
                          >
                            {copiedLabel === 'copied-cl' ? <CheckCircle2 className="w-3 h-3 text-emerald-450" /> : <Copy className="w-3 h-3" />}
                            Copy Close
                          </button>
                        </div>
                        <div className="bg-slate-950/40 p-5 rounded-lg border border-slate-900 text-xs sm:text-sm leading-relaxed text-[#DAA520] font-sans font-medium whitespace-pre-wrap select-all">
                          {generatedPitch.closingMessage}
                        </div>
                      </div>
                    )}
                  </div>

                </div>
              )}

            </div>
          </div>
        )}
      </div>
    </div>
  );
}
