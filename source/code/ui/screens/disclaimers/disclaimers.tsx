import React, { useMemo, useState } from 'react';
import { confSurface } from '@/configs/surface';
import { ShareDropdown } from '@/ui/components/share-dropdown';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Scale,
  Search,
  ShieldAlert,
  XCircle,
} from 'lucide-react';

interface SiteMeta {
  machVersion?: string;
  brand?: { dotted?: string };
}

interface AiMatrixRow {
  aspect: string;
  degree: string;
  tool: string;
  oversight: string;
}

interface AzDisclaimer {
  letter: string;
  title: string;
  isStatement: string;
  isNotStatement: string;
}

const OFFICIAL_AI_TOOL =
  'L.O.V.E. Metalanguage + Liquid Foundation Model (fine-tuned on LOGOS-OS work)';

const AI_USAGE_MATRIX: AiMatrixRow[] = [
  {
    aspect: 'Metaprogram Specification & Formalisms',
    degree: 'Co-Authored (40% AI / 60% Human)',
    tool: OFFICIAL_AI_TOOL,
    oversight: 'Line-by-line human architectural review & SHA-256 bundle validation.',
  },
  {
    aspect: 'UI, ViewConfIR & EDN Schemas',
    degree: 'Assistive Generation (50% AI / 50% Human)',
    tool: OFFICIAL_AI_TOOL,
    oversight: 'Strict TypeScript, Astro check (0 errors), and asset manifest verification.',
  },
  {
    aspect: 'Multilingual Localization (8 Locales)',
    degree: 'Machine-Assisted Draft (70% AI / 30% Human)',
    tool: OFFICIAL_AI_TOOL,
    oversight: 'Deterministic i18n cache with ongoing native-speaker community review.',
  },
  {
    aspect: 'Theory, Citations & Archival Summaries',
    degree: 'Research Synthesis (30% AI / 70% Human)',
    tool: OFFICIAL_AI_TOOL,
    oversight: 'Grounded in primary texts, public archives, and verifiable citations.',
  },
  {
    aspect: 'Legal, Financial & Governance Decisions',
    degree: 'Human-Only Gate (0% Autonomous AI)',
    tool: OFFICIAL_AI_TOOL + ' (formatting only)',
    oversight: 'All binding legal, treasury, and DCO governance actions are strictly human-authorized.',
  },
];

