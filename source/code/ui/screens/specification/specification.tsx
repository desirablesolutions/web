import React, { useMemo, useState } from 'react';
import { ShareDropdown } from '@/ui/components/share-dropdown';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  Layers,
  Menu,
  Printer,
  Search,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface SpecChapter {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  status: string;
  summary: string;
  sections: Array<{
    heading: string;
    body: string;
    code?: string;
    bullets?: string[];
  }>;
}

const SPEC_CHAPTERS: SpecChapter[] = [
  {
    id: 'preamble',
    number: '00',
    title: 'Preamble & Scope',
    subtitle: 'Metaprogram Definition, Normative Conformance & Design Invariants',
    status: 'NORMATIVE · M1-v0.0.5',
    summary:
      'LOGOS-OS is a sovereign, local-first metaprogram designed to unify personal knowledge graphs, autonomous AI agents, cybernetic feedback loops, and cooperative civic infrastructure under human control.',
    sections: [
      {
        heading: '0.1 What Is a Metaprogram?',
        body: 'Unlike conventional operating systems that isolate applications into proprietary silos, a metaprogram provides a unified symbolic substrate where data, user interfaces, agent workflows, and governance rules are declared as inspectable, composable structures.',
        bullets: [
          'MUST operate local-first with zero mandatory cloud dependency.',
          'MUST preserve full user ownership of identity, keys, and memory graphs.',
          'SHOULD interoperate with open federated protocols (Matrix, ActivityPub, ATProto, Nostr, RSS/JSON Feed).',
          'MUST NOT enclose collective human knowledge behind extractive paywalls.',
        ],
      },
      {
        heading: '0.2 Conformance & Versioning',
        body: 'This specification follows semantic epoch versioning (Mach 1 · M1-v0.0.5). Normative keywords MUST, MUST NOT, SHOULD, and MAY are interpreted as described in RFC 2119.',
      },
    ],
  },
  {
    id: 'kernel',
    number: '01',
    title: 'Ontological Kernel (Mach 1)',
    subtitle: 'Peirce Triadic Grounding, Sinthome Binding & Cybernetic Loop',
    status: 'CORE RUNTIME',
    summary:
      'The Mach 1 Kernel anchors raw sensory telemetry, linguistic signifiers, and lived human intent into a single verifiable neuro-symbolic loop.',
    sections: [
      {
        heading: '1.1 Triadic Semiotic Grounding',
        body: 'Every observable event inside LOGOS-OS is represented as a Peircean triad—linking a Representamen (signal), Object (referent), and Interpretant (contextual meaning)—preventing hallucinated or ungrounded state transitions.',
        code: `(triad\n  :representamen :telemetry/sensor-frame\n  :object        :world/local-node\n  :interpretant  :action/homeostatic-adjust)`,
      },
      {
        heading: '1.2 Borromean Sinthome Binding',
        body: 'Drawing on Jacques Lacan’s topological Sinthome, the kernel maintains a 4th binding ring that keeps Real (hardware/physical state), Symbolic (schemas/code), and Imaginary (UI/models) coherent without collapsing user autonomy.',
      },
    ],
  },
  {
    id: 'love-lang',
    number: '02',
    title: 'L.O.V.E. Metalanguage',
    subtitle: 'Bracket-Only RPN Lisp Grammar & .love Declarative Modules',
    status: 'LANGUAGE SPEC',
    summary:
      'L.O.V.E. (Logiontic Ontological Verification Engine) is a deterministic, bracket-only Reverse Polish Notation (RPN) Lisp designed for both human readability and zero-ambiguity machine verification.',
    sections: [
      {
        heading: '2.1 Deterministic Grammar',
        body: 'All expressions evaluate left-to-right on an explicit value stack with pure functional boundaries and effect capabilities declared upfront.',
        code: `[ "sovereign-node" :identity/bind ]\n[ :memory/graph :local-first :sync/crdt :wire ]\n[ :verify/sha256 :commit ]`,
      },
      {
        heading: '2.2 Capability-Based Effects',
        body: 'No `.love` module MAY access network, filesystem, or external agent endpoints without an explicit signed capability token granted by the human operator.',
      },
    ],
  },
  {
    id: 'viewconfir',
    number: '03',
    title: 'ViewConfIR & EDN Architecture',
    subtitle: 'Single-Bundle app.edn Boot, Schema Validation & Zero-Drift Surfaces',
    status: 'UI SUBSTRATE',
    summary:
      'Every interface surface in LOGOS-OS compiles from declarative EDN modules into a single SHA-256 verified `app.edn` bundle, eliminating runtime configuration drift.',
    sections: [
      {
        heading: '3.1 Compile-Time Topology Integrity',
        body: 'The build pipeline validates every ViewConfIR module, route registry entry, and static asset reference before emitting production artifacts.',
        bullets: [
          'Deterministic SHA-256 content hash stamped on `app.edn`.',
          'Inlined critical stylesheets for instant, resilient cold-cache first paint.',
          'Strict separation between domain data, locale packs, and presentational chrome.',
        ],
      },
    ],
  },
  {
    id: 'foremerge',
    number: '04',
    title: 'Foremerge & Agent Swarms',
    subtitle: 'Intent Publishing, Semantic Scope Claims & Conflict-Free ChangeSets',
    status: 'COORDINATION',
    summary:
      'Foremerge enables parallel human and AI contributors to coordinate work without silent overwrites or merge chaos.',
    sections: [
      {
        heading: '4.1 Coordination Lifecycle',
        body: 'Before modifying shared state, an agent MUST publish a structured Intent and claim its semantic scope. Completed work is submitted as a verifiable ChangeSet.',
        bullets: [
          '1. Register Agent & Query Active Work',
          '2. Publish Intent & Claim Semantic Scope',
          '3. Detect & Resolve Semantic Conflicts Early',
          '4. Run Trusted Verification & Accept ChangeSet',
        ],
      },
    ],
  },
  {
    id: 'p2p-sync',
    number: '05',
    title: 'P2P, Matrix & Federated Sync',
    subtitle: 'Local-First CRDTs, Open Discovery & Anti-Silo Bridges',
    status: 'NETWORKING',
    summary:
      'LOGOS-OS treats the open web and peer-to-peer meshes as first-class citizens—publishing machine-readable discovery manifests for crawlers, bots, and federated peers.',
    sections: [
      {
        heading: '5.1 Canonical Discovery Endpoints',
        body: 'Every sovereign LOGOS-OS node exposes standardized syndication and discovery routes:',
        bullets: [
          '/rss.xml — RSS 2.0 syndication feed',
          '/feed.json — JSON Feed 1.1 structured stream',
          '/llms.txt — AI/LLM crawler index & project map',
          '/p2p.json — Matrix, ActivityPub, ATProto & Nostr peer manifest',
        ],
      },
    ],
  },
  {
    id: 'governance',
    number: '06',
    title: 'DCO Governance & Economics',
    subtitle: 'Decentralized Cooperative Organization & Open Ledger Commons',
    status: 'INSTITUTIONAL',
    summary:
      'LOGOS-OS is stewarded as public digital infrastructure under a Decentralized Cooperative Organization (DCO) with transparent finances and capped executive compensation.',
    sections: [
      {
        heading: '6.1 Economic Invariants',
        body: 'Surplus value generated by the ecosystem is reinvested into open-source maintainers, community hardware grants, and crisis relief rather than extractive shareholder dividends.',
        bullets: [
          'Transparent public ledger published at /finance.',
          'Founder compensation capped (~$30K/yr) to align incentives with public utility.',
          'Cooperative member voting on roadmap and treasury allocations.',
        ],
      },
    ],
  },
  {
    id: 'security',
    number: '07',
    title: 'Security, Ethics & Compliance',
    subtitle: 'Tolerance as a Peace Treaty, Local Cryptography & Public Auditability',
    status: 'ETHICS & TRUST',
    summary:
      'Security in LOGOS-OS encompasses both cryptographic integrity and social resilience against predatory or authoritarian capture.',
    sections: [
      {
        heading: '7.1 The Peace-Treaty Social Contract',
        body: 'Guided by Karl Popper’s Paradox of Tolerance and Yonatan Zunger’s peace-treaty model, the commons protects every participant who abides by mutual dignity while maintaining clear boundaries against bad-faith predation.',
      },
      {
        heading: '7.2 Cryptographic & Audit Guarantees',
        body: 'All repositories remain publicly auditable via /git, all user data is encrypted at rest locally, and zero third-party ad trackers are permitted anywhere in the runtime.',
      },
    ],
  },
];

