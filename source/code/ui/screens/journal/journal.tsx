import React, { useMemo, useState } from 'react';
import { FileText, ArrowUpRight, Search, Clock, Hash } from 'lucide-react';
import { confSurface } from '@/configs/surface';
import { composeViewStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import { ShareDropdown } from '@/ui/components/share-dropdown';

/* ---- Section copy (loaded from confs/journal.edn) ------------------------ */
interface JournalContent {
	badge: string;
	titleLead: string;
	titleAccent: string;
	subtitle: string;
	searchPlaceholder: string;
}

const CONTENT: JournalContent = confSurface.getProps<JournalContent>('journal');

export interface JournalEntry {
	id: string;
	title: string;
	description: string;
	pubDate: string;
	category: string;
	tags: string[];
	author: string;
	featured: boolean;
	readingMinutes: number;
	heroImage?: string;
}

interface Props {
	entries: JournalEntry[];
	/** Masthead copy override. */
	content?: JournalContent;
}

const CATEGORY_TINT: Record<string, string> = {
	Kernel: 'text-cyan-300 border-cyan-500/40 bg-cyan-950/60',
	Theory: 'text-indigo-300 border-indigo-500/40 bg-indigo-950/60',
	Economy: 'text-amber-300 border-amber-500/40 bg-amber-950/60',
	Registry: 'text-emerald-300 border-emerald-500/40 bg-emerald-950/60',
	Field: 'text-rose-300 border-rose-500/40 bg-rose-950/60',
};

const TINT_FALLBACK = 'text-slate-300 border-slate-600/40 bg-slate-900/60';

export const JournalIndexView: React.FC<Props> = ({
	entries = [],
	content = CONTENT,
}) => {
	const [query, setQuery] = useState('');
	const [activeCategory, setActiveCategory] = useState<string>('ALL');

	const categories = useMemo(() => {
		const seen = new Set<string>();
		entries.forEach((e) => seen.add(e.category));
		return ['ALL', ...Array.from(seen).sort()];
	}, [entries]);

	const filtered = useMemo(() => {
		const q = query.trim().toLowerCase();
		return entries
			.filter((e) => (activeCategory === 'ALL' ? true : e.category === activeCategory))
			.filter((e) =>
				q.length === 0
					? true
					: [e.title, e.description, e.category, e.author, ...e.tags]
							.join(' ')
							.toLowerCase()
							.includes(q)
			)
			.sort((a, b) => b.pubDate.localeCompare(a.pubDate));
	}, [entries, query, activeCategory]);

	const [lead, ...rest] = filtered;
	const vStyle = composeViewStyles('journal', { outer: 'relative w-full', inner: 'mx-auto' });

	return (
		<div className={vStyle.outer}>
		<div className={vStyle.inner}>
			{/* ── Masthead ─────────────────────────────────────────── */}
			<header className="relative text-center pt-7 sm:pt-10 pb-8">
				<div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/80 surface light:bg-cyan-50/90 border border-cyan-500/40 text-cyan-300 font-mono text-xs uppercase tracking-widest mb-5 whitespace-nowrap shadow-[0_0_15px_rgba(56,189,248,0.2)]">
					<img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain filter drop-shadow-[0_0_4px_rgba(56,189,248,0.9)]" />
					<span>{content.badge}</span>
				</div>

				<h1 className="font-['Cinzel',serif] text-4xl sm:text-6xl font-black tracking-tight text-slate-100 uppercase leading-[1.08]">
					{content.titleLead}{' '}
					<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-200 to-amber-300">
						{content.titleAccent}
					</span>
				</h1>

				<p className="wrap-text mt-4 text-sm sm:text-base font-mono text-slate-300 max-w-2xl mx-auto leading-relaxed">
					{content.subtitle}
				</p>

				<div className="mt-6 flex flex-wrap items-center justify-center gap-2 font-mono text-[10px] text-slate-400 whitespace-nowrap">
					<span className="px-2.5 py-1 rounded-md bg-slate-900/70 border border-slate-800">{entries.length} ENTRIES</span>
					<span className="px-2.5 py-1 rounded-md bg-slate-900/70 border border-slate-800">{categories.length - 1} CHANNELS</span>
					<span className="px-2.5 py-1 rounded-md bg-slate-900/70 border border-cyan-500/30 text-cyan-300">OPEN SOURCE</span>
					<ShareDropdown
						title="LOGOS-OS Journal // Field Notes from the Kernel"
						text={content.subtitle}
						path="/journal"
						label="Share"
					/>
				</div>
			</header>

			{/* ── Sticky Floating Glass Filter Bar ─────────────────── */}
			<div className="aa-sticky-filter sticky top-28 sm:top-36 z-30 my-4">
				<div className="aa-filterbar px-4 sm:px-5 py-3 rounded-3xl lg:rounded-full surface backdrop-blur-2xl border border-cyan-500/30 shadow-[0_12px_40px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.14)] transition-all duration-300">
					<div className="flex flex-col lg:flex-row items-center gap-3 justify-between">
						<div className="flex flex-wrap items-center justify-center gap-2">
							{categories.map((cat) => {
								const active = activeCategory === cat;
								return (
									<button
										key={cat}
										type="button"
										onClick={() => setActiveCategory(cat)}
										className={`px-3.5 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
											active
												? 'bg-cyan-400 text-slate-950 font-bold shadow-[0_0_18px_rgba(56,189,248,0.35)]'
												: 'surface border border-slate-700/70 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40'
										}`}
									>
										{cat}
									</button>
								);
							})}
						</div>

						<div className="relative w-full lg:w-72">
							<Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
							<input
								type="search"
								value={query}
								onChange={(e) => setQuery(e.target.value)}
								placeholder={content.searchPlaceholder}
								aria-label="Search journal entries"
								className="w-full pl-10 pr-4 py-1.5 rounded-full surface border border-slate-700/70 text-xs font-mono text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
							/>
						</div>
					</div>
				</div>
			</div>

			{/* ── Results ─────────────────────────────────────────── */}
			<div className="mt-10 pb-24">
				{filtered.length === 0 ? (
					<div className="py-24 text-center">
						<FileText className="w-10 h-10 text-slate-700 mx-auto mb-4" />
						<p className="font-mono text-sm text-slate-400 whitespace-nowrap">
							NO TRANSMISSIONS MATCH THAT FILTER
						</p>
						<button
							type="button"
							onClick={() => {
								setQuery('');
								setActiveCategory('ALL');
							}}
							className="mt-4 px-4 py-2 rounded-full border border-slate-700 font-mono text-[10px] text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 transition-colors cursor-pointer whitespace-nowrap"
						>
							RESET FILTERS
						</button>
					</div>
				) : (
					<>
						{/* Lead entry */}
						{lead && (
							<a
								href={`/journal/${lead.id}`}
								className="group relative block rounded-[2rem] overflow-hidden border border-cyan-500/30 surface backdrop-blur-2xl mb-6 hover:border-cyan-400/60 transition-all duration-300"
							>
								{lead.heroImage && (
									<div className="absolute inset-0 z-0 pointer-events-none select-none">
										<img
											src={lead.heroImage}
											alt=""
											loading="lazy"
											className="w-full h-full object-cover opacity-20 scale-105 group-hover:scale-110 transition-transform duration-700"
										/>
										<div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/85 to-slate-950/60" />
									</div>
								)}

								<div className="relative z-10 p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center gap-7">
									<div className="flex-1">
										<div className="flex flex-wrap items-center gap-2 mb-4 whitespace-nowrap">
											<span className="px-2.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-widest border border-amber-500/40 bg-amber-950/60 text-amber-300">
												LEAD TRANSMISSION
											</span>
											<span className={`px-2.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-widest border ${CATEGORY_TINT[lead.category] ?? TINT_FALLBACK}`}>
												{lead.category}
											</span>
										</div>

										<h2 className="font-['Cinzel',serif] text-2xl sm:text-4xl font-black text-slate-100 light:!text-white group-hover:text-cyan-300 transition-colors leading-tight">
											{lead.title}
										</h2>

										<p className="wrap-text mt-3 text-sm sm:text-base text-slate-300 light:!text-white/90 leading-relaxed max-w-2xl">
											{lead.description}
										</p>

										<div className="mt-5 flex flex-wrap items-center gap-4 font-mono text-[10px] text-slate-400 light:!text-white/80 whitespace-nowrap">
											<span className="flex items-center gap-1.5">
												<Clock className="w-3 h-3" />
												{lead.pubDate}
											</span>
											<span className="flex items-center gap-1.5">
												<FileText className="w-3 h-3" />
												{lead.readingMinutes} MIN READ
											</span>
											<span className="flex items-center gap-1.5 text-cyan-300 light:!text-white font-bold">
												READ ENTRY
												<ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
											</span>
										</div>
									</div>
								</div>
							</a>
						)}

						{/* Grid */}
						{rest.length > 0 && (
							<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
								{rest.map((entry) => (
									<a
										key={entry.id}
										href={`/journal/${entry.id}`}
										className="group relative flex flex-col rounded-3xl overflow-hidden border border-slate-800 surface backdrop-blur-xl hover:border-cyan-500/40 hover:-translate-y-1 transition-all duration-300"
									>
										{entry.heroImage && (
											<div className="relative h-36 overflow-hidden pointer-events-none">
												<img
													src={entry.heroImage}
													alt=""
													loading="lazy"
													className="w-full h-full object-cover opacity-40 group-hover:opacity-60 transition-opacity duration-500"
												/>
												<div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent" />
											</div>
										)}

										<div className="flex flex-col gap-3 p-6 flex-1">
											<div className="flex items-center gap-2 whitespace-nowrap">
												<span className={`px-2 py-0.5 rounded-full font-mono text-[9px] uppercase tracking-widest border ${CATEGORY_TINT[entry.category] ?? TINT_FALLBACK}`}>
													{entry.category}
												</span>
												<span className="font-mono text-[10px] text-slate-500">{entry.pubDate}</span>
											</div>

											<h3 className="font-['Cinzel',serif] text-lg sm:text-xl font-bold text-slate-100 group-hover:text-cyan-300 transition-colors leading-snug">
												{entry.title}
											</h3>

											<p className="wrap-text text-xs sm:text-sm text-slate-400 leading-relaxed flex-1">
												{entry.description}
											</p>

											<div className="flex items-center justify-between pt-3 mt-1 border-t border-slate-800 font-mono text-[10px] text-slate-500 whitespace-nowrap">
												<span className="flex items-center gap-1.5">
													<Hash className="w-3 h-3" />
													{entry.tags[0] ?? 'log'}
												</span>
												<span className="flex items-center gap-1.5">
													{entry.readingMinutes} MIN
													<ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform text-cyan-400" />
												</span>
											</div>
										</div>
									</a>
								))}
							</div>
						)}
					</>
				)}
			</div>
		</div>
		</div>
	);
};

export default JournalIndexView;
