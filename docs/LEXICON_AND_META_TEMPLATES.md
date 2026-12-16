# Desirable Solutions — Design & Logic Lexicon + LOVE-UI App Meta-Templates

> **Foundation Funding Formula:** Every client engagement is a composable, verifiable contract combining **one UI Style**, **one Architecture**, **one Functional Script Form**, and **one Sector App Meta-Template**—eliminating ambiguity and cutting delivery cost by 50%.

---

## @Namespace[agency:lexicon:master]

```love
@Namespace[agency:lexicon:master
  [:date <::date 2026-12-09>]
  [:intent <::text A precise, agent-executable vocabulary for UI styles, application architecture, view-model patterns, and functional script forms. Each entry is a contract for delegation.>]
  [:philosophy <::text Style is a token system. Architecture is a data flow. Scripts are pure functions composed into effects.>]
  [:typology [:order 1]]]
```

---

## I. UI Style Lexicon — Visual Contracts

### 1.1 Minimal Clean
- **Mood:** Clear, confident, frictionless. **Best for:** SaaS, productivity, B2B.
- **Tokens:** `bg: oklch(99% 0.002 264)`, `surface: oklch(97% 0.003 264)`, `border: oklch(90% 0.004 264)`, `radius: 6px`, `shadow: 0 1px 4px oklch(0% 0 0 / 0.06)`, `font: Inter, system-ui, sans-serif`, `space-section: 80px`.
- **Required:** 1px border or 1px shadow for card depth; no background gradients.
- **Forbidden:** Shadows > 8px; decorative illustrations; gradient backgrounds; radius > 12px on containers.
- **A11y:** Body text ≥ 15px; contrast ≥ 4.5:1; 2px offset focus ring in accent color.

### 1.2 Neumorphism
- **Mood:** Soft, extruded, tactile. **Best for:** Audio UIs, smart home controls, settings panels.
- **Tokens:** `bg/surface: oklch(92% 0.008 264)`, `shadow-raised`, `shadow-inset`, `radius: 12px`.
- **Required:** Paired light/dark shadow on every raised element; inset shadow for pressed states; matching bg/surface.
- **Forbidden:** High-saturation colors; dark mode; data-heavy screens.

### 1.3 Bento Grid
- **Mood:** Modular, editorial, scannable. **Best for:** Feature showcases, portfolios, dashboards.
- **Tokens:** `grid-gap: 12px`, `radius-card: 16px`, `tile-sizes: [1×1, 2×1, 1×2, 2×2]`.
- **Required:** Asymmetric grid cells; single focus per cell; background color variation between cells.
- **Forbidden:** Equal-sized grid cells; overfilling cells; competing navbar.

### 1.4 Brutalism & Data Brutalism
- **Mood:** Raw, confrontational, anti-corporate / systematic information-first.
- **Tokens:** `bg: oklch(99% 0 0)`, `accent: oklch(52% 0.28 25)`, `radius: 0px`, `border-width: 2px`, `shadow: 4px 4px 0 oklch(8% 0 0)`.
- **Required:** Hard offset box shadow (no blur); visible borders everywhere; intentionally asymmetric grid.
- **Forbidden:** Rounded corners; gentle shadows; polished illustrations.

### 1.5 Claymorphism
- **Mood:** Friendly, rounded, tactile, 3D-lite. **Best for:** Consumer onboarding, mobile apps, gamified UIs.
- **Tokens:** `radius-card: 24px`, `radius-btn: 14px`, `shadow-clay: 0 8px 0 ...`.
- **Forbidden:** Sharp corners; flat shadows; monochromatic schemes; serif body.

### 1.6 Glassmorphism
- **Mood:** Layered depth, translucent surfaces, modern premium. **Best for:** Dashboards, AI interfaces, premium SaaS.
- **Tokens:** `backdrop: blur(12px) saturate(1.4)`, `border: oklch(100% 0 0 / 0.18)`, `radius: 16px`.
- **Required:** `backdrop-filter: blur()`, light border at 15–25%, inner top highlight.
- **Forbidden:** Pure white backgrounds; low-contrast text on dark glass; > 3 glass layers.

### 1.7 Dark Mode Refined
- **Mood:** Focused, premium, elevation via lightness not shadows. **Best for:** Dev tools, editors, media players.
- **Tokens:** `surface-elevated: oklch(20% 0.007 264)`, `surface-overlay: oklch(24% 0.008 264)`.
- **Forbidden:** Pure `#000000` black; 100% pure white text; heavy drop shadows.

