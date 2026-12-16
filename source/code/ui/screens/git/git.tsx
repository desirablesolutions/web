import React, { useEffect, useMemo, useState } from 'react';
import { confSurface } from '@/configs/surface';
import { viewStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Code2,
  Copy,
  ExternalLink,
  Eye,
  FileCode2,
  Folder,
  FolderGit2,
  GitBranch,
  GitCommit,
  GitFork,
  Globe,
  History,
  Lock,
  Package,
  Search,
  ShieldCheck,
  Star,
  Tag,
  Terminal,
  Users,
} from 'lucide-react';

export interface GitFileEntry {
  path: string;
  language: string;
  lines: number;
  content: string;
}

export interface GitCommitEntry {
  sha: string;
  message: string;
  author: string;
  date: string;
  filesChanged: number;
}

export interface GitRepoEntry {
  id: string;
  name: string;
  fullName: string;
  description: string;
  language: string;
  languageColor: string;
  branch: string;
  license: string;
  visibility: string;
  cloneUrl: string;
  updatedAt: string;
  files: GitFileEntry[];
  commits: GitCommitEntry[];
}

interface GitSidebarConf {
  websiteLabel: string;
  websiteUrl: string;
  releaseLabel: string;
  deploymentEnv: string;
  packageLabel: string;
  contributorHandle: string;
  contributorName: string;
}

interface GitContent {
  badge: string;
  org: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
  githubOrgUrl: string;
  readonlyNotice: string;
  topics?: string[];
  sidebar?: GitSidebarConf;
  repos: GitRepoEntry[];
}

interface TreeRow {
  name: string;
  kind: 'dir' | 'file';
  color: string;
  commitMsg: string;
  updated: string;
  file?: GitFileEntry;
}

const REPO_EXTRA_DIRS: Record<string, TreeRow[]> = {
  web: [
    { name: '.github/workflows', kind: 'dir', color: 'text-sky-400', commitMsg: 'ci: deterministic app.edn & Astro static deploy', updated: 'yesterday' },
    { name: '.logos', kind: 'dir', color: 'text-cyan-400', commitMsg: 'chore: sovereign workspace manifest', updated: '2 weeks ago' },
    { name: 'assets', kind: 'dir', color: 'text-amber-400', commitMsg: 'feat(media): triquetra & calligraphy portraits', updated: '4 days ago' },
    { name: 'design', kind: 'dir', color: 'text-pink-400', commitMsg: 'feat(ui): glass surface & light-mode tokens', updated: 'yesterday' },
    { name: 'docs', kind: 'dir', color: 'text-blue-400', commitMsg: 'docs: ViewConfIR & routeRegistry architecture', updated: '3 days ago' },
    { name: 'public/favicons', kind: 'dir', color: 'text-amber-300', commitMsg: 'feat(logos): sovereign release favicons', updated: '5 days ago' },
    { name: 'scripts', kind: 'dir', color: 'text-slate-300', commitMsg: 'feat(i18n): deterministic app.edn translation preset', updated: 'today' },
    { name: 'source', kind: 'dir', color: 'text-emerald-400', commitMsg: 'feat(world,theory,git): full route suite', updated: 'today' },
    { name: 'spec', kind: 'dir', color: 'text-purple-400', commitMsg: 'feat(love): 05.job.love ViewConfIR contract', updated: 'yesterday' },
  ],
  'logos-core': [
    { name: 'android', kind: 'dir', color: 'text-emerald-400', commitMsg: 'feat(mobile): offline mesh & biometric vault', updated: 'last week' },
    { name: 'ios', kind: 'dir', color: 'text-slate-300', commitMsg: 'feat(ios): local WASM runtime bindings', updated: '5 days ago' },
    { name: 'linux', kind: 'dir', color: 'text-amber-400', commitMsg: 'feat(linux): AppImage & Flatpak packaging', updated: '5 days ago' },
    { name: 'macos', kind: 'dir', color: 'text-sky-300', commitMsg: 'feat(macos): universal Apple Silicon build', updated: '5 days ago' },
    { name: 'kernel/triadic', kind: 'dir', color: 'text-cyan-400', commitMsg: 'feat(kernel): Peirce triadic grounding primitives', updated: '2 weeks ago' },
    { name: 'kernel/loop', kind: 'dir', color: 'text-purple-400', commitMsg: 'feat(kernel): sub-2ms Perceive-Reason-Act cycle', updated: '2 weeks ago' },
  ],
  'love-lang': [
    { name: 'compiler', kind: 'dir', color: 'text-purple-400', commitMsg: 'feat(love): bracket-only RPN evaluator', updated: 'yesterday' },
    { name: 'spec', kind: 'dir', color: 'text-cyan-400', commitMsg: 'feat(love): formal @Namespace & #goal grammar', updated: 'yesterday' },
    { name: 'stdlib', kind: 'dir', color: 'text-emerald-400', commitMsg: 'feat(love): teleological constraint primitives', updated: '4 days ago' },
  ],
  foremerge: [
    { name: 'src/intent', kind: 'dir', color: 'text-emerald-400', commitMsg: 'feat(foremerge): semantic scope leasing', updated: 'last week' },
    { name: 'src/changeset', kind: 'dir', color: 'text-cyan-400', commitMsg: 'feat(foremerge): trusted named verification checks', updated: 'last week' },
    { name: 'mcp', kind: 'dir', color: 'text-amber-400', commitMsg: 'feat(mcp): local agent coordination server', updated: 'last week' },
  ],
  'conf-lib': [
    { name: 'src/ir', kind: 'dir', color: 'text-cyan-400', commitMsg: 'feat(conf): canonical {:props :schema :data} IR', updated: 'today' },
    { name: 'src/actions', kind: 'dir', color: 'text-purple-400', commitMsg: 'feat(conf): #[namespace::action] verb grammar', updated: 'today' },
    { name: 'src/adapters', kind: 'dir', color: 'text-emerald-400', commitMsg: 'feat(conf): priority adapter chaining', updated: 'today' },
  ],
};

