'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Calculator,
  CheckCircle2,
  Cpu,
  Layers,
  Megaphone,
  Package,
  Play,
  Plus,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { loadModule } from '@/configs/loader';
import { GlassButton, GlassCard } from '@/ui/liquid-glass';
import {
  BlurText,
  CountUpStat,
  DecryptedText,
  GradientBorderCard,
  MagneticPill,
  ShinyText,
  TiltedCard,
} from '@/ui/agency/ReactBitsEffects';
import { soundFX } from '@/ui/agency/SoundEffects';

interface StoreSubroute {
  path: string;
  label: string;
  code: string;
}

interface StoreKpi {
  label: string;
  value: number;
  prefix: string;
  suffix: string;
  note: string;
}

interface StoreProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  supplier: string;
  retail: number;
  blankCost: number;
  shipping: number;
  platformFee: number;
  leadDays: string;
  badge: string;
  marginNote: string;
  description: string;
}

interface SwarmAgent {
  id: string;
  step: string;
  role: string;
  title: string;
  tools: string[];
  input: string;
  output: string;
  rule: string;
}

interface SourcingMechanic {
  step: string;
  title: string;
  tag: string;
  summary: string;
}

interface MarketingTactic {
  id: string;
  title: string;
  metric: string;
  summary: string;
}

interface Guardrail {
  level: string;
  title: string;
  detail: string;
}

interface StoreProps {
  badge: string;
  title: string;
  subtitle: string;
  subroutes: StoreSubroute[];
  kpis: StoreKpi[];
  products: StoreProduct[];
  swarmAgents: SwarmAgent[];
  sourcingMechanics: SourcingMechanic[];
  calculatorDefaults: {
    retailPrice: number;
    aliPrice: number;
    bulk1688Usd: number;
    podBlank: number;
    expressShipping: number;
    platformFeePct: number;
    returnBufferPct: number;
  };
  marketingTactics: MarketingTactic[];
  guardrails: Guardrail[];
}

interface CartItem {
  product: StoreProduct;
  qty: number;
}

const storeMod = loadModule<{ props: StoreProps }>('store');
const STORE = storeMod?.props;

