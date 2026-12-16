import React, { useState } from 'react';
import { resolveContentSource } from '@/configs/surface';
import { globalStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import { TiltCard } from '@/ui/components/tilt-card';
import { useCartStore } from '@/stores/cart';
import { ArrowRight, Check, ExternalLink, Layers, ShoppingBag, Sliders, Sun } from 'lucide-react';

type PlatformSectionKey = 'plugins' | 'integrations' | 'internet' | 'os' | 'hardware' | 'apps';

interface PlatformItem {
  code: string;
  replaces: string;
  title: string;
  price?: string;
  image?: string;
  detail: string;
}

interface PlatformSection {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
  launchUrl?: string;
  items: PlatformItem[];
}

type PlatformDataset = Record<PlatformSectionKey, PlatformSection>;

const platformData = resolveContentSource<PlatformDataset>('platform');

const ECOSYSTEM_LINKS: Array<{ key: PlatformSectionKey; label: string; href: string }> = [
  { key: 'apps', label: 'Apps', href: '/apps' },
  { key: 'plugins', label: 'Plugins', href: '/plugins' },
  { key: 'integrations', label: 'Integrations', href: '/integrations' },
  { key: 'internet', label: 'Internet', href: '/internet' },
  { key: 'os', label: 'Operating System', href: '/os' },
  { key: 'hardware', label: 'Hardware', href: '/hardware' },
];

function keyFromPath(path?: string): PlatformSectionKey {
  const clean = (path ?? (typeof window !== 'undefined' ? window.location.pathname : '/apps'))
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase();
  if (clean in platformData) return clean as PlatformSectionKey;
  return 'apps';
}

export interface PlatformViewProps {
  routePath?: string;
}

export const PlatformView: React.FC<PlatformViewProps> = ({ routePath }) => {
  const activeKey = keyFromPath(routePath);
  const section = platformData[activeKey] ?? platformData.apps;
  const { addItem } = useCartStore();

  // Interactive Hardware & Solar Home Mainframe Configurator state
  const [laptopRam, setLaptopRam] = useState<number>(32);
  const [laptopStorageTb, setLaptopStorageTb] = useState<number>(2);
  const [laptopBatteryWh, setLaptopBatteryWh] = useState<number>(99);
  const [solarWatts, setSolarWatts] = useState<number>(1200);
  const [solarBatteryKwh, setSolarBatteryKwh] = useState<number>(5);
  const [mainframeNodes, setMainframeNodes] = useState<number>(2);
  const [addedHw, setAddedHw] = useState<string | null>(null);

  const laptopPrice = 890 + (laptopRam / 16) * 140 + laptopStorageTb * 120 + (laptopBatteryWh >= 99 ? 90 : 0);
  const solarMainframePrice = 1150 + Math.round(solarWatts * 0.45) + solarBatteryKwh * 320 + mainframeNodes * 240;

  const reserveHardware = (id: string, name: string, price: number, variant: string) => {
    addItem({ id, name, price, variant });
    setAddedHw(id);
    window.setTimeout(() => setAddedHw((p) => (p === id ? null : p)), 1500);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-24">
      <header className="pt-5 sm:pt-8 pb-8 border-b border-slate-800/80 mb-8 text-center">
        <div className={`${globalStyles.badgePill} mb-5`}>
          <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain" />
          <span>{section.badge}</span>
        </div>

        <h1 className={globalStyles.displayH1}>
          {section.titleLead}{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-200 to-amber-300">
            {section.titleAccent}
          </span>
        </h1>
        <p className={`mt-4 ${globalStyles.proseLead} max-w-3xl mx-auto`}>{section.subtitle}</p>

        {section.launchUrl && (
          <div className="mt-6">
            <a
              href={section.launchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider transition-colors shadow-[0_0_24px_rgba(56,189,248,0.35)]"
            >
              <span>Launch logos.whoisarepo.space</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        )}

        {/* Ecosystem Cross-Navigation Pills */}
        <nav aria-label="LOGOS ecosystem routes" className="mt-7 flex flex-wrap items-center justify-center gap-2 font-mono text-[11px]">
          {ECOSYSTEM_LINKS.map((link) => {
            const active = link.key === activeKey;
            return (
              <a
                key={link.key}
                href={link.href}
                className={`px-3.5 py-1.5 rounded-full border transition-colors ${
                  active
                    ? 'bg-cyan-400 text-slate-950 border-cyan-400 font-bold'
                    : 'surface border-slate-700/80 text-slate-300 hover:border-cyan-400/60 hover:text-cyan-300'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>
      </header>

      {/* Interactive Hardware & Solar Family Mainframe Configurator */}
      {activeKey === 'hardware' && (
        <section id="configurator" className="mb-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Laptop Grade Configurator */}
          <div className="p-6 rounded-3xl surface border border-cyan-500/35 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>FIELDBOOK LAPTOP CONFIGURATOR</span>
                </div>
                <h2 className="mt-1 font-['Cinzel',serif] text-2xl font-bold text-slate-100">
                  Dial Your Sovereign Laptop
                </h2>
              </div>
              <div className="font-mono text-2xl font-black text-amber-300">${laptopPrice.toLocaleString()}</div>
            </div>

            <div className="space-y-4 font-mono text-xs">
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-slate-400">Unified Memory (ECC RAM)</span>
                  <span className="text-cyan-300 font-bold">{laptopRam} GB</span>
                </div>
                <input
                  type="range"
                  min={16}
                  max={128}
                  step={16}
                  value={laptopRam}
                  onChange={(e) => setLaptopRam(Number(e.target.value))}
                  aria-label="Laptop RAM in GB"
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-slate-400">Encrypted NVMe Storage</span>
                  <span className="text-cyan-300 font-bold">{laptopStorageTb} TB</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={8}
                  step={1}
                  value={laptopStorageTb}
                  onChange={(e) => setLaptopStorageTb(Number(e.target.value))}
                  aria-label="Laptop Storage in TB"
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Replaceable Battery Pack</span>
                <div className="flex gap-1.5">
                  {[70, 99].map((wh) => (
                    <button
                      key={wh}
                      type="button"
                      onClick={() => setLaptopBatteryWh(wh)}
                      className={`px-3 py-1 rounded-full border cursor-pointer ${
                        laptopBatteryWh === wh ? 'bg-cyan-400 text-slate-950 border-cyan-400 font-bold' : 'border-slate-700 text-slate-300'
                      }`}
                    >
                      {wh} Wh
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                reserveHardware(
                  'hw-fieldbook',
                  'LOGOS Fieldbook',
                  laptopPrice,
                  `${laptopRam}GB / ${laptopStorageTb}TB / ${laptopBatteryWh}Wh`,
                )
              }
              className={`w-full py-3 rounded-2xl font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                addedHw === 'hw-fieldbook' ? 'bg-emerald-400 text-slate-950' : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950'
              }`}
            >
              {addedHw === 'hw-fieldbook' ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
              <span>{addedHw === 'hw-fieldbook' ? 'Added to Cart' : `Reserve Custom Fieldbook · $${laptopPrice.toLocaleString()}`}</span>
            </button>
          </div>

          {/* Solar Power System + Family Home Mainframe Configurator */}
          <div className="p-6 rounded-3xl surface border border-amber-500/35 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-amber-300">
                  <Sun className="w-3.5 h-3.5" />
                  <span>SOLAR POWER + HOME MAINFRAME</span>
                </div>
                <h2 className="mt-1 font-['Cinzel',serif] text-2xl font-bold text-slate-100">
                  Family Solar Mainframe
                </h2>
              </div>
              <div className="font-mono text-2xl font-black text-emerald-300">${solarMainframePrice.toLocaleString()}</div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Off-grid LiFePO4 solar power station that doubles as a silent, fanless sovereign home
              mainframe — hosting family docs, private local AI, and mesh routing with $0 cloud bills.
            </p>

            <div className="space-y-4 font-mono text-xs">
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-slate-400">Solar Array Input</span>
                  <span className="text-amber-300 font-bold">{solarWatts} W</span>
                </div>
                <input
                  type="range"
                  min={400}
                  max={3600}
                  step={400}
                  value={solarWatts}
                  onChange={(e) => setSolarWatts(Number(e.target.value))}
                  aria-label="Solar array watts"
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-slate-400">LiFePO4 Storage Bank</span>
                  <span className="text-emerald-300 font-bold">{solarBatteryKwh} kWh</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={15}
                  step={1}
                  value={solarBatteryKwh}
                  onChange={(e) => setSolarBatteryKwh(Number(e.target.value))}
                  aria-label="Solar battery capacity in kWh"
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Compute / AI Mainframe Nodes</span>
                <div className="flex gap-1.5">
                  {[1, 2, 4].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setMainframeNodes(n)}
                      className={`px-3 py-1 rounded-full border cursor-pointer ${
                        mainframeNodes === n ? 'bg-emerald-400 text-slate-950 border-emerald-400 font-bold' : 'border-slate-700 text-slate-300'
                      }`}
                    >
                      {n}× Node
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                reserveHardware(
                  'hw-solar-mainframe',
                  'LOGOS Solar Home Mainframe',
                  solarMainframePrice,
                  `${solarWatts}W / ${solarBatteryKwh}kWh / ${mainframeNodes}N`,
                )
              }
              className={`w-full py-3 rounded-2xl font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                addedHw === 'hw-solar-mainframe' ? 'bg-emerald-400 text-slate-950' : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
              }`}
            >
              {addedHw === 'hw-solar-mainframe' ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
              <span>{addedHw === 'hw-solar-mainframe' ? 'Added to Cart' : `Reserve Solar Mainframe · $${solarMainframePrice.toLocaleString()}`}</span>
            </button>
          </div>
        </section>
      )}

      <section id="capabilities" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {section.items.map((item) => (
          <TiltCard key={item.code} maxTilt={7} className="rounded-3xl h-full">
            <article className="h-full rounded-3xl surface border border-cyan-500/25 hover:border-cyan-400/55 backdrop-blur-xl overflow-hidden flex flex-col justify-between">
              {activeKey === 'hardware' && (
                <div className="relative h-48 bg-gradient-to-br from-cyan-500/25 via-indigo-950/60 to-slate-950 p-4 flex flex-col justify-between border-b border-slate-800/80">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-950/75 border border-cyan-400/40 text-cyan-300">
                      {item.code}
                    </span>
                    {item.price && <span className="text-amber-300 font-bold text-xs">{item.price}</span>}
                  </div>
                  <div className="flex items-center justify-center my-auto">
                    {item.image ? (
                      <img src={item.image} alt={item.title} className="max-h-32 object-contain drop-shadow-2xl" />
                    ) : (
                      <div className="w-24 h-24 rounded-2xl bg-slate-950/70 border border-cyan-400/35 flex flex-col items-center justify-center gap-1.5 shadow-[0_0_36px_rgba(56,189,248,0.22)]">
                        <img src={asset('logo')} alt="" className="w-11 h-11 object-contain opacity-90" />
                        <span className="font-mono text-[8px] uppercase tracking-widest text-cyan-300/80">
                          HARDWARE RENDER
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div>
                {activeKey !== 'hardware' && (
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] mb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-cyan-950/75 border border-cyan-500/35 text-cyan-300">
                      {item.code}
                    </span>
                    {item.price && <span className="text-amber-300 font-bold text-xs">{item.price}</span>}
                  </div>
                )}

                <h2 className="font-['Cinzel',serif] text-xl font-bold text-slate-100">
                  {item.title}
                </h2>

                <div className="mt-2 inline-flex items-center gap-1.5 font-mono text-[10px] text-rose-300/90">
                  <Layers className="w-3 h-3 shrink-0" />
                  <span>Replaces: {item.replaces}</span>
                </div>

                <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {item.detail}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between font-mono text-[11px]">
                <a
                  href={section.launchUrl || '/architecture'}
                  target={section.launchUrl ? '_blank' : undefined}
                  rel={section.launchUrl ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 transition-colors"
                >
                  <span>{section.launchUrl ? 'Open App' : 'Inspect Architecture'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
                <a href="/merch" className="text-amber-300/90 hover:text-amber-200 transition-colors">
                  Support →
                </a>
              </div>
              </div>
            </article>
          </TiltCard>
        ))}
      </section>
    </div>
  );
};

export default PlatformView;
