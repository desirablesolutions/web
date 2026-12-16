import React, { useState } from 'react';
import { FAQ_ITEMS } from '@/utils/data';
import type { SectionsConf } from '@/configs/confs';
import { useConf } from '@/hooks/useConf';
import type { FaqItem } from '@/types/navigation';
import { ChevronDown, MessageSquare, Zap, Search } from 'lucide-react';
import { Audio } from '@/services/Audio';
import { ScrollReveal } from '@/ui/components/reveal';
import { asset } from '@/utils/assets';

export interface FaqSectionProps {
  content?: SectionsConf['faq'];
  items?: FaqItem[];
}

export const FaqSection: React.FC<FaqSectionProps> = ({
  content: contentProp,
  items = FAQ_ITEMS,
}) => {
  const sectionsConf = useConf('sections');
  const content = contentProp ?? sectionsConf.faq;
  const [openIds, setOpenIds] = useState<string[]>(['faq-1']);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const toggleFaq = (id: string) => {
    Audio.getInstance().playGlassClick();
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const categories = [
    { key: 'all', label: 'ALL INQUIRIES' },
    { key: 'getting-started', label: 'GETTING STARTED' },
    { key: 'connected-minds', label: 'CONNECTED MINDS' },
    { key: 'technical', label: 'TECHNICAL' },
  ] as const;

  const filteredFaqs = items.filter((item) => {
    const matchesSearch =
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      activeCategory === 'all' || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <section id="faq" className="relative py-28 px-4 sm:px-6 max-w-7xl mx-auto z-20">
      <ScrollReveal>
        <div className="relative p-8 sm:p-14 rounded-[2.5rem] surface border border-slate-700/60 backdrop-blur-2xl shadow-2xl overflow-hidden">

        <div className="absolute top-0 right-0 w-96 h-96 bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.10),transparent_70%)] pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Heading & Support Metrics */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/80 surface light:bg-cyan-50/90 border border-cyan-500/40 text-cyan-300 font-mono text-xs uppercase tracking-widest w-fit shadow-[0_0_15px_rgba(56,189,248,0.2)]">
              <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain filter drop-shadow-[0_0_4px_rgba(56,189,248,0.9)]" />
              <span>{content.badge}</span>
            </div>

            <h2 className="font-['Cinzel',serif] text-3xl sm:text-5xl font-bold tracking-tight text-slate-100 uppercase">
              {content.titleLead} <span className="text-cyan-400">{content.titleAccent}</span> {content.titleTail}
            </h2>

            <p className="text-sm font-mono text-slate-300 leading-relaxed uppercase">
              Need assistance with your info-cognitive navigator? If you can’t find what you’re looking for,{' '}
              <a
                href="#footer"
                className="inline-block text-cyan-400 underline hover:text-cyan-300 py-1 font-bold transition-colors"
              >
                GET IN TOUCH
              </a>
              .
            </p>

            {/* Quick Metrics Badges */}
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="p-4 rounded-2xl surface border border-slate-800">
                <div className="flex items-center gap-2 text-cyan-400 mb-1">
                  <MessageSquare className="w-4 h-4" />
                  <span className="font-['Cinzel',serif] font-bold text-xl text-slate-100">24/7</span>
                </div>
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                  AI SUPPORT
                </div>
              </div>

              <div className="p-4 rounded-2xl surface border border-slate-800">
                <div className="flex items-center gap-2 text-emerald-400 mb-1">
                  <Zap className="w-4 h-4" />
                  <span className="font-['Cinzel',serif] font-bold text-xl text-slate-100">5MS</span>
                </div>
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                  RESPONSE TIME
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Search, Filter Tabs & Accordions */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Live Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search calibration topics & architecture..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl surface border border-slate-800 text-xs font-mono text-slate-200 placeholder:text-slate-500 focus:outline-hidden focus:border-cyan-500"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => {
                    Audio.getInstance().playGlassClick();
                    setActiveCategory(cat.key);
                  }}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-mono tracking-wider transition-all cursor-pointer ${
                    activeCategory === cat.key
                      ? 'bg-cyan-500/20 border border-cyan-400 text-cyan-300 shadow-xs'
                      : 'surface border border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Accordion Items List */}
            <div className="space-y-3">
              {filteredFaqs.length === 0 ? (
                <div className="p-6 rounded-2xl surface border border-slate-800 text-center font-mono text-xs text-slate-400">
                  No calibration inquiries match "{searchQuery}".
                </div>
              ) : (
                filteredFaqs.map((faq) => {
                  const isOpen = openIds.includes(faq.id);

                  return (
                    <div
                      key={faq.id}
                      className="rounded-2xl border border-slate-800/80 surface overflow-hidden transition-colors"
                    >
                      <button
                        onClick={() => toggleFaq(faq.id)}
                        className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 text-xs sm:text-sm font-['Cinzel',serif] font-bold text-slate-200 hover:text-cyan-300 transition-colors cursor-pointer"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-300 ${
                            isOpen ? 'rotate-180 text-cyan-400' : ''
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="px-4 sm:px-5 pb-5 text-xs sm:text-sm font-sans text-slate-300 leading-relaxed border-t border-slate-800/60 pt-3">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
      </ScrollReveal>
    </section>
  );
};

export default FaqSection;
