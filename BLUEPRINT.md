# 01 — AqarLink (عقار لينك) | Full-Stack Real Estate & Broker Platform Blueprint

> **Niche:** Real Estate Marketplace & Broker CRM (Egypt & Gulf — High-Ticket Freelance Niche)
> **Platforms:** Next.js Web Portal & Broker CRM + Flutter Mobile App (iOS/Android/Web) + Shared Supabase Backend
> **Budget:** **$0 / Free Tier** (Vercel + Supabase Free Tier + OpenStreetMap/Leaflet)

---

## 1. UI/UX Design Blueprint (Google Stitch Workflow)

- **Design Tool:** **Google Stitch** (`StitchMCP` — generate high-fidelity Desktop Web, Admin CRM, and Mobile Flutter screens + export `DESIGN.md` design tokens before coding).
- **Visual Direction:** Luxury Modern Real Estate — crisp alabaster canvas (`#F8FAFC`), deep slate navy (`#0F172A`), emerald trust accent (`#0D9488`), warm gold highlight (`#D97706`), bilingual **Arabic RTL (`Cairo` / `IBM Plex Sans Arabic`)** + **English LTR (`Plus Jakarta Sans`)**.
- **Core Screens to Generate in Google Stitch:**
  - **Web Storefront (6 screens):** Homepage Hero with Smart Search Bar, Interactive Map + Split Listing Grid, Property Detail Page (360°/Gallery + Mortgage Calculator + Map + Broker Card), Compounds & Developers Directory, Saved Searches / Compare Properties, Broker Public Profile.
  - **Web Broker CRM / Admin (4 screens):** Executive KPI Dashboard, Listings Manager (Add/Edit Property + Media Upload), Leads & Inquiries Kanban Pipeline, SEO & Sitemap Settings.
  - **Flutter Mobile App (8 screens):** Onboarding & Role Select, Home Discovery Feed, Live GPS Nearby Properties Map, Property Details + Instant Call/WhatsApp/In-App Chat, Advanced Filter Bottom Sheet, Favorites & Saved Alerts, Real-Time Broker Chat, Profile & Arabic/English Switcher.

---

## 2. 100% Free-Tier Full-Stack Tech Stack ($0 Budget)

| Layer | Technology | Free Tier Limits & Role |
| :--- | :--- | :--- |
| **Web & Broker CRM** | Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 | Hosted free on **Vercel Hobby** (Global Edge CDN + Auto HTTPS) |
| **Mobile App** | Flutter 3 · Dart 3 · Riverpod · GoRouter · `flutter_map` (OSM) | Free Android APK GitHub Release + Flutter Web preview on Vercel |
| **Backend & Database** | **Supabase** (PostgreSQL + PostGIS + Auth + Storage + Realtime) | 500MB DB, 1GB Storage, 50K MAU, Realtime WebSockets ($0) |
| **Maps & Geocoding** | OpenStreetMap + Leaflet (Web) + `flutter_map` + Nominatim/OSRM | 100% Free & Open Source (zero Google Maps API billing) |
| **Validation & State** | Zod (Web) · Freezed/Riverpod (Flutter) | Type-safe shared data contracts |

---

## 3. Complete Feature Map (Web ↔ Mobile Synchronized)

### Public Web Portal (`Next.js`)
- Bilingual `/ar` (RTL) & `/en` (LTR) routing with instant toggle.
- Multi-facet search: Sale/Rent, Property Type (Apartment, Villa, Twin House, Commercial), Governorate/City, Price Range, Bedrooms/Bathrooms, Area (m²), Delivery Year.
- Interactive split-screen map search with price-pin clustering.
- Interactive Mortgage & Installment Calculator (down payment, years, monthly installment).
- Side-by-side Property Comparison drawer (up to 3 properties).
- One-click Lead Submission (Schedule Viewing / Request Callback / WhatsApp).

### Broker CRM & Admin Portal (`/crm`)
- Role-protected Broker & Admin dashboard (active listings, views, new leads, conversion rate).
- Full Property CRUD with drag-and-drop photo uploader, floorplan PDF, and map coordinate picker.
- Visual **Leads Pipeline** (`New` → `Contacted` → `Viewing Scheduled` → `Closed`).
- Automated listing status sync (`Draft` / `Published` / `Sold` / `Rented`).

### Flutter Mobile App (`mobile_flutter/`)
- **Live GPS Nearby Search:** Discovers properties within custom radius (1km–25km) using PostGIS/Haversine.
- **Instant Bi-Directional Sync:** Saving a favorite, sending a chat message, or scheduling a viewing on Flutter updates the Broker's Web CRM **in real time (<300ms)** via Supabase Realtime, and when a broker marks a unit `Sold` on Web, it updates immediately on Flutter.
- **Offline Caching:** Cached recent listings & images (`cached_network_image`) for smooth browsing on slow mobile networks.

---

## 4. Database Schema & Real-Time Sync Architecture

