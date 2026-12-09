/**
 * NexusFlow — CommandPalette UI Component (Ctrl+K / Cmd+K Quick Launcher)
 * Author: Likhitha (Frontend Core & UI/UX Lead)
 * Organization: Infotact Solutions
 * Internship Reference: ITS/WEB/1849
 * Milestone: Week 3 - Keyboard-First Navigation & Quick Governance Actions
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';

const DEFAULT_COMMANDS = [
  { id: 'nav_dashboard', label: 'Go to Telemetry Dashboard', category: 'Navigation', shortcut: 'G D' },
  { id: 'nav_rules', label: 'Open Visual Rule Canvas', category: 'Navigation', shortcut: 'G R' },
  { id: 'nav_alerts', label: 'Inspect Active Escalations', category: 'Governance', shortcut: 'G A' },
  { id: 'act_silence', label: 'Create Maintenance Silence Window', category: 'Governance', shortcut: 'S W' },
  { id: 'act_audit', label: 'Verify SHA-256 Audit Ledger', category: 'Compliance', shortcut: 'V L' },
  { id: 'act_dlq', label: 'Inspect Dead Letter Queue (DLQ)', category: 'Resilience', shortcut: 'D Q' }
];

export const CommandPalette = ({
  isOpen = false,
  onClose,
  commands = DEFAULT_COMMANDS,
  onSelectCommand,
  placeholder = 'Type a command or search NexusFlow actions...'
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        (cmd.category && cmd.category.toLowerCase().includes(q))
    );
  }, [commands, query]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current && inputRef.current.focus(), 20);
    }
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (onClose) onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      if (onSelectCommand) onSelectCommand(filtered[activeIndex]);
      if (onClose) onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="NexusFlow Command Palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input */}
        <div className="flex items-center px-4 py-3 border-b border-slate-800 space-x-3">
          <svg className="w-5 h-5 text-sky-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
          />
          <kbd className="px-2 py-0.5 text-[10px] font-mono bg-slate-800 text-slate-400 rounded border border-slate-700">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <ul className="max-h-72 overflow-y-auto divide-y divide-slate-800/60 py-1" role="listbox">
          {filtered.length === 0 ? (
            <li className="px-4 py-8 text-center text-xs text-slate-500">
              No matching commands found for "{query}".
            </li>
          ) : (
            filtered.map((cmd, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <li
                  key={cmd.id}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    if (onSelectCommand) onSelectCommand(cmd);
                    if (onClose) onClose();
                  }}
                  className={`flex items-center justify-between px-4 py-2.5 cursor-pointer transition-colors ${
                    isSelected ? 'bg-sky-500/15 text-sky-200' : 'text-slate-300 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                      {cmd.category}
                    </span>
                    <span className="text-sm font-medium">{cmd.label}</span>
                  </div>
                  {cmd.shortcut && (
                    <kbd className="text-[11px] font-mono text-slate-400 bg-slate-800/90 px-2 py-0.5 rounded border border-slate-700">
                      {cmd.shortcut}
                    </kbd>
                  )}
                </li>
              );
            })
          )}
        </ul>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-2 bg-slate-950/60 border-t border-slate-800 text-[11px] text-slate-500">
          <span>↑↓ Navigate · ↵ Select</span>
          <span className="font-mono">Ctrl + K</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
