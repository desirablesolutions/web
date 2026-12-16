import React, { useMemo, useState } from 'react';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { composeViewStyles, globalStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import { TiltCard } from '@/ui/components/tilt-card';
import { ShareDropdown } from '@/ui/components/share-dropdown';
import { useTelemetryStore } from '@/stores/telemetry';
import { useCartStore } from '@/stores/cart';
import {
  ArrowLeft,
  Check,
  Crown,
  ExternalLink,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';

interface MerchProduct {
  id: string;
  category: string;
  badge: string;
  name: string;
  price: number;
  accent: string;
  variants: string[];
  description: string;
  impact: string;
  image?: string;
}

interface MerchDataset {
  storefront: {
    provider: string;
    currency: string;
    causeSplit: string;
  };
  products: MerchProduct[];
}

interface MerchConf {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
}

const merchView = confSurface.resolveView<MerchConf>('merch');
const merchData = resolveContentSource<MerchDataset>('merch');

const MEMBERSHIP_PERKS = [
  { id: 'none', label: 'Standard', pct: 0 },
  { id: 'citizen', label: 'Citizen (-10%)', pct: 10 },
  { id: 'patron', label: 'Patron (-20%)', pct: 20 },
  { id: 'steward', label: 'Steward (-30%)', pct: 30 },
] as const;

const DONATION_ASKS = [0, 5, 15, 50] as const;

function merchIdFromPath(path?: string): string | null {
  const clean = (path ?? (typeof window !== 'undefined' ? window.location.pathname : '/merch')).replace(/\/+$/, '');
  const m = clean.match(/^\/merch\/([a-z0-9-]+)$/i);
  return m ? m[1]!.toLowerCase() : null;
}

export interface MerchStoreViewProps {
  routePath?: string;
}

export const MerchStoreView: React.FC<MerchStoreViewProps> = ({ routePath }) => {
  const content = merchView.props;
  const apiMeta = (merchView.data?.api ?? {}) as Record<string, string>;
  const storefrontUrl = apiMeta.storefrontUrl || apiMeta['storefront-url'] || 'https://logos-os.fourthwall.com';
  const { formatAmount } = useTelemetryStore();

  const products = merchData.products ?? [];
  const detailId = merchIdFromPath(routePath);
  const detailProduct = detailId ? products.find((p) => p.id === detailId) : undefined;

  const [category, setCategory] = useState<string>('ALL');
  const [selectedVariant, setSelectedVariant] = useState<Record<string, string>>({});
  const [detailQty, setDetailQty] = useState(1);
  const [perkId, setPerkId] = useState<typeof MEMBERSHIP_PERKS[number]['id']>('citizen');
  const [donationAddOn, setDonationAddOn] = useState<number>(5);
  const { items: cart, addItem, removeItem } = useCartStore();
  const [cartOpen, setCartOpen] = useState(false);
  const [justAdded, setJustAdded] = useState<string | null>(null);

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(products.map((p) => p.category)))],
    [products],
  );

  const visibleProducts = useMemo(
    () => (category === 'ALL' ? products : products.filter((p) => p.category === category)),
    [products, category],
  );

  const cartCount = cart.reduce((s, c) => s + c.qty, 0);
  const cartTotal = cart.reduce((s, c) => s + c.price * c.qty, 0);

  const addToCart = (product: MerchProduct, qty = 1, unitPrice = product.price) => {
    const variant = selectedVariant[product.id] ?? product.variants[0] ?? 'Standard';
    for (let i = 0; i < qty; i++) {
      addItem({ id: product.id, name: product.name, price: unitPrice, variant });
    }
    setJustAdded(product.id);
    window.setTimeout(() => setJustAdded((id) => (id === product.id ? null : id)), 1200);
  };

  /* ── Dedicated Mobile-First Product Detail Subroute (/merch/<id>) ── */
  if (detailProduct) {
    const activeVariant = selectedVariant[detailProduct.id] ?? detailProduct.variants[0] ?? 'Standard';
    const perk = MEMBERSHIP_PERKS.find((p) => p.id === perkId) ?? MEMBERSHIP_PERKS[0];
    const discountedUnit = Math.round(detailProduct.price * (1 - perk.pct / 100));
    const lineTotal = discountedUnit * detailQty + donationAddOn;
    const suggestions = products.filter((p) => p.id !== detailProduct.id).slice(0, 3);
    const added = justAdded === detailProduct.id;

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-24 space-y-10">
        <div className="flex items-center justify-between gap-3">
          <a href="/merch" className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan-300 hover:text-cyan-200">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sovereign Merch</span>
          </a>
          <ShareDropdown
            title={`${detailProduct.name} // LOGOS-OS Merch`}
            text={detailProduct.description}
            path={`/merch/${detailProduct.id}`}
            label="Share Item"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6">
            <TiltCard maxTilt={8} className="rounded-3xl">
              <div className={`h-72 sm:h-96 rounded-3xl bg-gradient-to-br ${detailProduct.accent} border border-cyan-500/35 p-6 flex flex-col justify-between`}>
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="px-3 py-1 rounded-full bg-slate-950/75 border border-cyan-400/40 text-cyan-300">
                    {detailProduct.badge}
                  </span>
                  <span className="text-slate-200 font-bold">{detailProduct.category}</span>
                </div>
                <div className="my-auto flex items-center justify-center">
                  <div className="w-32 h-32 rounded-full bg-slate-950/60 border border-cyan-400/35 flex items-center justify-center shadow-[0_0_48px_rgba(56,189,248,0.3)]">
                    <img src={asset('logo')} alt="" className="w-18 h-18 object-contain" />
                  </div>
                </div>
                <div className="font-mono text-xs text-amber-200 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>{detailProduct.impact}</span>
                </div>
              </div>
            </TiltCard>
          </div>

          <div className="lg:col-span-6 p-6 rounded-3xl surface border border-cyan-500/30 space-y-5">
            <div>
              <h1 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-black text-slate-100">
                {detailProduct.name}
              </h1>
              <div className="mt-2 flex items-baseline gap-3 font-mono">
                <span className="text-2xl font-bold text-cyan-300">{formatAmount(discountedUnit)}</span>
                {perk.pct > 0 && (
                  <span className="text-sm text-slate-500 line-through">{formatAmount(detailProduct.price)}</span>
                )}
              </div>
              <p className="mt-3 text-sm text-slate-300 leading-relaxed">{detailProduct.description}</p>
            </div>

            {/* Variant Selector */}
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-2">Variant</div>
              <div className="flex flex-wrap gap-2">
                {detailProduct.variants.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setSelectedVariant((prev) => ({ ...prev, [detailProduct.id]: v }))}
                    className={`px-3.5 py-2 rounded-xl font-mono text-xs border cursor-pointer transition-colors ${
                      activeVariant === v
                        ? 'bg-cyan-400/20 border-cyan-400 text-cyan-200 font-bold'
                        : 'border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Membership Perk Discount */}
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-amber-300 mb-2 flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5" />
                <span>Membership Discount Perk</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {MEMBERSHIP_PERKS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPerkId(p.id)}
                    className={`px-3 py-2 rounded-xl font-mono text-[11px] border cursor-pointer transition-colors ${
                      perkId === p.id
                        ? 'bg-amber-400/20 border-amber-400 text-amber-200 font-bold'
                        : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Preservation Donation Ask */}
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-rose-300 mb-2 flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5" />
                <span>Add Direct Preservation Donation</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {DONATION_ASKS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setDonationAddOn(amt)}
                    className={`py-2 rounded-xl font-mono text-xs border cursor-pointer transition-colors ${
                      donationAddOn === amt
                        ? 'bg-rose-500/20 border-rose-400 text-rose-200 font-bold'
                        : 'border-slate-800 bg-slate-950/60 text-slate-400'
                    }`}
                  >
                    {amt === 0 ? 'None' : `+$${amt}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity + Purchase CTA */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 p-1 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                  className="p-2 rounded-xl hover:bg-slate-900 text-slate-200 cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-6 text-center font-bold">{detailQty}</span>
                <button
                  type="button"
                  onClick={() => setDetailQty((q) => q + 1)}
                  className="p-2 rounded-xl hover:bg-slate-900 text-slate-200 cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => addToCart(detailProduct, detailQty, discountedUnit)}
                className={`flex-1 py-3 px-5 rounded-2xl font-mono text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors flex items-center justify-center gap-2 ${
                  added ? 'bg-emerald-400 text-slate-950' : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950'
                }`}
              >
                {added ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                <span>{added ? 'Added to Bag' : `Add · ${formatAmount(lineTotal)}`}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Suggested Companion Merch */}
        <section className="space-y-4">
          <h2 className="font-['Cinzel',serif] text-xl font-bold text-slate-100">Suggested Companions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {suggestions.map((s) => (
              <a
                key={s.id}
                href={`/merch/${s.id}`}
                className="p-4 rounded-2xl surface border border-slate-800 hover:border-cyan-400/60 transition-colors flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-['Cinzel',serif] text-sm font-bold text-slate-100 truncate">{s.name}</div>
                  <div className="font-mono text-xs text-cyan-300">{formatAmount(s.price)}</div>
                </div>
                <ShoppingBag className="w-4 h-4 text-slate-500 shrink-0" />
              </a>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const vStyle = composeViewStyles('merch', { outer: 'relative w-full', inner: 'mx-auto' });

  return (
    <div className={vStyle.outer}>
    <div className={vStyle.inner}>
      {/* Masthead */}
      <header className="pt-5 sm:pt-8 pb-8 border-b border-slate-800/80 mb-8 text-center">
        <div className={`${globalStyles.badgePill} mb-5`}>
          <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain" />
          <span>{content.badge}</span>
        </div>

        <h1 className={globalStyles.displayH1}>
          {content.titleLead}{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-amber-300 to-rose-400">
            {content.titleAccent}
          </span>
        </h1>
        <p className={`mt-4 ${globalStyles.proseLead} max-w-2xl mx-auto`}>{content.subtitle}</p>

        <div className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-950/40 border border-rose-500/35 font-mono text-[11px] text-rose-200">
          <Heart className="w-3.5 h-3.5 text-rose-400 shrink-0" />
          <span>{merchData.storefront.causeSplit}</span>
        </div>

        {/* Category Filter + Mini Cart Trigger */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-full surface border border-cyan-500/30 font-mono text-[10px] uppercase tracking-wider">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-cyan-400 text-slate-950 font-bold'
                    : 'text-slate-300 hover:text-cyan-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <ShareDropdown
              title="LOGOS-OS Sovereign Merch"
              text={content.subtitle}
              path="/merch"
              label="Share"
            />
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-400 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider hover:bg-cyan-300 transition-colors cursor-pointer shadow-[0_0_24px_rgba(56,189,248,0.35)]"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Bag ({cartCount})</span>
              {cartTotal > 0 && <span>· {formatAmount(cartTotal)}</span>}
            </button>
          </div>
        </div>
      </header>

      {/* 3D Tilt Product Grid */}
      <section id="catalog" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleProducts.map((product) => {
          const activeVariant = selectedVariant[product.id] ?? product.variants[0] ?? 'Standard';
          const added = justAdded === product.id;

          return (
            <TiltCard key={product.id} maxTilt={9} className="rounded-3xl h-full">
              <article className="h-full rounded-3xl surface border border-cyan-500/30 hover:border-cyan-400/60 backdrop-blur-xl overflow-hidden flex flex-col justify-between shadow-[0_16px_44px_rgba(0,0,0,0.45)]">
                {/* Visual Stage (ready for Fourthwall product photography) */}
                <div className={`relative h-52 bg-gradient-to-br ${product.accent} p-5 flex flex-col justify-between border-b border-slate-800/80`}>
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-950/75 border border-cyan-400/40 text-cyan-300">
                      {product.badge}
                    </span>
                    <span className="text-slate-200 font-bold text-sm">{formatAmount(product.price)}</span>
                  </div>

                  <div className="flex items-center justify-center my-auto">
                    {product.image ? (
                      <img src={product.image} alt={product.name} className="max-h-32 object-contain drop-shadow-2xl" />
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-slate-950/60 border border-cyan-400/35 flex items-center justify-center shadow-[0_0_40px_rgba(56,189,248,0.28)]">
                        <img src={asset('logo')} alt="" className="w-14 h-14 object-contain opacity-90" />
                      </div>
                    )}
                  </div>

                  <div className="font-mono text-[10px] text-slate-300/90 flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-amber-300" />
                    <span className="truncate">{product.impact}</span>
                  </div>
                </div>

                {/* Details + Variant Picker + Add to Bag */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                      {product.category}
                    </div>
                    <h2 className="mt-1 font-['Cinzel',serif] text-xl font-bold text-slate-100">
                      <a href={`/merch/${product.id}`} className="hover:text-cyan-300 transition-colors">
                        {product.name}
                      </a>
                    </h2>
                    <p className="mt-2 text-xs text-slate-300 leading-relaxed">{product.description}</p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {product.variants.map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setSelectedVariant((prev) => ({ ...prev, [product.id]: v }))}
                          className={`px-2.5 py-1 rounded-lg font-mono text-[10px] border transition-colors cursor-pointer ${
                            activeVariant === v
                              ? 'bg-cyan-400/20 border-cyan-400 text-cyan-200 font-bold'
                              : 'border-slate-700 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => addToCart(product)}
                      className={`w-full py-2.5 px-4 rounded-2xl font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 ${
                        added
                          ? 'bg-emerald-400 text-slate-950'
                          : 'bg-cyan-400/15 hover:bg-cyan-400 text-cyan-200 hover:text-slate-950 border border-cyan-400/50'
                      }`}
                    >
                      {added ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                      <span>{added ? 'Added to Bag' : `Add · ${formatAmount(product.price)}`}</span>
                    </button>
                  </div>
                </div>
              </article>
            </TiltCard>
          );
        })}
      </section>

      {/* Slide-Over Mini Cart Drawer */}
      {cartOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
          className="fixed inset-0 z-[100] bg-slate-950/75 backdrop-blur-sm flex justify-end"
        >
          <div className="w-full max-w-md bg-slate-950 border-l border-cyan-500/30 p-6 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <h2 className="font-['Cinzel',serif] text-xl font-bold text-slate-100">
                  Sovereign Bag ({cartCount})
                </h2>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="p-2 rounded-full border border-slate-700 text-slate-300 hover:border-cyan-400 cursor-pointer"
                  aria-label="Close bag"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {cart.length === 0 ? (
                <p className="mt-8 text-sm font-mono text-slate-400 text-center">
                  Your bag is empty. Select any artifact to support the movement.
                </p>
              ) : (
                <ul className="mt-4 space-y-3 max-h-[60vh] overflow-y-auto">
                  {cart.map((item) => (
                    <li
                      key={`${item.id}-${item.variant}`}
                      className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-3"
                    >
                      <a href="/account/cart" className="min-w-0 flex-1 block hover:opacity-85 transition-opacity">
                        <div className="text-sm font-semibold text-slate-100 hover:text-cyan-300 truncate">{item.name}</div>
                        <div className="text-xs font-mono text-slate-400">
                          {item.variant} × {item.qty} · {formatAmount(item.price * item.qty)}
                        </div>
                      </a>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id, item.variant)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 cursor-pointer"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-3">
              <div className="flex items-center justify-between font-mono text-sm">
                <span className="text-slate-400">Estimated Total</span>
                <span className="text-cyan-300 font-bold text-lg">{formatAmount(cartTotal)}</span>
              </div>
              <a
                href="/account/cart"
                className="w-full py-2.5 px-4 rounded-2xl border border-cyan-500/40 hover:border-cyan-400 text-cyan-300 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Open Full Cart</span>
              </a>
              <a
                href={storefrontUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
              >
                <span>Checkout via Fourthwall</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
    </div>
  );
};

export default MerchStoreView;