const AZ_DISCLAIMERS: AzDisclaimer[] = [
  {
    letter: 'A',
    title: 'Accuracy & Archival Research',
    isStatement: 'Good-faith educational, theoretical, and engineering documentation.',
    isNotStatement: 'Guaranteed free of typographical errors, omissions, or historical debate.',
  },
  {
    letter: 'B',
    title: 'Beta & Experimental Software ("AS IS")',
    isStatement: 'An active, evolving open-source metaprogram under continuous development.',
    isNotStatement: 'Mission-critical, life-support, or fault-free commercial software.',
  },
  {
    letter: 'C',
    title: 'Copyright, Fair Use & Open-Source Licensing',
    isStatement: 'Open-source commons work respecting AGPLv3, attribution, and fair-use scholarship.',
    isNotStatement: 'An infringement on third-party copyrights or proprietary source code.',
  },
  {
    letter: 'D',
    title: 'Data Sovereignty & Local-First Responsibility',
    isStatement: 'Designed so you hold your own local data, backups, and device state.',
    isNotStatement: 'A custodial cloud backup provider liable for local device loss.',
  },
  {
    letter: 'E',
    title: 'External Links & Third-Party Protocols',
    isStatement: 'Interoperable with open web standards, archives, and federated networks.',
    isNotStatement: 'Responsible for the uptime, content, or policies of external websites.',
  },
  {
    letter: 'F',
    title: 'Financial, Investment & Token Non-Advice',
    isStatement: 'Transparent open-ledger documentation of cooperative economics.',
    isNotStatement: 'Financial, investment, tax, securities, or brokerage advice or solicitation.',
  },
  {
    letter: 'G',
    title: 'Governance & DCO Non-Fiduciary Notice',
    isStatement: 'A participatory framework for cooperative public digital infrastructure.',
    isNotStatement: 'A registered fiduciary, bank, trust, or regulated investment vehicle.',
  },
  {
    letter: 'H',
    title: 'Hardware, IoT & Edge Deployment Safety',
    isStatement: 'Reference specifications for sovereign local and edge computing.',
    isNotStatement: 'Certified for medical, aviation, industrial safety, or hazardous control systems.',
  },
  {
    letter: 'I',
    title: 'Illegal Activity Prohibition (Zero Tolerance)',
    isStatement: 'Strictly lawful, peaceful, rights-respecting public digital infrastructure.',
    isNotStatement: 'Intended, licensed, or endorsed for any illegal, violent, fraudulent, or harmful activity whatsoever.',
  },
  {
    letter: 'J',
    title: 'Jurisdictional & International Compliance',
    isStatement: 'Accessible globally as public educational and open-source material.',
    isNotStatement: 'A representation that every feature is compliant in every local jurisdiction without user diligence.',
  },
  {
    letter: 'K',
    title: 'Keys, Cryptography & Self-Custody',
    isStatement: 'Built around user-controlled cryptographic identity and open standards.',
    isNotStatement: 'Capable of recovering lost private keys, passphrases, or self-custodied credentials.',
  },
  {
    letter: 'L',
    title: 'Legal Non-Advice',
    isStatement: 'Plain-language transparency about project boundaries and licenses.',
    isNotStatement: 'Formal legal advice or the creation of an attorney-client relationship.',
  },
  {
    letter: 'M',
    title: 'Medical, Psychological & Clinical Non-Advice',
    isStatement: 'Includes philosophical and psychoanalytic theory (e.g., Bateson, Lacan) for systems design.',
    isNotStatement: 'Medical, psychiatric, therapeutic, or clinical diagnosis or treatment.',
  },
  {
    letter: 'N',
    title: 'No Warranty & Limitation of Liability',
    isStatement: 'Provided "AS IS" and "AS AVAILABLE" to the fullest extent permitted by law.',
    isNotStatement: 'Covered by express or implied warranties of merchantability or fitness for a particular purpose.',
  },
  {
    letter: 'O',
    title: 'Open-Source Contributions & Public Auditability',
    isStatement: 'Publicly auditable via Git repositories and verifiable build manifests.',
    isNotStatement: 'A closed-source black box or secret proprietary enterprise service.',
  },
  {
    letter: 'P',
    title: 'Privacy, Zero-Tracking & Telemetry',
    isStatement: 'Designed with zero third-party ad trackers and transparent local storage.',
    isNotStatement: 'A data-brokerage platform or surveillance advertising network.',
  },
  {
    letter: 'Q',
    title: 'Quotes, Historical Figures & Non-Endorsement',
    isStatement: 'Cites historical thinkers, scientists, and human-rights leaders for educational context.',
    isNotStatement: 'A claim that cited estates, institutions, or living authors endorse LOGOS-OS.',
  },
  {
    letter: 'R',
    title: 'Roadmap & Forward-Looking Statements',
    isStatement: 'A living engineering roadmap reflecting current community goals and milestones.',
    isNotStatement: 'A binding delivery guarantee or commercial service-level agreement (SLA).',
  },
  {
    letter: 'S',
    title: 'Security Research & Responsible Disclosure',
    isStatement: 'Welcomes good-faith, lawful vulnerability reporting and peer review.',
    isNotStatement: 'Authorization for unauthorized intrusion, denial-of-service, or destructive testing.',
  },
  {
    letter: 'T',
    title: 'Trademarks & Comparative Commentary',
    isStatement: 'References third-party companies (e.g., Apple, Microsoft, Google, Notion) strictly for nominative comparison.',
    isNotStatement: 'Affiliated with, sponsored by, or claiming ownership of any third-party trademarks.',
  },
  {
    letter: 'U',
    title: 'User-Generated Content & Federated Mesh Nodes',
    isStatement: 'Supports independent peer nodes and community-submitted questions.',
    isNotStatement: 'Liable for content hosted or transmitted by independent third-party P2P or Matrix servers.',
  },
  {
    letter: 'V',
    title: 'Voluntary Participation & Community Conduct',
    isStatement: 'Governed by a mutual peace-treaty code of dignity and voluntary participation.',
    isNotStatement: 'An obligation to host harassment, hate, predation, or bad-faith disruption.',
  },
  {
    letter: 'W',
    title: 'Web Availability & Force Majeure',
    isStatement: 'Engineered for resilient static delivery and cold-cache first paint.',
    isNotStatement: 'Immune to upstream ISP outages, DNS disruptions, or force majeure events.',
  },
  {
    letter: 'X',
    title: 'Cross-Border Export & Sanctions Compliance',
    isStatement: 'Published as publicly available open-source research and software.',
    isNotStatement: 'Exempt from applicable local export-control or lawful compliance obligations of end users.',
  },
  {
    letter: 'Y',
    title: 'Youth Safety & Age-Appropriate Access',
    isStatement: 'General-audience educational and software engineering documentation.',
    isNotStatement: 'Directed at collecting personal data from children under 13 (or applicable regional age of consent).',
  },
  {
    letter: 'Z',
    title: 'Zero-Liability Catch-All & Severability',
    isStatement: 'If any clause is held unenforceable, all remaining disclaimers remain in full force.',
    isNotStatement: 'A waiver of any statutory rights or protections afforded to open-source contributors.',
  },
];