export const StoreView: React.FC<{ routePath: string }> = ({ routePath }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [checkoutDone, setCheckoutDone] = useState(false);

  // Interactive Swarm Simulator state
  const [activeAgentIdx, setActiveAgentIdx] = useState<number>(0);
  const [swarmRunning, setSwarmRunning] = useState(false);
  const [swarmLog, setSwarmLog] = useState<string[]>([
    '00:00 · Orchestrator ready — human-in-the-loop gate armed.',
  ]);

  // Interactive Cash-Flow Inversion & 1688 -> AliExpress TCO Calculator
  const defs = STORE?.calculatorDefaults ?? {
    retailPrice: 48,
    aliPrice: 8.99,
    bulk1688Usd: 2.25,
    podBlank: 14,
    expressShipping: 5,
    platformFeePct: 10,
    returnBufferPct: 3,
  };

  const [retailPrice, setRetailPrice] = useState<number>(defs.retailPrice);
  const [podBlank, setPodBlank] = useState<number>(defs.podBlank);
  const [expressShipping, setExpressShipping] = useState<number>(defs.expressShipping);
  const [platformFeePct, setPlatformFeePct] = useState<number>(defs.platformFeePct);
  const [returnBufferPct, setReturnBufferPct] = useState<number>(defs.returnBufferPct);
  const [aliPrice, setAliPrice] = useState<number>(defs.aliPrice);
  const [bulk1688Usd, setBulk1688Usd] = useState<number>(defs.bulk1688Usd);

  const products = STORE?.products ?? [];
  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  );

  const filteredProducts = useMemo(
    () =>
      selectedCategory === 'ALL'
        ? products
        : products.filter((p) => p.category === selectedCategory),
    [products, selectedCategory]
  );

  const tco = useMemo(() => {
    const feeUsd = (retailPrice * platformFeePct) / 100;
    const returnUsd = (retailPrice * returnBufferPct) / 100;
    const landedPod = podBlank + expressShipping + feeUsd + returnUsd;
    const netProfit = retailPrice - landedPod;
    const netMarginPct = retailPrice > 0 ? Math.round((netProfit / retailPrice) * 100) : 0;
    const ali1688GapPct =
      aliPrice > 0 ? Math.round(((aliPrice - bulk1688Usd) / aliPrice) * 100) : 0;
    return { feeUsd, returnUsd, landedPod, netProfit, netMarginPct, ali1688GapPct };
  }, [retailPrice, podBlank, expressShipping, platformFeePct, returnBufferPct, aliPrice, bulk1688Usd]);

  const cartSummary = useMemo(() => {
    const retailTotal = cart.reduce((s, c) => s + c.product.retail * c.qty, 0);
    const supplierTotal = cart.reduce(
      (s, c) => s + (c.product.blankCost + c.product.shipping) * c.qty,
      0
    );
    const feesTotal = cart.reduce((s, c) => s + c.product.platformFee * c.qty, 0);
    const netCleared = retailTotal - supplierTotal - feesTotal;
    return {
      count: cart.reduce((s, c) => s + c.qty, 0),
      retailTotal,
      supplierTotal,
      feesTotal,
      netCleared,
    };
  }, [cart]);

  if (!STORE) return null;

  const addToCart = (product: StoreProduct) => {
    soundFX.piano(659.25, 0.22, 0.08);
    setCheckoutDone(false);
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    soundFX.piano(329.63, 0.16, 0.06);
    setCart((prev) => prev.filter((i) => i.product.id !== id));
  };

  const runSwarmSimulation = () => {
    if (swarmRunning) return;
    soundFX.piano(523.25, 0.25, 0.08);
    setSwarmRunning(true);
    setActiveAgentIdx(0);
    setSwarmLog([
      '00:01 · [SCOUT] Scanning Printful/Printify local hubs + 1688 price-gap candidates...',
    ]);

    const agents = STORE.swarmAgents;
    agents.forEach((_, idx) => {
      if (idx === 0) return;
      setTimeout(() => {
        setActiveAgentIdx(idx);
        soundFX.piano(440 + idx * 110, 0.2, 0.07);
        const a = agents[idx];
        setSwarmLog((prev) => [
          ...prev,
          `00:0${idx + 1} · [${a.role}] ${a.output}`,
        ]);
        if (idx === agents.length - 1) {
          setSwarmRunning(false);
          setSwarmLog((prev) => [
            ...prev,
            '00:05 · [GATE] Draft staged for 60s human review. Zero upfront capital spent.',
          ]);
        }
      }, idx * 550);
    });
  };

  const isOverview = routePath === '/store';
  const showPod = isOverview || routePath === '/store/pod';
  const showSwarm = isOverview || routePath === '/store/swarm';
  const showSourcing = isOverview || routePath === '/store/sourcing';
  const showMarketing = isOverview || routePath === '/store/marketing';
  const showGuardrails = isOverview || routePath === '/store/guardrails';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-24 space-y-14">
      {/* Header */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-zinc-700/70 light:border-zinc-300 bg-zinc-900/60 light:bg-zinc-100/90 text-[11px] font-mono tracking-widest uppercase text-zinc-300 light:text-zinc-700">
            <ShoppingBag className="w-3.5 h-3.5 text-[var(--ds-accent,#2563eb)]" />
            <DecryptedText text={STORE.badge} speed={25} />
          </div>

          <a
            href="/account"
            onClick={() => soundFX.piano(587.33, 0.18, 0.06)}
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-300 light:text-zinc-700 hover:text-[var(--ds-accent,#2563eb)] transition-colors"
          >
            Commission Custom Storefront <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <h1 className="font-display text-5xl sm:text-7xl tracking-tight leading-[0.95] text-zinc-50 light:text-zinc-950">
          <BlurText text={STORE.title} />
        </h1>
        <p className="max-w-3xl text-base sm:text-lg text-zinc-300 light:text-zinc-700 leading-relaxed">
          {STORE.subtitle}
        </p>

        {/* Subroute Navigation Pills */}
        <nav
          aria-label="Store sections"
          className="flex flex-wrap items-center gap-2 pt-2"
        >
          {STORE.subroutes.map((sr, i) => {
            const active = routePath === sr.path;
            return (
              <MagneticPill key={sr.path}>
                <a
                  href={sr.path}
                  onClick={() => soundFX.piano(440 + i * 45, 0.16, 0.06)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono tracking-wider uppercase border transition-all ${
                    active
                      ? 'bg-[var(--ds-accent,#2563eb)] text-white border-[var(--ds-accent,#2563eb)] shadow-md'
                      : 'bg-zinc-950/70 light:bg-white/90 text-zinc-300 light:text-zinc-800 border-zinc-800 light:border-zinc-300 hover:border-[var(--ds-accent,#2563eb)]'
                  }`}
                >
                  <span className="opacity-60">{sr.code}</span>
                  <span>{sr.label}</span>
                </a>
              </MagneticPill>
            );
          })}
        </nav>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {STORE.kpis.map((kpi, idx) => (
            <GlassCard
              key={kpi.label}
              className="p-5 border border-zinc-800/80 light:border-zinc-200 bg-zinc-950/60 light:bg-white/85"
            >
              <div className="text-[10px] font-mono tracking-widest uppercase text-zinc-400 light:text-zinc-600">
                {kpi.label}
              </div>
              <div
                className="mt-2 font-display text-4xl text-zinc-50 light:text-zinc-950"
                onMouseEnter={() => soundFX.piano(392 + idx * 55, 0.12, 0.04)}
              >
                <CountUpStat
                  end={kpi.value}
                  prefix={kpi.prefix}
                  suffix={kpi.suffix}
                />
              </div>
              <div className="mt-1 text-xs text-zinc-400 light:text-zinc-600">
                {kpi.note}
              </div>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* 01 · POD ZERO-INVENTORY CATALOG */}
      {showPod && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-800/80 light:border-zinc-200 pb-4">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-widest text-[var(--ds-accent,#2563eb)]">
                01 · PRINT-ON-DEMAND CATALOG
              </div>
              <h2 className="font-display text-3xl sm:text-4xl text-zinc-50 light:text-zinc-950 mt-1">
                Sell First, Fulfill Second
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    soundFX.piano(523.25, 0.14, 0.05);
                    setSelectedCategory(cat);
                  }}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-mono uppercase tracking-wider border transition-colors ${
                    selectedCategory === cat
                      ? 'bg-zinc-50 text-zinc-950 light:bg-zinc-950 light:text-white border-transparent'
                      : 'border-zinc-800 light:border-zinc-300 text-zinc-300 light:text-zinc-700 hover:border-[var(--ds-accent,#2563eb)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((p, idx) => {
              const net = p.retail - p.blankCost - p.shipping - p.platformFee;
              const pct = Math.round((net / p.retail) * 100);
              return (
                <TiltedCard key={p.id}>
                  <GlassCard className="h-full flex flex-col justify-between p-6 border border-zinc-800/80 light:border-zinc-200 bg-zinc-950/75 light:bg-white/90">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[var(--ds-accent,#2563eb)]/15 text-[var(--ds-accent,#2563eb)] border border-[var(--ds-accent,#2563eb)]/30">
                          {p.badge}
                        </span>
                        <span className="text-[10px] font-mono text-zinc-400 light:text-zinc-600">
                          {p.sku}
                        </span>
                      </div>

                      <h3 className="font-display text-2xl text-zinc-50 light:text-zinc-950 leading-snug">
                        {p.name}
                      </h3>
                      <p className="text-sm text-zinc-300 light:text-zinc-700 leading-relaxed">
                        {p.description}
                      </p>

                      <div className="pt-2 grid grid-cols-2 gap-2 text-xs font-mono border-t border-zinc-800/70 light:border-zinc-200">
                        <div>
                          <span className="text-zinc-500 light:text-zinc-500 block text-[10px]">
                            SUPPLIER
                          </span>
                          <span className="text-zinc-200 light:text-zinc-800">
                            {p.supplier}
                          </span>
                        </div>
                        <div>
                          <span className="text-zinc-500 light:text-zinc-500 block text-[10px]">
                            LEAD TIME
                          </span>
                          <span className="text-zinc-200 light:text-zinc-800">
                            {p.leadDays}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-5 mt-5 border-t border-zinc-800/80 light:border-zinc-200 space-y-3">
                      <div className="flex items-baseline justify-between">
                        <div>
                          <span className="text-2xl font-display text-zinc-50 light:text-zinc-950">
                            ${p.retail}
                          </span>
                          <span className="ml-2 text-xs font-mono text-emerald-400 light:text-emerald-700">
                            +${net} net ({pct}%)
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-zinc-400 light:text-zinc-600">
                          Blank ${p.blankCost} + Ship ${p.shipping}
                        </span>
                      </div>

                      <GlassButton
                        onClick={() => {
                          soundFX.piano(523.25 + idx * 35, 0.2, 0.08);
                          addToCart(p);
                        }}
                        className="w-full py-2.5 rounded-full text-xs font-mono uppercase tracking-widest flex items-center justify-center gap-2 bg-[var(--ds-accent,#2563eb)] text-white hover:opacity-95 transition-opacity"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add to Inversion Bag
                      </GlassButton>
                    </div>
                  </GlassCard>
                </TiltedCard>
              );
            })}
          </div>

          {/* Interactive Cash-Flow Inversion Bag */}
          <GradientBorderCard className="p-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[var(--ds-accent,#2563eb)]">
                  <Package className="w-4 h-4" /> Cash-Flow Inversion Order Bag (
                  {cartSummary.count} items)
                </div>
                <p className="text-sm text-zinc-300 light:text-zinc-700">
                  Customer pays ${cartSummary.retailTotal} upfront; supplier fulfillment
                  (${cartSummary.supplierTotal}) &amp; fees (${cartSummary.feesTotal})
                  are paid strictly from cleared proceeds. Net cleared:{' '}
                  <strong className="text-emerald-400 light:text-emerald-700">
                    ${cartSummary.netCleared}
                  </strong>
                  .
                </p>
              </div>

              {cart.length > 0 && (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex flex-wrap gap-2">
                    {cart.map((item) => (
                      <span
                        key={item.product.id}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono bg-zinc-900/80 light:bg-zinc-100 text-zinc-200 light:text-zinc-800 border border-zinc-700 light:border-zinc-300"
                      >
                        {item.qty}× {item.product.sku}
                        <button
                          type="button"
                          aria-label={`Remove ${item.product.name}`}
                          onClick={() => removeFromCart(item.product.id)}
                          className="text-zinc-400 hover:text-rose-400"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <GlassButton
                    onClick={() => {
                      soundFX.piano(783.99, 0.28, 0.09);
                      setCheckoutDone(true);
                    }}
                    className="px-5 py-2.5 rounded-full text-xs font-mono uppercase tracking-widest bg-emerald-600 text-white"
                  >
                    Simulate Inverted Checkout
                  </GlassButton>
                </div>
              )}
            </div>
            {checkoutDone && (
              <div className="mt-4 p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs font-mono text-emerald-300 light:text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Order cleared ${cartSummary.retailTotal} → Printful/Printify fulfillment
                triggered for ${cartSummary.supplierTotal} → Net retained: $
                {cartSummary.netCleared} ($0 upfront capital used).
              </div>
            )}
          </GradientBorderCard>
        </section>
      )}

      {/* 02 · 4-AGENT SWARM PIPELINE */}
      {showSwarm && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-800/80 light:border-zinc-200 pb-4">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-widest text-[var(--ds-accent,#2563eb)]">
                02 · HUMAN-ORCHESTRATED SWARM
              </div>
              <h2 className="font-display text-3xl sm:text-4xl text-zinc-50 light:text-zinc-950 mt-1">
                SCOUT → ANALYST → LISTER → MARKETER
              </h2>
            </div>

            <GlassButton
              onClick={runSwarmSimulation}
              className="px-5 py-2.5 rounded-full text-xs font-mono uppercase tracking-widest flex items-center gap-2 bg-[var(--ds-accent,#2563eb)] text-white"
            >
              <Play className="w-3.5 h-3.5" />
              {swarmRunning ? 'Swarm Executing...' : 'Run Swarm Cycle'}
            </GlassButton>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {STORE.swarmAgents.map((agent, idx) => {
              const active = activeAgentIdx === idx;
              return (
                <GlassCard
                  key={agent.id}
                  onClick={() => {
                    soundFX.piano(440 + idx * 70, 0.18, 0.06);
                    setActiveAgentIdx(idx);
                  }}
                  className={`cursor-pointer p-5 border transition-all ${
                    active
                      ? 'border-[var(--ds-accent,#2563eb)] bg-zinc-900/90 light:bg-white shadow-lg'
                      : 'border-zinc-800/80 light:border-zinc-200 bg-zinc-950/65 light:bg-white/80 hover:border-zinc-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[var(--ds-accent,#2563eb)]">
                      {agent.step} · {agent.role}
                    </span>
                    <Bot className="w-4 h-4 text-zinc-400 light:text-zinc-600" />
                  </div>
                  <h3 className="font-display text-2xl text-zinc-50 light:text-zinc-950 mt-2">
                    {agent.title}
                  </h3>
                  <p className="mt-2 text-xs text-zinc-300 light:text-zinc-700 leading-relaxed">
                    {agent.output}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {agent.tools.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded text-[10px] font-mono bg-zinc-900 light:bg-zinc-100 text-zinc-300 light:text-zinc-700 border border-zinc-800 light:border-zinc-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 pt-3 border-t border-zinc-800/70 light:border-zinc-200 text-[11px] font-mono text-amber-300 light:text-amber-700">
                    Rule: {agent.rule}
                  </div>
                </GlassCard>
              );
            })}
          </div>

          <GlassCard className="p-5 border border-zinc-800/80 light:border-zinc-200 bg-zinc-950/90 light:bg-zinc-100 font-mono text-xs space-y-1.5">
            <div className="flex items-center gap-2 text-[var(--ds-accent,#2563eb)] uppercase tracking-widest text-[10px] mb-2">
              <Cpu className="w-3.5 h-3.5" /> Swarm Execution Transcript
            </div>
            {swarmLog.map((line, i) => (
              <div key={i} className="text-zinc-300 light:text-zinc-800">
                {line}
              </div>
            ))}
          </GlassCard>
        </section>
      )}

      {/* 03 · ZERO-COST SOURCING & TCO CALCULATOR */}
      {showSourcing && (
        <section className="space-y-6">
          <div className="border-b border-zinc-800/80 light:border-zinc-200 pb-4">
            <div className="text-[11px] font-mono uppercase tracking-widest text-[var(--ds-accent,#2563eb)]">
              03 · ZERO-COST SOURCING &amp; TCO ARBITRAGE
            </div>
            <h2 className="font-display text-3xl sm:text-4xl text-zinc-50 light:text-zinc-950 mt-1">
              Cash-Flow Inversion &amp; 1688 → AliExpress Delta
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Calculator */}
            <GlassCard className="lg:col-span-7 p-6 border border-zinc-800/80 light:border-zinc-200 bg-zinc-950/75 light:bg-white/90 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[var(--ds-accent,#2563eb)]">
                  <Calculator className="w-4 h-4" /> ANALYST TCO Margin Engine
                </div>
                <ShinyText
                  text={`${tco.netMarginPct}% NET MARGIN`}
                  className="text-xs font-mono font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                <label className="space-y-1.5">
                  <span className="flex justify-between text-zinc-300 light:text-zinc-700">
                    <span>Retail Price</span>
                    <strong>${retailPrice}</strong>
                  </span>
                  <input
                    type="range"
                    min={18}
                    max={250}
                    value={retailPrice}
                    onChange={(e) => setRetailPrice(Number(e.target.value))}
                    className="w-full accent-[var(--ds-accent,#2563eb)]"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="flex justify-between text-zinc-300 light:text-zinc-700">
                    <span>POD Blank Cost</span>
                    <strong>${podBlank}</strong>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={60}
                    value={podBlank}
                    onChange={(e) => setPodBlank(Number(e.target.value))}
                    className="w-full accent-[var(--ds-accent,#2563eb)]"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="flex justify-between text-zinc-300 light:text-zinc-700">
                    <span>Express Shipping</span>
                    <strong>${expressShipping}</strong>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={25}
                    value={expressShipping}
                    onChange={(e) => setExpressShipping(Number(e.target.value))}
                    className="w-full accent-[var(--ds-accent,#2563eb)]"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="flex justify-between text-zinc-300 light:text-zinc-700">
                    <span>Platform + Return Buffer</span>
                    <strong>{platformFeePct + returnBufferPct}%</strong>
                  </span>
                  <input
                    type="range"
                    min={3}
                    max={25}
                    value={platformFeePct}
                    onChange={(e) => setPlatformFeePct(Number(e.target.value))}
                    className="w-full accent-[var(--ds-accent,#2563eb)]"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="flex justify-between text-zinc-300 light:text-zinc-700">
                    <span>AliExpress Benchmark</span>
                    <strong>${aliPrice.toFixed(2)}</strong>
                  </span>
                  <input
                    type="range"
                    min={3}
                    max={40}
                    step={0.5}
                    value={aliPrice}
                    onChange={(e) => setAliPrice(Number(e.target.value))}
                    className="w-full accent-[var(--ds-accent,#2563eb)]"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="flex justify-between text-zinc-300 light:text-zinc-700">
                    <span>1688 Bulk Unit (¥12–20)</span>
                    <strong>${bulk1688Usd.toFixed(2)}</strong>
                  </span>
                  <input
                    type="range"
                    min={0.5}
                    max={15}
                    step={0.25}
                    value={bulk1688Usd}
                    onChange={(e) => setBulk1688Usd(Number(e.target.value))}
                    className="w-full accent-[var(--ds-accent,#2563eb)]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-zinc-800/80 light:border-zinc-200">
                <div className="p-3 rounded-xl bg-zinc-900/70 light:bg-zinc-100">
                  <div className="text-[10px] font-mono text-zinc-400 light:text-zinc-600 uppercase">
                    Landed TCO
                  </div>
                  <div className="font-display text-2xl text-zinc-50 light:text-zinc-950">
                    ${tco.landedPod.toFixed(2)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-zinc-900/70 light:bg-zinc-100">
                  <div className="text-[10px] font-mono text-zinc-400 light:text-zinc-600 uppercase">
                    Net Profit / Order
                  </div>
                  <div className="font-display text-2xl text-emerald-400 light:text-emerald-700">
                    ${tco.netProfit.toFixed(2)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-zinc-900/70 light:bg-zinc-100">
                  <div className="text-[10px] font-mono text-zinc-400 light:text-zinc-600 uppercase">
                    1688 → Ali Gap
                  </div>
                  <div className="font-display text-2xl text-[var(--ds-accent,#2563eb)]">
                    {tco.ali1688GapPct}%
                  </div>
                </div>
              </div>
            </GlassCard>

            {/* Mechanics steps */}
            <div className="lg:col-span-5 space-y-3">
              {STORE.sourcingMechanics.map((m) => (
                <GlassCard
                  key={m.step}
                  className="p-4 border border-zinc-800/80 light:border-zinc-200 bg-zinc-950/65 light:bg-white/85"
                >
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-[var(--ds-accent,#2563eb)]">
                    <span>STEP {m.step}</span>
                    <span>{m.tag}</span>
                  </div>
                  <h3 className="font-display text-xl text-zinc-50 light:text-zinc-950 mt-1">
                    {m.title}
                  </h3>
                  <p className="text-xs text-zinc-300 light:text-zinc-700 mt-1 leading-relaxed">
                    {m.summary}
                  </p>
                </GlassCard>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 04 · GUERRILLA MARKETING */}
      {showMarketing && (
        <section className="space-y-6">
          <div className="border-b border-zinc-800/80 light:border-zinc-200 pb-4">
            <div className="text-[11px] font-mono uppercase tracking-widest text-[var(--ds-accent,#2563eb)]">
              04 · GUERRILLA DISTRIBUTION ($0 AD BUDGET)
            </div>
            <h2 className="font-display text-3xl sm:text-4xl text-zinc-50 light:text-zinc-950 mt-1">
              Borrowed Attention &amp; Seeded UGC
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {STORE.marketingTactics.map((t) => (
              <GlassCard
                key={t.id}
                className="p-6 border border-zinc-800/80 light:border-zinc-200 bg-zinc-950/70 light:bg-white/85 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-[var(--ds-accent,#2563eb)]">
                    <Megaphone className="w-3.5 h-3.5" /> {t.metric}
                  </span>
                  <TrendingUp className="w-4 h-4 text-zinc-500" />
                </div>
                <h3 className="font-display text-2xl text-zinc-50 light:text-zinc-950">
                  {t.title}
                </h3>
                <p className="text-sm text-zinc-300 light:text-zinc-700 leading-relaxed">
                  {t.summary}
                </p>
              </GlassCard>
            ))}
          </div>
        </section>
      )}

      {/* 05 · RISK & LEGAL GUARDRAILS */}
      {showGuardrails && (
        <section className="space-y-6">
          <div className="border-b border-zinc-800/80 light:border-zinc-200 pb-4">
            <div className="text-[11px] font-mono uppercase tracking-widest text-amber-400 light:text-amber-700">
              05 · PLATFORM &amp; LEGAL GUARDRAILS
            </div>
            <h2 className="font-display text-3xl sm:text-4xl text-zinc-50 light:text-zinc-950 mt-1">
              Compliance Boundary &amp; Swarm Limits
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {STORE.guardrails.map((g) => (
              <GlassCard
                key={g.title}
                className="p-6 border border-amber-500/30 bg-zinc-950/75 light:bg-white/90 space-y-2"
              >
                <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-amber-400 light:text-amber-700">
                  <ShieldAlert className="w-3.5 h-3.5" /> {g.level}
                </div>
                <h3 className="font-display text-2xl text-zinc-50 light:text-zinc-950">
                  {g.title}
                </h3>
                <p className="text-sm text-zinc-300 light:text-zinc-700 leading-relaxed">
                  {g.detail}
                </p>
              </GlassCard>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
