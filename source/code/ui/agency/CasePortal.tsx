import React, { useState } from 'react';
import type { PortalAccount } from './types';

interface CasePortalProps {
  accounts: PortalAccount[];
  activeAccount: PortalAccount;
  onSelectAccount: (acc: PortalAccount) => void;
  onSendMessage: (caseNum: string, text: string) => void;
  title: string;
}

export const CasePortal: React.FC<CasePortalProps> = ({
  accounts,
  activeAccount,
  onSelectAccount,
  onSendMessage,
  title,
}) => {
  const [lookupInput, setLookupInput] = useState('');
  const [msgText, setMsgText] = useState('');
  const [lookupError, setLookupError] = useState('');

  const radius = 38;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (activeAccount.progress / 100) * circ;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const found = accounts.find(
      (a) => a.caseNum.toLowerCase() === lookupInput.trim().toLowerCase(),
    );
    if (found) {
      onSelectAccount(found);
      setLookupError('');
    } else {
      setLookupError(`No case found for "${lookupInput.trim()}"`);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    onSendMessage(activeAccount.caseNum, msgText.trim());
    setMsgText('');
  };

  return (
    <section id="portal" className="relative py-20 px-4 sm:px-8 max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5">
          <span className="ds-mono text-xs uppercase tracking-[0.2em] text-[#16c7a8]">
            Case Portal · Live Workspace
          </span>
          <h2 className="ds-display text-3xl sm:text-5xl font-semibold text-white mt-2">
            {title}
          </h2>
          <p className="text-slate-300 text-sm mt-3 leading-relaxed">
            Every active project has an open ledger: progress ring, deliverables vault, and direct studio messages.
          </p>

          <div className="mt-6 space-y-2">
            <div className="ds-mono text-[11px] uppercase tracking-wider text-slate-400">
              Quick-switch sample cases
            </div>
            <div className="flex flex-wrap gap-2">
              {accounts.map((acc) => {
                const active = acc.caseNum === activeAccount.caseNum;
                return (
                  <button
                    key={acc.caseNum}
                    type="button"
                    onClick={() => {
                      onSelectAccount(acc);
                      setLookupError('');
                    }}
                    className={`px-3 py-2 rounded-xl text-xs ds-mono border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2a45ff] text-white border-[#ffc21a]'
                        : 'bg-[#0d1340] text-slate-300 border-white/15 hover:border-white/40'
                    }`}
                  >
                    {acc.caseNum} · {acc.org}
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleLookup} className="mt-5 flex gap-2">
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Lookup DS-2026-0118..."
              aria-label="Lookup case number"
              className="flex-1 rounded-xl bg-[#0d1340] border border-white/15 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#ffc21a]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#ffc21a] text-[#070a26] font-semibold text-xs ds-mono cursor-pointer hover:brightness-110"
            >
              Open
            </button>
          </form>
          {lookupError && (
            <p className="text-xs text-[#ec1c40] mt-2 ds-mono">{lookupError}</p>
          )}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-white/15 bg-[#0d1340]/95 p-6 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
            <div>
              <div className="ds-mono text-xs text-[#ffc21a]">{activeAccount.caseNum}</div>
              <h3 className="ds-display text-2xl font-semibold text-white mt-0.5">
                {activeAccount.org}
              </h3>
              <div className="text-xs text-slate-400 mt-1">
                {activeAccount.contact} · {activeAccount.place} ·{' '}
                <span className="text-[#16c7a8]">{activeAccount.status}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <svg width="92" height="92" viewBox="0 0 92 92" aria-label={`Progress ${activeAccount.progress}%`}>
                <circle cx="46" cy="46" r={radius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="7" />
                <circle
                  cx="46"
                  cy="46"
                  r={radius}
                  fill="none"
                  stroke="#16c7a8"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={offset}
                  transform="rotate(-90 46 46)"
                />
                <text
                  x="46"
                  y="50"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="14"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {activeAccount.progress}%
                </text>
              </svg>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-[#070a26]/70 border border-white/10 px-4 py-2.5 flex items-center justify-between text-xs">
            <span className="text-slate-400 ds-mono">NEXT MILESTONE</span>
            <span className="text-[#ffc21a] font-medium">{activeAccount.nextMilestone}</span>
          </div>

          <div className="mt-5">
            <div className="ds-mono text-[11px] uppercase tracking-wider text-slate-400 mb-2">
              Deliverables Vault ({activeAccount.files.length})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeAccount.files.map((f) => (
                <div
                  key={f.name}
                  className="rounded-xl border border-white/10 bg-[#070a26]/60 px-3.5 py-2.5 flex items-center justify-between"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-white truncate">{f.name}</div>
                    <div className="text-[11px] text-slate-400 ds-mono">{f.size}</div>
                  </div>
                  <span className="ml-2 px-2 py-0.5 rounded bg-[#2a45ff]/30 text-[#ffc21a] text-[10px] ds-mono">
                    {f.tag}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <div className="ds-mono text-[11px] uppercase tracking-wider text-slate-400 mb-2">
              Case Thread
            </div>
            <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
              {activeAccount.messages.map((m, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-white/10 bg-[#070a26]/70 p-3"
                >
                  <div className="flex items-center justify-between text-[11px] ds-mono">
                    <span className="text-[#ffc21a] font-semibold">
                      {m.author} <span className="text-slate-500">({m.role})</span>
                    </span>
                    <span className="text-slate-500">{m.time}</span>
                  </div>
                  <p className="text-xs text-slate-200 mt-1 leading-relaxed">{m.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSend} className="mt-3 flex gap-2">
              <input
                type="text"
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                placeholder="Write a note to the studio..."
                aria-label="Portal message"
                className="flex-1 rounded-xl bg-[#070a26] border border-white/15 px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#16c7a8]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#ec1c40] text-white font-semibold text-xs ds-mono cursor-pointer hover:brightness-110"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
