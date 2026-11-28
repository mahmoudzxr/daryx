# Regional Compliance Register, Security Architecture & Launch Gates

> **Reference:** `AqarLink_Production_Master_Blueprint.md` Sections 5, 8, 16 & 21

---

## 1. Regional Country & Regulatory Register

| Country | Code | Base Currency | Data Protection Regime | Real Estate Advertising & Brokerage Rules | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Egypt** | `EG` | `EGP` (Exact `NUMERIC(16,2)`) | Egypt Personal Data Protection Law (PDPL — Law No. 151 of 2020) | Developer masterplan verification, clear distinction between asking price, developer installment plan, and modelled estimate | **Live Launch Market** |
| **Saudi Arabia** | `SA` | `SAR` | Saudi PDPL (SDAIA) | REGA Fal Brokerage License & Ad Permit mandatory field readiness | **Configured in `public.countries`** |
| **UAE** | `AE` | `AED` | UAE Federal Decree-Law No. 45 of 2021 | Dubai Land Department (DLD) Trakheesi Permit readiness | **Configured in `public.countries`** |

---

## 2. Database Authorization & RLS Verification Matrix

All 15 tables in Supabase (`ikbtfvevphcvyaromjly`) enforce `ENABLE ROW LEVEL SECURITY`:

1. `public.profiles` — Public read for verified brokers; self/admin update only.
2. `public.countries` — Public read of regional configuration & legal disclosures.
3. `public.agencies` — Public read of verified agency credentials & SLA metrics.
4. `public.compounds` — Public read; admin write.
5. `public.properties` — Public read restricted to `status = 'published'`; broker/agency owner write.
6. `public.property_media` — Scoped to visible parent properties; 5MB MIME-validated storage bucket (`image/jpeg`, `image/png`, `image/webp`, `application/pdf`).
7. `public.property_price_history` — Append-only price log for transparency.
8. `public.property_reports` — Public submission for abuse/duplicate reporting; moderator review update.
9. `public.favorites` — Strictly isolated to `user_id = auth.uid()`.
10. `public.leads` — Validated via Zod + rate limiter + honeypot on `/api/leads`.
11. `public.messages` — Scoped to lead conversation participants.
12. `public.area_price_indices` — Explicit `data_class` constraint (`asking_price_data`, `platform_activity_data`, `verified_transaction_data`, `modelled_estimate`).
13. `public.compound_reviews` — Public read restricted to `moderation_state = 'approved'`.
14. `public.data_subject_requests` — Public insert for PDPL/GDPR export & deletion requests.
15. `public.audit_logs` — Append-only operational audit trail.

### Hardened Function Grants
- `public.is_admin()` and `public.current_profile_id()` run as `SECURITY INVOKER` with `SET search_path = public`.
- `REVOKE EXECUTE` applied on internal trigger functions `public.handle_new_user()` and `public.handle_updated_at()` from `PUBLIC`, `anon`, and `authenticated` roles — verified with **0 warnings** in Supabase Security Advisor.
