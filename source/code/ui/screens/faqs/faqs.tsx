import React, { useEffect, useMemo, useState } from 'react';
import { FAQ_ITEMS } from '@/utils/data';
import { composeViewStyles, globalStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import { ShareDropdown } from '@/ui/components/share-dropdown';
import {
  Check,
  ChevronDown,
  Copy,
  HelpCircle,
  MessageSquarePlus,
  Search,
  Send,
} from 'lucide-react';

interface SubmittedFaq {
  id: string;
  category: string;
  question: string;
  details: string;
  author: string;
  submittedAt: string;
}

const STORAGE_KEY = 'logos_submitted_faqs_v1';

const CATEGORIES = [
  { key: 'all', label: 'All Inquiries' },
  { key: 'getting-started', label: 'Getting Started' },
  { key: 'connected-minds', label: 'Connected Minds' },
  { key: 'technical', label: 'Technical' },
] as const;

export const FaqsFullView: React.FC = () => {
  const vStyle = composeViewStyles('faq', { outer: 'relative w-full', inner: 'mx-auto' });
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [openIds, setOpenIds] = useState<string[]>([FAQ_ITEMS[0]?.id ?? 'faq-1']);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Question submission state + persisted local queue
  const [submitted, setSubmitted] = useState<SubmittedFaq[]>([]);
  const [subCategory, setSubCategory] = useState('getting-started');
  const [subQuestion, setSubQuestion] = useState('');
  const [subDetails, setSubDetails] = useState('');
  const [subAuthor, setSubAuthor] = useState('');
  const [justSubmitted, setJustSubmitted] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSubmitted(parsed);
      }
    } catch {}
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [query, activeCategory]);

  const toggleId = (id: string) =>
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const expandAll = () => setOpenIds(filtered.map((f) => f.id));
  const collapseAll = () => setOpenIds([]);

  const copyLink = (id: string) => {
    const url = `${window.location.origin}/faqs#${id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = subQuestion.trim();
    if (!q) return;
    const entry: SubmittedFaq = {
      id: `sub-${Date.now()}`,
      category: subCategory,
      question: q,
      details: subDetails.trim(),
      author: subAuthor.trim() || 'Anonymous Architect',
      submittedAt: new Date().toISOString().slice(0, 10),
    };
    const next = [entry, ...submitted];
    setSubmitted(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
    setSubQuestion('');
    setSubDetails('');
    setJustSubmitted(true);
    window.setTimeout(() => setJustSubmitted(false), 2600);
  };

  return (
    <div className={vStyle.outer}>
      <div className={vStyle.inner}>
        {/* Masthead */}
        <header className="pt-5 sm:pt-8 pb-8 border-b border-slate-800/80 mb-8 text-center">
          <div className={`${globalStyles.badgePill} mb-5`}>
            <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain" />
            <span>DIAGNOSTICS · FULL FAQ ARCHIVE</span>
          </div>
          <h1 className={globalStyles.displayH1}>
            FREQUENTLY ASKED{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-200 to-amber-300">
              QUESTIONS
            </span>
          </h1>
          <p className={`mt-4 ${globalStyles.proseLead} max-w-2xl mx-auto`}>
            Derived directly from the canonical LOGOS-OS FAQ dataset — searchable, linkable, and open to community question submissions.
          </p>
          <div className="mt-5 flex justify-center">
            <ShareDropdown title="LOGOS-OS FAQs" path="/faqs" label="Share FAQs" />
          </div>
        </header>

        {/* Controls: Category Pills + Search + Expand/Collapse */}
        <div className="mb-6 p-4 rounded-3xl surface border border-cyan-500/30 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider">
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setActiveCategory(c.key)}
                className={`px-3 py-1.5 rounded-full border cursor-pointer transition-colors ${
                  activeCategory === c.key
                    ? 'bg-cyan-400 text-slate-950 border-cyan-400 font-bold'
                    : 'surface border-slate-700 text-slate-300 hover:border-cyan-400'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search..."
                aria-label="Search FAQs"
                className="w-full pl-9 pr-3 py-1.5 rounded-full surface border border-slate-700 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
            <button
              type="button"
              onClick={openIds.length >= filtered.length ? collapseAll : expandAll}
              className="px-3 py-1.5 rounded-full surface border border-slate-700 hover:border-cyan-400 font-mono text-[10px] uppercase tracking-wider text-slate-300 cursor-pointer whitespace-nowrap"
            >
              {openIds.length >= filtered.length ? 'Collapse' : 'Expand All'}
            </button>
          </div>
        </div>

        {/* Main 12-Col Layout: FAQ Accordions + Submit Question Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Accordions (7 cols) */}
          <section className="lg:col-span-7 space-y-3">
            {filtered.length === 0 ? (
              <div className="p-10 rounded-3xl surface border border-slate-800 text-center font-mono text-xs text-slate-400">
                No FAQs match “{query}”. Submit your question using the form.
              </div>
            ) : (
              filtered.map((item) => {
                const isOpen = openIds.includes(item.id);
                return (
                  <article
                    key={item.id}
                    id={item.id}
                    className={`rounded-2xl surface border transition-all overflow-hidden ${
                      isOpen ? 'border-cyan-400/60' : 'border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleId(item.id)}
                      aria-expanded={isOpen}
                      className="w-full p-5 flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <span className="flex items-start gap-2.5 min-w-0">
                        <HelpCircle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                        <span className="font-['Cinzel',serif] text-base font-bold text-slate-100 leading-snug">
                          {item.question}
                        </span>
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-cyan-300' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-5 pt-1 border-t border-slate-800/80 space-y-3">
                        <p className="text-sm text-slate-300 leading-relaxed">{item.answer}</p>
                        <div className="flex items-center justify-between font-mono text-[10px] text-slate-500">
                          <span className="uppercase tracking-wider">{item.category}</span>
                          <button
                            type="button"
                            onClick={() => copyLink(item.id)}
                            className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 cursor-pointer"
                          >
                            {copiedId === item.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedId === item.id ? 'Link Copied' : 'Copy Link'}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </section>

          {/* Right: Submit a Question Form & Community Queue (5 cols) */}
          <aside className="lg:col-span-5 space-y-5">
            <form
              onSubmit={handleSubmit}
              className="p-6 rounded-3xl surface border border-cyan-500/35 space-y-4"
            >
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-cyan-300">
                <MessageSquarePlus className="w-4 h-4" />
                <span>Submit a Question</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Don’t see your question? Log it directly into the inquiry queue for the next kernel dispatch.
              </p>

              <div className="space-y-3 font-mono text-xs">
                <label className="block space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-slate-400">Category</span>
                  <select
                    value={subCategory}
                    onChange={(e) => setSubCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl surface border border-slate-700 text-slate-100 focus:outline-none focus:border-cyan-400"
                  >
                    <option value="getting-started">Getting Started</option>
                    <option value="connected-minds">Connected Minds</option>
                    <option value="technical">Technical</option>
                    <option value="governance">Governance &amp; DCO</option>
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-slate-400">Your Question *</span>
                  <input
                    type="text"
                    required
                    value={subQuestion}
                    onChange={(e) => setSubQuestion(e.target.value)}
                    placeholder="How does LOGOS-OS sync offline?"
                    className="w-full px-3 py-2 rounded-xl surface border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-slate-400">Context / Details</span>
                  <textarea
                    rows={3}
                    value={subDetails}
                    onChange={(e) => setSubDetails(e.target.value)}
                    placeholder="Optional device, use case, or technical context..."
                    className="w-full px-3 py-2 rounded-xl surface border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-slate-400">Handle / Name (Optional)</span>
                  <input
                    type="text"
                    value={subAuthor}
                    onChange={(e) => setSubAuthor(e.target.value)}
                    placeholder="@architect"
                    className="w-full px-3 py-2 rounded-xl surface border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {justSubmitted ? <Check className="w-4 h-4" /> : <Send className="w-3.5 h-3.5" />}
                <span>{justSubmitted ? 'Question Queued' : 'Submit Question'}</span>
              </button>
            </form>

            {submitted.length > 0 && (
              <div className="p-5 rounded-3xl surface border border-emerald-500/30 space-y-3">
                <div className="font-mono text-[10px] uppercase tracking-widest text-emerald-300">
                  Submitted Inquiries ({submitted.length})
                </div>
                <ul className="space-y-2.5">
                  {submitted.slice(0, 5).map((s) => (
                    <li key={s.id} className="p-3 rounded-xl border border-slate-800 space-y-1">
                      <div className="flex items-center justify-between font-mono text-[9px] text-slate-400">
                        <span className="uppercase text-cyan-300">{s.category}</span>
                        <span>{s.submittedAt} · QUEUED</span>
                      </div>
                      <div className="text-xs font-semibold text-slate-100">{s.question}</div>
                      {s.details && <p className="text-[11px] text-slate-400">{s.details}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default FaqsFullView;
