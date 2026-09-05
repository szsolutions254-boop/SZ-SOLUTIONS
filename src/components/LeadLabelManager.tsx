/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Tag, Plus, Check, X, Palette, Trash2, Edit2, Filter, ChevronDown, Sparkles } from 'lucide-react';
import { LeadLabel, DEFAULT_LEAD_LABELS, Lead } from '../types';

// Preset color options for custom label creation
export const LABEL_COLOR_PRESETS = [
  { name: 'Blue', hex: '#3b82f6', bg: 'bg-blue-500/15', text: 'text-blue-400', border: 'border-blue-500/30' },
  { name: 'Amber', hex: '#f59e0b', bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/30' },
  { name: 'Purple', hex: '#8b5cf6', bg: 'bg-purple-500/15', text: 'text-purple-400', border: 'border-purple-500/30' },
  { name: 'Rose', hex: '#ef4444', bg: 'bg-rose-500/15', text: 'text-rose-400', border: 'border-rose-500/30' },
  { name: 'Emerald', hex: '#10b981', bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  { name: 'Pink', hex: '#ec4899', bg: 'bg-pink-500/15', text: 'text-pink-400', border: 'border-pink-500/30' },
  { name: 'Cyan', hex: '#06b6d4', bg: 'bg-cyan-500/15', text: 'text-cyan-400', border: 'border-cyan-500/30' },
  { name: 'Orange', hex: '#f97316', bg: 'bg-orange-500/15', text: 'text-orange-400', border: 'border-orange-500/30' },
  { name: 'Indigo', hex: '#6366f1', bg: 'bg-indigo-500/15', text: 'text-indigo-400', border: 'border-indigo-500/30' },
  { name: 'Slate', hex: '#64748b', bg: 'bg-slate-500/15', text: 'text-slate-400', border: 'border-slate-500/30' }
];

// Helper to get styling for a label
export function getLabelStyle(label: LeadLabel) {
  const matched = LABEL_COLOR_PRESETS.find(p => p.hex.toLowerCase() === label.color?.toLowerCase());
  if (matched) {
    return {
      bg: matched.bg,
      text: matched.text,
      border: matched.border,
      hex: matched.hex
    };
  }
  return {
    bg: label.bgClass || 'bg-cyan-500/15',
    text: label.textClass || 'text-cyan-400',
    border: label.borderClass || 'border-cyan-500/30',
    hex: label.color || '#06b6d4'
  };
}

// -------------------------------------------------------------
// Component: Single Lead Label Badge
// -------------------------------------------------------------
interface LeadLabelBadgeProps {
  label: LeadLabel;
  onRemove?: () => void;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
  showDot?: boolean;
}

export const LeadLabelBadge: React.FC<LeadLabelBadgeProps> = ({
  label,
  onRemove,
  onClick,
  size = 'md',
  showDot = true
}) => {
  const style = getLabelStyle(label);
  
  const sizeClasses = size === 'sm' 
    ? 'text-[10px] px-1.5 py-0.5 gap-1' 
    : size === 'lg'
    ? 'text-xs px-2.5 py-1 gap-1.5'
    : 'text-[11px] px-2 py-0.5 gap-1';

  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center font-medium rounded-md border transition-all select-none ${style.bg} ${style.text} ${style.border} ${sizeClasses} ${onClick ? 'cursor-pointer hover:opacity-85' : ''}`}
      style={{
        boxShadow: `0 0 10px ${style.hex}15`
      }}
    >
      {showDot && (
        <span 
          className="w-1.5 h-1.5 rounded-full shrink-0" 
          style={{ backgroundColor: style.hex }}
        />
      )}
      <span>{label.name}</span>
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="hover:bg-white/10 rounded p-0.5 transition ml-0.5"
          title="Remove label"
        >
          <X className="w-2.5 h-2.5" />
        </button>
      )}
    </span>
  );
};

// -------------------------------------------------------------
// Component: Lead Label Picker / Dropdown Selector
// -------------------------------------------------------------
interface LeadLabelSelectorProps {
  currentLabels?: LeadLabel[];
  availableLabels: LeadLabel[];
  onToggleLabel: (label: LeadLabel) => void;
  onCreateCustomLabel?: (newLabel: LeadLabel) => void;
  onDeleteCustomLabel?: (labelId: string) => void;
  buttonLabel?: string;
  size?: 'sm' | 'md';
}

export const LeadLabelSelector: React.FC<LeadLabelSelectorProps> = ({
  currentLabels = [],
  availableLabels = DEFAULT_LEAD_LABELS,
  onToggleLabel,
  onCreateCustomLabel,
  onDeleteCustomLabel,
  buttonLabel = 'Add Label',
  size = 'sm'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newLabelName, setNewLabelName] = useState('');
  const [selectedColor, setSelectedColor] = useState(LABEL_COLOR_PRESETS[0]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setIsCreating(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabelName.trim()) return;

    const newLabel: LeadLabel = {
      id: `custom_${Date.now()}`,
      name: newLabelName.trim(),
      color: selectedColor.hex,
      bgClass: selectedColor.bg,
      textClass: selectedColor.text,
      borderClass: selectedColor.border,
      description: 'Custom agency tag'
    };

    if (onCreateCustomLabel) {
      onCreateCustomLabel(newLabel);
    }
    onToggleLabel(newLabel);

    setNewLabelName('');
    setIsCreating(false);
  };

  const isAssigned = (labelId: string) => currentLabels.some(l => l.id === labelId || l.name.toLowerCase() === availableLabels.find(a => a.id === labelId)?.name.toLowerCase());

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`inline-flex items-center gap-1.5 font-medium rounded-md border border-slate-700/80 bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-all shadow-sm ${
          size === 'sm' ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-xs'
        }`}
      >
        <Tag className="w-3 h-3 text-cyan-400" />
        <span>{buttonLabel}</span>
        <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1 w-64 bg-slate-900 border border-slate-750 rounded-xl shadow-2xl z-50 overflow-hidden backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="p-2.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
            <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-cyan-400" />
              Manage Status Labels
            </span>
            <button
              onClick={() => {
                setIsCreating(!isCreating);
                setNewLabelName('');
              }}
              className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-medium hover:underline"
            >
              <Plus className="w-3 h-3" />
              {isCreating ? 'Cancel' : 'New Tag'}
            </button>
          </div>

          {!isCreating ? (
            <div className="p-1.5 max-h-56 overflow-y-auto space-y-0.5">
              {availableLabels.length === 0 ? (
                <div className="p-3 text-center text-xs text-slate-500">No labels created yet.</div>
              ) : (
                availableLabels.map((label) => {
                  const active = isAssigned(label.id);
                  const style = getLabelStyle(label);
                  return (
                    <div
                      key={label.id}
                      onClick={() => onToggleLabel(label)}
                      className={`group flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-all ${
                        active ? 'bg-slate-800 text-white font-medium' : 'hover:bg-slate-850 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                          style={{ backgroundColor: style.hex }}
                        />
                        <span className="truncate">{label.name}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {active && <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                        {onDeleteCustomLabel && label.id.startsWith('custom_') && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteCustomLabel(label.id);
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-rose-400 transition"
                            title="Delete custom label"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <form onSubmit={handleCreate} className="p-3 space-y-3 bg-slate-950/40">
              <div>
                <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">
                  Label Name
                </label>
                <input
                  type="text"
                  placeholder="e.g., Contacted, Negotiating..."
                  value={newLabelName}
                  onChange={(e) => setNewLabelName(e.target.value)}
                  autoFocus
                  className="w-full bg-slate-900 border border-slate-750 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Palette className="w-3 h-3 text-cyan-400" /> Color Accent
                </label>
                <div className="grid grid-cols-5 gap-1.5 pt-0.5">
                  {LABEL_COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => setSelectedColor(preset)}
                      className={`h-6 rounded-md border flex items-center justify-center transition ${preset.bg} ${preset.border} ${
                        selectedColor.hex === preset.hex ? 'ring-2 ring-cyan-400 border-white' : 'hover:scale-105'
                      }`}
                      title={preset.name}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: preset.hex }}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-2.5 py-1 text-xs text-slate-400 hover:text-white rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newLabelName.trim()}
                  className="px-3 py-1 text-xs bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-black font-semibold rounded-md shadow transition"
                >
                  Save Tag
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

// -------------------------------------------------------------
// Component: Lead Label Filter Bar (Multi-select)
// -------------------------------------------------------------
interface LeadLabelFilterBarProps {
  availableLabels: LeadLabel[];
  selectedLabelIds: string[];
  onToggleFilter: (labelId: string) => void;
  onClearAll: () => void;
  leadCountsByLabel?: Record<string, number>;
}

export const LeadLabelFilterBar: React.FC<LeadLabelFilterBarProps> = ({
  availableLabels = DEFAULT_LEAD_LABELS,
  selectedLabelIds = [],
  onToggleFilter,
  onClearAll,
  leadCountsByLabel = {}
}) => {
  return (
    <div className="flex flex-wrap items-center gap-1.5 py-1">
      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1 mr-1">
        <Filter className="w-3 h-3 text-cyan-400" /> Label Filter:
      </span>

      <button
        type="button"
        onClick={onClearAll}
        className={`px-2.5 py-1 text-xs rounded-md border transition-all ${
          selectedLabelIds.length === 0
            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 font-semibold shadow-sm'
            : 'bg-slate-800/60 text-slate-400 border-slate-750 hover:bg-slate-800 hover:text-white'
        }`}
      >
        All Leads
      </button>

      {availableLabels.map((label) => {
        const isSelected = selectedLabelIds.includes(label.id) || selectedLabelIds.includes(label.name.toLowerCase());
        const style = getLabelStyle(label);
        const count = leadCountsByLabel[label.id] || leadCountsByLabel[label.name.toLowerCase()] || 0;

        return (
          <button
            key={label.id}
            type="button"
            onClick={() => onToggleFilter(label.id)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md border transition-all font-medium ${
              isSelected
                ? `${style.bg} ${style.text} ${style.border} ring-1 ring-white/20 shadow-md font-semibold`
                : 'bg-slate-850/80 text-slate-400 border-slate-750 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: style.hex }}
            />
            <span>{label.name}</span>
            {count > 0 && (
              <span className="ml-0.5 text-[10px] px-1.5 py-0.2 rounded-full bg-black/40 text-slate-300 border border-white/5">
                {count}
              </span>
            )}
          </button>
        );
      })}

      {selectedLabelIds.length > 0 && (
        <button
          type="button"
          onClick={onClearAll}
          className="text-[11px] text-slate-400 hover:text-rose-400 underline ml-2 transition"
        >
          Clear filters
        </button>
      )}
    </div>
  );
};
