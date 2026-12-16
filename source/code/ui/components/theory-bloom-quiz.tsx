import React, { useMemo, useState } from 'react';
import { ShareDropdown } from '@/ui/components/share-dropdown';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  FileDown,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';

type BloomLevel = 'Remember' | 'Understand' | 'Apply' | 'Analyze' | 'Evaluate' | 'Create';

interface BloomQuestion {
  id: string;
  level: BloomLevel;
  tier: number;
  badgeColor: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  takeaway: string;
  citationLabel: string;
  citationHref: string;
  formula?: string;
}

const BLOOM_QUESTIONS: BloomQuestion[] = [
  // ── Tier 1: Remember (Facts & Figures) ──
  {
    id: 'remember-bateson',
    level: 'Remember',
    tier: 1,
    badgeColor: 'text-sky-300 border-sky-400/40 bg-sky-950/60',
    prompt:
      'According to Gregory Bateson’s Steps to an Ecology of Mind (1972), what is the fundamental unit of information?',
    options: [
      'A raw byte stored in a centralized cloud database',
      'A difference which makes a difference',
      'A one-way command broadcast from a controller',
      'A static symbol detached from its environment',
    ],
    correctIndex: 1,
    takeaway:
      'Bateson defined information as "a difference which makes a difference"—meaning signals only matter inside living feedback loops.',
    citationLabel: 'Gregory Bateson · Steps to an Ecology of Mind (1972)',
    citationHref: '/theory/gregory-bateson',
    formula: 'Info = Δ(Difference)',
  },
  {
    id: 'remember-shannon',
    level: 'Remember',
    tier: 1,
    badgeColor: 'text-sky-300 border-sky-400/40 bg-sky-950/60',
    prompt:
      'In Claude Shannon’s 1948 Mathematical Theory of Communication, what does entropy H(X) measure?',
    options: [
      'The physical weight of copper telegraph wire',
      'The average surprise or uncertainty carried by a message source',
      'The corporate licensing fee for a communications channel',
      'The number of users logged into a social network',
    ],
    correctIndex: 1,
    takeaway:
      'Shannon formalized information entropy H(X) = -Σ p(x) log₂ p(x), proving reliable communication is possible even across noisy channels.',
    citationLabel: 'Claude Shannon · A Mathematical Theory of Communication (1948)',
    citationHref: '/theory/claude-shannon',
    formula: 'H(X) = -Σ p(x) log₂ p(x)',
  },

  // ── Tier 2: Understand (Core Concepts) ──
  {
    id: 'understand-lacan',
    level: 'Understand',
    tier: 2,
    badgeColor: 'text-purple-300 border-purple-400/40 bg-purple-950/60',
    prompt:
      'In Jacques Lacan’s topology, what role does the Sinthome (the 4th ring) play across the Real, Symbolic, and Imaginary?',
    options: [
      'It erases personal history to enforce uniform conformity',
      'It acts as a singular, creative knot that stabilizes a subject’s coherence',
      'It replaces language with purely mechanical arithmetic',
      'It isolates the individual from all social relations',
    ],
    correctIndex: 1,
    takeaway:
      'The Sinthome (Σ) is the unique creative knot keeping Real, Symbolic, and Imaginary coherent—mirroring how LOGOS-OS acts as a sovereign personal synthome.',
    citationLabel: 'Jacques Lacan · Seminar XXIII: Le Sinthome (1975–76)',
    citationHref: '/theory/jacques-lacan',
    formula: 'Borromean(R, S, I) + Σ',
  },
  {
    id: 'understand-peirce',
    level: 'Understand',
    tier: 2,
    badgeColor: 'text-purple-300 border-purple-400/40 bg-purple-950/60',
    prompt:
      'Why does Charles Sanders Peirce’s triadic semiotics require an Interpretant in addition to a Sign and an Object?',
    options: [
      'Because meaning is never a raw 1-to-1 lookup; it always emerges through an active observing mind or context',
      'Because computers can only process three-letter acronyms',
      'Because signs never refer to real-world objects',
      'Because semiotics only applies to printed books',
    ],
    correctIndex: 0,
    takeaway:
      'Peirce’s triad (Representamen → Object → Interpretant) grounds the Mach 1 Kernel so AI agents stay anchored to verifiable reality.',
    citationLabel: 'Charles Sanders Peirce · Collected Papers (Triadic Semiotics)',
    citationHref: '/theory/charles-sanders-peirce',
    formula: 'Sign = (Representamen, Object, Interpretant)',
  },

  // ── Tier 3: Apply (Political Economy & Cybernetic Practice) ──
  {
    id: 'apply-marx',
    level: 'Apply',
    tier: 3,
    badgeColor: 'text-rose-300 border-rose-400/40 bg-rose-950/60',
    prompt:
      'How does Karl Marx’s "General Intellect" (Grundrisse, 1858) apply to modern AI models trained on humanity’s shared knowledge?',
    options: [
      'AI models are created solely by isolated executives without social labor',
      'Collective human knowledge is crystallized in machines and should be held in common, not enclosed by monopolies',
      'Automation eliminates the need for democratic governance',
      'Open-source software cannot compete with proprietary silos',
    ],
    correctIndex: 1,
    takeaway:
      'Marx foresaw collective scientific and cultural labor crystallizing into machinery—making sovereign, local-first commons essential in the AI era.',
    citationLabel: 'Karl Marx · Grundrisse, Fragment on Machines (1858)',
    citationHref: '/theory/karl-marx',
    formula: 'General Intellect → Commons',
  },
  {
    id: 'apply-beer',
    level: 'Apply',
    tier: 3,
    badgeColor: 'text-rose-300 border-rose-400/40 bg-rose-950/60',
    prompt:
      'How does Stafford Beer’s Viable System Model (VSM) guide a Decentralized Cooperative Organization (DCO) like LOGOS-OS?',
    options: [
      'By centralizing every micro-decision in a single CEO',
      'By balancing autonomous local operations with recursive coordination, audit, and shared identity',
      'By eliminating all feedback channels between members',
      'By replacing human governance with ad-auction algorithms',
    ],
    correctIndex: 1,
    takeaway:
      'Beer’s VSM (Systems 1–5) proves organizations stay viable when local nodes remain autonomous while sharing transparent coordination and identity.',
    citationLabel: 'Stafford Beer · Brain of the Firm (1972)',
    citationHref: '/theory/stafford-beer',
    formula: 'VSM = S1(Ops) ↔ S2–S5(Coordination & Identity)',
  },

  // ── Tier 4: Analyze (Systems, Variety & Historical Proof) ──
  {
    id: 'analyze-ashby-haiti',
    level: 'Analyze',
    tier: 4,
    badgeColor: 'text-emerald-300 border-emerald-400/40 bg-emerald-950/60',
    prompt:
      'Connecting W. Ross Ashby’s Law of Requisite Variety with the Haitian Revolution (1791–1804), why do rigid empires fail against distributed liberation networks?',
    options: [
      'Empires have too much local empathy to enforce rules',
      'A centralized controller cannot match the adaptive variety of a self-organizing, mutually committed people',
      'Distributed networks rely on slower communication channels',
      'Historical revolutions never involved deliberate strategy or diplomacy',
    ],
    correctIndex: 1,
    takeaway:
      'Only variety absorbs variety: from Bois Caïman (1791) to modern P2P meshes, resilient communities out-adapt brittle, extractive hierarchies.',
    citationLabel: 'W. Ross Ashby (1956) & Toussaint Louverture (1791–1804)',
    citationHref: '/theory/w-ross-ashby',
    formula: 'V(Controller) ≥ V(Environment)',
  },
  {
    id: 'analyze-firmin',
    level: 'Analyze',
    tier: 4,
    badgeColor: 'text-emerald-300 border-emerald-400/40 bg-emerald-950/60',
    prompt:
      'What systemic fallacy did Haitian anthropologist Anténor Firmin dismantle in De l’égalité des races humaines (1885)?',
    options: [
      'The claim that open-source software requires documentation',
      'Pseudoscientific racial hierarchies used to justify colonial extraction, proving human equality via rigorous empirical anthropology',
      'The mathematical validity of binary arithmetic',
      'The existence of island ecosystems',
    ],
    correctIndex: 1,
    takeaway:
      'Firmin pioneered empirical, anti-colonial systems anthropology—showing that extractive ideologies masquerade as "neutral science" unless audited.',
    citationLabel: 'Anténor Firmin · The Equality of the Human Races (1885)',
    citationHref: '/theory/antenor-firmin',
  },

  // ── Tier 5: Evaluate (Ethics, Tolerance & Leverage) ──
  {
    id: 'evaluate-popper-zunger',
    level: 'Evaluate',
    tier: 5,
    badgeColor: 'text-amber-300 border-amber-400/40 bg-amber-950/60',
    prompt:
      'Using Karl Popper’s Paradox of Tolerance & Yonatan Zunger’s peace-treaty framing, how should a sovereign commons handle actors who seek to abolish others’ rights?',
    options: [
      'Grant unlimited platform power to movements that abolish mutual tolerance',
      'Treat tolerance as a mutual peace treaty—protecting everyone who abides by it, while refusing to let intolerance dismantle the commons',
      'Replace all community norms with opaque corporate algorithms',
      'Avoid setting any boundaries so conflicts resolve themselves',
    ],
    correctIndex: 1,
    takeaway:
      'Tolerance is a mutual social contract, not a suicide pact: a healthy commons defends universal dignity by setting clear boundaries against predation.',
    citationLabel: 'Karl Popper (1945) & Yonatan Zunger (2017)',
    citationHref: '/theory/karl-popper',
    formula: 'Tolerance = Mutual Peace Treaty',
  },
  {
    id: 'evaluate-meadows',
    level: 'Evaluate',
    tier: 5,
    badgeColor: 'text-amber-300 border-amber-400/40 bg-amber-950/60',
    prompt:
      'In Donella Meadows’ 12 Leverage Points, why is shifting a system’s paradigm and goals far more effective than tweaking minor parameters?',
    options: [
      'Because tweaking numbers inside an extractive architecture still preserves the extractive outcome',
      'Because parameters are impossible to measure',
      'Because paradigms never influence software design',
      'Because goals have zero effect on feedback loops',
    ],
    correctIndex: 0,
    takeaway:
      'Meadows showed that changing the underlying paradigm (from extractive cloud silos to local-first commons) transforms every downstream metric.',
    citationLabel: 'Donella Meadows · Thinking in Systems (2008)',
    citationHref: '/theory/donella-meadows',
  },

  // ── Tier 6: Create (Virtues, Synthesis & Living Practice) ──
  {
    id: 'create-autopoiesis',
    level: 'Create',
    tier: 6,
    badgeColor: 'text-cyan-300 border-cyan-400/40 bg-cyan-950/60',
    prompt:
      'Applying Maturana & Varela’s autopoiesis to personal computing, what makes a digital workspace truly self-sustaining?',
    options: [
      'Renting proprietary SaaS seats that lock your data when you stop paying',
      'Owning inspectable, local-first tools and open schemas that regenerate your agency across devices and generations',
      'Outsourcing all memory to ad-funded feeds',
      'Hiding source code behind closed NDAs',
    ],
    correctIndex: 1,
    takeaway:
      'Autopoietic systems continuously regenerate themselves: local-first EDN schemas, open Git audits, and P2P sync keep your agency intact.',
    citationLabel: 'Maturana & Varela · Autopoiesis and Cognition (1980)',
    citationHref: '/theory/maturana-varela',
  },
  {
    id: 'create-synthesis',
    level: 'Create',
    tier: 6,
    badgeColor: 'text-cyan-300 border-cyan-400/40 bg-cyan-950/60',
    prompt:
      'Synthesizing the entire Theory Compendium, what is the guiding virtue and takeaway for building your slice of the future with LOGOS-OS?',
    options: [
      'Maximize surveillance and ad-driven engagement metrics',
      'Weave cybernetic clarity, local-first sovereignty, and radical human care into tools that serve life rather than extract from it',
      'Wait for Big Tech platforms to voluntarily decentralize',
      'Keep theory locked in ivory towers separate from everyday tools',
    ],
    correctIndex: 1,
    takeaway:
      'Theory becomes liberation when woven into daily practice: sovereign tools, living feedback loops, and unapologetic human solidarity.',
    citationLabel: 'LOGOS-OS Theory Compendium · Living Synthesis',
    citationHref: '/theory',
  },
];

