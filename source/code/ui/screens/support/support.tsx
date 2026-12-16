import React from 'react';
import { confSurface } from '@/configs/surface';
import { ShareDropdown } from '@/ui/components/share-dropdown';
import {
  ArrowUpRight,
  Blocks,
  Coins,
  HeartHandshake,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';

interface SiteMeta {
  machVersion?: string;
}

const GAME_THEORY_GOTCHAS = [
  {
    title: 'Prisoner’s Dilemma → Assurance Contracts',
    gotcha: 'Under extractive capitalism, defection (enclosing data, cutting corners, selling ads) is rewarded while cooperation is penalized.',
    subversion: 'Crowdfunded assurance contracts flip the payoff matrix: contributions pool toward shared sovereign infrastructure and unlock on verifiable public milestones.',
  },
  {
    title: 'Venture Capture → Non-Company NGO + DCO',
    gotcha: 'Taking traditional VC equity legally binds a project to a 10x exit—forcing enshittification, paywalls, and surveillance once growth slows.',
    subversion: 'Merging an NGO public-utility mandate with a Decentralized Cooperative Organization (DCO) removes the exit trap permanently—capped founder pay (~$30K/yr) and open ledger governance.',
  },
  {
    title: 'Platform Lock-In → Sovereign Infrastructure',
    gotcha: 'Cloud monopolies rent back your own memory, social graph, and compute while keeping the switching cost artificially high.',
    subversion: 'Upgrading the public to local-first, open-source infrastructure (EDN, AGPLv3, P2P/Matrix) guarantees permanent exit rights and zero-rent digital sovereignty.',
  },
  {
    title: 'Attention Extraction → Desire Contracts',
    gotcha: 'Ad-driven markets manufacture artificial outrage and compulsive consumption rather than fulfilling real human needs.',
    subversion: 'Organizing around explicit human desires as transparent blockchain contracts aligns funding directly with verified real-world outcomes.',
  },
];

const DESIRE_CONTRACT_STEPS = [
  {
    step: '01',
    title: 'Declare Shared Desire',
    body: 'Communities publish a concrete desire—an open-source tool, local mesh node, crisis-relief kit, or educational commons—as an inspectable specification.',
  },
  {
    step: '02',
    title: 'Pool Crowdfunded Backing',
    body: 'Supporters pledge directly into a transparent assurance contract—zero VC middlemen, zero predatory equity dilution, full public visibility.',
  },
  {
    step: '03',
    title: 'Verify & Release on Proof',
    body: 'Builders ship open, auditable deliverables; once verifiable acceptance criteria pass, the contract releases funds and the artifact enters the public commons forever.',
  },
];

const SUPPORT_CHANNELS = [
  {
    title: 'Back the Crowdfunding Goal',
    desc: 'Fund sovereign Mach 1 development, hardware grants, and public digital infrastructure directly.',
    href: '/funding',
    cta: 'View Funding',
    icon: Coins,
  },
  {
    title: 'Inspect the Open Ledger',
    desc: 'Audit every dollar, operational allocation, and our ~$30K/yr founder compensation cap.',
    href: '/finance',
    cta: 'Open Finance',
    icon: Scale,
  },
  {
    title: 'Contribute Code, Theory or Art',
    desc: 'Join builders, researchers, translators, and designers weaving the open metaprogram.',
    href: '/contributors',
    cta: 'Join Contributors',
    icon: Users,
  },
  {
    title: 'Wear & Share the Commons',
    desc: 'Support the mission through cooperative merch or share our open banners and feeds.',
    href: '/merch',
    cta: 'Browse Merch',
    icon: HeartHandshake,
  },
];

export const SupportView: React.FC = () => {
  const siteConf = confSurface.resolveView<SiteMeta>('site').props;
  const versionTag = siteConf?.machVersion ?? 'M1';

  return (
    <div className="relative w-full pb-20">
      <div className="max-w-6xl mx-auto space-y-14">
        {/* Masthead */}
        <header className="pt-4 pb-8 border-b border-slate-800/80 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-400/40 font-mono text-[10px] uppercase tracking-widest text-emerald-300">
              <HeartHandshake className="w-3.5 h-3.5" />
              SUPPORT · SOVEREIGN PUBLIC INFRASTRUCTURE ({versionTag})
            </span>
            <ShareDropdown
              title="Support LOGOS-OS // Non-Company NGO + Sovereign Desire-Contract Economy"
              text="Why we crowdfund as a non-company NGO merged with a new desire-contract economy to upgrade the public to sovereign infrastructure."
              path="/support"
              label="Share Support"
            />
          </div>

          <h1 className="font-['Cinzel',serif] text-3xl sm:text-5xl lg:text-6xl font-black text-slate-100 leading-tight">
            Why We Crowdfund <span className="text-cyan-400">Sovereign Infrastructure</span>
          </h1>
          <p className="font-serif text-base sm:text-lg text-slate-300 max-w-3xl leading-relaxed">
            LOGOS-OS is not a startup chasing an exit. It is a{' '}
            <strong className="text-slate-100">non-company NGO merged with a new post-extractive economic structure</strong>—designed
            to subvert capitalist game-theoretic traps by upgrading the public to sovereign, local-first
            infrastructure and organizing directly around human desires as verifiable blockchain contracts.
          </p>
        </header>

        {/* Section 1: The Game-Theoretic Case */}
        <section className="space-y-6">
          <div className="space-y-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-cyan-400">
              01 · SUBVERTING CAPITALIST GAME-THEORETIC GOTCHAS
            </span>
            <h2 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-bold text-slate-100">
              Why Traditional Corporate Funding Breaks Public Goods
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {GAME_THEORY_GOTCHAS.map((item) => (
              <article
                key={item.title}
                className="p-6 rounded-3xl surface border border-slate-700/70 space-y-3 shadow-[0_10px_30px_rgba(0,0,0,0.3)]"
              >
                <h3 className="font-['Cinzel',serif] text-lg font-bold text-slate-100">
                  {item.title}
                </h3>
                <p className="font-serif text-sm text-rose-200/90 leading-relaxed">
                  <strong className="font-mono text-[10px] uppercase tracking-wider text-rose-300 mr-1.5">
                    The Gotcha:
                  </strong>
                  {item.gotcha}
                </p>
                <p className="font-serif text-sm text-emerald-200/95 leading-relaxed">
                  <strong className="font-mono text-[10px] uppercase tracking-wider text-emerald-300 mr-1.5">
                    Our Upgrade:
                  </strong>
                  {item.subversion}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Section 2: Organizing Around Desires as Blockchain Contracts */}
        <section className="p-6 sm:p-10 rounded-[2rem] surface border border-cyan-500/35 space-y-6 relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-72 h-72 bg-[radial-gradient(circle,rgba(56,189,248,0.12),transparent_70%)] pointer-events-none" />
          <div className="relative z-10 space-y-2 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-cyan-300">
              <Blocks className="w-3.5 h-3.5" />
              02 · A NEW ECONOMIC PRIMITIVE
            </span>
            <h2 className="font-['Cinzel',serif] text-2xl sm:text-4xl font-bold text-slate-100">
              Organizing Around Desires as Blockchain Contracts
            </h2>
            <p className="font-serif text-sm sm:text-base text-slate-300 leading-relaxed">
              Instead of letting speculative capital dictate what gets built, communities encode their
              real desires—clean tools, sovereign communications, mutual aid, open science—into
              transparent, milestone-verified smart contracts. Capital serves verified human desire,
              never the other way around.
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4">
            {DESIRE_CONTRACT_STEPS.map((s) => (
              <div
                key={s.step}
                className="p-5 rounded-2xl surface border border-slate-700/80 space-y-2"
              >
                <div className="font-mono text-xs font-bold text-cyan-400">STEP {s.step}</div>
                <h3 className="font-['Cinzel',serif] text-base font-bold text-slate-100">
                  {s.title}
                </h3>
                <p className="font-serif text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {s.body}
                </p>
              </div>
            ))}
          </div>

          <div className="relative z-10 pt-2 flex flex-wrap items-center gap-3 font-mono text-[11px] text-emerald-300">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Zero VC equity · Publicly auditable ledger · AGPLv3 + DCO Commons</span>
          </div>
        </section>

        {/* Section 3: How to Support Today */}
        <section className="space-y-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-amber-300">
              <Sparkles className="w-3.5 h-3.5" />
              03 · TAKE ACTION
            </span>
            <h2 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-bold text-slate-100">
              Help Upgrade the Public to Sovereign Infrastructure
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SUPPORT_CHANNELS.map((ch) => {
              const Icon = ch.icon;
              return (
                <a
                  key={ch.href}
                  href={ch.href}
                  className="group p-5 rounded-3xl surface border border-slate-700/70 hover:border-cyan-400/60 transition-all flex flex-col justify-between gap-4 hover:-translate-y-0.5"
                >
                  <div className="space-y-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-cyan-950/70 border border-cyan-400/35 flex items-center justify-center text-cyan-300">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-['Cinzel',serif] text-base font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
                      {ch.title}
                    </h3>
                    <p className="font-serif text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {ch.desc}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-cyan-300 font-bold">
                    <span>{ch.cta}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </a>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default SupportView;
