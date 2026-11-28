<div align="center">

# Daryx | Ø¯Ø§Ø±ÙŠÙƒØ³

**Where Architecture Meets Clarity â€” Ø§Ù„Ø¹Ù‚Ø§Ø± Ø¨Ø±Ø¤ÙŠØ© Ù…Ø¹Ù…Ø§Ø±ÙŠØ© ÙˆØ§Ø¶Ø­Ø©**

[![Next.js](https://img.shields.io/badge/Next.js-15%20%7C%20React%2019-12191B?style=for-the-badge&logo=next.js&logoColor=white)](https://quick-opal-qkxri5p.tmp.now/en)
[![Flutter](https://img.shields.io/badge/Flutter-3.x%20%7C%20Dart%203-0B4A3A?style=for-the-badge&logo=flutter&logoColor=white)](https://github.com/mahmoudzxr/daryx/releases/latest)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%20%2B%20RLS%20%2B%20Realtime-0B4A3A?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
[![OpenStreetMap](https://img.shields.io/badge/Geospatial-Leaflet%20%2B%20flutter__map-C59F53?style=for-the-badge&logo=openstreetmap&logoColor=12191B)](https://www.openstreetmap.org)
[![Release](https://img.shields.io/github/v/release/mahmoudzxr/daryx?style=for-the-badge&color=C59F53&label=Android%20APK)](https://github.com/mahmoudzxr/daryx/releases/latest)

[ðŸŒ Live Storefront (`EN`)](https://quick-opal-qkxri5p.tmp.now/en) Â· [ðŸŒ Ø§Ù„Ø¨ÙˆØ§Ø¨Ø© Ø§Ù„Ø¹Ù‚Ø§Ø±ÙŠØ© (`AR`)](https://quick-opal-qkxri5p.tmp.now/ar) Â· [ðŸ“Š Executive Broker CRM](https://quick-opal-qkxri5p.tmp.now/en/crm) Â· [ðŸ“ˆ Market Intelligence](https://quick-opal-qkxri5p.tmp.now/en/intelligence) Â· [â¬‡ï¸ Download Android APK (`v1.0.0`)](https://github.com/mahmoudzxr/daryx/releases/download/v1.0.0/Daryx-release.apk)

</div>

---

## âœ¨ Overview

**Daryx (Ø¯Ø§Ø±ÙŠÙƒØ³)** is a full-stack bilingual (**Arabic RTL** & **English LTR**) luxury real estate marketplace, geospatial property explorer, executive broker CRM, and synchronized **Flutter** mobile application built on a shared **Supabase** backend.

- ðŸ›ï¸ **Public Marketplace (`/en` & `/ar`):** Multi-facet smart search, bilingual natural-language search filter previews, regional currency switching (`EGP`, `SAR`, `AED`, `USD`), split-screen OpenStreetMap/Leaflet radar with price pins, collaborative co-buyer shortlists, and verified provenance labels.
- ðŸ“ **Architectural Property Pages:** High-resolution bento gallery, interactive **8â€“10 Year Developer Installment & Mortgage Calculator**, **Investment & Rental Yield Scenario Calculator**, modelled valuation band, append-only price history log, and rich `RealEstateListing` JSON-LD structured data.
- ðŸ“Š **Executive Broker CRM (`/en/crm` & `/ar/crm`):** Visual 4-stage Leads Kanban pipeline with explainable lead scoring, real-time Web â†” Flutter buyer-broker chat (`<300ms` via Supabase Realtime), inventory CRUD with one-click `<24h` availability reconfirmation, and listing quality moderation.
- ðŸ“ˆ **Market Intelligence & Resident Community (`/en/intelligence`):** Area price-per-mÂ² median & interquartile distributions with explicit data-class methodology badges and moderated resident compound reviews.
- ðŸ“± **Flutter Mobile App (`mobile_flutter/`):** Material 3 bilingual RTL/LTR app with live Haversine GPS radar (`flutter_map`), optimistic favorites, instant viewing requests, and live broker chat.

---

## ðŸ—ï¸ Project Structure

```text
daryx/
â”œâ”€â”€ backend/
â”‚   â””â”€â”€ supabase/migrations/          # PostgreSQL schema, 100% RLS policies, Haversine RPC & seed data
â”œâ”€â”€ web/                              # Next.js App Router (React 19, TypeScript, Tailwind CSS v4)
â”‚   â””â”€â”€ src/
â”‚       â”œâ”€â”€ app/[locale]/             # Bilingual Storefront, Property Details, CRM & Market Intelligence
â”‚       â”œâ”€â”€ components/               # Daryx UI components, Leaflet Map, Calculators & Kanban CRM
â”‚       â””â”€â”€ lib/                      # Supabase client, i18n dictionaries, currency & search engines
â””â”€â”€ mobile_flutter/                   # Flutter 3 (Dart 3, Riverpod, GoRouter, flutter_map, Supabase Realtime)
    â”œâ”€â”€ android/                      # Android configuration & Daryx launcher icons
    â””â”€â”€ lib/                          # Theme, models, Riverpod providers & mobile shell
```

---

## ðŸš€ Quick Start

### 1. Web Storefront & Broker CRM (`web/`)
```bash
cd web
cp .env.example .env.local
npm install
npm run dev
```

### 2. Flutter Mobile App (`mobile_flutter/`)
```bash
cd mobile_flutter
flutter pub get
flutter run \
  --dart-define=SUPABASE_URL=https://ikbtfvevphcvyaromjly.supabase.co \
  --dart-define=SUPABASE_ANON_KEY=<your-supabase-anon-key>
```