export const SpecificationView: React.FC = () => {
  const [activeId, setActiveId] = useState<string>(SPEC_CHAPTERS[0]!.id);
  const [pdfAllMode, setPdfAllMode] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(100);
  const [search, setSearch] = useState<string>('');
  const [mobileTocOpen, setMobileTocOpen] = useState<boolean>(false);

  const filteredChapters = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return SPEC_CHAPTERS;
    return SPEC_CHAPTERS.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.sections.some(
          (s) =>
            s.heading.toLowerCase().includes(q) ||
            s.body.toLowerCase().includes(q),
        ),
    );
  }, [search]);

  const activeIndex = SPEC_CHAPTERS.findIndex((c) => c.id === activeId);
  const activeChapter = SPEC_CHAPTERS[activeIndex] ?? SPEC_CHAPTERS[0]!;

  const selectChapter = (id: string) => {
    setActiveId(id);
    setMobileTocOpen(false);
    if (pdfAllMode && typeof document !== 'undefined') {
      const el = document.getElementById(`spec-${id}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const chaptersToRender = pdfAllMode ? filteredChapters : [activeChapter];

  return (
    <div className="relative w-full pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Top Toolbar (PDF Reader Chrome) */}
      <div className="sticky top-16 z-30 mb-6 px-4 py-3 rounded-2xl surface backdrop-blur-2xl border border-cyan-500/30 shadow-[0_10px_32px_rgba(0,0,0,0.35)] print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileTocOpen((v) => !v)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-700/80 text-cyan-300 font-mono text-xs cursor-pointer"
              aria-label="Toggle chapter sidebar"
            >
              {mobileTocOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span>Chapters</span>
            </button>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-950/70 border border-cyan-400/40 font-mono text-[10px] uppercase tracking-widest text-cyan-300 shrink-0">
              <FileText className="w-3.5 h-3.5" />
              LOGOS-SPEC · M1-v0.0.5
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode Toggle: Full PDF Sheets vs Single Chapter */}
            <div className="inline-flex rounded-xl border border-slate-700/80 p-0.5 font-mono text-[10px]">
              <button
                type="button"
                onClick={() => setPdfAllMode(true)}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1 ${
                  pdfAllMode ? 'bg-cyan-400 text-slate-950 font-bold' : 'text-slate-300 hover:text-cyan-300'
                }`}
              >
                <Layers className="w-3 h-3" />
                <span>PDF Sheets</span>
              </button>
              <button
                type="button"
                onClick={() => setPdfAllMode(false)}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1 ${
                  !pdfAllMode ? 'bg-cyan-400 text-slate-950 font-bold' : 'text-slate-300 hover:text-cyan-300'
                }`}
              >
                <BookOpen className="w-3 h-3" />
                <span>Chapter View</span>
              </button>
            </div>

            {/* Zoom Controls */}
            <div className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-xl border border-slate-700/80 font-mono text-[10px] text-slate-300">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(85, z - 10))}
                className="p-0.5 hover:text-cyan-300 cursor-pointer"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="w-9 text-center">{zoom}%</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(115, z + 10))}
                className="p-0.5 hover:text-cyan-300 cursor-pointer"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Print / Save as PDF */}
            <button
              type="button"
              onClick={() => typeof window !== 'undefined' && window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Save PDF</span>
            </button>

            <ShareDropdown
              title="LOGOS-OS Official Metaprogram Specification (M1-v0.0.5)"
              text="Read the official LOGOS-OS Metaprogram Specification: Mach 1 Kernel, L.O.V.E. Metalanguage, ViewConfIR, Foremerge, P2P Sync, and DCO Governance."
              path="/specification"
              label="Share"
            />
          </div>
        </div>
      </div>

      {/* Main Split Layout: Sticky Chapter Sidebar + PDF Sheet Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Chapter Sidebar */}
        <aside
          aria-label="Specification chapters"
          className={`lg:col-span-3 lg:sticky lg:top-36 p-4 rounded-3xl surface border border-slate-700/70 space-y-3 print:hidden ${
            mobileTocOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="font-mono text-[10px] uppercase tracking-widest text-cyan-400">
            SPECIFICATION CHAPTERS ({SPEC_CHAPTERS.length})
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter chapters..."
              aria-label="Filter specification chapters"
              className="w-full pl-8 pr-3 py-1.5 rounded-xl surface border border-slate-700/70 font-mono text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <nav className="space-y-1 max-h-[60vh] overflow-y-auto pr-1">
            {filteredChapters.map((ch) => {
              const isActive = ch.id === activeId;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => selectChapter(ch.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                    isActive
                      ? 'bg-cyan-500/15 border-cyan-400/60 text-cyan-200'
                      : 'border-transparent hover:border-slate-700/80 text-slate-300 hover:text-cyan-300'
                  }`}
                >
                  <span className="font-mono text-[10px] text-cyan-400/90 mt-0.5 shrink-0">
                    {ch.number}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-['Cinzel',serif] text-xs font-bold leading-snug">
                      {ch.title}
                    </span>
                    <span className="block font-mono text-[9px] text-slate-400 truncate mt-0.5">
                      {ch.status}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* PDF Document Viewport */}
        <div className="lg:col-span-9 space-y-6">
          <div
            style={{ fontSize: `${zoom}%` }}
            className="space-y-6 transition-all"
          >
            {chaptersToRender.map((chapter, idx) => {
              const pageNum = SPEC_CHAPTERS.findIndex((c) => c.id === chapter.id) + 1;
              return (
                <article
                  key={chapter.id}
                  id={`spec-${chapter.id}`}
                  className="p-6 sm:p-10 md:p-12 rounded-3xl surface border border-slate-700/80 shadow-[0_18px_52px_rgba(0,0,0,0.45)] scroll-mt-36 print:shadow-none print:border-slate-300 print:break-after-page"
                >
                  {/* PDF Page Running Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-slate-800/80 font-mono text-[10px] uppercase tracking-widest text-slate-400">
                    <span>LOGOS-OS OFFICIAL METAPROGRAM SPECIFICATION</span>
                    <span className="text-cyan-400">
                      CHAPTER {chapter.number} · PAGE {pageNum} OF {SPEC_CHAPTERS.length}
                    </span>
                  </div>

                  {/* Title Block */}
                  <header className="mb-8">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-cyan-950/70 border border-cyan-400/40 font-mono text-[10px] uppercase tracking-widest text-cyan-300 mb-3">
                      {chapter.status}
                    </span>
                    <h1 className="font-['Cinzel',serif] text-2xl sm:text-4xl font-black text-slate-100 leading-tight">
                      {chapter.number} · {chapter.title}
                    </h1>
                    <p className="mt-1.5 font-mono text-xs text-amber-300/90 uppercase tracking-wider">
                      {chapter.subtitle}
                    </p>
                    <p className="mt-4 font-serif text-sm sm:text-base text-slate-200 leading-relaxed p-4 rounded-2xl bg-cyan-950/20 border border-cyan-500/20">
                      {chapter.summary}
                    </p>
                  </header>

                  {/* Chapter Sections */}
                  <div className="space-y-6">
                    {chapter.sections.map((sec) => (
                      <section key={sec.heading} className="space-y-3">
                        <h2 className="font-['Cinzel',serif] text-lg sm:text-xl font-bold text-slate-100">
                          {sec.heading}
                        </h2>
                        <p className="font-serif text-sm sm:text-base text-slate-300 leading-relaxed">
                          {sec.body}
                        </p>
                        {sec.code && (
                          <pre className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 overflow-x-auto font-mono text-xs text-cyan-300 leading-relaxed">
                            <code>{sec.code}</code>
                          </pre>
                        )}
                        {sec.bullets && (
                          <ul className="space-y-2 pl-1">
                            {sec.bullets.map((b) => (
                              <li
                                key={b}
                                className="flex items-start gap-2.5 font-serif text-sm text-slate-300 leading-relaxed"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-2 shrink-0" />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </section>
                    ))}
                  </div>

                  {/* PDF Page Running Footer */}
                  <footer className="mt-10 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-500">
                    <span>DOC-ID: LOGOS-SPEC-M1-v0.0.5 · AGPLv3 + DCO COMMONS</span>
                    <span>PAGE {pageNum} / {SPEC_CHAPTERS.length}</span>
                  </footer>

                  {/* Single-Chapter Prev / Next Controls */}
                  {!pdfAllMode && idx === 0 && (
                    <div className="mt-6 pt-5 border-t border-slate-800/80 flex items-center justify-between gap-3 print:hidden">
                      <button
                        type="button"
                        disabled={activeIndex <= 0}
                        onClick={() => activeIndex > 0 && setActiveId(SPEC_CHAPTERS[activeIndex - 1]!.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-700/80 hover:border-cyan-400 text-slate-200 font-mono text-xs disabled:opacity-40 cursor-pointer disabled:cursor-default"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Previous</span>
                      </button>
                      <button
                        type="button"
                        disabled={activeIndex >= SPEC_CHAPTERS.length - 1}
                        onClick={() =>
                          activeIndex < SPEC_CHAPTERS.length - 1 &&
                          setActiveId(SPEC_CHAPTERS[activeIndex + 1]!.id)
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-700/80 hover:border-cyan-400 text-slate-200 font-mono text-xs disabled:opacity-40 cursor-pointer disabled:cursor-default"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default SpecificationView;
