# Daryx (داريكس) / AqarLink — Production Operating Playbooks

> **Reference:** `AqarLink_Production_Master_Blueprint.md` Section 20
> **Status:** Active Operational Baseline

---

## 1. Listing Moderation, Verification & Appeals Playbook
- **Owner:** Trust & Inventory Operations Lead
- **Severity Levels:**
  - `SEV-1` (Fraudulent / Impersonated Property): Immediate unpublish (`status = 'draft'`) within **30 minutes**.
  - `SEV-2` (Stale Availability / Inaccurate Price Report): Reviewer contacts advisor via CRM within **4 business hours**.
  - `SEV-3` (Missing Floorplan / Low Media Quality): Automated quality score deduction + `changes_requested` notice.
- **Verification Evidence Required:**
  - `contact_checked`: OTP phone + verified email.
  - `broker_agency_checked`: Valid Egyptian Commercial Registry / Tax Card or Saudi REGA Fal License.
  - `owner_authorization_checked`: Signed marketing mandate or title deed cover verification (stored in private bucket with 30-day retention).
  - `availability_recently_confirmed`: Advisor timestamped reconfirmation within the last 7 days.

## 2. Fraud, Scam & Impersonation Response Playbook
- **Owner:** Platform Security & Trust Officer
- **Trigger:** Multiple `duplicate_listing` or `inaccurate_price` reports (>20% below area Q25 index).
- **Action Path:**
  1. Freeze public display of flagged listing.
  2. Require live video walkthrough or developer reservation sheet.
  3. Log action in `audit_logs` with actor UUID and evidence hash.

## 3. Data Breach & Security Incident Response Playbook
- **Owner:** Head of Engineering & DPO (Data Protection Officer)
- **SLA:** Triage within **15 minutes**; containment within **1 hour**; regulatory notification per **Egypt PDPL / Saudi PDPL / GDPR** statutory windows.
- **Containment Steps:**
  1. Rotate Supabase anon/service keys and revoke compromised JWT sessions.
  2. Inspect `audit_logs` and PostgreSQL logs for cross-tenant query patterns.
  3. Execute post-incident review before re-enabling affected API routes.

## 4. AI Output Incident & Rollback Playbook
- **Owner:** Applied AI & Product Lead
- **Safeguards:**
  - All AI-generated listing descriptions require the **Mandatory Human Approval Checkbox** before database insertion.
  - Natural-language search always previews structured filter chips before applying and defaults to deterministic keyword/facet filtering if AI parsing is disabled.

## 5. Data Subject Export & Account Deletion Playbook (PDPL / GDPR)
- **Owner:** Privacy & Compliance Lead
- **Table:** `public.data_subject_requests`
- **Workflow:**
  1. Customer submits export or deletion request via `/[locale]/intelligence#privacy`.
  2. Verify identity via registered email/OTP.
  3. Export JSON bundle of `profiles`, `favorites`, `leads`, and `messages` or anonymize/purge records within **30 days** (preserving only statutory financial/audit records).

## 6. Backup Restore, Third-Party Outage & Mobile Rollback Playbooks
- **Database Recovery:** Daily automated PostgreSQL snapshots in `eu-central-1` with monthly restore verification to staging.
- **Map / Geocoding Fallback:** If tile provider degrades, catalog automatically falls back to 2-column server-rendered property grid without blocking search or lead submission.