function getRank(score: number, total: number): { title: string; note: string } {
  const ratio = score / total;
  if (ratio === 1) {
    return {
      title: 'Sovereign Synthome Weaver',
      note: 'Flawless mastery across every rung of Bloom’s Taxonomy—from facts & formulas to living synthesis!',
    };
  }
  if (ratio >= 0.75) {
    return {
      title: 'Cybernetic Steward',
      note: 'Strong command of the lineage, cybernetic laws, political economy, and liberation virtues.',
    };
  }
  if (ratio >= 0.5) {
    return {
      title: 'Systems Navigator',
      note: 'Solid foundation! Explore the cited dossiers above and download the cheatsheet to lock in the rest.',
    };
  }
  return {
    title: 'Curious Observer',
    note: 'A great start! Tap any thinker’s dossier above, grab the PDF cheatsheet, and play again.',
  };
}

function openPrintableCheatsheet(score: number, total: number, rankTitle: string) {
  if (typeof window === 'undefined') return;
  const rows = BLOOM_QUESTIONS.map(
    (q, i) => `
      <tr>
        <td style="padding:8px;border:1px solid #cbd5e1;font-weight:700;white-space:nowrap;">L${q.tier} · ${q.level}</td>
        <td style="padding:8px;border:1px solid #cbd5e1;">
          <div style="font-weight:700;margin-bottom:4px;">${i + 1}. ${q.citationLabel}</div>
          ${q.formula ? `<div style="font-family:monospace;font-size:11px;color:#0369a1;margin-bottom:4px;">${q.formula}</div>` : ''}
          <div>${q.takeaway}</div>
        </td>
      </tr>`,
  ).join('');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>LOGOS-OS Theory Compendium — Bloom's Taxonomy Cheatsheet</title>
  <style>
    body { font-family: Georgia, serif; color: #0f172a; margin: 28px; line-height: 1.45; }
    h1 { font-size: 22px; margin: 0 0 6px; letter-spacing: 0.03em; }
    .meta { font-family: monospace; font-size: 11px; color: #475569; margin-bottom: 18px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th { background: #f1f5f9; text-align: left; padding: 8px; border: 1px solid #cbd5e1; font-family: monospace; text-transform: uppercase; font-size: 10px; }
    .footer { margin-top: 18px; font-family: monospace; font-size: 10px; color: #64748b; display: flex; justify-content: space-between; }
    @media print { body { margin: 12mm; } }
  </style>
</head>
<body>
  <h1>LOGOS-OS Theory Compendium — Bloom's Taxonomy Cheatsheet</h1>
  <div class="meta">SCORE: ${score}/${total} · RANK: ${rankTitle.toUpperCase()} · SOURCE: https://joinlogos.club/theory</div>
  <table>
    <thead>
      <tr><th>Bloom Tier</th><th>Citation, Formula &amp; Core Takeaway</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="footer">
    <span>LOGOS-OS · Public Digital Infrastructure (AGPLv3 + DCO Commons)</span>
    <span>Printed from /theory#quiz</span>
  </div>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`;

  const w = window.open('', '_blank', 'noopener,noreferrer');
  if (w) {
    w.document.open();
    w.document.write(html);
    w.document.close();
  }
}

export const TheoryBloomQuiz: React.FC = () => {
  const [mode, setMode] = useState<'quick' | 'full'>('full');
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [finished, setFinished] = useState(false);

  const questions = useMemo(() => {
    if (mode === 'full') return BLOOM_QUESTIONS;
    // Quick mode: 1st question from each of the 6 Bloom's tiers
    return [0, 2, 4, 6, 8, 11].map((i) => BLOOM_QUESTIONS[i]!);
  }, [mode]);

  const current = questions[step] ?? questions[0]!;
  const isAnswered = selected !== null;
  const isCorrect = selected === current.correctIndex;

  const handleModeSwitch = (nextMode: 'quick' | 'full') => {
    setMode(nextMode);
    setStep(0);
    setSelected(null);
    setAnswers([]);
    setFinished(false);
  };

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelected(idx);
    setAnswers((prev) => [...prev, idx === current.correctIndex]);
  };

  const handleNext = () => {
    if (step + 1 < questions.length) {
      setStep((s) => s + 1);
      setSelected(null);
    } else {
      setFinished(true);
    }
  };

  const handleReset = () => {
    setStep(0);
    setSelected(null);
    setAnswers([]);
    setFinished(false);
  };

  const score = answers.filter(Boolean).length;
  const rank = getRank(score, questions.length);

  return (
    <section
      id="quiz"
      aria-label="Bloom's Taxonomy Theory Quiz"
      className="mt-16 p-5 sm:p-8 rounded-[2rem] surface backdrop-blur-2xl border border-cyan-500/35 shadow-[0_14px_42px_rgba(0,0,0,0.4)] relative overflow-hidden"
    >
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-[radial-gradient(circle,rgba(56,189,248,0.12),transparent_70%)] pointer-events-none" />

      <div className="relative z-10 max-w-2xl mx-auto">
        {/* Header & Mode Switch */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/70 border border-cyan-400/40 font-mono text-[10px] uppercase tracking-widest text-cyan-300">
            <Sparkles className="w-3.5 h-3.5" />
            BLOOM&apos;S TAXONOMY · CITABLE QUIZ
          </span>

          <div className="inline-flex items-center gap-1 p-0.5 rounded-full border border-slate-700/80 font-mono text-[10px]">
            <button
              type="button"
              onClick={() => handleModeSwitch('quick')}
              className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                mode === 'quick' ? 'bg-cyan-400 text-slate-950 font-bold' : 'text-slate-300 hover:text-cyan-300'
              }`}
            >
              Quick (6)
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('full')}
              className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                mode === 'full' ? 'bg-cyan-400 text-slate-950 font-bold' : 'text-slate-300 hover:text-cyan-300'
              }`}
            >
              Full Mastery (12)
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-['Cinzel',serif] text-xl sm:text-3xl font-bold text-slate-100">
            Test Your Lineage &amp; Virtues
          </h2>
          <span className="font-mono text-[11px] text-slate-400">
            {finished ? `${score}/${questions.length} MASTERED` : `Q ${step + 1} / ${questions.length}`}
          </span>
        </div>
        <p className="mt-1 font-serif text-xs sm:text-sm text-slate-300">
          Every question is directly cited from the Theory Compendium—climbing all 6 rungs of Bloom&apos;s Taxonomy.
        </p>

        {/* Progress Bar */}
        <div className="mt-5 grid grid-cols-6 sm:grid-cols-12 gap-1" aria-label="Quiz progress">
          {questions.map((q, idx) => {
            const done = idx < answers.length;
            const right = answers[idx];
            const active = !finished && idx === step;
            let barClass = 'bg-slate-800 border-slate-700/80 text-slate-500';
            if (done && right) barClass = 'bg-emerald-500/25 border-emerald-400/60 text-emerald-300';
            else if (done && !right) barClass = 'bg-rose-500/25 border-rose-400/60 text-rose-300';
            else if (active) barClass = 'bg-cyan-500/25 border-cyan-400 text-cyan-200';
            return (
              <div
                key={q.id}
                className={`py-1 rounded-lg border text-center font-mono text-[9px] uppercase tracking-tight truncate transition-all ${
                  mode === 'quick' ? 'sm:col-span-2' : ''
                } ${barClass}`}
                title={`Level ${q.tier}: ${q.level}`}
              >
                L{q.tier}
              </div>
            );
          })}
        </div>

        {/* Body */}
        {!finished ? (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`px-2.5 py-0.5 rounded-full border font-mono text-[10px] uppercase tracking-wider font-bold ${current.badgeColor}`}
              >
                Tier {current.tier} · {current.level}
              </span>
              {current.formula && (
                <span className="px-2.5 py-0.5 rounded-full bg-slate-900/80 border border-slate-700/80 font-mono text-[10px] text-cyan-300">
                  {current.formula}
                </span>
              )}
            </div>

            <p className="font-serif text-base sm:text-lg font-medium text-slate-100 leading-snug">
              {current.prompt}
            </p>

            <div className="space-y-2.5">
              {current.options.map((opt, idx) => {
                const isThisSelected = selected === idx;
                const isThisCorrect = idx === current.correctIndex;

                let btnClass =
                  'surface border-slate-700/80 text-slate-200 hover:border-cyan-400/60 active:scale-[0.99]';
                if (isAnswered) {
                  if (isThisCorrect) {
                    btnClass = 'bg-emerald-500/15 border-emerald-400/80 text-emerald-100';
                  } else if (isThisSelected) {
                    btnClass = 'bg-rose-500/15 border-rose-400/80 text-rose-100';
                  } else {
                    btnClass = 'surface border-slate-800/70 text-slate-400 opacity-70';
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelect(idx)}
                    className={`w-full min-h-[48px] px-4 py-3 rounded-2xl border text-left font-serif text-sm leading-snug transition-all flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${btnClass}`}
                  >
                    <span>{opt}</span>
                    {isAnswered && isThisCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                    {isAnswered && isThisSelected && !isThisCorrect && (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div
                className={`p-4 rounded-2xl border space-y-3 ${
                  isCorrect
                    ? 'bg-emerald-950/30 border-emerald-400/40'
                    : 'bg-amber-950/30 border-amber-400/40'
                }`}
              >
                <div className="font-mono text-[10px] uppercase tracking-widest font-bold text-cyan-300">
                  {isCorrect ? '✨ Spot on!' : '💡 Takeaway & Source'}
                </div>
                <p className="font-serif text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {current.takeaway}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <a
                    href={current.citationHref}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] text-amber-300 hover:text-amber-200 underline underline-offset-2"
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span>{current.citationLabel}</span>
                    <ArrowUpRight className="w-3 h-3 shrink-0" />
                  </a>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <span>{step + 1 < questions.length ? 'Next Question' : 'See Summary & Cheatsheet'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-6 p-5 sm:p-6 rounded-2xl surface border border-cyan-400/40 text-center space-y-5">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
                FINAL SCORE · {score} / {questions.length}
              </div>
              <h3 className="mt-1 font-['Cinzel',serif] text-2xl font-bold text-slate-100">
                {rank.title}
              </h3>
              <p className="mt-1.5 font-serif text-sm text-slate-300 max-w-md mx-auto">
                {rank.note}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => openPrintableCheatsheet(score, questions.length, rank.title)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                <span>Download PDF Cheatsheet</span>
              </button>

              <ShareDropdown
                title={`I scored ${score}/${questions.length} (${rank.title}) on the LOGOS-OS Theory Quiz!`}
                text="Test your cybernetics, political economy, and liberation theory across all 6 tiers of Bloom's Taxonomy."
                path="/theory#quiz"
                label="Share Result"
              />

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-700/80 hover:border-cyan-400/60 text-slate-200 hover:text-cyan-200 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Play Again</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default TheoryBloomQuiz;
