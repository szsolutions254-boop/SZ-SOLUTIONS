import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal as TerminalIcon, Send, Sparkles, Check, Copy, Trash, 
  Play, RefreshCw, Layers, CheckSquare, Plus, ArrowRight, CornerDownRight 
} from 'lucide-react';

interface TerminalLine {
  id: string;
  type: 'input' | 'output' | 'system' | 'error';
  text: string;
  timestamp: string;
}

interface MarketingTerminalProps {
  analysisId?: string;
  userId: string;
  onTaskCreated: () => void;
}

export default function MarketingTerminal({ analysisId, userId, onTaskCreated }: MarketingTerminalProps) {
  const [command, setCommand] = useState('');
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>([
    {
      id: 'initial-sys-1',
      type: 'system',
      text: 'J.A.R.V.I.S. Marketing Command Console v2.01 Initialized.',
      timestamp: new Date().toLocaleTimeString()
    },
    {
      id: 'initial-sys-2',
      type: 'system',
      text: 'Type commands or click quick-run triggers below to execute marketing scripts.',
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [assumptions, setAssumptions] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll terminal to bottom on lines update
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalLines, isLoading]);

  const quickCommands = [
    "Analyze my business situation",
    "Calculate how many leads I need",
    "Build local dental outreach sequence",
    "Improve my website conversion rate",
    "Create a 30-day organic local maps SEO plan",
    "Turn active strategy into manual tasks"
  ];

  const handleCommandSubmit = async (cmdText: string) => {
    const trimmed = cmdText.trim();
    if (!trimmed) return;

    // Append command input to terminal lines
    const userLineId = `line-user-${Date.now()}`;
    setTerminalLines(prev => [...prev, {
      id: userLineId,
      type: 'input',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString()
    }]);

    setCommand('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/marketing-solver/terminal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          command: trimmed,
          analysisId,
          userId
        })
      });

      const data = await response.json();

      if (data.success) {
        setTerminalLines(prev => [...prev, {
          id: `line-out-${Date.now()}`,
          type: 'output',
          text: data.reply,
          timestamp: new Date().toLocaleTimeString()
        }]);
        setConfidence(data.confidence_score);
        setAssumptions(data.assumptions || "None detected.");
      } else {
        throw new Error(data.error || "Terminal execution failed.");
      }
    } catch (err: any) {
      setTerminalLines(prev => [...prev, {
        id: `line-err-${Date.now()}`,
        type: 'error',
        text: `Error: ${err.message}`,
        timestamp: new Date().toLocaleTimeString()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    handleCommandSubmit(command);
  };

  const handleClearTerminal = () => {
    setTerminalLines([
      {
        id: `line-sys-${Date.now()}`,
        type: 'system',
        text: 'Terminal output cleared.',
        timestamp: new Date().toLocaleTimeString()
      }
    ]);
    setConfidence(null);
    setAssumptions(null);
  };

  const handleCopyAll = () => {
    const allText = terminalLines.map(line => {
      const prefix = line.type === 'input' ? '> ' : line.type === 'error' ? '[ERROR] ' : '[SYS] ';
      return `${prefix}${line.text}`;
    }).join('\n');
    navigator.clipboard.writeText(allText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Turn current terminal output into persistent task checklist item
  const handleConvertToTask = async () => {
    if (!analysisId) return;
    
    // Grab last output message
    const lastOutput = [...terminalLines].reverse().find(l => l.type === 'output');
    if (!lastOutput) return;

    try {
      setIsLoading(true);
      const title = `Task: Implement J.A.R.V.I.S. Command Strategy`;
      const description = lastOutput.text.substring(0, 300) + "...";

      const res = await fetch('/api/marketing-solver/task/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          analysisId,
          title,
          description,
          assigned_agent: "CEO Agent"
        })
      });

      const data = await res.json();
      if (data.success) {
        setTerminalLines(prev => [...prev, {
          id: `line-sys-${Date.now()}`,
          type: 'system',
          text: '✔️ Successfully converted last response into active Action Checklist task.',
          timestamp: new Date().toLocaleTimeString()
        }]);
        onTaskCreated();
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4" id="terminal-wrapper">
      
      {/* Console actions bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-[#0C0C0C] border border-white/5 rounded-xl">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-4 h-4 text-[#DAA520]" />
          <span className="text-[10px] font-mono tracking-widest text-[#DAA520] uppercase font-bold">J.A.R.V.I.S. Command Shell</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyAll}
            className="px-2.5 py-1.5 bg-white/5 border border-white/10 rounded text-[9px] font-mono text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer flex items-center gap-1"
          >
            {copied ? <Check className="w-3 text-emerald-400" /> : <Copy className="w-3" />}
            Copy Buffer
          </button>
          <button
            onClick={handleClearTerminal}
            className="px-2.5 py-1.5 bg-white/5 border border-white/10 rounded text-[9px] font-mono text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer flex items-center gap-1"
          >
            <Trash className="w-3 text-red-400" />
            Reset Shell
          </button>
        </div>
      </div>

      {/* Actual terminal interface screen */}
      <div className="bg-black border border-white/10 rounded-xl p-5 font-mono text-xs shadow-inner h-[380px] overflow-y-auto space-y-3 scrollbar-thin">
        {terminalLines.map((line) => (
          <div key={line.id} className="space-y-1">
            <div className="flex justify-between items-center text-[9px] text-slate-700 select-none pb-0.5">
              <span>Time: {line.timestamp}</span>
              <span className="capitalize">{line.type}</span>
            </div>
            
            {line.type === 'input' && (
              <div className="flex items-start gap-1.5 text-[#DAA520]">
                <span className="text-slate-500 shrink-0">&gt;</span>
                <span className="font-bold">{line.text}</span>
              </div>
            )}

            {line.type === 'system' && (
              <div className="flex items-start gap-1.5 text-emerald-400/90 font-light text-[11px]">
                <span className="shrink-0">[SYS]</span>
                <span>{line.text}</span>
              </div>
            )}

            {line.type === 'error' && (
              <div className="flex items-start gap-1.5 text-red-400 text-[11px] font-bold">
                <span className="shrink-0">[ERR]</span>
                <span>{line.text}</span>
              </div>
            )}

            {line.type === 'output' && (
              <div className="pl-4 border-l border-white/10 text-slate-300 leading-relaxed text-[11px] whitespace-pre-line font-light">
                {line.text}
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-[#DAA520] text-[10px] animate-pulse">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>Compiling strategic calculations via J.A.R.V.I.S...</span>
          </div>
        )}

        <div ref={terminalEndRef} />
      </div>

      {/* Context feedback meta blocks */}
      {(confidence !== null || assumptions) && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-3.5 bg-[#0C0C0C] border border-white/5 rounded-xl font-mono text-xs">
            <span className="text-[9px] text-slate-500 uppercase block">COMMAND CONFIDENCE</span>
            <span className="text-sm font-bold text-[#DAA520]">{confidence}% Score</span>
          </div>

          <div className="p-3.5 bg-[#0C0C0C] border border-white/5 rounded-xl font-mono text-xs sm:col-span-2 flex justify-between items-center">
            <div>
              <span className="text-[9px] text-slate-500 uppercase block">ACTIVE ASSUMPTIONS MADE</span>
              <p className="text-[10px] text-slate-300 mt-1 truncate max-w-md">{assumptions || 'None detected.'}</p>
            </div>
            
            {analysisId && (
              <button
                onClick={handleConvertToTask}
                className="px-2 py-1 bg-[#DAA520]/10 border border-[#DAA520]/20 hover:bg-[#DAA520]/20 text-[#DAA520] rounded text-[10px] tracking-wider transition flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Convert into Tasks
              </button>
            )}
          </div>
        </div>
      )}

      {/* Terminal prompt form & input trigger box */}
      <form onSubmit={handleSubmitForm} className="flex gap-2">
        <input
          type="text"
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          disabled={isLoading}
          placeholder="Type command... e.g., Analyze my business situation"
          className="flex-1 bg-black border border-white/15 focus:border-[#DAA520] text-xs font-mono text-white placeholder-slate-600 rounded-lg p-3 focus:outline-none focus:ring-0 disabled:opacity-50"
          id="solver-terminal-input"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="px-5 bg-gradient-to-r from-[#B8860B] to-[#DAA520] hover:from-[#DAA520] hover:to-[#FFD700] text-black rounded-lg transition font-mono font-bold text-xs flex items-center gap-1 cursor-pointer disabled:opacity-50"
          id="btn-solver-terminal-submit"
        >
          <Send className="w-4 h-4" /> Run
        </button>
      </form>

      {/* Quick command buttons layout */}
      <div className="space-y-1.5 pt-2">
        <span className="text-[9px] font-mono text-slate-500 uppercase block">Quick Run Commands Trigger list</span>
        <div className="flex flex-wrap gap-2">
          {quickCommands.map((qCmd, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isLoading}
              onClick={() => handleCommandSubmit(qCmd)}
              className="px-2.5 py-1.5 bg-[#0C0C0C] border border-white/5 hover:border-white/10 text-slate-400 hover:text-slate-200 rounded text-[10px] font-mono transition cursor-pointer flex items-center gap-1"
            >
              <Play className="w-2.5 h-2.5 text-[#DAA520]" />
              {qCmd}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
