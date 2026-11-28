# Daryx (داريكس) | Where Architecture Meets Clarity

> **Full-Stack Luxury Real Estate Marketplace, Geospatial Map Portal, Executive Broker CRM & Flutter Mobile App**
> **Tagline (EN):** *Where Architecture Meets Clarity.*
> **Tagline (AR):** *العقار برؤية معمارية واضحة.*

---

## 1. Brand Identity System (Specification Sheets 01 & 03)

**Daryx (داريكس)** combines **"Dar"** (*Home*) with **"Apex/X"** (*Architectural Excellence*), replacing noisy classifieds density with calm travertine warmth, razor-sharp Swiss geometric typography, and instant real-time Web ↔ Flutter Broker CRM synchronization.

| Token | Role | HEX | RGB | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Deep Teal** | Primary Brand Accent | `#0B4A3A` | `11, 74, 58` | Verified badges, active map pins, primary conversion CTAs |
| **Dark Charcoal** | Primary Dark Surface | `#12191B` | `18, 25, 27` | Editorial headers, navigation bar, reversed CRM rail |
| **Warm Gold** | Prestige Highlight | `#C59F53` | `197, 159, 83` | Featured compound tags, verified advisor rings, reversed monogram |
| **Warm Off-White** | Travertine Canvas | `#F4F2E9` | `244, 242, 233` | Primary page canvas & warm editorial breathing room |
| **Onyx Black** | Deep Obsidian Ink | `#0C0E10` | `12, 14, 16` | High-contrast display headlines & dark-mode surfaces |
| **Optic White** | Pure Surface | `#FFFFFF` | `255, 255, 255` | Elevated property cards, Smart Search bar, modals |

- **Typography:** `Plus Jakarta Sans` (English LTR) + `IBM Plex Sans Arabic` (Arabic RTL)
- **Google Stitch Project ID:** `2501735774622682706` ([DESIGN.md](./DESIGN.md))
- **Live Supabase Project ID:** `ikbtfvevphcvyaromjly` (`eu-central-1`)

---

## 2. Architecture & Monorepo Structure

```text
01-aqarlink-realestate/
├── DESIGN.md                         # Semantic Design System exported for Google Stitch
├── BLUEPRINT.md                      # Full-stack engineering & SEO specification
├── BRAND_IDENTITY.md                 # Brand strategy & Google Flow prompt sheet
├── backend/
│   └── supabase/migrations/
│       ├── 001_initial_schema.sql    # PostgreSQL tables, CHECK constraints, composite & spatial indexes, Haversine RPC
│       ├── 002_rls_and_storage.sql   # 100% Row Level Security policies, 5MB property-media storage bucket, Realtime publication
│       └── 003_seed_data.sql         # Verified Egyptian brokers, premier compounds (Mivida, ZED, Marassi, IL Bosco), & 8 luxury residences
├── web/                              # Next.js App Router (React 19 + TypeScript + Tailwind CSS v4)
│   ├── src/app/[locale]/page.tsx     # Bilingual (/en LTR & /ar RTL) Storefront, Smart Search & Split-Screen Leaflet Map
│   ├── src/app/[locale]/properties/[slug]/page.tsx # Property Detail, Bento Gallery, 8-10 Yr Installment Calculator & JSON-LD
│   ├── src/app/[locale]/crm/page.tsx # Executive Broker CRM: KPIs, 4-Stage Leads Kanban, Property CRUD & Live Chat
│   ├── src/app/api/leads/route.ts    # Zod-validated Lead API with rate limiting & anti-spam honeypot
│   ├── src/app/sitemap.ts            # Localized /en & /ar dynamic XML sitemap
│   └── src/app/robots.ts             # SEO robots rules disallowing /crm and /api
└── mobile_flutter/                   # Flutter 3 + Dart 3 + Riverpod + GoRouter + flutter_map + Supabase Realtime
    ├── pubspec.yaml
    └── lib/
        ├── main.dart
        ├── core/theme/daryx_theme.dart
        ├── core/models/property_model.dart
        ├── core/providers/daryx_providers.dart
        └── features/shell/daryx_mobile_shell.dart
```

---

## 3. Running Locally

### Web Portal & Broker CRM (`web/`)
```bash
cd web
cp .env.example .env.local
npm install
npm run dev
```
- **English Storefront (LTR):** `http://localhost:3000/en`
- **Arabic Storefront (RTL):** `http://localhost:3000/ar`
- **Executive Broker CRM:** `http://localhost:3000/en/crm` (or `/ar/crm`)

### Flutter Mobile App (`mobile_flutter/`)
```bash
cd mobile_flutter
flutter pub get
flutter run \
  --dart-define=SUPABASE_URL=https://ikbtfvevphcvyaromjly.supabase.co \
  --dart-define=SUPABASE_ANON_KEY=<your-anon-key>
```