Core PostgreSQL tables in Supabase:
- `profiles` (`id`, `full_name`, `role` [`buyer`|`broker`|`admin`], `phone`, `avatar_url`, `agency_name`, `verified`)
- `properties` (`id`, `broker_id`, `slug`, `title_en`, `title_ar`, `description_en`, `description_ar`, `listing_type`, `property_type`, `price_egp`, `area_sqm`, `bedrooms`, `bathrooms`, `governorate`, `city`, `lat`, `lng`, `status`, `is_featured`, `created_at`)
- `property_media` (`id`, `property_id`, `storage_path`, `public_url`, `sort_order`, `is_cover`)
- `favorites` (`user_id`, `property_id`, `created_at`)
- `leads` (`id`, `property_id`, `buyer_id`, `broker_id`, `name`, `phone`, `message`, `viewing_date`, `stage`, `created_at`)
- `messages` (`id`, `lead_id`, `sender_id`, `body`, `read_at`, `created_at`)
- `audit_logs` (`id`, `actor_id`, `action`, `entity_type`, `entity_id`, `created_at`)

**Realtime Channels:**
- `leads:broker_id=eq.{id}` → Instant push badge in Web CRM when a Flutter user requests a viewing.
- `messages:lead_id=eq.{id}` → Live Web ↔ Flutter broker-buyer chat.
- `properties:status=eq.published` → Instant catalog updates without page reload.

---

## 5. Security Architecture (100% Secure Standards)

- **Strict PostgreSQL Row Level Security (RLS):** Enabled on **100% of tables**. Buyers can only read `status = 'published'` properties and only mutate their own `favorites`/`leads`; Brokers can only edit/delete rows where `broker_id = auth.uid()`.
- **Zero Hardcoded Secrets:** All keys strictly via `.env.local` (Web) and `--dart-define` (Flutter); only `.env.example` committed to Git.
- **Server-Side Input Validation:** Zod schemas on all Next.js Server Actions / Route Handlers + PostgreSQL `CHECK` constraints (`price_egp > 0`, valid enums).
- **HTTP Security Headers (`next.config.ts`):** `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Strict-Transport-Security`.
- **Rate Limiting & Anti-Spam:** Edge rate-limiting on lead/contact endpoints + honeypot field to block bots.
- **Storage Security:** MIME-type & file-size validation (max 5MB JPEG/WebP/PNG) + user-scoped Supabase Storage RLS policies.

---

## 6. Performance & Low-Latency Engineering

- **Target Metrics:** Lighthouse Performance **95+**, SEO **100**, TTFB **<150ms** on Vercel Edge.
- **Next.js Optimization:** React Server Components (RSC) for initial catalog HTML, Incremental Static Regeneration (`revalidate = 60`) for property pages, `next/image` with automatic AVIF/WebP + blur placeholders, dynamic imports for Leaflet map (zero SSR bloat).
- **Database Indexing:** Composite B-Tree index on `(status, listing_type, governorate, price_egp)` + spatial index on `(lat, lng)` + cursor-based pagination (never `SELECT *` unbounded).
- **Flutter Smoothness (60fps):** `const` constructors, `ListView.builder` virtualization, `cached_network_image`, optimistic UI for favorite toggles.

---

## 7. SEO & Google Search Console Integration

- **Dynamic Sitemap & Robots:** `src/app/sitemap.ts` auto-generates localized `/ar/properties/[slug]` & `/en/properties/[slug]` URLs; `src/app/robots.ts` disallows `/crm` and `/api`.
- **Rich Structured Data (JSON-LD):** `RealEstateListing` + `Offer` + `Place` (GeoCoordinates) + `BreadcrumbList` injected per property page.
- **Bilingual SEO:** `alternates.languages` (`ar-EG`, `en`) + dynamic OpenGraph images per listing.
- **Google Search Console Steps:**
  1. Add Vercel deployment URL as a URL-prefix property in **Google Search Console**.
  2. Inject `verification: { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION }` in `src/app/layout.tsx` metadata.
  3. Verify ownership and submit `https://<app>.vercel.app/sitemap.xml`.
  4. Monitor Core Web Vitals & URL Inspection indexing.

---

## 8. Vercel Deployment & Portfolio Git Commit Strategy

- **Live Deployment:** Connect GitHub repo `zxrelking/aqarlink` to **Vercel** (root directory `web/`), configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GSC_VERIFICATION`. Add live URL to GitHub Repo `About` + `README.md` badge.
- **Realistic Multi-Commit Strategy (20+ Conventional Commits over multiple days):**
  1. `chore: initialize monorepo structure, .gitignore, and Stitch DESIGN.md`
  2. `feat(db): add Supabase PostgreSQL schema, indexes, and RLS security policies`
  3. `feat(db): add seed script for Egyptian governorates and sample properties`
  4. `feat(web): scaffold Next.js 16 bilingual AR/EN layout and design tokens`
  5. `feat(web): build homepage hero, smart search bar, and featured carousels`
  6. `feat(web): implement multi-facet property catalog and Leaflet map clustering`
  7. `feat(web): add property detail page, gallery, mortgage calculator, and JSON-LD`
  8. `feat(crm): build broker authentication, dashboard KPIs, and property CRUD`
  9. `feat(crm): implement real-time leads Kanban pipeline and chat`
  10. `feat(seo): add dynamic sitemap.ts, robots.ts, OG metadata, and GSC verification`
  11. `perf(web): optimize images, RSC caching, and security headers`
  12. `feat(mobile): initialize Flutter 3 Clean Architecture with Riverpod and GoRouter`
  13. `feat(mobile): build bilingual home discovery and live GPS nearby map`
  14. `feat(mobile): add property details, favorites sync, and real-time broker chat`
  15. `docs: add Doctorac-style README with live screenshots, scroll GIF, and APK release`
