import React, { useMemo, useState } from 'react';
import { confSurface } from '@/configs/surface';
import { ShareDropdown } from '@/ui/components/share-dropdown';
import {
  BookOpen,
  Download,
  ExternalLink,
  FileCode2,
  Image as ImageIcon,
  Music,
  Search,
  Sparkles,
} from 'lucide-react';

interface SiteMeta {
  machVersion?: string;
}

type AssetCategory = 'Banners & Artwork' | 'Logos & Vectors' | 'Theory & Knowledge' | 'Audio & Media';

interface DownloadAsset {
  id: string;
  title: string;
  category: AssetCategory;
  format: string;
  description: string;
  href: string;
  filename?: string;
  previewImage?: string;
  isExternalView?: boolean;
}

const DOWNLOAD_ASSETS: DownloadAsset[] = [
  // Creative Banners & Artwork
  {
    id: 'banner-main',
    title: 'LOGOS-OS Primary Social & Press Banner',
    category: 'Banners & Artwork',
    format: 'PNG · High-Res',
    description: 'Official wide creative banner for social sharing, OpenGraph cards, newsletters, and press features.',
    href: '/assets/banner.png',
    filename: 'logos-os-banner.png',
    previewImage: '/assets/banner.png',
  },
  {
    id: 'hero-artwork',
    title: 'Hero Sovereign Horizon Key Art',
    category: 'Banners & Artwork',
    format: 'PNG · Full-Res',
    description: 'High-resolution hero composition for presentations, investor decks, and community announcements.',
    href: '/assets/hero.png',
    filename: 'logos-os-hero.png',
    previewImage: '/assets/hero.png',
  },
  {
    id: 'yt-cover',
    title: 'Video & Stream Cover Artwork',
    category: 'Banners & Artwork',
    format: 'PNG · 16:9',
    description: 'Widescreen cover art crafted for YouTube, PeerTube, livestreams, and video essays.',
    href: '/assets/ytcover.png',
    filename: 'logos-os-video-cover.png',
    previewImage: '/assets/ytcover.png',
  },
  {
    id: 'media-1',
    title: 'Editorial Feature Plate 01',
    category: 'Banners & Artwork',
    format: 'PNG · Editorial',
    description: 'Shareable visual plate highlighting LOGOS-OS cybernetic systems and sovereign workspaces.',
    href: '/assets/media-1.png',
    filename: 'logos-os-media-1.png',
    previewImage: '/assets/media-1.png',
  },
  {
    id: 'media-2',
    title: 'Editorial Feature Plate 02',
    category: 'Banners & Artwork',
    format: 'PNG · Editorial',
    description: 'Companion visual plate for blog posts, threads, and community spotlights.',
    href: '/assets/media-2.png',
    filename: 'logos-os-media-2.png',
    previewImage: '/assets/media-2.png',
  },
  {
    id: 'galaxy-backdrop',
    title: 'Milky Way Cosmic Backdrop',
    category: 'Banners & Artwork',
    format: 'WEBP · Optimized',
    description: 'Deep-space background texture used across LOGOS-OS cosmic surfaces and wallpapers.',
    href: '/assets/milky-way-galaxy.webp',
    filename: 'logos-os-milky-way.webp',
    previewImage: '/assets/milky-way-galaxy.webp',
  },

  // Logos & Vectors
  {
    id: 'logo-svg',
    title: 'LOGOS-OS Official Vector Emblem',
    category: 'Logos & Vectors',
    format: 'SVG · Scalable',
    description: 'Crisp infinite-resolution vector mark for print, web, stickers, and merchandise.',
    href: '/assets/logos.svg',
    filename: 'logos-os-emblem.svg',
    previewImage: '/assets/logos.svg',
  },
  {
    id: 'logo-animated-dark',
    title: 'Animated Emblem (Dark Theme)',
    category: 'Logos & Vectors',
    format: 'SVG · Animated',
    description: 'Self-contained animated SVG emblem tuned for dark backgrounds and embeds.',
    href: '/assets/logos.animated.svg',
    filename: 'logos-os-animated-dark.svg',
    previewImage: '/assets/logos.animated.svg',
  },
  {
    id: 'logo-animated-light',
    title: 'Animated Emblem (Light Theme)',
    category: 'Logos & Vectors',
    format: 'SVG · Animated',
    description: 'Self-contained animated SVG emblem tuned for crisp white editorial surfaces.',
    href: '/assets/logos.light.animated.svg',
    filename: 'logos-os-animated-light.svg',
    previewImage: '/assets/logos.light.animated.svg',
  },
  {
    id: 'logo-2x-png',
    title: 'LOGOS-OS Retina Mark (@2x)',
    category: 'Logos & Vectors',
    format: 'PNG · Transparent',
    description: 'High-DPI transparent PNG mark for avatars, slide decks, and partner badges.',
    href: '/assets/logos.2x.png',
    filename: 'logos-os-mark-2x.png',
    previewImage: '/assets/logos.2x.png',
  },
  {
    id: 'orb-wireframe',
    title: 'Cybernetic Orb Wireframe',
    category: 'Logos & Vectors',
    format: 'SVG · Vector',
    description: 'Geometric wireframe orb graphic for technical diagrams and community posters.',
    href: '/assets/orb-wireframe.svg',
    filename: 'logos-os-orb-wireframe.svg',
    previewImage: '/assets/orb-wireframe.svg',
  },
  {
    id: 'triquetra-cursor',
    title: 'Sacred Triquetra Vector Glyph',
    category: 'Logos & Vectors',
    format: 'SVG · Vector',
    description: 'Borromean / Triquetra geometric glyph representing Real, Symbolic, and Imaginary knotting.',
    href: '/assets/cursor-triquetra.svg',
    filename: 'logos-os-triquetra.svg',
    previewImage: '/assets/cursor-triquetra.svg',
  },

  // Theory & Knowledge
  {
    id: 'llms-index',
    title: 'LLMs.txt Full Knowledge Index',
    category: 'Theory & Knowledge',
    format: 'TXT · Markdown',
    description: 'Complete machine-readable project map, theory summary, and architecture index for AI agents and researchers.',
    href: '/llms.txt',
    filename: 'logos-os-llms.txt',
  },
  {
    id: 'json-feed',
    title: 'JSON Feed 1.1 Knowledge Stream',
    category: 'Theory & Knowledge',
    format: 'JSON · Feed 1.1',
    description: 'Structured JSON feed of LOGOS-OS journal treatises, updates, and architectural dispatches.',
    href: '/feed.json',
    filename: 'logos-os-feed.json',
  },
  {
    id: 'rss-feed',
    title: 'RSS 2.0 Syndication Feed',
    category: 'Theory & Knowledge',
    format: 'XML · RSS 2.0',
    description: 'Standard RSS feed for decentralized newsreaders, archival bots, and community aggregators.',
    href: '/rss.xml',
    filename: 'logos-os-rss.xml',
  },
  {
    id: 'p2p-manifest',
    title: 'P2P, Matrix & Fediverse Manifest',
    category: 'Theory & Knowledge',
    format: 'JSON · Discovery',
    description: 'Federated discovery manifest covering Matrix, ActivityPub, ATProto, Nostr, and Git endpoints.',
    href: '/p2p.json',
    filename: 'logos-os-p2p.json',
  },
  {
    id: 'official-spec',
    title: 'Official Metaprogram Specification (PDF Reader)',
    category: 'Theory & Knowledge',
    format: 'HTML / Print PDF',
    description: 'Open the 8-chapter Official Metaprogram Specification with one-click Save-to-PDF export.',
    href: '/specification',
    isExternalView: true,
  },

  // Audio & Media
  {
    id: 'chopin-wav',
    title: 'Chopin Nocturne Story Score',
    category: 'Audio & Media',
    format: 'WAV · Lossless',
    description: 'Lossless classical piano score featured in the LOGOS-OS Story video frame.',
    href: '/assets/sounds/chopin-9.wav',
    filename: 'logos-os-chopin-9.wav',
  },
];

