# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

1. **Client Founders, Executives & Practitioners** (e.g. clinicians, institutions, fintechs, NGOs) commissioning bespoke web architecture, brand identity, and ongoing CMS-backed site stewardship.
2. **Humanitarian & Diaspora Organizations** needing rapid-response multilingual (EN / FR / HT) digital kits and resilient low-bandwidth web portals.
3. **Studio Operators** automating case onboarding, invite generation, GitHub-backed content publishing, and case closure.

## Product Purpose

Desirable Solutions is a polymath creative and systems studio. Every engagement is structured as an auditable **Case**—from automated intake and invite acceptance through active CMS-driven editing to clean handover and closure—delivered at **50% below traditional agency market rates** through deterministic EDN configuration, reusable Astro/TypeScript/ClojureScript architecture, and automated multi-tenant tooling.

## Positioning

- **Systems Polymathy over Generic Agency Bloat:** Combines mathematical modeling, bespoke typography, WebGL/Perlin generative craft, and sovereign GitHub-backed CMS infrastructure in one lean studio.
- **Zero Public Case Exposure:** Client case data, receipts, and CMS editing live strictly inside an isolated, Clerk-authenticated `/account` workspace backed by `desirablesolutions/cases`—never on public routes.
- **Half-Market Pricing:** Transparent side-by-side market comparison showing 50% cost reduction via automated case-start/closure pipelines and zero-egress/free-tier-first cloud architecture.

## Operating Context

- **Public Studio Showcase (`desirablesolutions.com`):** EDN-first single catch-all route (`[...slug].astro` + `confs/routes.edn`) with Astro 7, React 19, Tailwind v4, and Clerk Auth.
- **Central Multi-Tenant CMS (`desirablesolutions/cases`):** Vercel-deployable serverless CMS + GitHub App broker + Neon Postgres/fallback store + Clerk organization/user JWT verification.
- **Client Sites (e.g. `drkaitwhitcomb.com`):** Static Astro sites connected to the central CMS via isolated `/account` portal and signed invite URLs.

## Capabilities and Constraints

- **EDN-First Routing:** All primary routes are declared in `code/confs/routes.edn` and rendered by `code/pages/[...slug].astro`. No public `/cases/[slug]`, `/register`, or `/portal` routes.
- **Cost Discipline:** Runs cleanly on Vercel Hobby/Free + Clerk Free (up to 100 orgs / 50k MRU) + Neon Free + GitHub App short-lived installation tokens.
- **Trilingual Support:** EN / FR / HT studio copy with deterministic EDN overlays.

## Brand Commitments

- **Palette:** `#070a26` (void), `#0d1340` (navy), `#2a45ff` (electric cobalt), `#ec1c40` (crimson), `#ffc21a` (sovereign gold), `#16c7a8` (jade), `#f1ead9` (bone alabaster).
- **Voice:** Regal, mathematically precise, transparent, anti-slop.

## Evidence on Hand

- `source/code/confs/agency.edn` — studio metadata, services, cases, trilingual i18n.
- `DRKAITWHITCOMB/drkaitwhitcomb` — live client project (`drkaitwhitcomb.com`, `therapy@drkaitwhitcomb.com`, July 2022 memorabilia receipts: two payments of $250.00).

## Product Principles

1. **EDN Truth, Single Catch-Route:** Configuration and routes live in `.edn` modules; pages compose from `routes.edn`.
2. **Isolated Multi-Tenant Security:** Never expose client case management or intake data on public routes; derive tenant from verified Clerk auth.
3. **50% Market Efficiency:** Show transparent market comparisons and automate case start, editing, and closure.
4. **Sovereign Craft:** Tall regal serif display typography, real WebGL2 liquid glass, Perlin noise depth, and zero generic templates.
