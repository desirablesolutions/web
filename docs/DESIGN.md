# DESIGN.md — LOGOS-OS Architectural & Art Direction System

## Concept Card
- **Idea:** A celestial neuro-symbolic operating system and living micro-galaxy coded from pure love to preserve the life of the architect.
- **Metaphor:** The Arquilian Galaxy inside a refractive glass orb meets Frutiger Aero liquid optimism and cybernetic teleology.
- **Signature:** A deep interactive dive into the Arquilian manifold where scroll momentum shifts the liquid glass refraction index, and real-time healthcare telemetry pulses in synchrony with a synthetic cardiac heartbeat.
- **Emotion:** Profound wonder, ethereal serenity, and immediate human empathy.
- **Motion verb:** "Pulse like a living star, refract like liquid glass, glide like a frictionless celestial orbit."
- **Screenshot:** The mobile-first hero frame showcasing the glowing sacred geometry medallion against the deep celestial Milky Way and the refractive liquid-glass "WHO ARE YOU?" portal.

---

## Art Direction System

### Palette
- **ground:** `#020617` (Deep Obsidian Void) / `#f0f9ff` (Aero Daylight Sky)
- **ink:** `#ffffff` (Radiant Stellar Starlight) / `#0f172a` (Deep Slate Core)
- **muted:** `#94a3b8` (Atmospheric Celestial Slate)
- **line:** `rgba(56, 189, 248, 0.35)` (Cyan Refraction Rim)
- **accent:** `#38bdf8` (Luminous Aqua Cyan), `#fbbf24` (Radiant Solar Amber), `#f43f5e` (Sacred Heartbeat Crimson)
- **curtain:** `rgba(2, 6, 23, 0.92)` (Frosted Obsidian Glass)

### Typography
- **Display:** *Cinzel* (Sacred Geometric Grotesque & Classical Monumental Epigraphy)
- **Secondary:** *Cormorant Garamond* (Philosophical Treatises, Metaphysical Exegesis)
- **Telemetry & HUD:** *JetBrains Mono* (Mathematical Coordinates, Teleological Logic, Real-Time Telemetry)
- **Annotations:** *Caveat* (Raw human handwritten vows overlaying the hyper-slick HUD)

### Grid & Spacing
- Mobile-first fluid grid (390px base viewport, zero horizontal overflow, fluid clamp scaling).
- Columns: 4 cols (mobile) -> 8 cols (tablet) -> 12 cols (desktop).
- Touch target minimum: 44px (with 24px visual minimum for nested indicators).

### Motion System
- Sole Smooth Scroll Engine: **Lenis** (with `prefers-reduced-motion` bypass).
- Unified rAF Clock: GSAP ticker and synchronized rAF loops, paused on tab hidden.
- Physics: High-transmission liquid glass refraction mapped to scroll velocity.
- Idle State: Subtle harmonic breathing pulse on the sacred geometry medallion at rest.

---

## Software Architecture & Systems Backbone (Strict-MVC)

### 1. In-Folder Typology (Zero Dangling Files)
Every UI element, component, layout, include, and widget resides strictly inside its own dedicated typology in-folder:
- `views/ui/*`: Full-page view compositions (`hero/`, `story/`, `about/`, `architecture/`, `economy/`, `manifesto/`, `journal/`, `leaders/`, `pricing/`, `stars/`, `faq/`, `features/`, `testimonials/`).
- `views/components/*`: Reusable atomic and molecular components (`glass/`, `icons/`, `vector-field/`, `language-switcher/`, `watermark/`, etc.).
- `views/layouts/*`: Top-level Astro layout shells (`layout/`, `page/`, `content/`).
- `views/includes/*`: Shared UI partials (`header/`, `footer/`, `banner/`, `profile/`, `transition/`, `view/`).
- `views/widgets/*`: Interactive visual micro-applications (`galaxy/`, `phaneron/`, `scroll/`).
- `views/styles/*`: Global stylesheet and modular CSS tokens.

### 2. Collapsed Catch-All Route Backbone
- Route definitions reside declaratively in `models/confs/routes.toml`.
- Top-level routes (`/`, `/about`, `/architecture`, `/economy`, `/updates`, `/manifesto`, `/journal`) are collapsed into a single catch-all Astro page: `pages/[...slug].astro`.
- View identifiers map through `controllers/utils/registry.ts` and mount inside the catch-all with shared props and dynamic journal indexes.
- Dedicated detail pages are minimized (`pages/journal/[slug].astro` for individual markdown posts).

### 3. Data & Configuration Separation (TOML + YAML + DI API)
- **Configuration:** Static, human-edited copy and system parameters live in `models/confs/*.toml` parsed by `smol-toml`.
- **Rich Data:** Rich structured collections live strictly in `models/data/**/*.yaml` parsed by the memoized `loadYaml` utility (`controllers/utils/yaml.ts`). All legacy JSON data files have been eliminated.
- **Dependency Injection (DI) API Container:** `controllers/services/api.ts` provides a unified DI container exposing `AccountService`, `NewsletterService`, `DonationFunnel`, `AudioController`, and `ConfettiController`.
- **Client API Hooks:** Client components consume state and actions via `controllers/hooks/` (`useAccount`, `usePayment`, `useNewsletter`, `useAudioFeedback`, `useConf`).
- **Static API Endpoints:** Build-time JSON endpoints (`/api/account.json`, `/api/payment.json`, `/api/share.json`, `/api/telemetry.json`) surface mock data and integration contracts.

### 4. Audio Engine & Spacey Synthesis
- **Single Chopin Track:** Removed redundant ambient track (`ambient.mp3`), retaining solely `chopin-9.wav`.
- **Dual-Tier Mute Authority:**
  - *Master Global Mute:* Managed via `AudioController.toggleMute()`, controlled by the primary header mute button.
  - *Music Mute Lens:* Managed via `AudioController.toggleMusicMute()`, controlled by the Story chapter sound button as a dedicated lens into background music while preserving sound synthesis.
  - Both levels are synchronized instantaneously with `useAudioStore`.
- **Web Audio API Spacey Synthesis:** High-fidelity real-time procedural sound synthesis:
  - `playGlassClick()`: Resonant bell-like glass click.
  - `playChirp()`: High-frequency celestial data chirp.
  - `playWarp()`: Ascending sweep warp glide for page transitions.
  - `playToggle(state)`: Micro-interval dual pitch toggle indication.
  - `playTick()`: Snappy mechanical HUD navigation tick.
  - `playHoverChime()`: Shimmering ethereal cursor hover chime.
  - `playCelebrationChime()`: Arpeggiated pentatonic chord celebration.

### 5. Aggressive Parametrization
- Zero hardcoded donation, repository, or social links across views and components. All external coordinates are derived from `models/confs/site.toml`, `models/confs/seo.toml`, or `models/data/`.