const CATEGORIES: Array<'ALL' | AssetCategory> = [
  'ALL',
  'Banners & Artwork',
  'Logos & Vectors',
  'Theory & Knowledge',
  'Audio & Media',
];

function categoryIcon(cat: AssetCategory) {
  switch (cat) {
    case 'Banners & Artwork':
      return <ImageIcon className="w-3.5 h-3.5" />;
    case 'Logos & Vectors':
      return <Sparkles className="w-3.5 h-3.5" />;
    case 'Theory & Knowledge':
      return <BookOpen className="w-3.5 h-3.5" />;
    case 'Audio & Media':
      return <Music className="w-3.5 h-3.5" />;
  }
}

export const DownloadsView: React.FC = () => {
  const siteConf = confSurface.resolveView<SiteMeta>('site').props;
  const versionTag = siteConf?.machVersion ?? 'M1';
  const [activeCategory, setActiveCategory] = useState<'ALL' | AssetCategory>('ALL');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DOWNLOAD_ASSETS.filter((item) => {
      if (activeCategory !== 'ALL' && item.category !== activeCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.format.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, query]);

  return (
    <div className="relative w-full pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      {/* Masthead */}
      <header className="pt-4 pb-8 border-b border-slate-800/80 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/70 border border-cyan-400/40 font-mono text-[10px] uppercase tracking-widest text-cyan-300">
            <Download className="w-3.5 h-3.5" />
            MISSION · ASSET &amp; KNOWLEDGE DOWNLOADS ({versionTag})
          </span>
          <ShareDropdown
            title="LOGOS-OS Downloads // Creative Banners, Vectors, Theory & Knowledge Packs"
            text="Download official LOGOS-OS creative banners, vector logos, machine-readable knowledge feeds, and media assets."
            path="/downloads"
            label="Share Downloads"
          />
        </div>

        <h1 className="font-['Cinzel',serif] text-3xl sm:text-5xl font-black text-slate-100 leading-tight">
          Media, Theory &amp; <span className="text-cyan-400">Asset Downloads</span>
        </h1>
        <p className="font-serif text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
          Open-access creative banners, scalable vector marks, machine-readable theory &amp; knowledge
          feeds, and media files—ready for sharing, press, research, and community remixing.
        </p>
      </header>

      {/* Filter & Search Bar */}
      <div className="px-4 py-3 rounded-3xl lg:rounded-full surface border border-cyan-500/30 flex flex-col lg:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
                  active
                    ? 'bg-cyan-400 text-slate-950 font-bold'
                    : 'surface border border-slate-700/70 text-slate-300 hover:border-cyan-400/50 hover:text-cyan-300'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter assets..."
            aria-label="Filter downloadable assets"
            className="w-full pl-9 pr-3 py-1.5 rounded-full surface border border-slate-700/70 font-mono text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Asset Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="rounded-3xl surface border border-slate-700/70 hover:border-cyan-400/50 transition-all overflow-hidden flex flex-col justify-between shadow-[0_10px_30px_rgba(0,0,0,0.3)]"
          >
            <div>
              {/* Visual Preview or Format Header */}
              {item.previewImage ? (
                <div className="relative h-44 bg-slate-950/80 border-b border-slate-800/80 flex items-center justify-center overflow-hidden p-3">
                  <img
                    src={item.previewImage}
                    alt={item.title}
                    loading="lazy"
                    className={`max-h-full max-w-full ${
                      item.category === 'Logos & Vectors'
                        ? 'object-contain p-3'
                        : 'w-full h-full object-cover rounded-xl'
                    }`}
                  />
                </div>
              ) : (
                <div className="h-28 bg-slate-950/60 border-b border-slate-800/80 flex items-center justify-center gap-2 text-cyan-300 font-mono text-xs">
                  <FileCode2 className="w-6 h-6 text-cyan-400" />
                  <span>{item.format}</span>
                </div>
              )}

              <div className="p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-950/70 border border-cyan-400/35 text-cyan-300 uppercase">
                    {categoryIcon(item.category)}
                    <span>{item.category}</span>
                  </span>
                  <span className="text-slate-400">{item.format}</span>
                </div>

                <h2 className="font-['Cinzel',serif] text-lg font-bold text-slate-100 leading-snug">
                  {item.title}
                </h2>
                <p className="font-serif text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>

            <div className="px-5 pb-5 pt-2">
              {item.isExternalView ? (
                <a
                  href={item.href}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <span>Open Reader &amp; Export PDF</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <a
                  href={item.href}
                  download={item.filename}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
      </div>
    </div>
  );
};

export default DownloadsView;
