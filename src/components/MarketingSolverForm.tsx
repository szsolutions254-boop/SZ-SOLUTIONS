import React, { useState } from 'react';
import { 
  Building, Target, Flame, ArrowRight, Sparkles, HelpCircle, AlertCircle, 
  ChevronRight, ChevronLeft, Globe, DollarSign, Users, Award, ShieldAlert
} from 'lucide-react';
import { BusinessInfo, TargetAudience, Goals, MarketingStatus } from './MarketingSolverTypes';

interface MarketingSolverFormProps {
  onSubmit: (data: {
    business_info: BusinessInfo;
    target_audience: TargetAudience;
    goals: Goals;
    marketing_status: MarketingStatus;
  }) => void;
  isLoading: boolean;
}

const INITIAL_BUSINESS_INFO: BusinessInfo = {
  name: '',
  url: '',
  type: 'Service-Based B2B',
  industry: '',
  country: 'United States',
  city: '',
  targetServiceArea: '',
  businessStage: 'growing',
  teamSize: '1-5 employees',
  monthlyBudget: '$1,500',
  currentRevenueRange: '$10k - $50k / month',
  mainOffer: '',
  priceRange: '$3,000',
  competitiveAdvantage: '',
  competitors: '',
  currentChannels: '',
  websiteStatus: 'Active, but low conversion',
  socialMediaLinks: '',
  crmSystem: 'Spreadsheets'
};

const INITIAL_TARGET_AUDIENCE: TargetAudience = {
  idealCustomerType: '',
  customerLocation: '',
  ageRange: '25-54',
  incomeLevel: 'Middle to High Income',
  painPoints: '',
  desiredOutcome: '',
  objections: 'Price concern, trust, delay decision',
  triggers: 'Direct referral or organic search',
  decisionMakerRole: 'CEO / Business Owner',
  preferredChannel: 'Email / WhatsApp'
};

const INITIAL_GOALS: Goals = {
  mainGoal: '',
  secondaryGoal: '',
  targetLeads: '25',
  targetMeetings: '10',
  targetSales: '4',
  targetRevenueGoal: '$12,000',
  timeline: '90 days',
  priorityLevel: 'High',
  biggestProblem: ''
};

const INITIAL_MARKETING_STATUS: MarketingStatus = {
  currentLeadSources: '',
  conversionRate: '2%',
  websiteTraffic: '500 visits / month',
  socialMediaActivity: 'Inactive / low posting',
  adSpend: '$500 / month',
  emailListSize: '150 subscribers',
  outreachVolume: '0 / day',
  salesProcess: 'Direct manual phone call / consultation',
  marketingProblems: '',
  alreadyTried: '',
  whatFailed: ''
};