export const DisclaimersView: React.FC = () => {
  const siteConf = confSurface.resolveView<SiteMeta>('site').props;
  const versionTag = siteConf?.machVersion ?? 'M1';
  const [query, setQuery] = useState('');
  const [activeLetter, setActiveLetter] = useState<string>('ALL');

  const filteredDisclaimers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AZ_DISCLAIMERS.filter((item) => {
      if (activeLetter !== 'ALL' && item.letter !== activeLetter) return false;
      if (!q) return true;
      return (
        item.letter.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.isStatement.toLowerCase().includes(q) ||
        item.isNotStatement.toLowerCase().includes(q)
      );
    });
  }, [query, activeLetter]);

  return (
    <div className="relative w-full pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Masthead */}
      <header className="pt-4 pb-8 border-b border-slate-800/80 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/70 border border-amber-400/40 font-mono text-[10px] uppercase tracking-widest text-amber-300">
            <Scale className="w-3.5 h-3.5" />
            LEGAL · A–Z DISCLAIMERS &amp; AI PROVENANCE ({versionTag})
          </span>
          <ShareDropdown
            title="LOGOS-OS Legal Disclaimers (A–Z) & AI Provenance Matrix"
            text="Complete A–Z legal disclaimers on what LOGOS-OS is and isn't, plus our official AI usage matrix."
            path="/disclaimers"
            label="Share Disclaimers"
          />
        </div>

        <h1 className="font-['Cinzel',serif] text-3xl sm:text-5xl font-black text-slate-100 leading-tight">
          Legal Disclaimers <span className="text-cyan-400">(A–Z)</span>
        </h1>
        <p className="font-serif text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
          Plain-language, comprehensive CYA legal boundaries detailing exactly what LOGOS-OS{' '}
          <strong className="text-emerald-300">IS</strong> and what it{' '}
          <strong className="text-rose-300">IS NOT</strong>—including our strict zero-tolerance
          prohibition on illegal activity and our full AI provenance matrix.
        </p>
      </header>

      {/* Core IS vs IS NOT Executive Summary */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="p-6 rounded-3xl surface border border-emerald-500/35 space-y-3">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-emerald-300 font-bold">
            <CheckCircle2 className="w-4 h-4" />
            <span>What LOGOS-OS IS</span>
          </div>
          <ul className="space-y-2 font-serif text-sm text-slate-200 leading-relaxed">
            <li>• An open-source, local-first sovereign metaprogram and research compendium.</li>
            <li>• Public digital infrastructure built for lawful, peaceful human coordination.</li>
            <li>• Transparently audited via public Git repositories and deterministic EDN configs.</li>
          </ul>
        </div>

        <div className="p-6 rounded-3xl surface border border-rose-500/35 space-y-3">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-rose-300 font-bold">
            <ShieldAlert className="w-4 h-4" />
            <span>What LOGOS-OS IS NOT</span>
          </div>
          <ul className="space-y-2 font-serif text-sm text-slate-200 leading-relaxed">
            <li>• NOT for any illegal, harmful, fraudulent, or unlawful purpose whatsoever.</li>
            <li>• NOT financial, investment, legal, medical, or clinical advice.</li>
            <li>• NOT warranted as fault-free, mission-critical, or endorsed by cited third parties.</li>
          </ul>
        </div>
      </section>

      {/* Official AI Usage & Provenance Matrix */}
      <section className="p-6 sm:p-8 rounded-3xl surface border border-cyan-500/35 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-cyan-300 font-bold">
            <Cpu className="w-4 h-4" />
            <span>Official AI Usage &amp; Provenance Disclaimer Matrix</span>
          </div>
          <span className="px-3 py-1 rounded-full bg-cyan-950/70 border border-cyan-400/40 font-mono text-[10px] text-cyan-200">
            STACK: L.O.V.E. + LIQUID FOUNDATION MODEL
          </span>
        </div>

        <p className="font-serif text-sm text-slate-300 leading-relaxed">
          In our unique architecture, every AI-assisted workflow across this site and metaprogram uses{' '}
          <strong className="text-cyan-300">{OFFICIAL_AI_TOOL}</strong>—under strict human-in-the-loop
          verification.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                <th className="py-3 pr-4">Aspect</th>
                <th className="py-3 pr-4">Degree of AI Use</th>
                <th className="py-3 pr-4">Official Tool / Stack</th>
                <th className="py-3">Human Oversight</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 font-serif text-xs sm:text-sm">
              {AI_USAGE_MATRIX.map((row) => (
                <tr key={row.aspect} className="align-top">
                  <td className="py-3.5 pr-4 font-bold text-slate-100">{row.aspect}</td>
                  <td className="py-3.5 pr-4 font-mono text-xs text-amber-300">{row.degree}</td>
                  <td className="py-3.5 pr-4 font-mono text-xs text-cyan-300">{row.tool}</td>
                  <td className="py-3.5 text-slate-300">{row.oversight}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* A-Z Disclaimers Filter & Directory */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-bold text-slate-100">
            A–Z CYA Disclaimers Directory
          </h2>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search A–Z..."
              aria-label="Search A to Z disclaimers"
              className="w-full pl-9 pr-3 py-1.5 rounded-full surface border border-slate-700/70 font-mono text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        {/* A-Z Quick Jump Bar */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveLetter('ALL')}
            className={`px-2.5 py-1 rounded-lg font-mono text-[10px] uppercase cursor-pointer transition-colors ${
              activeLetter === 'ALL'
                ? 'bg-cyan-400 text-slate-950 font-bold'
                : 'surface border border-slate-700/70 text-slate-300 hover:border-cyan-400/50'
            }`}
          >
            ALL (26)
          </button>
          {AZ_DISCLAIMERS.map((d) => (
            <button
              key={d.letter}
              type="button"
              onClick={() => setActiveLetter(d.letter)}
              className={`w-7 h-7 rounded-lg font-mono text-[10px] font-bold cursor-pointer transition-colors ${
                activeLetter === d.letter
                  ? 'bg-cyan-400 text-slate-950'
                  : 'surface border border-slate-700/70 text-slate-300 hover:border-cyan-400/50'
              }`}
            >
              {d.letter}
            </button>
          ))}
        </div>

        {/* A-Z Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredDisclaimers.map((d) => (
            <article
              key={d.letter}
              className="p-5 rounded-2xl surface border border-slate-700/70 space-y-3"
            >
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-xl bg-cyan-950/80 border border-cyan-400/40 flex items-center justify-center font-mono text-xs font-bold text-cyan-300 shrink-0">
                  {d.letter}
                </span>
                <h3 className="font-['Cinzel',serif] text-base font-bold text-slate-100">
                  {d.title}
                </h3>
              </div>

              <div className="space-y-2 text-xs sm:text-sm font-serif">
                <p className="flex items-start gap-2 text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="font-mono text-[10px] uppercase text-emerald-300 mr-1.5">
                      IS:
                    </strong>
                    {d.isStatement}
                  </span>
                </p>
                <p className="flex items-start gap-2 text-slate-300">
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="font-mono text-[10px] uppercase text-rose-300 mr-1.5">
                      IS NOT:
                    </strong>
                    {d.isNotStatement}
                  </span>
                </p>
              </div>
            </article>
          ))}
        </div>

        {filteredDisclaimers.length === 0 && (
          <div className="p-6 rounded-2xl surface border border-slate-800 text-center font-mono text-xs text-slate-400 flex items-center justify-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>No matching disclaimers found.</span>
          </div>
        )}
      </section>
      </div>
    </div>
  );
};

export default DisclaimersView;
