import React, { useState } from 'react';
import { Calculator, ArrowUpRight, TrendingDown, DollarSign, Coins, Sparkles, Check } from 'lucide-react';

interface JarvisROISimulatorProps {
  onInjectToPitch: (statText: string) => void;
  category?: string;
  className?: string;
}

export default function JarvisROISimulator({
  onInjectToPitch,
  category = 'Dentists',
  className = ''
}: JarvisROISimulatorProps) {
  const [currency, setCurrency] = useState<'PKR' | 'USD'>('PKR');
  const [monthlyTraffic, setMonthlyTraffic] = useState<number>(1200);
  const [avgOrderVal, setAvgOrderVal] = useState<number>(currency === 'PKR' ? 4500 : 150);
  const [currentConvRate, setCurrentConvRate] = useState<number>(1.0);
  const [targetConvRate, setTargetConvRate] = useState<number>(3.2);
  const [injected, setInjected] = useState(false);

  // Computed financial leak
  const currentOrders = monthlyTraffic * (currentConvRate / 100);
  const targetOrders = monthlyTraffic * (targetConvRate / 100);
  const lostOrdersPerMonth = Math.max(0, targetOrders - currentOrders);
  const monthlyRevenueDeficit = lostOrdersPerMonth * avgOrderVal;
  const annualRevenueDeficit = monthlyRevenueDeficit * 12;
  const redesignCost = currency === 'PKR' ? 150000 : 1200;
  const paybackWeeks = monthlyRevenueDeficit > 0 ? (redesignCost / (monthlyRevenueDeficit / 4.33)).toFixed(1) : '0';

  const symbol = currency === 'PKR' ? 'Rs. ' : '$';

  const handleInject = () => {
    const formattedText = `\n\n📊 *B2B Financial Loss Leak Audit:* Based on ~${monthlyTraffic.toLocaleString()} estimated monthly local searches and a low ${currentConvRate}% mobile conversion baseline, your business is forfeiting *${Math.round(lostOrdersPerMonth)} high-intent clients* every month. This gap represents an estimated monthly revenue leak of *${symbol}${Math.round(monthlyRevenueDeficit).toLocaleString()}*. Our high-speed conversion prototype recovers this revenue loss within ${paybackWeeks} weeks.`;
    
    onInjectToPitch(formattedText);
    setInjected(true);
    setTimeout(() => setInjected(false), 2500);
  };

  return (
    <div className={`bg-[#050712]/90 border border-amber-500/25 rounded-2xl p-4 sm:p-5 space-y-4 shadow-[0_0_20px_rgba(245,158,11,0.08)] backdrop-blur-md ${className}`}>
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30">
            <Calculator className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <h3 className="text-xs font-mono font-black tracking-widest text-amber-400 uppercase">
              B2B REVENUE & LOSS LEAKAGE SIMULATOR
            </h3>
            <p className="text-[9px] text-slate-400 font-mono">
              COMPUTE UNCAPTURED CLIENT MARGINS FOR {category.toUpperCase()}
            </p>
          </div>
        </div>

        {/* Currency Switcher */}
        <div className="flex bg-black/60 rounded-lg p-1 border border-amber-500/30 text-[9px] font-mono font-bold self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setCurrency('PKR');
              setAvgOrderVal(4500);
            }}
            className={`px-2.5 py-1 rounded transition ${currency === 'PKR' ? 'bg-amber-500 text-black shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            PKR (Rs.)
          </button>
          <button
            type="button"
            onClick={() => {
              setCurrency('USD');
              setAvgOrderVal(150);
            }}
            className={`px-2.5 py-1 rounded transition ${currency === 'USD' ? 'bg-amber-500 text-black shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            USD ($)
          </button>
        </div>
      </div>

      {/* Sliders Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono select-none">
        {/* Monthly Search Traffic */}
        <div className="space-y-1.5 bg-black/40 p-3 rounded-xl border border-white/5">
          <div className="flex justify-between items-center text-slate-300 text-[10px]">
            <span className="text-slate-400">Est. Monthly Search Traffic:</span>
            <span className="text-amber-400 font-bold text-xs">{monthlyTraffic.toLocaleString()} Visitors</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMonthlyTraffic(prev => Math.max(200, prev - 100))}
              className="px-2 py-0.5 bg-black hover:bg-slate-900 border border-amber-500/30 rounded text-[10px] text-amber-400 font-bold active:scale-95"
            >
              -100
            </button>
            <input
              type="range"
              min="200"
              max="10000"
              step="100"
              value={monthlyTraffic}
              onChange={(e) => setMonthlyTraffic(Number(e.target.value))}
              className="flex-1 accent-amber-500 h-1.5 rounded bg-slate-800"
            />
            <button
              type="button"
              onClick={() => setMonthlyTraffic(prev => Math.min(10000, prev + 100))}
              className="px-2 py-0.5 bg-black hover:bg-slate-900 border border-amber-500/30 rounded text-[10px] text-amber-400 font-bold active:scale-95"
            >
              +100
            </button>
          </div>
        </div>

        {/* Average Order Value */}
        <div className="space-y-1.5 bg-black/40 p-3 rounded-xl border border-white/5">
          <div className="flex justify-between items-center text-slate-300 text-[10px]">
            <span className="text-slate-400">Average Order / Ticket Value:</span>
            <span className="text-amber-400 font-bold text-xs">{symbol}{avgOrderVal.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAvgOrderVal(prev => Math.max(currency === 'PKR' ? 500 : 10, prev - (currency === 'PKR' ? 500 : 25)))}
              className="px-2 py-0.5 bg-black hover:bg-slate-900 border border-amber-500/30 rounded text-[10px] text-amber-400 font-bold active:scale-95"
            >
              -{currency === 'PKR' ? '500' : '25'}
            </button>
            <input
              type="range"
              min={currency === 'PKR' ? "500" : "10"}
              max={currency === 'PKR' ? "30000" : "1500"}
              step={currency === 'PKR' ? "500" : "25"}
              value={avgOrderVal}
              onChange={(e) => setAvgOrderVal(Number(e.target.value))}
              className="flex-1 accent-amber-500 h-1.5 rounded bg-slate-800"
            />
            <button
              type="button"
              onClick={() => setAvgOrderVal(prev => Math.min(currency === 'PKR' ? 30000 : 1500, prev + (currency === 'PKR' ? 500 : 25)))}
              className="px-2 py-0.5 bg-black hover:bg-slate-900 border border-amber-500/30 rounded text-[10px] text-amber-400 font-bold active:scale-95"
            >
              +{currency === 'PKR' ? '500' : '25'}
            </button>
          </div>
        </div>
      </div>

      {/* Outcome Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center font-mono">
        <div className="bg-black/60 border border-amber-500/20 p-3 rounded-xl space-y-1">
          <span className="text-[8px] text-slate-400 uppercase tracking-widest block">Uncaptured Clients</span>
          <span className="text-amber-400 font-black text-sm block">
            +{Math.round(lostOrdersPerMonth)} / Month
          </span>
        </div>

        <div className="bg-black/60 border border-rose-500/30 p-3 rounded-xl space-y-1">
          <span className="text-[8px] text-slate-400 uppercase tracking-widest block">Monthly Deficit</span>
          <span className="text-rose-400 font-black text-sm block tracking-wider">
            {symbol}{Math.round(monthlyRevenueDeficit).toLocaleString()}
          </span>
        </div>

        <div className="bg-black/60 border border-red-500/40 p-3 rounded-xl space-y-1">
          <span className="text-[8px] text-slate-400 uppercase tracking-widest block">Annual Loss Leak</span>
          <span className="text-red-400 font-black text-sm block tracking-wider">
            {symbol}{Math.round(annualRevenueDeficit).toLocaleString()}
          </span>
        </div>
      </div>

      {/* Payback period callout */}
      <div className="bg-black/80 border border-amber-500/30 rounded-xl p-3 flex items-center justify-between font-mono text-[10px]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
          <span className="text-slate-300">ESTIMATED PAYBACK PERIOD ({symbol}{redesignCost.toLocaleString()} REDESIGN):</span>
        </div>
        <span className="text-amber-400 font-black text-xs uppercase animate-pulse">
          ⚡ {monthlyRevenueDeficit > 0 ? `${paybackWeeks} WEEKS` : 'INSTANT'}
        </span>
      </div>

      {/* Action Button */}
      <button
        type="button"
        onClick={handleInject}
        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-mono text-xs font-bold uppercase transition shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
      >
        {injected ? (
          <>
            <Check className="w-4 h-4 text-black" />
            Injected into Outreach Copy!
          </>
        ) : (
          <>
            <ArrowUpRight className="w-4 h-4 text-black" />
            Inject Simulated Loss Metrics into Pitch Template
          </>
        )}
      </button>
    </div>
  );
}