export default function MarketingSolverForm({ onSubmit, isLoading }: MarketingSolverFormProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [businessInfo, setBusinessInfo] = useState<BusinessInfo>(INITIAL_BUSINESS_INFO);
  const [targetAudience, setTargetAudience] = useState<TargetAudience>(INITIAL_TARGET_AUDIENCE);
  const [goals, setGoals] = useState<Goals>(INITIAL_GOALS);
  const [marketingStatus, setMarketingStatus] = useState<MarketingStatus>(INITIAL_MARKETING_STATUS);
  const [error, setError] = useState<string | null>(null);

  // Auto-fill template helper for quick testing and professional demonstration
  const handleAutoFill = () => {
    setBusinessInfo({
      name: 'Bright Smile Dental Clinic',
      url: 'https://brightsmiledental.demo',
      type: 'Local Retail Medical',
      industry: 'Dentistry and Cosmetic Oral Care',
      country: 'United States',
      city: 'Chicago',
      targetServiceArea: '15km Radius Downtown Chicago',
      businessStage: 'growing',
      teamSize: '6-15 employees',
      monthlyBudget: '$2,500',
      currentRevenueRange: '$45,000 / month',
      mainOffer: 'Invisalign & Teeth Whitening packages',
      priceRange: '$3,500 - $5,500',
      competitiveAdvantage: '3D rapid visualization dental modeling in under 5 minutes',
      competitors: 'Apex Dental, Chicago Smile Care',
      currentChannels: 'Local Google Map Search, organic referrals',
      websiteStatus: 'Slow responsive load, has a broken standard template booking calendar',
      socialMediaLinks: 'Facebook page inactive since 2024',
      crmSystem: 'DentalDesk / Excel sheets'
    });

    setTargetAudience({
      idealCustomerType: 'Professionals wanting rapid premium cosmetic tooth correction',
      customerLocation: 'Chicago Metro Area',
      ageRange: '24-45',
      incomeLevel: 'Household income > $85,000',
      painPoints: 'Fear of long clinical metal braces, busy schedules requiring rapid appointments, unclear pricing',
      desiredOutcome: 'Perfect confident smile in under 6 months without visible metal braces',
      objections: 'Insurance coverage doubts, high upfront cash cost, painful treatment myths',
      triggers: 'Upcoming weddings, graduation events, career promotions',
      decisionMakerRole: 'Patient / Self-funded consumer',
      preferredChannel: 'WhatsApp / Instant text reminders'
    });

    setGoals({
      mainGoal: 'Acquire 15 new high-ticket cosmetic patients per month',
      secondaryGoal: 'Deploy modern automated WhatsApp appointment scheduler to capture after-hours website hits',
      targetLeads: '40',
      targetMeetings: '20',
      targetSales: '15',
      targetRevenueGoal: '$60,000',
      timeline: '60 days',
      priorityLevel: 'Critical',
      biggestProblem: 'Website has a high bounce rate and visitor phone call volume is declining'
    });

    setMarketingStatus({
      currentLeadSources: 'Word of mouth and standard Google Maps searches',
      conversionRate: '1.2%',
      websiteTraffic: '800 visits / month',
      socialMediaActivity: 'Occasional aesthetic post (once a month)',
      adSpend: '$400 / month on Google Ads',
      emailListSize: '300 patients (unused / un-segmented)',
      outreachVolume: '0 / day',
      salesProcess: 'Front desk receptionist answers phone calls; no follow-up if patient bounces on price',
      marketingProblems: 'No follow-up on missed calls, slow website, no social validation proof',
      alreadyTried: 'Local newspaper ads and random Meta post boosts',
      whatFailed: 'Paid Meta boosts failed because of generic creative copy and no clear booking flow'
    });

    setError(null);
  };

  const handleNext = () => {
    if (step === 1 && !businessInfo.name.trim()) {
      setError("Business Name is a required field.");
      return;
    }
    setError(null);
    setStep((prev) => (prev + 1) as any);
  };

  const handlePrev = () => {
    setError(null);
    setStep((prev) => (prev - 1) as any);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessInfo.name.trim()) {
      setError("Business Name is a required field.");
      setStep(1);
      return;
    }
    onSubmit({
      business_info: businessInfo,
      target_audience: targetAudience,
      goals,
      marketing_status: marketingStatus
    });
  };

  return (
    <div className="bg-[#050505] border border-white/5 rounded-2xl p-6 sm:p-8 space-y-8 shadow-[0_0_50px_rgba(0,0,0,0.8)]">
      
      {/* Step Progress Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-white/5">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#DAA520]">
            Step {step} of 4: {
              step === 1 ? 'Business Foundation' :
              step === 2 ? 'Target Audience Persona' :
              step === 3 ? 'Performance Goals' : 'Current Marketing Footprint'
            }
          </span>
          <h3 className="text-lg font-light text-white tracking-wider uppercase mt-1">
            Build Your <span className="font-bold text-[#DAA520]">Strategy Matrix</span>
          </h3>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAutoFill}
            className="px-3 py-1.5 rounded bg-[#DAA520]/10 border border-[#DAA520]/30 text-[10px] font-mono text-[#DAA520] hover:bg-[#DAA520]/20 transition cursor-pointer"
            id="btn-autofill-solver-form"
          >
            ⚡ Auto-Fill High Fidelity Case Study
          </button>
        </div>
      </div>

      {/* Progress Bar Indicator */}
      <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
        <div 
          className="bg-gradient-to-r from-[#B8860B] to-[#DAA520] h-full transition-all duration-300"
          style={{ width: `${(step / 4) * 100}%` }}
        />
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-950/20 border border-red-900/40 text-red-400 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* STEP 1: BUSINESS INFORMATION */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-in" id="step-business-info">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="space-y-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Business Name *
                </label>
                <div className="relative">
                  <Building className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={businessInfo.name}
                    onChange={(e) => setBusinessInfo({ ...businessInfo, name: e.target.value })}
                    placeholder="e.g. Bright Smile Dental Clinic"
                    className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg pl-10 pr-3 py-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                    id="solver-form-name"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Website URL (Optional)
                </label>
                <div className="relative">
                  <Globe className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
                  <input
                    type="url"
                    value={businessInfo.url}
                    onChange={(e) => setBusinessInfo({ ...businessInfo, url: e.target.value })}
                    placeholder="https://example.com"
                    className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg pl-10 pr-3 py-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Business Type
                </label>
                <select
                  value={businessInfo.type}
                  onChange={(e) => setBusinessInfo({ ...businessInfo, type: e.target.value })}
                  className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-[#DAA520] transition"
                >
                  <option value="Local Retail Medical">Local Retail Medical</option>
                  <option value="Service-Based B2B">Service-Based B2B</option>
                  <option value="E-Commerce Consumer">E-Commerce Consumer</option>
                  <option value="SaaS / Software Product">SaaS / Software Product</option>
                  <option value="Agency / Professional Services">Agency / Professional Services</option>
                  <option value="Home Services / Contracting">Home Services / Contracting</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Industry / Niche
                </label>
                <input
                  type="text"
                  value={businessInfo.industry}
                  onChange={(e) => setBusinessInfo({ ...businessInfo, industry: e.target.value })}
                  placeholder="e.g. Dentistry, Fitness, Legal, SaaS"
                  className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                    Country
                  </label>
                  <input
                    type="text"
                    value={businessInfo.country}
                    onChange={(e) => setBusinessInfo({ ...businessInfo, country: e.target.value })}
                    className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                    City
                  </label>
                  <input
                    type="text"
                    value={businessInfo.city}
                    onChange={(e) => setBusinessInfo({ ...businessInfo, city: e.target.value })}
                    placeholder="e.g. Chicago"
                    className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Target Service Area
                </label>
                <input
                  type="text"
                  value={businessInfo.targetServiceArea}
                  onChange={(e) => setBusinessInfo({ ...businessInfo, targetServiceArea: e.target.value })}
                  placeholder="e.g. 15km Radius, Statewide, National"
                  className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Business Stage
                </label>
                <select
                  value={businessInfo.businessStage}
                  onChange={(e) => setBusinessInfo({ ...businessInfo, businessStage: e.target.value as any })}
                  className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-[#DAA520] transition"
                >
                  <option value="new">New (Launch Phase)</option>
                  <option value="growing">Growing / Scaling</option>
                  <option value="established">Established / Steady</option>
                  <option value="struggling">Struggling / Needs Pivot</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Monthly Marketing Budget Range
                </label>
                <input
                  type="text"
                  value={businessInfo.monthlyBudget}
                  onChange={(e) => setBusinessInfo({ ...businessInfo, monthlyBudget: e.target.value })}
                  placeholder="e.g. $1,500 / month"
                  className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-[#DAA520] transition"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Main Service / Offer & Price
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={businessInfo.mainOffer}
                    onChange={(e) => setBusinessInfo({ ...businessInfo, mainOffer: e.target.value })}
                    placeholder="e.g. Invisalign Treatment"
                    className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                  />
                  <input
                    type="text"
                    value={businessInfo.priceRange}
                    onChange={(e) => setBusinessInfo({ ...businessInfo, priceRange: e.target.value })}
                    placeholder="e.g. $4,000 package"
                    className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                  />
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Main Competitive Advantage
                </label>
                <textarea
                  rows={2}
                  value={businessInfo.competitiveAdvantage}
                  onChange={(e) => setBusinessInfo({ ...businessInfo, competitiveAdvantage: e.target.value })}
                  placeholder="What makes your offer unbeatable? e.g. 5-min dental 3D previews, same-day scheduling..."
                  className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                />
              </div>

            </div>
          </div>
        )}

        {/* STEP 2: TARGET AUDIENCE */}
        {step === 2 && (
          <div className="space-y-6 animate-fade-in" id="step-target-audience">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="space-y-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Ideal Customer Description
                </label>
                <input
                  type="text"
                  value={targetAudience.idealCustomerType}
                  onChange={(e) => setTargetAudience({ ...targetAudience, idealCustomerType: e.target.value })}
                  placeholder="e.g. Busy young professionals in dental cosmetic needs"
                  className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Customer Location
                </label>
                <input
                  type="text"
                  value={targetAudience.customerLocation}
                  onChange={(e) => setTargetAudience({ ...targetAudience, customerLocation: e.target.value })}
                  placeholder="e.g. Within 15 miles of downtown Chicago"
                  className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                    Age Range
                  </label>
                  <input
                    type="text"
                    value={targetAudience.ageRange}
                    onChange={(e) => setTargetAudience({ ...targetAudience, ageRange: e.target.value })}
                    className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                    Income / Budget Bracket
                  </label>
                  <input
                    type="text"
                    value={targetAudience.incomeLevel}
                    onChange={(e) => setTargetAudience({ ...targetAudience, incomeLevel: e.target.value })}
                    placeholder="e.g. Upper Middle Class"
                    className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Preferred Communication Channel
                </label>
                <input
                  type="text"
                  value={targetAudience.preferredChannel}
                  onChange={(e) => setTargetAudience({ ...targetAudience, preferredChannel: e.target.value })}
                  placeholder="e.g. WhatsApp / Direct SMS / Phone Call"
                  className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Customer Core Pain Points & Struggles
                </label>
                <textarea
                  rows={3}
                  value={targetAudience.painPoints}
                  onChange={(e) => setTargetAudience({ ...targetAudience, painPoints: e.target.value })}
                  placeholder="What is stopping them or keeping them up at night? e.g. Lack of visual confidence, fear of brace pain, dentist trust..."
                  className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Main Objections & Purchasing Hesitations
                </label>
                <textarea
                  rows={2}
                  value={targetAudience.objections}
                  onChange={(e) => setTargetAudience({ ...targetAudience, objections: e.target.value })}
                  placeholder="Why would they decline your service? e.g. Cash expense, lack of social evidence, insurance barriers..."
                  className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                />
              </div>

            </div>
          </div>
        )}

        {/* STEP 3: GOALS */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in" id="step-performance-goals">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="space-y-2 md:col-span-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Primary Strategic Goal
                </label>
                <input
                  type="text"
                  value={goals.mainGoal}
                  onChange={(e) => setGoals({ ...goals, mainGoal: e.target.value })}
                  placeholder="e.g. Scale Invisalign patient acquisitions to 15 appointments per month"
                  className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Biggest Immediate Business Problem / Bottleneck
                </label>
                <textarea
                  rows={2}
                  value={goals.biggestProblem}
                  onChange={(e) => setGoals({ ...goals, biggestProblem: e.target.value })}
                  placeholder="What is the #1 block to scaling? e.g. Web visitors bounce; manual dial-out is slow and un-automated..."
                  className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                />
              </div>

              <div className="grid grid-cols-3 gap-4 md:col-span-2">
                <div className="space-y-2">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                    Target Leads / mo
                  </label>
                  <input
                    type="number"
                    value={goals.targetLeads}
                    onChange={(e) => setGoals({ ...goals, targetLeads: e.target.value })}
                    className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-[#DAA520] transition"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                    Target Meetings / mo
                  </label>
                  <input
                    type="number"
                    value={goals.targetMeetings}
                    onChange={(e) => setGoals({ ...goals, targetMeetings: e.target.value })}
                    className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-[#DAA520] transition"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                    Target Sales / mo
                  </label>
                  <input
                    type="number"
                    value={goals.targetSales}
                    onChange={(e) => setGoals({ ...goals, targetSales: e.target.value })}
                    className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-[#DAA520] transition"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Target Monthly Revenue Goal
                </label>
                <input
                  type="text"
                  value={goals.targetRevenueGoal}
                  onChange={(e) => setGoals({ ...goals, targetRevenueGoal: e.target.value })}
                  placeholder="e.g. $60,000 / month"
                  className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-[#DAA520] transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                    Campaign Timeline
                  </label>
                  <input
                    type="text"
                    value={goals.timeline}
                    onChange={(e) => setGoals({ ...goals, timeline: e.target.value })}
                    placeholder="e.g. 60 days"
                    className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-[#DAA520] transition"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                    Workspace Priority
                  </label>
                  <select
                    value={goals.priorityLevel}
                    onChange={(e) => setGoals({ ...goals, priorityLevel: e.target.value as any })}
                    className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-[#DAA520] transition"
                  >
                    <option value="Critical">Critical (ASAP)</option>
                    <option value="High">High Priority</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* STEP 4: MARKETING STATUS */}
        {step === 4 && (
          <div className="space-y-6 animate-fade-in" id="step-marketing-status">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="space-y-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Current Top Lead Channels
                </label>
                <input
                  type="text"
                  value={marketingStatus.currentLeadSources}
                  onChange={(e) => setMarketingStatus({ ...marketingStatus, currentLeadSources: e.target.value })}
                  placeholder="e.g. Referral word-of-mouth, organic map listing"
                  className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                    Current Website Conversion Rate (%)
                  </label>
                  <input
                    type="text"
                    value={marketingStatus.conversionRate}
                    onChange={(e) => setMarketingStatus({ ...marketingStatus, conversionRate: e.target.value })}
                    placeholder="e.g. 1.5%"
                    className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-[#DAA520] transition"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                    Monthly Website Traffic
                  </label>
                  <input
                    type="text"
                    value={marketingStatus.websiteTraffic}
                    onChange={(e) => setMarketingStatus({ ...marketingStatus, websiteTraffic: e.target.value })}
                    placeholder="e.g. 800 views / mo"
                    className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-[#DAA520] transition"
                  />
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  What Marketing Initiatives Have Already Been Tried?
                </label>
                <textarea
                  rows={2}
                  value={marketingStatus.alreadyTried}
                  onChange={(e) => setMarketingStatus({ ...marketingStatus, alreadyTried: e.target.value })}
                  placeholder="e.g. Boosted random posts on Facebook, hired generic local newspaper ad slot..."
                  className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  What Failed & Why (If known)?
                </label>
                <textarea
                  rows={2}
                  value={marketingStatus.whatFailed}
                  onChange={(e) => setMarketingStatus({ ...marketingStatus, whatFailed: e.target.value })}
                  placeholder="e.g. Boosted posts spent $400 with 0 calls because there was no scheduler or direct booking funnel."
                  className="w-full bg-[#0E0E0E] border border-white/10 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#DAA520] transition"
                />
              </div>

            </div>
          </div>
        )}

        {/* Form Action Controls */}
        <div className="flex justify-between items-center pt-6 border-t border-white/5">
          {step > 1 ? (
            <button
              type="button"
              onClick={handlePrev}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg flex items-center gap-1.5 text-xs font-mono border border-white/10 cursor-pointer transition"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-5 py-2.5 bg-gradient-to-r from-[#B8860B] to-[#DAA520] text-black font-mono font-bold hover:from-[#DAA520] hover:to-[#FFD700] rounded-lg flex items-center gap-1.5 text-xs tracking-wider cursor-pointer transition shadow-[0_4px_12px_rgba(218,165,32,0.15)]"
            >
              Next Step <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-3 bg-gradient-to-r from-[#B8860B] to-[#DAA520] text-black font-mono font-bold hover:from-[#DAA520] hover:to-[#FFD700] rounded-lg flex items-center gap-2 text-xs tracking-widest uppercase cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_20px_rgba(218,165,32,0.2)]"
              id="btn-solver-submit-full"
            >
              {isLoading ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  Processing J.A.R.V.I.S. Solver Engine...
                </>
              ) : (
                <>
                  <Flame className="w-4 h-4 animate-pulse" />
                  Generate Dynamic Strategy Matrix
                </>
              )}
            </button>
          )}
        </div>

      </form>
    </div>
  );
}
