# Design System: Daryx (داريكس) — Luxury PropTech & Broker CRM
**Stitch Project ID:** `2501735774622682706`
**Brand Tagline (EN):** *Where Architecture Meets Clarity.*
**Brand Tagline (AR):** *العقار برؤية معمارية واضحة.*

---

## 1. Visual Theme & Atmosphere
Daryx embodies **architectural luxury minimalism** tailored for the Egyptian and MENA high-ticket real estate market. Rather than the noisy, ad-saturated density of legacy classified portals, Daryx pairs the tactile warmth of travertine stone with razor-sharp Swiss editorial typography and deep botanical teal accents. Every surface is deliberate: generous negative space lets high-resolution architectural photography breathe, while structured data cards (price, m², installment breakdown, verified broker trust badges) stay scannable at a glance in both **Arabic RTL** and **English LTR**.

---

## 2. Color Palette & Roles (Specification Sheet 03)
| Token Name | Descriptive Character | Hex Code | RGB | Functional Role |
| :--- | :--- | :--- | :--- | :--- |
| **Deep Teal** | Botanical Architectural Emerald-Teal | `#0B4A3A` | `11, 74, 58` | Primary brand accent, active filter pills, map price pins, verified badges, primary conversion CTAs |
| **Dark Charcoal** | Deep Architectural Slate-Charcoal | `#12191B` | `18, 25, 27` | Primary dark editorial sections, dark header/footer surfaces, reversed CRM sidebar, strong structural headings |
| **Warm Gold** | Brushed Champagne architectural brass | `#C59F53` | `197, 159, 83` | Prestige highlights, featured compound tags, TruBroker/Verified status accents, reversed dark-mode monogram |
| **Warm Off-White** | Sunlit Travertine Limestone Canvas | `#F4F2E9` | `244, 242, 233` | Primary page canvas, editorial section backgrounds, warm architectural breathing room |
| **Onyx Black** | Pure Matte Obsidian Ink | `#0C0E10` | `12, 14, 16` | Highest-contrast display headlines, primary body ink, dark-mode deep canvas |
| **Optic White** | Crisp Gallery Paper White | `#FFFFFF` | `255, 255, 255` | Elevated property cards, modal dialogs, search bar surfaces, input fields, reversed primary text |

### Extended Semantic & Border Tokens
- **Muted Architectural Slate:** `#4A5558` — Secondary metadata (bedrooms, bathrooms, m², timestamps).
- **Warm Hairline Border:** `#E4E0D2` — Subtle 1px dividers between cards, tables, and form controls on Warm Off-White (`#F4F2E9`).
- **Dark Surface Border:** `#222B2E` — Crisp 1px borders inside Dark Charcoal (`#12191B`) sections and CRM sidebar.
- **Teal Tint Surface:** `#E8F1EE` — Soft tinted background for verified chips, active states, and KPI delta badges.
- **Gold Tint Surface:** `#F7F1E2` — Soft prestige tint for Featured / Off-Plan developer compound tags.

---

## 3. Brandmark & Logo Lockups (Specification Sheet 01)
- **Primary Geometric Monogram:** Interlocking architectural **"D"** frame enclosing a precision **archway** and a centered **location pin**.
  - **Light Colorway** (on `#F4F2E9` / `#FFFFFF`): Outer D frame + `DARYX` + `داريكس` in Dark Charcoal (`#12191B`); inner archway and pin in Deep Teal (`#0B4A3A`).
  - **Reversed Colorway** (on `#12191B` / `#0C0E10`): Entire monogram + `داريكس` + `PROPTECH PLATFORM` subtitle in Warm Gold (`#C59F53`); `DARYX` wordmark in Optic White (`#FFFFFF`).

---

## 4. Typography Rules
- **English Display & UI (`LTR`):** `Plus Jakarta Sans` — Architectural geometric clarity.
  - Display XL (`56px–64px`, Bold `700`, `-0.03em` tracking, `1.08` line-height) for hero statements.
  - Section Headings (`32px–40px`, SemiBold `600`, `-0.02em` tracking).
  - Card Titles & Prices (`18px–22px`, Bold `700`, tabular numerals `font-variant-numeric: tabular-nums` for EGP/m² precision).
  - Body Copy (`15px–16px`, Regular `400`, `1.6` line-height).
  - Technical Micro-Labels (`11px–12px`, SemiBold `600`, uppercase `0.08em` tracking).
- **Arabic Display & UI (`RTL`):** `IBM Plex Sans Arabic` (primary) with `Cairo` fallback — Balanced geometric strokes that pair seamlessly with `Plus Jakarta Sans` without awkward vertical shift.

---

## 5. Component Stylings
- **Buttons:**
  - *Primary CTA:* Deep Teal (`#0B4A3A`) background, Optic White (`#FFFFFF`) text, subtly rounded corners (`10px`), smooth darken to `#083A2D` on hover with subtle elevation.
  - *Dark Editorial CTA:* Dark Charcoal (`#12191B`) background with Warm Gold (`#C59F53`) icon/accent and Optic White text.
  - *Secondary / Ghost:* Optic White (`#FFFFFF`) or Warm Off-White (`#F4F2E9`) with a 1px Warm Hairline Border (`#E4E0D2`), transitioning to Deep Teal border on focus/hover.
- **Property & Compound Cards:**
  - Optic White (`#FFFFFF`) elevated surface, generously rounded architectural corners (`14px`), crisp `1px solid #E4E0D2` border, whisper-soft warm elevation shadow (`0 12px 32px -12px rgba(18, 25, 27, 0.08)`), `16:10` image frame with subtle zoom on hover.
  - Top-left overlay pills: `Featured` in Dark Charcoal (`#12191B`) with Warm Gold (`#C59F53`) text; `Verified` in Deep Teal (`#0B4A3A`) with Optic White text.
- **Map Price Pins (Leaflet & Flutter Map):**
  - Pill-shaped markers (`rounded-full`) displaying concise EGP pricing (e.g., `12.5M EGP`). Default state in Dark Charcoal (`#12191B`) with Optic White text; active/hovered/featured state in Deep Teal (`#0B4A3A`) with Warm Gold ring (`#C59F53`).
- **Inputs & Smart Search Bar:**
  - Floating Optic White (`#FFFFFF`) glass-crisp command bar with segmented fields (Buy/Rent, Governorate/City, Property Type, Price Range) separated by thin vertical Warm Hairline dividers (`#E4E0D2`).
- **Broker CRM Workspace:**
  - Persistent Dark Charcoal (`#12191B`) left/right rail (mirrors cleanly in RTL) paired with a Warm Off-White (`#F4F2E9`) main workspace, Optic White (`#FFFFFF`) KPI & Kanban cards, and live Deep Teal pulse indicator for Supabase Realtime sync.

---

## 6. Layout Principles
- **Container Grid:** Max width `1360px` with `24px–32px` desktop gutters and `16px–20px` mobile side padding.
- **Split-Screen Map Search:** `55%` scrollable 2-column listing grid paired with `45%` sticky interactive OpenStreetMap/Leaflet canvas on desktop; seamless list/map toggle on mobile.
- **Bilingual RTL/LTR Mirroring:** All directional spacing, borders, chevrons, sidebars, and drawers use CSS logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`) so `/ar` and `/en` are equally native and refined.
