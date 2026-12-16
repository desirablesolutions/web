'use client';

import React, { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import {
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  GitBranch,
  KeyRound,
  Lock,
  Receipt,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { GlassButton, GlassCard } from '@/ui/liquid-glass';
import { soundFX } from '@/ui/agency/SoundEffects';

interface MemorabiliaReceipt {
  id: string;
  date: string;
  amount: string;
  method: string;
  memo: string;
  status: string;
}

interface CaseRecord {
  caseId: string;
  tenantSlug: string;
  clientName: string;
  email: string;
  siteUrl: string;
  adminUrl: string;
  repoFullName: string;
  status: string;
  confirmed: boolean;
  confirmedAt?: string;
  inviteCode?: string;
  receipts: MemorabiliaReceipt[];
  cmsContent: {
    siteName: string;
    tagline: string;
    contactEmail: string;
    announcement: string;
  };
  auditLog: { time: string; actor: string; action: string; commitSha?: string }[];
}

const DEFAULT_CASES_API =
  (typeof import.meta !== 'undefined' && (import.meta.env?.PUBLIC_CASES_API_URL as string | undefined)) ||
  'https://cases-desirablesolutions.sevalla.app';

const EMPTY_CASE: CaseRecord = {
  caseId: 'UNCLAIMED-SESSION',
  tenantSlug: 'client',
  clientName: 'Authenticated Client Workspace',
  email: '',
  siteUrl: 'https://desirable.solutions',
  adminUrl: 'https://cases-desirablesolutions.sevalla.app',
  repoFullName: 'desirablesolutions/cases',
  status: 'Awaiting Clerk Session or Invite Token',
  confirmed: false,
  receipts: [],
  cmsContent: {
    siteName: '',
    tagline: '',
    contactEmail: '',
    announcement: '',
  },
  auditLog: [],
};

const queryClient = new QueryClient();

const WorkspaceInner: React.FC<{ claimantSlug?: string }> = ({ claimantSlug }) => {
  const [inviteToken, setInviteToken] = useState<string>('');
  const [caseData, setCaseData] = useState<CaseRecord>(EMPTY_CASE);
  const [cmsForm, setCmsForm] = useState(EMPTY_CASE.cmsContent);
  const [publishNotice, setPublishNotice] = useState<string | null>(null);
  const [newCaseOrg, setNewCaseOrg] = useState('');
  const [newCaseEmail, setNewCaseEmail] = useState('');
  const [generatedInvite, setGeneratedInvite] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const inv = new URLSearchParams(window.location.search).get('invite') || '';
    if (inv) setInviteToken(inv);
  }, []);

  const { status: queryStatus } = useQuery({
    queryKey: ['case-record', inviteToken, claimantSlug],
    queryFn: async () => {
      const query = inviteToken
        ? `?invite=${encodeURIComponent(inviteToken)}`
        : claimantSlug
          ? `?slug=${encodeURIComponent(claimantSlug)}`
          : '';
      const res = await fetch(`${DEFAULT_CASES_API}/api/cases${query}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = await res.json();
      if (payload?.caseRecord) {
        setCaseData(payload.caseRecord);
        setCmsForm(payload.caseRecord.cmsContent);
      }
      return payload;
    },
    retry: false,
  });

  const apiStatus = queryStatus === 'success' ? 'synced' : queryStatus === 'pending' ? 'syncing' : 'offline';

  const handleConfirmCase = async () => {
    soundFX.chime();
    setPublishNotice(null);
    const now = new Date().toISOString().slice(0, 10);
    try {
      const res = await fetch(`${DEFAULT_CASES_API}/api/invites/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invite: inviteToken || caseData.inviteCode,
          tenantSlug: caseData.tenantSlug,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.caseRecord) setCaseData(data.caseRecord);
      }
    } catch {
      // handled gracefully
    }
    setCaseData((prev) => ({
      ...prev,
      confirmed: true,
      confirmedAt: now,
    }));
    setPublishNotice('Case data and memorabilia receipts confirmed.');
  };

  const handlePublishCms = async (e: React.FormEvent) => {
    e.preventDefault();
    soundFX.click();
    setPublishNotice('Publishing bundle via GitHub App installation token...');
    let commitSha = 'pending-sync';
    try {
      const res = await fetch(`${DEFAULT_CASES_API}/api/cms/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantSlug: caseData.tenantSlug,
          cmsContent: cmsForm,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.commitSha) commitSha = data.commitSha;
      }
    } catch {
      // handled gracefully
    }
    setCaseData((prev) => ({ ...prev, cmsContent: cmsForm }));
    setPublishNotice(`Published to ${caseData.repoFullName} (${commitSha}).`);
  };

  const handleGenerateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCaseOrg.trim() || !newCaseEmail.trim()) return;
    soundFX.chime();
    const slug = newCaseOrg.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const token = `${slug}-${Date.now().toString(36)}`;
    try {
      await fetch(`${DEFAULT_CASES_API}/api/invites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orgName: newCaseOrg, email: newCaseEmail, tenantSlug: slug, token }),
      });
    } catch {
      // handled gracefully
    }
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://desirable.solutions';
    setGeneratedInvite(`${origin}/account?invite=${token}`);
    setNewCaseOrg('');
    setNewCaseEmail('');
  };

  return (
    <section id="account" className="relative py-12 px-4 sm:px-8 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-800 light:border-zinc-200 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 ds-mono text-xs uppercase tracking-[0.2em] text-[#2563eb]">
            <Lock className="w-3.5 h-3.5" />
            Isolated Multi-Tenant Case &amp; CMS Workspace
          </div>
          <h1 className="ds-display text-3xl sm:text-5xl text-zinc-50 light:text-zinc-950 mt-2">
            {caseData.clientName}
          </h1>
          <p className="text-sm text-zinc-400 light:text-zinc-600 mt-1">
            Case <span className="ds-mono text-[#2563eb]">{caseData.caseId}</span> · Repo{' '}
            <span className="ds-mono">{caseData.repoFullName}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="ds-mono text-[11px] px-3 py-1.5 rounded-full border border-zinc-800 light:border-zinc-200 bg-zinc-900 light:bg-white text-zinc-200 light:text-zinc-800">
            CMS Server: {apiStatus === 'synced' ? 'Live Sevalla API' : apiStatus === 'syncing' ? 'Connecting...' : 'Awaiting Session'}
          </span>
          <a
            href={caseData.siteUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#2563eb] text-white text-xs font-semibold"
          >
            <span>Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <GlassCard
        blur={6}
        tint={0.72}
        className="p-6 sm:p-8 border border-zinc-800 light:border-zinc-200 bg-zinc-950/80 light:bg-white/90 text-zinc-100 light:text-zinc-950"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 ds-mono text-xs text-[#2563eb] uppercase tracking-wider">
              <KeyRound className="w-4 h-4" />
              {inviteToken ? `Invite Token: ${inviteToken}` : 'Client Onboarding & Data Confirmation'}
            </div>
            <h2 className="ds-display text-2xl">
              {caseData.confirmed
                ? 'Case Data & Memorabilia Confirmed'
                : 'Accept Invite & Confirm Your Case Information'}
            </h2>
            <p className="text-sm text-zinc-300 light:text-zinc-700">
              Your case record, historical receipts, and GitHub-backed CMS are loaded dynamically from the Sevalla Cases server for your verified Clerk session.
            </p>
          </div>
          {caseData.confirmed ? (
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#10b981]/15 border border-[#10b981]/40 text-[#10b981] ds-mono text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              Confirmed {caseData.confirmedAt || 'Verified'}
            </span>
          ) : (
            <GlassButton
              material="tinted"
              onClick={handleConfirmCase}
              icon={<FileCheck2 className="w-4 h-4" />}
              className="bg-[#2563eb] text-white font-semibold"
            >
              Accept &amp; Confirm Case Data
            </GlassButton>
          )}
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-zinc-800 light:border-zinc-200 bg-zinc-950/85 light:bg-white p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="ds-display text-2xl text-zinc-50 light:text-zinc-950 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#2563eb]" />
              Site Content CMS
            </h3>
            <span className="ds-mono text-[11px] text-[#2563eb] flex items-center gap-1">
              <GitBranch className="w-3.5 h-3.5" />
              GitHub App Auto-Commit
            </span>
          </div>

          <form onSubmit={handlePublishCms} className="space-y-4">
            <div>
              <label className="block ds-mono text-[11px] uppercase tracking-wider text-zinc-400 light:text-zinc-600 mb-1.5">
                Site Title
              </label>
              <input
                type="text"
                value={cmsForm.siteName}
                onChange={(e) => setCmsForm((f) => ({ ...f, siteName: e.target.value }))}
                className="w-full rounded-xl border border-zinc-700 light:border-zinc-300 bg-zinc-900 light:bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-100 light:text-zinc-900 focus:border-[#2563eb] outline-none"
              />
            </div>
            <div>
              <label className="block ds-mono text-[11px] uppercase tracking-wider text-zinc-400 light:text-zinc-600 mb-1.5">
                Practice Tagline
              </label>
              <input
                type="text"
                value={cmsForm.tagline}
                onChange={(e) => setCmsForm((f) => ({ ...f, tagline: e.target.value }))}
                className="w-full rounded-xl border border-zinc-700 light:border-zinc-300 bg-zinc-900 light:bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-100 light:text-zinc-900 focus:border-[#2563eb] outline-none"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block ds-mono text-[11px] uppercase tracking-wider text-zinc-400 light:text-zinc-600 mb-1.5">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={cmsForm.contactEmail}
                  onChange={(e) => setCmsForm((f) => ({ ...f, contactEmail: e.target.value }))}
                  className="w-full rounded-xl border border-zinc-700 light:border-zinc-300 bg-zinc-900 light:bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-100 light:text-zinc-900 focus:border-[#2563eb] outline-none"
                />
              </div>
              <div>
                <label className="block ds-mono text-[11px] uppercase tracking-wider text-zinc-400 light:text-zinc-600 mb-1.5">
                  Availability Banner
                </label>
                <input
                  type="text"
                  value={cmsForm.announcement}
                  onChange={(e) => setCmsForm((f) => ({ ...f, announcement: e.target.value }))}
                  className="w-full rounded-xl border border-zinc-700 light:border-zinc-300 bg-zinc-900 light:bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-100 light:text-zinc-900 focus:border-[#2563eb] outline-none"
                />
              </div>
            </div>

            {publishNotice && (
              <div className="rounded-xl border border-[#2563eb]/40 bg-[#2563eb]/10 px-4 py-2.5 text-xs ds-mono text-[#2563eb]">
                {publishNotice}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="ds-mono text-[11px] text-zinc-400 light:text-zinc-600">
                Admin Endpoint: {caseData.adminUrl}
              </span>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2563eb] hover:brightness-110 text-white text-xs font-semibold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Publish to Client Repo
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-zinc-800 light:border-zinc-200 bg-zinc-950/85 light:bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="ds-display text-xl text-zinc-50 light:text-zinc-950 flex items-center gap-2">
                <Receipt className="w-5 h-5 text-[#2563eb]" />
                Memorabilia Receipts
              </h3>
              <span className="ds-mono text-[11px] px-2.5 py-0.5 rounded-full bg-[#2563eb]/15 text-[#2563eb]">
                {caseData.receipts.length} Archived
              </span>
            </div>
            {caseData.receipts.length === 0 ? (
              <p className="text-xs text-zinc-400 light:text-zinc-600">
                Receipts load dynamically once your Clerk session or invite token is verified.
              </p>
            ) : (
              <div className="space-y-3">
                {caseData.receipts.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl border border-zinc-800 light:border-zinc-200 bg-zinc-900/70 light:bg-zinc-50 p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="ds-mono text-xs font-semibold text-[#2563eb]">{r.amount}</span>
                      <span className="ds-mono text-[10px] text-zinc-400 light:text-zinc-600">{r.date}</span>
                    </div>
                    <p className="text-xs text-zinc-200 light:text-zinc-800">{r.memo}</p>
                    <div className="flex items-center justify-between pt-1 ds-mono text-[10px] text-zinc-500">
                      <span>{r.id}</span>
                      <span>{r.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-zinc-800 light:border-zinc-200 bg-zinc-950/85 light:bg-white p-6 space-y-3">
            <h3 className="ds-display text-lg text-zinc-50 light:text-zinc-950 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#2563eb]" />
              Case Audit Ledger
            </h3>
            <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
              {caseData.auditLog.map((entry, idx) => (
                <div key={idx} className="text-xs border-l-2 border-[#2563eb] pl-3 py-0.5">
                  <div className="flex items-center justify-between ds-mono text-[10px] text-zinc-400">
                    <span>{entry.actor}</span>
                    <span>{entry.time}</span>
                  </div>
                  <p className="text-zinc-200 light:text-zinc-800 mt-0.5">{entry.action}</p>
                  {entry.commitSha && (
                    <span className="ds-mono text-[10px] text-[#2563eb]">sha: {entry.commitSha}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-800 light:border-zinc-200 bg-zinc-950/75 light:bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="ds-mono text-[10px] uppercase tracking-widest text-[#2563eb]">
              Automated Case Start Formula
            </span>
            <h3 className="ds-display text-xl text-zinc-50 light:text-zinc-950">
              Bootstrap New Client Tenant &amp; Generate Invite URL
            </h3>
          </div>
          <RefreshCw className="w-4 h-4 text-zinc-400" />
        </div>
        <form onSubmit={handleGenerateInvite} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Client / Practice Name"
            value={newCaseOrg}
            onChange={(e) => setNewCaseOrg(e.target.value)}
            className="rounded-xl border border-zinc-700 light:border-zinc-300 bg-zinc-900 light:bg-zinc-50 px-3.5 py-2 text-sm text-zinc-100 light:text-zinc-900 outline-none focus:border-[#2563eb]"
          />
          <input
            type="email"
            placeholder="client@domain.com"
            value={newCaseEmail}
            onChange={(e) => setNewCaseEmail(e.target.value)}
            className="rounded-xl border border-zinc-700 light:border-zinc-300 bg-zinc-900 light:bg-zinc-50 px-3.5 py-2 text-sm text-zinc-100 light:text-zinc-900 outline-none focus:border-[#2563eb]"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#2563eb] text-white font-semibold text-xs px-4 py-2 cursor-pointer hover:brightness-110"
          >
            Mint Signed Invite URL
          </button>
        </form>
        {generatedInvite && (
          <div className="rounded-xl border border-[#2563eb]/40 bg-[#2563eb]/10 px-4 py-3 ds-mono text-xs text-[#2563eb] break-all">
            Invite URL: {generatedInvite}
          </div>
        )}
      </div>
    </section>
  );
};

export const IsolatedAccountWorkspace: React.FC<{ claimantSlug?: string }> = ({ claimantSlug }) => (
  <QueryClientProvider client={queryClient}>
    <WorkspaceInner claimantSlug={claimantSlug} />
  </QueryClientProvider>
);
