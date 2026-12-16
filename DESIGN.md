# Design System — Desirable Solutions

<!-- impeccable:design-schema 1 -->

## Aesthetic Direction

**Regal Systems Atelier** — Editorial high-contrast luxury meets Haitian-diaspora modernist geometry and tactile WebGL2 liquid glass. Every surface feels bespoke, architectural, and financially authoritative ("speaks money").

## Typography

- **Display Serif (Tall, Regal, Authoritative):** `'Bodoni Moda', 'Cormorant Garamond', Georgia, serif` — high-contrast vertical stress, tight tracking (`-0.03em`), tall ascenders for headlines, pricing numerals, and editorial pull quotes.
- **Body Sans:** `'Instrument Sans', system-ui, sans-serif` — crisp geometric legibility for copy and tables.
- **Telemetry / Ledger Mono:** `'JetBrains Mono', ui-monospace, monospace` — tabular-nums for case IDs, market price deltas, and receipt hashes.

## Surfaces & Materials

- **Canvas:** Deep Obsidian Void (`#070a26`) with subtle multi-octave **Perlin Noise** shader/canvas field and subtle grain texture.
- **Liquid Glass (`bilalgursen/liquid-glass`):** WebGL2 refraction + specular rim + chromatic dispersion (`GlassLayer`, `GlassCard`, `GlassButton`, `GlassBadge`) with automatic CSS `backdrop-filter` fallback.
- **Navigation:** Sticky floating **pill-shaped glassy mobile-first navbar** (`rounded-full`, `GlassLayer` / frosted backdrop) with `lucide-react` icons beside every route label, collapsing cleanly into a thumb-friendly mobile drawer/pill bar.
- **Scrollbar:** Theme-aware (`data-theme="dark"` / `data-theme="light"`) custom frosted glass scrollbar with gradient thumb and smooth transitions.

## Motion & ReactBits Craft

- **BlurText / ShinyText / SpotlightCard / TiltCard** micro-interactions respecting `prefers-reduced-motion`.
- Smooth Lenis scroll + scroll-linked navbar elevation.