### 1.8 Extended Catalog (30 Styles)
Liquid Glass, Data Brutalism, Soft UI Evolution, Aurora Borealis, Cyberpunk UI, AI-Native UI, Organic Biophilic, Spatial UI (visionOS), Editorial Typography, Swiss/International, Material You, Fluent Design, Command Palette.

---

## II. Architecture & Functional Script Contracts

| Dimension | Terms | Delegation Contract |
|---|---|---|
| **Architecture** | Functional Core / Imperative Shell, Unidirectional (MVU / Elm / re-frame), Hexagonal / Clean, CQRS / Event Sourcing | Pure core transforms immutable data; side effects are values executed at the shell. |
| **View / Controller** | Layered Subscriptions (raw → derived → view-ready), Event Dispatcher as Controller, Pure View | ViewModel is a pure derivation function; views never mutate state. |
| **Script Forms** | `comp`, `->` / `->>`, `map` / `filter` / `reduce` / `juxt` / `partial`, Transducers, Immutability | Linear data pipelines, zero mutation, deterministic agent verification. |

### Delegation Template
```love
@::delegation:template :: <::form [
  [:style <:"bento-grid">]
  [:architecture <:"functional-core">]
  [:viewmodel <:"layered-subscriptions">]
  [:script <:"transducers">]
  [:deliverable <:"A dashboard where each tile derives from a pure subscription; all effects are returned as data for the shell.">]
]>
```

---

## III. LOVE-UI · 158+ App Meta-Templates (11 Societal Sectors)

1. **Development & Engineering (001–015):** IDE / Code Editor, Terminal Emulator, API Client, Database GUI, Git Client, DevOps Dashboard, Log Viewer, Regex Tester, JSON/YAML Explorer, Schema Designer, CI/CD Pipeline Monitor, Package Manager UI, Code Review Tool, Documentation Browser, Diff / Merge Tool.
2. **Creative & Design (016–033):** Raster Image Editor, Vector Editor, Video Editor, Audio DAW, 3D Modeling, Motion Graphics, UI Design Tool, Font Manager, Color Palette Tool, Photo Culling, Storyboard, Animation Timeline, Texture Generator, Generative Art Studio, Print Layout, Presentation Designer, Moodboard, Brand Kit Manager.
3. **Productivity & Office (034–051):** Word Processor, Spreadsheet, Presentation App, Note-Taking, Task Manager, Calendar, Email Client, Kanban Board, Gantt Chart, Wiki, Whiteboard, Form Builder, PDF Annotator, Mind Map, Focus Timer, Habit Tracker, Clipboard Manager, OCR Scanner.
4. **Communication & Social (052–066):** Chat / Messenger, Video Conferencing, Voice Call, Social Feed, Forum / Community, Microblog, Community Server, Newsletter Studio, Contact Center, Live Chat Widget, Poll / Survey, Event Invite, Dating App, Professional Network, Live Stream Chat.
5. **Media & Entertainment (067–082):** Music Player, Video Player, Podcast Player, Streaming Catalog, Radio, Audiobook Player, Photo Gallery, Movie Ticket Booking, Game Launcher, Game HUD, Karaoke, Live Sports, Comic Reader, E-book Reader, Vinyl / Collection, Soundboard.
6. **Commerce & Finance (083–100):** POS, E-commerce Storefront, Product Detail, Cart & Checkout, Marketplace, Banking, Trading, Crypto Wallet, Invoicing, Expense Tracker, Payroll, Subscription Manager, CRM, Inventory, Procurement, Tax Filing, Loyalty / Rewards, Auction.
7. **Education & Learning (101–114):** LMS, Course Player, Flashcard, Quiz, Language Learning, Math Solver, Citation Manager, Plagiarism Checker, Virtual Classroom, Gradebook, Coding Bootcamp, Music Tutor, Exam Proctor, Study Planner.
8. **Health & Wellness (115–128):** Fitness Tracker, Workout Planner, Meditation, Sleep Tracker, Nutrition Log, Medical Records, Telemedicine, Symptom Checker, Therapy Journal, Medication Reminder, Period Tracker, Vitals Dashboard, Lab Results, Hospital Ops.
9. **Science & Research (129–140):** Lab Notebook, Data Analysis, Statistical Workbench, Bioinformatics, Chemistry Simulator, Physics Simulator, Astronomy Map, Climate Dashboard, Survey Research, Peer Review, Grant Manager, Experiment Scheduler.
10. **Governance & Civic (141–152):** Voting, Public Records, Constituent Casework, Legislative Tracker, Budget Transparency, Permit Application, Court Docket, Census Dashboard, Petition, Open Data Portal, Emergency Alerts, Community Reporting.
11. **Operations & Logistics (153–158):** Fleet Management, Dispatch, Warehouse, Route Planner, Field Service, Maintenance.