const TOPICS = [
  'distributed-operating-system',
  'liberty',
  'life',
  'logic',
  'love',
  'teleology',
];

const gitView = confSurface.resolveView<GitContent>('git');

export interface GitAuditViewProps {
  content?: GitContent;
  routePath?: string;
}

export const GitAuditView: React.FC<GitAuditViewProps> = ({
  content = gitView.props,
  routePath,
}) => {
  const repos = content.repos ?? [];
  const [isOrgView, setIsOrgView] = useState<boolean>(routePath === '/git/org');
  const [orgQuery, setOrgQuery] = useState('');
  const [orgLang, setOrgLang] = useState<string>('ALL');
  const [activeRepoId, setActiveRepoId] = useState<string>(repos[0]?.id ?? 'web');
  const [activeTab, setActiveTab] = useState<'code' | 'commits' | 'security'>('code');
  const [selectedFile, setSelectedFile] = useState<GitFileEntry | null>(null);
  const [fileQuery, setFileQuery] = useState('');
  const [highlightCommit, setHighlightCommit] = useState<string | null>(null);
  const [showCloneMenu, setShowCloneMenu] = useState(false);
  const [copiedClone, setCopiedClone] = useState(false);
  const [copiedFile, setCopiedFile] = useState(false);
  const [starred, setStarred] = useState(true);

  // Hydrate initial view & selection from URL path + query (?repo=...&commit=...&file=...)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const normalizedPath = window.location.pathname.replace(/\/+$/, '');
    if (normalizedPath === '/git/org') {
      setIsOrgView(true);
      return;
    }
    setIsOrgView(false);
    const params = new URLSearchParams(window.location.search);
    const repoParam = params.get('repo');
    const commitParam = params.get('commit');
    const fileParam = params.get('file');

    const matchedRepo = repos.find((r) => r.id === repoParam || r.name === repoParam);
    if (matchedRepo) {
      setActiveRepoId(matchedRepo.id);
      if (fileParam) {
        const f = matchedRepo.files.find((x) => x.path === fileParam) ?? null;
        setSelectedFile(f);
      }
    }
    if (commitParam) {
      setHighlightCommit(commitParam);
      setActiveTab('commits');
    }
  }, [repos]);

  const activeRepo = useMemo(
    () => repos.find((r) => r.id === activeRepoId) ?? repos[0],
    [repos, activeRepoId],
  );

  const treeRows = useMemo<TreeRow[]>(() => {
    if (!activeRepo) return [];
    const dirs = REPO_EXTRA_DIRS[activeRepo.id] ?? [];
    const files: TreeRow[] = activeRepo.files.map((f) => ({
      name: f.path,
      kind: 'file',
      color: 'text-cyan-400',
      commitMsg: activeRepo.commits[0]?.message ?? 'verified audit snapshot',
      updated: activeRepo.updatedAt,
      file: f,
    }));
    const all = [...dirs, ...files];
    const q = fileQuery.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (r) => r.name.toLowerCase().includes(q) || r.commitMsg.toLowerCase().includes(q),
    );
  }, [activeRepo, fileQuery]);

  const selectRepo = (repo: GitRepoEntry) => {
    setActiveRepoId(repo.id);
    setSelectedFile(null);
    setFileQuery('');
    setHighlightCommit(null);
    setShowCloneMenu(false);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('repo', repo.id);
      url.searchParams.delete('commit');
      url.searchParams.delete('file');
      window.history.replaceState({}, '', url.toString());
    }
  };

  const copyText = async (text: string, which: 'clone' | 'file') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'clone') {
        setCopiedClone(true);
        setTimeout(() => setCopiedClone(false), 1800);
      } else {
        setCopiedFile(true);
        setTimeout(() => setCopiedFile(false), 1800);
      }
    } catch {
      // clipboard unavailable
    }
  };

  const vStyle = viewStyles('git');

  if (!activeRepo) return null;

  /* ── Centered Profile-Style Git Organization View (/git/org) ── */
  if (isOrgView) {
    const languages = ['ALL', ...Array.from(new Set(repos.map((r) => r.language)))];
    const q = orgQuery.trim().toLowerCase();
    const filteredRepos = repos.filter((r) => {
      if (orgLang !== 'ALL' && r.language !== orgLang) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.language.toLowerCase().includes(q)
      );
    });

    return (
      <div className={vStyle.orgShell ?? 'max-w-5xl mx-auto px-4 sm:px-6 pb-20'}>
        {/* Centered Org Profile Card */}
        <header className="relative text-center pt-10 pb-10 mb-8 rounded-[2.5rem] surface backdrop-blur-2xl border border-cyan-500/30 shadow-[0_16px_48px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.14)] px-6 sm:px-10">
          <div className="w-20 h-20 mx-auto mb-5 rounded-3xl bg-cyan-950/80 border border-cyan-400/50 p-3 flex items-center justify-center shadow-[0_0_28px_rgba(56,189,248,0.28)]">
            <img
              src={asset('logo')}
              alt={content.org}
              className="w-full h-full object-contain filter drop-shadow-[0_0_8px_rgba(56,189,248,0.9)]"
            />
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 font-mono text-[10px] uppercase tracking-widest mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>{content.badge}</span>
          </div>

          <h1 className="font-['Cinzel',serif] text-3xl sm:text-5xl font-black text-slate-100 tracking-tight">
            {content.org}
          </h1>

          <p className="mt-3 font-serif text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {content.subtitle}
          </p>

          {/* Org Meta Pills */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 font-mono text-[11px] text-slate-300">
            <a
              href={content.sidebar?.websiteUrl ?? 'https://joinlogos.club'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full surface border border-cyan-500/35 text-cyan-300 hover:border-cyan-300 transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{content.sidebar?.websiteLabel ?? 'joinlogos.club'}</span>
            </a>
            <span className="px-3 py-1 rounded-full surface border border-slate-700/80">
              {repos.length} Repositories
            </span>
            <a
              href={content.githubOrgUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full surface border border-amber-400/40 text-amber-300 hover:border-amber-300 transition-colors"
            >
              <span>github.com/{content.org}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Topics */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
            {(content.topics ?? TOPICS).map((t) => (
              <span
                key={t}
                className="px-2.5 py-0.5 rounded-full bg-cyan-950/60 border border-cyan-500/30 font-mono text-[10px] text-cyan-300"
              >
                {t}
              </span>
            ))}
          </div>
        </header>

        {/* Centered Search & Language Filter Strip */}
        <div className="mb-6 px-4 py-3 rounded-3xl sm:rounded-full surface backdrop-blur-2xl border border-slate-700/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {languages.map((lang) => {
              const active = orgLang === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setOrgLang(lang)}
                  className={`px-3 py-1 rounded-full font-mono text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
                    active
                      ? 'bg-cyan-400 text-slate-950 font-bold'
                      : 'surface border border-slate-700/70 text-slate-300 hover:text-cyan-300'
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={orgQuery}
              onChange={(e) => setOrgQuery(e.target.value)}
              placeholder="Find a repository…"
              aria-label="Find a repository"
              className="w-full pl-8 pr-3 py-1.5 rounded-full surface border border-slate-700/70 font-mono text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        {/* Centered Repository Directory */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRepos.map((repo) => (
            <a
              key={repo.id}
              href={`/git?repo=${encodeURIComponent(repo.id)}`}
              className="group p-6 rounded-3xl surface backdrop-blur-xl border border-slate-700/70 hover:border-cyan-400/60 transition-all duration-200 flex flex-col justify-between hover:-translate-y-1 shadow-[0_8px_28px_rgba(0,0,0,0.32)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-2 font-mono text-base font-bold text-cyan-300 group-hover:text-cyan-200">
                    <FolderGit2 className="w-4 h-4 shrink-0" />
                    {repo.name}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/70 border border-emerald-500/40 font-mono text-[9px] uppercase text-emerald-300">
                    <Lock className="w-2.5 h-2.5" />
                    {repo.visibility}
                  </span>
                </div>

                <p className="font-sans text-sm text-slate-300 leading-relaxed mb-4">
                  {repo.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800/70 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-400">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: repo.languageColor }}
                    />
                    {repo.language}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GitBranch className="w-3 h-3" />
                    {repo.branch}
                  </span>
                  <span>{repo.license}</span>
                </div>
                <span className="inline-flex items-center gap-1 text-cyan-300 font-semibold">
                  Open
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    );
  }

  const latestCommit = activeRepo.commits[0];

  return (
    <div className={vStyle.shell}>
      {/* Top GitHub-Style Repo Header + Org Back-Link */}
      <div className="pt-6 pb-4 border-b border-slate-800/80 mb-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/git/org"
              title={`Back to ${content.org} organization`}
              className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg surface border border-slate-700/70 hover:border-cyan-400/60 font-mono text-xs text-slate-300 hover:text-cyan-300 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <img
                src={asset('logo')}
                alt={content.org}
                className="w-4 h-4 object-contain filter drop-shadow-[0_0_6px_rgba(56,189,248,0.8)]"
              />
              <span>{content.org}</span>
            </a>
            <span className="font-mono text-sm text-slate-500">/</span>
            <h1 className="font-mono text-lg sm:text-xl font-bold text-slate-100">
              {activeRepo.name}
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full surface border border-emerald-500/40 font-mono text-[10px] text-emerald-300">
              <Lock className="w-3 h-3" />
              {activeRepo.visibility}
            </span>
          </div>

          {/* Watch / Fork / Starred Bar */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg surface border border-slate-700/80 text-slate-300">
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              Watch <span className="px-1.5 py-0.2 rounded-full bg-slate-800 text-[10px]">1</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg surface border border-slate-700/80 text-slate-400">
              <GitFork className="w-3.5 h-3.5" />
              Fork <span className="px-1.5 py-0.2 rounded-full bg-slate-800 text-[10px]">0</span>
            </span>
            <button
              type="button"
              onClick={() => setStarred((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg surface border border-slate-700/80 hover:border-amber-400/60 text-slate-200 transition-colors cursor-pointer"
            >
              <Star className={`w-3.5 h-3.5 ${starred ? 'text-amber-400 fill-amber-400' : 'text-slate-400'}`} />
              {starred ? 'Starred' : 'Star'}{' '}
              <span className="px-1.5 py-0.2 rounded-full bg-slate-800 text-[10px]">{starred ? 1 : 0}</span>
            </button>
          </div>
        </div>

        {/* Top Navigation Tabs (Code / Commits / Security & Audit) + Repo Switcher */}
        <div className="mt-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <nav className="flex items-center gap-1 font-mono text-xs overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'code'
                  ? 'border-amber-400 text-slate-100 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              Code
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('commits')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'commits'
                  ? 'border-amber-400 text-slate-100 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              Commits
              <span className="px-1.5 py-0.5 rounded-full bg-slate-800 text-[10px] text-slate-300">
                {activeRepo.commits.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'security'
                  ? 'border-amber-400 text-slate-100 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Security & Audit
              <span className="px-1.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-[10px] text-emerald-300">
                PASS
              </span>
            </button>
          </nav>

          {/* Compact Org Repo Switcher Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {repos.map((r) => {
              const active = r.id === activeRepo.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => selectRepo(r)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[10px] transition-all cursor-pointer ${
                    active
                      ? 'bg-cyan-400 text-slate-950 font-bold'
                      : 'surface border border-slate-700/70 text-slate-300 hover:border-cyan-400/50'
                  }`}
                >
                  <FolderGit2 className="w-3 h-3" />
                  {r.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main 2-Column GitHub-Style Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (9 cols): Branch Bar + File Tree / Viewer / Commits */}
        <div className="lg:col-span-9 space-y-4">
          {/* Control Bar: Branch + Stats + Go to file + <> Code */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg surface border border-slate-700/80 text-slate-200 font-semibold">
                <GitBranch className="w-3.5 h-3.5 text-cyan-400" />
                {activeRepo.branch}
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </span>
              <span className="inline-flex items-center gap-1 text-slate-400">
                <GitBranch className="w-3.5 h-3.5" /> 3 Branches
              </span>
              <span className="inline-flex items-center gap-1 text-slate-400">
                <Tag className="w-3.5 h-3.5" /> 0 Tags
              </span>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={fileQuery}
                  onChange={(e) => {
                    setFileQuery(e.target.value);
                    setSelectedFile(null);
                    setActiveTab('code');
                  }}
                  placeholder="Go to file"
                  aria-label="Go to file"
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg surface border border-slate-700/80 font-mono text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowCloneMenu((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold transition-colors cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  Code
                  <ChevronDown className="w-3 h-3" />
                </button>

                {showCloneMenu && (
                  <div className="absolute right-0 mt-2 w-72 p-4 rounded-2xl surface dark:bg-slate-950 light:!bg-white border border-cyan-500/40 shadow-2xl z-30">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-2">
                      READ-ONLY HTTPS CLONE
                    </div>
                    <div className="flex items-center gap-1.5">
                      <code className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900/80 border border-slate-700 font-mono text-[11px] text-cyan-300 truncate">
                        {activeRepo.cloneUrl}
                      </code>
                      <button
                        type="button"
                        onClick={() => copyText(`git clone ${activeRepo.cloneUrl}`, 'clone')}
                        className="p-1.5 rounded-lg border border-slate-700 hover:border-cyan-400 text-slate-300 cursor-pointer"
                        title="Copy git clone command"
                      >
                        {copiedClone ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Glass Card: Code Tree / File Viewer / Commits / Security */}
          {activeTab === 'code' && (
            <div className="rounded-2xl surface backdrop-blur-2xl border border-slate-700/80 overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.4)]">
              {/* Latest Commit Header Strip */}
              <div className="px-4 py-3 bg-slate-900/60 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-[10px] font-bold text-cyan-300 shrink-0">
                    A
                  </span>
                  <span className="font-bold text-slate-100">arepodesir</span>
                  <span className="text-slate-400 truncate">
                    {latestCommit?.message ?? activeRepo.description}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-slate-400 shrink-0">
                  <span className="text-cyan-300">{latestCommit?.sha ?? activeRepo.branch}</span>
                  <span>{activeRepo.updatedAt}</span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('commits')}
                    className="inline-flex items-center gap-1 text-slate-200 hover:text-cyan-300 font-semibold cursor-pointer"
                  >
                    <History className="w-3.5 h-3.5" />
                    {activeRepo.commits.length} Commits
                  </button>
                </div>
              </div>

              {selectedFile ? (
                /* Inline File Code Viewer */
                <div>
                  <div className="px-4 py-2.5 border-b border-slate-800/80 flex items-center justify-between gap-2 bg-slate-950/40 font-mono text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => setSelectedFile(null)}
                        className="px-2 py-0.5 rounded-md border border-slate-700 text-cyan-300 hover:border-cyan-400 cursor-pointer shrink-0"
                      >
                        ← Tree
                      </button>
                      <span className="text-slate-200 truncate">{selectedFile.path}</span>
                      <span className="text-[10px] text-slate-500 shrink-0">{selectedFile.lines} lines</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(selectedFile.content, 'file')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-700 hover:border-cyan-400 text-[10px] text-slate-300 cursor-pointer shrink-0"
                    >
                      {copiedFile ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      {copiedFile ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <div className="p-4 overflow-x-auto font-mono text-xs leading-6 bg-slate-950/50">
                    <table className="w-full border-collapse">
                      <tbody>
                        {selectedFile.content.split('\n').map((line, i) => (
                          <tr key={i} className="hover:bg-cyan-500/5">
                            <td className="select-none pr-4 text-right text-slate-600 w-10 align-top">
                              {i + 1}
                            </td>
                            <td className="text-slate-200 whitespace-pre">{line}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                /* Full GitHub-Style 3-Column Directory & File Table */
                <div className="divide-y divide-slate-800/70">
                  {treeRows.map((row) => (
                    <button
                      key={row.name}
                      type="button"
                      onClick={() => {
                        if (row.file) {
                          setSelectedFile(row.file);
                        } else if (activeRepo.files[0]) {
                          setSelectedFile(activeRepo.files[0]);
                        }
                      }}
                      className="w-full px-4 py-2.5 hover:bg-cyan-500/5 transition-colors grid grid-cols-12 items-center gap-2 text-left font-mono text-xs cursor-pointer"
                    >
                      <div className="col-span-5 sm:col-span-4 flex items-center gap-2.5 min-w-0">
                        {row.kind === 'dir' ? (
                          <Folder className={`w-4 h-4 shrink-0 ${row.color}`} />
                        ) : (
                          <FileCode2 className="w-4 h-4 shrink-0 text-cyan-400" />
                        )}
                        <span className="text-slate-100 truncate hover:text-cyan-300">
                          {row.name}
                        </span>
                      </div>
                      <div className="col-span-5 sm:col-span-6 text-slate-400 truncate text-[11px]">
                        {row.commitMsg}
                      </div>
                      <div className="col-span-2 text-right text-slate-500 text-[11px] whitespace-nowrap">
                        {row.updated}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'commits' && (
            <div className="rounded-2xl surface backdrop-blur-2xl border border-slate-700/80 p-5 space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-widest text-cyan-400">
                VERIFIED COMMIT HISTORY · {activeRepo.fullName} ({activeRepo.branch})
              </div>
              {activeRepo.commits.map((commit) => {
                const isHighlighted =
                  highlightCommit !== null &&
                  commit.sha.toLowerCase() === highlightCommit.toLowerCase();
                return (
                  <div
                    key={commit.sha}
                    className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isHighlighted
                        ? 'bg-cyan-950/50 border-cyan-400 shadow-[0_0_20px_rgba(56,189,248,0.25)]'
                        : 'surface border-slate-800/80'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-950/80 border border-cyan-500/40 font-mono text-[11px] font-bold text-cyan-300">
                          <GitCommit className="w-3 h-3" />
                          {commit.sha}
                        </span>
                        {isHighlighted && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 font-mono text-[9px] uppercase text-amber-300">
                            REFERENCED FROM UPDATES
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-xs sm:text-sm text-slate-100">{commit.message}</p>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400 shrink-0">
                      <span>@{commit.author}</span>
                      <span>·</span>
                      <span>{commit.filesChanged} files</span>
                      <span>·</span>
                      <span>{commit.date}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'security' && (
            <div className="rounded-2xl surface backdrop-blur-2xl border border-emerald-500/35 p-6 space-y-4">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-emerald-300">
                <ShieldCheck className="w-4 h-4" />
                <span>PUBLIC AUDIT & ZERO-TELEMETRY VERIFICATION</span>
              </div>
              <p className="font-serif text-sm sm:text-base text-slate-300 leading-relaxed">
                Every repository under <strong className="text-slate-100">{content.org}</strong> is mirrored read-only for transparent community inspection. All configuration modules compile deterministically into a SHA-256 verified <code className="text-cyan-300">app.edn</code> bundle with zero external trackers.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
                <div className="p-3.5 rounded-xl surface border border-emerald-500/30 text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 mb-1.5" />
                  ViewConfIR Schema Validated
                </div>
                <div className="p-3.5 rounded-xl surface border border-cyan-500/30 text-cyan-300">
                  <Terminal className="w-4 h-4 mb-1.5" />
                  Zero Cloud Telemetry
                </div>
                <div className="p-3.5 rounded-xl surface border border-amber-400/30 text-amber-300">
                  <Lock className="w-4 h-4 mb-1.5" />
                  Read-Only Public Mirror
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT SIDEBAR (3 cols): About, Topics, Releases, Deployments, Contributors */}
        <aside className="lg:col-span-3 space-y-6 font-mono text-xs">
          {/* About */}
          <div className="pb-5 border-b border-slate-800/80 space-y-3">
            <h2 className="text-sm font-bold text-slate-100">About</h2>
            <p className="font-sans text-sm text-slate-300 leading-relaxed">
              {activeRepo.description}
            </p>
            <a
              href={content.sidebar?.websiteUrl ?? 'https://joinlogos.club'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-cyan-400 hover:underline font-semibold"
            >
              <Globe className="w-3.5 h-3.5" />
              {content.sidebar?.websiteLabel ?? 'joinlogos.club'}
            </a>

            {/* Topic Pills */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(content.topics ?? TOPICS).map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-0.5 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-[10px] text-cyan-300"
                >
                  {t}
                </span>
              ))}
            </div>

            <ul className="pt-2 space-y-2 text-slate-400">
              <li className="flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5" /> Readme
              </li>
              <li className="flex items-center gap-2">
                <Activity className="w-3.5 h-3.5" /> Activity
              </li>
              <li className="flex items-center gap-2">
                <Star className="w-3.5 h-3.5" /> 1 star
              </li>
              <li className="flex items-center gap-2">
                <Eye className="w-3.5 h-3.5" /> 1 watching
              </li>
              <li className="flex items-center gap-2">
                <GitFork className="w-3.5 h-3.5" /> 0 forks
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> {activeRepo.license} · Audit log
              </li>
            </ul>
          </div>

          {/* Releases */}
          <div className="pb-5 border-b border-slate-800/80 space-y-2">
            <h2 className="text-sm font-bold text-slate-100">Releases</h2>
            <p className="text-slate-400">{content.sidebar?.releaseLabel ?? 'v0.4.0'}</p>
          </div>

          {/* Deployments */}
          <div className="pb-5 border-b border-slate-800/80 space-y-2">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-100">Deployments</h2>
              <span className="px-1.5 py-0.5 rounded-full bg-slate-800 text-[10px] text-slate-300">2</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-semibold">{content.sidebar?.deploymentEnv ?? 'production'}</span>
              <span className="text-slate-500">live</span>
            </div>
          </div>

          {/* Packages */}
          <div className="pb-5 border-b border-slate-800/80 space-y-2">
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-cyan-400" /> Packages
            </h2>
            <p className="text-slate-400">{content.sidebar?.packageLabel ?? '@logos-os/conf'}</p>
          </div>

          {/* Contributors */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-cyan-400" /> Contributors
              </h2>
              <span className="px-1.5 py-0.5 rounded-full bg-slate-800 text-[10px] text-slate-300">1</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-gradient-to-br from-cyan-500/40 to-amber-500/40 border border-cyan-400/50 flex items-center justify-center font-bold text-slate-100">
                {(content.sidebar?.contributorHandle ?? 'A')[0]?.toUpperCase()}
              </span>
              <div>
                <div className="text-slate-100 font-bold">{content.sidebar?.contributorHandle ?? 'arepodesir'}</div>
                <div className="text-[10px] text-slate-400">{content.sidebar?.contributorName ?? 'Arepo Desir'}</div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default GitAuditView;
