# AqarLink --- Production Platform Master Blueprint

**Version:** 1.0\
**Status:** Product, architecture, delivery and operations baseline\
**Target markets:** Egypt first; Saudi Arabia and the wider Gulf through
a configurable regional model\
**Product ambition:** Build a trusted real-estate ecosystem for buyers,
renters, owners, brokers, agencies, developers and property
investors---not merely another property-listing website.

> **Important product principle:** "Best in the market" is an ambition,
> not a claim that can be guaranteed by a specification. AqarLink will
> earn that position through verified inventory, trustworthy market
> data, excellent search, fast customer journeys, measurable broker
> tools, strong service and continuous improvement.

------------------------------------------------------------------------

## 1. Executive vision

AqarLink will combine the strongest marketplace, discovery, trust,
intelligence and professional-workflow capabilities into one connected
platform.

It will have four connected product pillars:

1.  **AqarLink Marketplace** --- property discovery, search, comparison,
    viewing, enquiries and alerts.
2.  **AqarLink Pro** --- broker, agency and developer workspace for
    inventory, leads, teams, performance and customer follow-up.
3.  **AqarLink Intelligence** --- transparent property estimates, area
    insights, price history, rental yields and market analytics.
4.  **AqarLink Living & Invest** --- post-transaction services such as
    rentals, property management, financing discovery and investment
    tools, introduced only when operational and legally ready.

### Product outcomes

-   Help customers find suitable properties with less wasted time and
    greater confidence.
-   Make it obvious whether a listing is owner-listed, broker-listed or
    developer-listed, and whether its details have been checked.
-   Give high-quality brokers and agencies tools that measurably improve
    response times and conversion.
-   Give developers a structured channel for projects, inventory,
    campaigns and qualified enquiries.
-   Make market information useful while clearly distinguishing asking
    prices, estimates and verified transaction prices.
-   Build a reliable regional platform with country-specific
    configuration rather than hard-coding Egypt assumptions into the
    entire product.

### Non-goals for the first release

-   Do not launch fractional ownership, escrow, payments, lending,
    auctions or legal transaction services until legal, financial,
    operational and partner requirements are validated.
-   Do not present AI-generated valuations as official appraisals.
-   Do not claim that a listing is verified, available or
    transaction-backed unless the relevant evidence and verification
    process exist.
-   Do not build every future module before the marketplace and CRM have
    proven product-market fit.

------------------------------------------------------------------------

## 2. Product principles

1.  **Trust before volume:** quality and accuracy matter more than the
    raw number of listings.
2.  **Search is the core experience:** fast, forgiving, bilingual and
    location-aware.
3.  **One source of truth:** public web, mobile apps and CRM use the
    same backend rules and data.
4.  **Clear provenance:** show who supplied information, when it was
    checked and what was actually verified.
5.  **AI assists; people and evidence decide:** AI output must be
    reviewable, explainable and labelled.
6.  **Privacy and security by design:** tenant isolation, least
    privilege, audited sensitive actions and tested access policies.
7.  **Regional configuration:** currencies, languages, address formats,
    property types, legal disclosures and integrations are configurable
    by country.
8.  **Accessible and inclusive:** Arabic RTL and English LTR are
    first-class experiences.
9.  **Measurable quality:** every major feature has acceptance criteria
    and product metrics.
10. **Operational readiness:** monitoring, support, incident response,
    backups and recovery are part of launch---not later extras.

------------------------------------------------------------------------

## 3. Users, roles and permissions

### Customer roles

-   Guest visitor
-   Registered buyer
-   Renter
-   Property owner / landlord
-   Investor
-   Verified resident / community contributor

### Professional roles

-   Independent broker / agent
-   Agency owner
-   Agency administrator
-   Team manager
-   Developer / developer sales representative
-   Property manager
-   Customer support agent
-   Listing moderator / verification reviewer
-   Finance / subscription administrator
-   Platform administrator
-   Security auditor (read-only, restricted)

### Permission model

Use role-based access control (RBAC) plus resource-level checks. Agency
data must be tenant-isolated.

-   A broker can access only their own leads and listings unless team
    permissions grant access.
-   A team manager can access assigned team resources.
-   An agency owner/admin can manage agency members, inventory, billing
    and reports.
-   A developer can manage only its own developer profile, projects and
    authorized inventory.
-   Moderators can review submitted listings but cannot silently alter
    ownership or payment records.
-   Support agents receive the minimum access needed and sensitive
    access is audited.
-   Platform administrators use MFA and privileged access workflows.
-   Customer private data is never exposed through public listing APIs.

Every role and permission must be enforced on the server/database, not
merely hidden in the UI.

------------------------------------------------------------------------

## 4. Product scope and capabilities

## 4.1 Public marketplace

### Home and discovery

-   Search by city, district, compound, project, landmark or map area.
-   Search by sale, rent, commercial, residential, land and other
    configured categories.
-   Search by property type, price range, area, bedrooms, bathrooms,
    finishing, furnishing, floor and delivery status.
-   Search primary, resale and rental inventory separately or together
    where appropriate.
-   Distinguish ready, under-construction and off-plan properties.
-   Feature verified listings, new listings, price reductions and
    curated collections.
-   Show recently viewed and saved properties.
-   Provide editorial area and market guides with clear dates and
    sources.

### Search results

-   List view, map view and split map/list view.
-   Sort by relevance, newest, price, area, price per square metre and
    verified status.
-   Filters for developer, compound, project, broker, owner-listed,
    furnishing, finishing, amenities, delivery date, payment plan and
    availability.
-   Saved searches and configurable alerts.
-   Search chips, removable filters and clear-all.
-   Pagination or carefully implemented infinite loading with stable
    URLs.
-   Shareable search URLs.
-   Arabic typo tolerance, synonyms and transliteration support.
-   Search suggestions and recent searches.
-   Natural-language search in Arabic and English, with the interpreted
    filters shown before applying.

### Property details

Each property page should include:

-   Clear title, location, map pin and location precision policy.
-   Price, currency, price period where relevant and
    price-per-square-metre calculation.
-   Sale/rent, property type, area, bedrooms, bathrooms, floor,
    finishing, furnishing and delivery status.
-   Payment plan details when supplied and checked.
-   Description, features, amenities and nearby points of interest.
-   Image gallery, video, floor plan, brochure and optional 360° tour.
-   Listing source: owner, broker, agency or developer.
-   Broker/agency/developer profile and contact methods.
-   Availability status and last-confirmed date where verified.
-   Listing created/updated dates and meaningful price history.
-   Report listing, flag duplicate, request correction and save/share
    actions.
-   Similar properties and comparable listings.
-   Enquiry, call, WhatsApp (where configured), chat and viewing
    request.
-   Disclosures that distinguish supplied data, checked data and
    estimates.

Do not publish exact owner contact information or private documents
publicly. Location precision should be configurable for privacy and
safety.

### Comparison and collaboration

-   Compare up to a configurable number of properties.
-   Compare total price, price/m², location, area, rooms, delivery,
    finishing, payment plan and recurring costs when available.
-   Share a shortlist with family, partner or co-buyer.
-   Invite members with view/comment permissions.
-   Add private notes and pros/cons.
-   Keep each member's private notes private unless explicitly shared.

### Customer account

-   Profile, language, preferred country/currency and notification
    preferences.
-   Favorites, saved searches, alerts and recently viewed.
-   Enquiries, conversations, viewing appointments and status.
-   Shared shortlists.
-   Account export and deletion request workflows, subject to lawful
    retention requirements.
-   Session/device management and sign-out controls.

------------------------------------------------------------------------

## 4.2 Listing supply, quality and verification

### Listing lifecycle

Use an explicit state machine:

`Draft → Submitted → Under Review → Published → Paused / Expired / Sold / Rented / Archived`

Possible review outcomes: `Changes Requested`, `Rejected`,
`Needs Evidence`.

Verification status is separate from publication status:

-   Unverified
-   Contact checked
-   Broker/agency checked
-   Owner authorization checked
-   Developer/project checked
-   Availability recently confirmed
-   Documents reviewed (restricted internal status)

Never use a single vague "Verified" label to imply that every field,
ownership claim and availability detail has been independently proven.

### Listing quality controls

-   Required-field and media-quality checks.
-   Duplicate detection using normalized address/project/unit clues,
    image similarity where appropriate and human review.
-   Phone and email verification.
-   Broker/agency identity and authorization review.
-   Owner authorization evidence where legally and operationally
    appropriate.
-   Expiry and re-confirmation workflow.
-   Price-change history and unusual-price alerts for moderators.
-   User reports, abuse queue and moderation SLA.
-   Listing quality score with explainable factors.
-   Automatic reminders to reconfirm availability.
-   Audit trail for moderation decisions and edits.

### Listing source labels

Display clear labels such as:

-   Owner listed
-   Broker listed
-   Agency listed
-   Developer listed

Labels must be based on verified account type and evidence, not
self-selected marketing text.

### Listing freshness

Track `last_confirmed_at`, `confirmation_method`, `confirmed_by` and
availability status. Listings that are not reconfirmed should be
downgraded, paused or marked "confirmation needed" according to a
published policy.

------------------------------------------------------------------------

## 4.3 AqarLink Pro --- broker, agency and developer CRM

### Inventory management

-   Create, edit, submit, pause, renew and archive listings.
-   Bulk import through validated CSV templates.
-   Media manager with upload progress and processing status.
-   Duplicate warnings and missing-information checklist.
-   Listing performance: impressions, detail views, saves, enquiries and
    viewing requests.
-   Listing quality recommendations.
-   Price-change and availability history.
-   Role-based listing ownership and team sharing.

### Leads and customer management

-   Unified lead inbox from web, app, calls logged by the agent,
    WhatsApp integrations where permitted, campaigns and developer
    forms.
-   Lead profile with contact preferences, requirements, budget, target
    areas, property type and timeline.
-   Source attribution and campaign tracking.
-   Assignment rules by area, specialization, availability and workload.
-   Manual reassignment with an audit trail.
-   Lead stages configurable by agency, with a sensible default
    pipeline:
    `New → Contact Attempted → Contacted → Qualified → Viewing Scheduled → Offer / Negotiation → Won / Lost`
-   Lead score with transparent reasons; never treat the score as a
    definitive judgement about a person.
-   Tasks, reminders, calendar and follow-up sequences.
-   Notes, activity timeline and communication log.
-   Duplicate contact detection and merge workflow.
-   Lost reason and disqualification reason.
-   Response-time and conversion analytics.
-   Team workload and SLA dashboards.

### Broker tools

-   Public broker profile, languages, service areas, specialties and
    verified credentials.
-   Performance dashboard.
-   Listing optimization checklist.
-   AI-assisted listing description drafts with human approval.
-   Lead response templates.
-   Calendar and viewing management.
-   Broker reputation based on verified, policy-compliant signals.
-   Training and Broker Academy.
-   Recognition tiers (e.g. AqarLink Pro / Super Broker) with published,
    fair criteria.
-   Commission tracking only as an internal agency record unless legal
    and contractual requirements are met.

### Agency workspace

-   Agency profile and verification.
-   Teams, roles and permissions.
-   Shared inventory and lead routing.
-   Team performance and source ROI.
-   Subscription, seats, add-ons and usage limits.
-   Audit logs and member offboarding.
-   Exportable reports.

### Developer workspace

-   Developer profile and verification.
-   Compound/project hierarchy.
-   Project pages, unit inventory and availability feeds.
-   Unit types, floor plans, brochures, construction/delivery milestones
    where evidence is available.
-   Campaigns, offers and lead routing.
-   Sales team roles and performance.
-   Project analytics and enquiry attribution.
-   Bulk inventory import/API integration under controlled permissions.

------------------------------------------------------------------------

## 4.4 AqarLink Intelligence

### Area and compound intelligence

-   Median and distribution of asking prices per m² by area, property
    type and time period.
-   Rental asking-price trends and estimated rental yields.
-   Supply and demand indicators derived from platform activity.
-   New supply, price reduction and listing-age indicators.
-   Compound/project comparisons.
-   Area guides covering facilities, transport and lifestyle
    information.
-   Historical charts with clear date ranges and sample sizes.

### Data labels and methodology

Every market metric must identify its data class:

1.  **Asking-price data:** prices advertised by sellers or brokers.
2.  **Platform activity data:** searches, views, enquiries, saves and
    listing supply.
3.  **Verified transaction data:** completed transactions from a
    trusted, legally usable source.
4.  **Modelled estimate:** calculated from comparable data and
    assumptions.

Never label asking prices as sold prices. Never imply official
transaction coverage when only AqarLink listing data is available.

### Property valuation

-   Estimated price range, not a single false-precision number.
-   Confidence indicator and explanation of key comparable factors.
-   Comparable properties and their source/date.
-   Data coverage warning when sample size is low.
-   Separate sale and rental estimates.
-   User feedback for incorrect property attributes.
-   Clear statement: not an official valuation, survey or appraisal.

Only enable a valuation in an area/property segment when the data
quality threshold has been met. Otherwise show "insufficient data"
rather than inventing a number.

### Investment calculator

-   Purchase price, down payment, fees, financing assumptions and
    recurring costs.
-   Rent assumptions, vacancy, maintenance, management fees and taxes
    where applicable.
-   Gross and net yield, cash-on-cash return and scenario analysis.
-   Sensitivity analysis for rent, vacancy, interest/profit rate and
    costs.
-   Assumptions shown and editable.
-   No guaranteed-return language.

------------------------------------------------------------------------

## 4.5 AI and intelligent features

AI should improve discovery and professional productivity without
becoming a source of unverified facts.

### Customer AI assistant

-   Conversational Arabic and English property search.
-   Convert user intent into visible structured filters.
-   Ask a concise follow-up only when a critical search constraint is
    missing.
-   Explain why a property matches.
-   Summarize property details using only structured listing data and
    approved content.
-   Recommend alternatives with reasons.
-   Help prepare viewing questions and comparison summaries.
-   Escalate to a broker or support when the answer requires human
    confirmation.

### Broker AI tools

-   Draft descriptions from verified property fields.
-   Translate and localize descriptions while preserving facts.
-   Suggest missing details and media.
-   Improve title and listing completeness.
-   Summarize lead history and suggest next actions.
-   Generate follow-up drafts for broker approval.
-   Summarize campaign and performance reports.

### AI governance

-   Human approval before publishing AI-generated content.
-   Do not invent features, views, availability, delivery dates, legal
    status or payment plans.
-   Use retrieval from authorized AqarLink data; enforce the same
    permissions as the user.
-   Do not send sensitive customer data to an AI provider without a
    lawful basis, suitable contract and explicit data controls.
-   Log model/version, input references and output for important
    workflows, with retention controls.
-   Evaluate Arabic dialects, hallucination, bias, prompt injection and
    privacy leakage.
-   Provide a non-AI fallback for core search and CRM actions.

------------------------------------------------------------------------

## 4.6 AqarLink Community

-   Compound and area Q&A.
-   Resident discussions with moderation.
-   Reviews for compounds, buildings and facilities.
-   Reported noise, traffic, maintenance and facility issues.
-   Verified resident badge only after a proportionate verification
    process.
-   Community guidelines, report/block, anti-spam and appeals.
-   Reviews must be tied to a relevant experience and moderated for
    abuse, conflicts of interest and personal data.
-   No public disclosure of private addresses, unit numbers or resident
    contact details.

Launch community features only when moderation staffing and policies are
ready.

------------------------------------------------------------------------

## 4.7 Viewing and communication

-   Viewing request with preferred date/time windows.
-   Broker calendar and availability management.
-   Confirmation, reschedule and cancellation.
-   Reminders and no-show tracking.
-   In-app chat with abuse/report controls.
-   Email and push notifications.
-   WhatsApp Business integration only through approved APIs and
    compliant consent/templates.
-   Call tracking only with lawful notice and consent where required.
-   Message delivery state, retries and idempotency.

------------------------------------------------------------------------

## 4.8 AqarLink Living & Invest --- later-stage services

### Rental management

-   Landlord and property portfolio.
-   Tenant applications and screening workflow where legally permitted.
-   Lease records and renewal reminders.
-   Rent schedule and payment status tracking.
-   Maintenance requests and vendor assignment.
-   Expense records and owner statements.
-   Document vault with strict access and retention controls.

### Financing discovery

-   Financing provider directory and product comparison.
-   Eligibility pre-check clearly labelled as indicative.
-   Secure handoff to regulated provider.
-   Application status only through authorized integration.
-   No collection of unnecessary financial or identity data.
-   AqarLink must not represent itself as a lender or broker unless
    properly licensed.

### Auctions and investment

-   Auction discovery, rules, bidder verification and audit trail.
-   Investment analysis and risk disclosures.
-   Developer offers and digital events.
-   Fractional ownership only after jurisdiction-specific legal,
    regulatory, custody, investor-protection and operating-model
    approval.
-   Payments, escrow or funds handling only through properly licensed
    providers and approved legal structure.

------------------------------------------------------------------------

## 5. Country, language and regional model

Egypt is the initial launch market. Saudi Arabia and other Gulf markets
should be enabled through configuration and a country launch checklist.

### Localization requirements

-   Arabic RTL and English LTR across web, mobile, email and PDF
    exports.
-   Correct Arabic typography and numeral handling.
-   Country-specific cities, districts, compounds and address formats.
-   Country-specific property types and required attributes.
-   EGP, SAR, AED and USD support where commercially appropriate.
-   Store monetary values as decimal amounts plus ISO currency code;
    never use floating-point arithmetic for money.
-   Separate display currency from listing currency. Currency conversion
    must show rate and timestamp.
-   Local date/time zones and calendar formatting.
-   Country-specific phone validation.
-   Configurable taxes, fees, payment-plan fields and disclaimers.
-   Country-specific legal notices, consent, retention and data
    residency decisions.

### Compliance workstream

Obtain jurisdiction-specific legal advice before launch in each country.
Assess, at minimum:

-   Egypt Personal Data Protection Law and applicable implementing
    requirements.
-   Saudi PDPL and relevant data transfer requirements.
-   UAE federal and free-zone data protection regimes when entering
    those markets.
-   Real-estate advertising, brokerage, developer and
    property-management licensing requirements.
-   Consumer protection, electronic marketing, e-signature and records
    requirements.
-   Payment, lending, investment, crowdfunding and escrow regulation
    before offering those services.

This blueprint is not legal advice. Maintain a country-by-country
compliance register with an accountable owner, evidence and review date.

------------------------------------------------------------------------

## 6. Technical architecture

## 6.1 Recommended production architecture

Use a modular architecture with a shared backend and clearly separated
public, professional and administrative experiences.

### Front ends

-   **Public marketplace:** Next.js 16, React 19, TypeScript, Tailwind
    CSS v4.
-   **Broker/agency/developer CRM:** Next.js application or protected
    workspace within the same web monorepo.
-   **Mobile:** Flutter 3 for iOS and Android; web can be supported
    where it adds value, but do not force the mobile web experience to
    replace the SEO-focused public website.
-   **Design system:** shared tokens, components, typography, spacing,
    accessibility rules and RTL/LTR behavior.

### Backend and infrastructure

-   **Database:** managed PostgreSQL through Supabase, with PostGIS and
    carefully designed indexes.
-   **Authentication:** Supabase Auth or an equivalent managed identity
    provider, with MFA for privileged roles.
-   **Authorization:** PostgreSQL Row Level Security (RLS), database
    grants and server-side authorization.
-   **Storage:** private buckets for sensitive documents; public/CDN
    delivery only for approved listing media.
-   **Realtime:** use selectively for chat, lead updates and operational
    notifications; do not make every screen depend on a live connection.
-   **Background jobs:** managed queue/worker for media processing,
    alerts, email, imports, AI jobs and scheduled listing checks.
-   **Search:** begin with PostgreSQL full-text search, `pg_trgm`,
    normalized search dictionaries and PostGIS; move to a dedicated
    search engine only when measured scale/quality requires it.
-   **Maps:** MapLibre/Leaflet with a production tile/geocoding provider
    whose terms and usage limits fit the business. Do not depend on
    public OpenStreetMap community tile servers or public Nominatim as
    an unrestricted production service.
-   **Hosting:** production-grade hosting plan with appropriate
    commercial terms, monitoring and support. Free tiers are for
    prototypes, not the production service commitment.
-   **Observability:** error tracking, structured logs, metrics, traces,
    uptime checks and product analytics.

### Monorepo structure

``` text
apps/
  web/                 # public marketplace
  crm/                 # broker, agency, developer workspace
  mobile/              # Flutter application
  admin/               # privileged operations console
packages/
  design-system/
  api-contracts/
  validation/
  localization/
  analytics/
  shared-types/
supabase/
  migrations/
  seed/
  tests/
  functions/
workers/
  media/
  notifications/
  imports/
  search-index/
  ai/
docs/
  product/
  architecture/
  security/
  operations/
```

Use generated database types and versioned API contracts. Keep business
rules out of duplicated frontend implementations.

## 6.2 Core engineering standards

-   TypeScript strict mode for web/backend code.
-   Zod or equivalent schema validation at trust boundaries.
-   Shared API contracts and generated database types.
-   Database migrations reviewed and tested in CI.
-   No secrets in source control or client bundles.
-   Environment separation: local, test, staging and production.
-   Feature flags for risky or staged releases.
-   Idempotency keys for retryable operations.
-   Consistent error codes and user-safe messages.
-   API versioning strategy for mobile clients.
-   Backward-compatible database migrations where practical.
-   Dependency pinning, automated updates and vulnerability scanning.
-   Code review and protected main branch.

------------------------------------------------------------------------

## 7. Data model

The following is the logical domain model, not a substitute for detailed
SQL migrations and query-plan review. Use UUID primary keys, timestamps,
foreign keys, constraints and indexes consistently.

### Identity and tenancy

-   `profiles`
-   `user_roles`
-   `agencies`
-   `agency_members`
-   `agency_teams`
-   `team_members`
-   `developers`
-   `developer_members`
-   `service_providers`
-   `countries`
-   `regions`
-   `cities`
-   `districts`
-   `compounds`
-   `projects`

### Property inventory

-   `properties`
-   `property_media`
-   `property_features`
-   `property_amenities`
-   `property_documents`
-   `property_status_history`
-   `property_price_history`
-   `property_availability_checks`
-   `property_verification_records`
-   `property_reports`
-   `property_duplicates`
-   `property_views`
-   `property_saves`
-   `property_comparisons`
-   `property_import_batches`

Important property fields include:

-   owner/agency/developer relationship and listing source
-   country, region, city, district, compound and project IDs
-   property type and transaction type
-   `price_amount` as an exact decimal plus `currency_code`
-   price period for recurring rent
-   area value and unit
-   bedrooms, bathrooms, floor, finishing and furnishing
-   ready/off-plan status and expected delivery date where relevant
-   payment-plan fields where supplied
-   geospatial point with a privacy-aware precision policy
-   publication status, verification status and `last_confirmed_at`

### CRM and communication

-   `contacts`
-   `leads`
-   `lead_assignments`
-   `lead_status_history`
-   `lead_sources`
-   `lead_notes`
-   `lead_tasks`
-   `lead_activities`
-   `appointments`
-   `conversations`
-   `conversation_members`
-   `messages`
-   `message_attachments`
-   `notification_events`
-   `notification_preferences`
-   `notification_delivery_attempts`

### Intelligence and community

-   `area_price_indices`
-   `market_data_sources`
-   `market_transactions`
-   `property_valuations`
-   `valuation_comparables`
-   `rental_yield_estimates`
-   `demand_metrics`
-   `compound_reviews`
-   `community_posts`
-   `community_comments`
-   `community_reports`
-   `shared_shortlists`
-   `shortlist_members`
-   `property_notes`
-   `commute_destinations`
-   `commute_estimates`

### Monetization and services

-   `plans`
-   `subscriptions`
-   `subscription_entitlements`
-   `invoices`
-   `payments` (only if an approved payment provider and legal model are
    in place)
-   `promotions`
-   `campaigns`
-   `developer_offers`
-   `courses`
-   `course_enrollments`
-   `rental_properties`
-   `tenants`
-   `rental_contracts`
-   `maintenance_requests`
-   `financing_partners`
-   `financing_products`
-   `financing_referrals`
-   `auctions`
-   `auction_bids` (only after legal/operational approval)

### Platform governance

-   `audit_logs`
-   `admin_actions`
-   `consents`
-   `data_subject_requests`
-   `moderation_cases`
-   `feature_flags`
-   `system_jobs`
-   `integration_accounts`
-   `webhook_events`

### Data design rules

-   Use PostGIS `geography(Point, 4326)` or a suitable geometry model
    with GiST indexes for spatial queries.
-   Add indexes based on real query patterns, not every column.
-   Use composite indexes for common filters such as
    country/city/status/transaction type/price.
-   Use partial indexes for published inventory.
-   Use full-text and trigram indexes for property titles, descriptions,
    projects and Arabic/English search fields.
-   Keep price history append-only where possible.
-   Store timestamps in UTC and render in the user's/local property's
    time zone as appropriate.
-   Store currency and units explicitly.
-   Define deletion, anonymization and retention policies for each data
    category.
-   Avoid storing identity documents unless necessary; if stored, keep
    them in private storage with narrow access and short, documented
    retention.

------------------------------------------------------------------------

## 8. Security, privacy and trust

Security is a launch requirement, not a later enhancement.

### Authentication

-   Email/phone verification as appropriate.
-   MFA required for platform administrators and strongly
    recommended/required for agency owners and privileged roles.
-   Secure session management, device/session revocation and rate
    limits.
-   Password reset protections and account recovery monitoring.
-   Optional social login only after threat and account-linking review.

### Authorization

-   RLS enabled on every user/tenant data table.
-   Explicit database grants; RLS alone is not the entire authorization
    model.
-   Test cross-agency and cross-user access denial.
-   Never expose service-role keys in browser or mobile apps.
-   Use server-side privileged operations with narrow service
    boundaries.
-   Private documents delivered through short-lived signed URLs after
    authorization.
-   Separate public listing data from internal moderation and
    verification records.

### Application security

-   Input validation and output encoding.
-   CSRF protections where applicable.
-   Content Security Policy and secure headers.
-   Rate limiting for login, search, contact forms, messaging and public
    APIs.
-   Bot and spam protection.
-   Upload MIME/type/size validation, malware scanning where appropriate
    and image re-encoding.
-   Safe handling of HTML, URLs and rich text.
-   Dependency, container and secret scanning.
-   Security review for webhooks and third-party integrations.
-   Abuse reporting, blocking and moderation workflows.

### Privacy

-   Data inventory and classification.
-   Purpose limitation and data minimization.
-   Consent and marketing preference records.
-   Retention schedules and deletion/anonymization workflow.
-   Data export and data-subject request handling.
-   Vendor due diligence and data-processing agreements.
-   Cross-border data transfer assessment.
-   Incident/breach response process.
-   Privacy review for AI, analytics, call tracking and location
    features.

### Security testing

-   Automated RLS tests for every sensitive table.
-   Tests for tenant isolation and role escalation.
-   OWASP-focused web/API testing.
-   Mobile secure-storage and deep-link review.
-   Regular dependency scans and penetration testing before major public
    launch and periodically thereafter.
-   Documented incident severity, escalation, communications and
    recovery procedures.

------------------------------------------------------------------------

## 9. Search, maps and location intelligence

### Search stages

1.  Normalize Arabic/English text, spelling variants and
    transliteration.
2.  Resolve location entities: country, city, district, compound,
    project and landmark.
3.  Apply structured filters.
4.  Rank by relevance, freshness, listing quality, verified signals and
    user intent.
5.  Explain the applied filters and ranking signals where useful.
6.  Measure zero-result searches and improve synonyms/coverage.

### Ranking principles

-   Do not let paid promotion silently override relevance or trust.
-   Label sponsored placements clearly.
-   Use quality, freshness and customer relevance signals.
-   Prevent duplicate inventory from dominating results.
-   Provide a fair opportunity for new legitimate listings.

### Maps

-   Cluster pins and load by viewport.
-   Use server-side bounding-box queries with PostGIS.
-   Avoid returning precise coordinates for sensitive owner-occupied
    properties when inappropriate.
-   Provide list alternatives for accessibility.
-   Show travel/commute estimates only when a reliable routing provider
    supports the request.
-   Cache appropriately and comply with provider attribution and usage
    terms.

------------------------------------------------------------------------

## 10. Media and content pipeline

-   Direct-to-storage uploads using short-lived signed upload
    permissions.
-   Validate file type, size and ownership.
-   Process images asynchronously: orientation, resize, compression,
    thumbnails and modern formats.
-   Preserve original only when required and protected.
-   Generate video thumbnails and stream through a suitable provider.
-   Support floor plans, brochures and optional 360 media with explicit
    media types.
-   Moderate media and detect inappropriate or misleading content.
-   Add watermarking only where commercially justified and disclosed.
-   Use CDN caching for approved public media.
-   Keep private documents in separate private buckets.
-   Track processing state and retry failures safely.

------------------------------------------------------------------------

## 11. Notifications and integrations

### Notification channels

-   In-app
-   Email
-   Mobile push
-   SMS where needed and cost-effective
-   WhatsApp Business through approved integration and consent

### Notification events

-   New lead
-   Lead assigned/reassigned
-   New message
-   Viewing requested/confirmed/rescheduled
-   Saved-search match
-   Price reduction
-   New listing in a saved area
-   Listing expiry/reconfirmation
-   Verification/moderation decision
-   Subscription/billing event
-   Security-sensitive account event

### Reliability requirements

-   User preferences and quiet hours.
-   Templates localized in Arabic and English.
-   Queue-based delivery and retry with backoff.
-   Idempotency and duplicate prevention.
-   Delivery status and provider error monitoring.
-   Unsubscribe/consent compliance.
-   Dead-letter handling and operational replay tools.

### Integrations

Integrate only after provider selection and contract review:

-   Maps, geocoding and routing.
-   Email and SMS delivery.
-   Push notification service.
-   WhatsApp Business.
-   Analytics and crash reporting.
-   Payment provider for permitted subscription payments.
-   CRM/import feeds for approved partners.
-   Financing providers for referral workflows.
-   Authoritative transaction/registry data only where lawful access
    exists.

------------------------------------------------------------------------

## 12. Monetization

Build monetization that rewards quality rather than degrading the
customer experience.

### Potential revenue streams

-   Broker subscriptions by seat and feature tier.
-   Agency subscriptions and team packages.
-   Developer packages and project campaigns.
-   Clearly labelled featured listings.
-   Qualified lead packages where lawful and transparent.
-   Premium analytics and market reports.
-   Property-management software subscriptions.
-   Financing referrals only under approved legal and partner
    arrangements.
-   Sponsored area guides/events with clear disclosure.

### Commercial safeguards

-   Never sell or imply guaranteed leads.
-   Define what counts as a valid lead and how disputes are handled.
-   Make subscription entitlements enforceable in backend policy.
-   Show sponsored status clearly.
-   Prevent paid ranking from undermining verified, relevant results.
-   Provide invoices, cancellation and renewal transparency.
-   Track revenue, retention, refund and lead-quality metrics.

------------------------------------------------------------------------

## 13. UX and visual design system

### Visual direction

A premium, modern and trustworthy real-estate identity.

Suggested starting tokens:

-   Alabaster / near-white: `#F8FAFC`
-   Deep navy: `#0F172A`
-   Teal: `#0D9488`
-   Warm gold accent: `#D97706`
-   Neutral text and border scale with accessible contrast

These are starting tokens and must be validated against accessibility
and brand testing.

### Typography

-   Arabic: IBM Plex Sans Arabic or Cairo, subject to rendering tests.
-   English: Plus Jakarta Sans or a similarly legible modern sans.
-   Consistent type scale, line height and numerals.
-   Avoid mixing Arabic and English punctuation incorrectly.

### Experience standards

-   Responsive web from mobile to desktop.
-   Full RTL/LTR mirroring, including maps, carousels, forms and tables
    where appropriate.
-   Accessible labels, keyboard navigation, focus states and
    screen-reader support.
-   Loading, empty, error, offline and permission-denied states for
    every major flow.
-   Skeletons only where they improve perceived loading.
-   No deceptive dark patterns.
-   Consistent form validation and clear success/failure feedback.
-   Design tokens shared across web and Flutter.

### Core journeys to prototype and test

1.  Guest searches and opens a property.
2.  Customer saves a property and creates an alert.
3.  Customer compares and shares a shortlist.
4.  Customer sends an enquiry and schedules a viewing.
5.  Owner submits a listing and completes required checks.
6.  Broker receives, qualifies and follows up a lead.
7.  Agency manager assigns leads and reviews performance.
8.  Developer publishes a project and manages inventory.
9.  Moderator reviews a listing report.
10. Customer requests account export or deletion.

------------------------------------------------------------------------

## 14. Performance, reliability and scalability

Targets below are engineering objectives, not guarantees. Establish
baselines and measure in production.

### Web performance

-   Optimize Core Web Vitals, especially LCP, INP and CLS.
-   Server-render indexable public pages.
-   Use ISR/revalidation where content freshness permits.
-   Optimize images and responsive media.
-   Minimize client JavaScript and third-party scripts.
-   Cache public data safely; never cache private tenant data across
    users.
-   Use pagination and query limits.
-   Profile database queries and inspect query plans.
-   Load map data by viewport and cluster results.

### Mobile performance

-   Target smooth 60fps on supported devices.
-   Cache appropriate discovery data for poor connectivity.
-   Provide offline-friendly saved items and draft forms where safe.
-   Use secure local storage for tokens and sensitive state.
-   Handle app lifecycle, push deep links and interrupted uploads.
-   Monitor crashes, startup time and network failures.

### Reliability

-   Define service-level objectives for availability, latency and error
    rate.
-   Monitor database saturation, connection pools, queue lag, storage
    and provider failures.
-   Use backups and test restores.
-   Define RPO and RTO with business owners; do not claim recovery
    targets until tested.
-   Use graceful degradation when maps, AI, messaging or analytics
    providers fail.
-   Avoid single points of failure in critical notification and lead
    workflows.
-   Maintain a production runbook and on-call ownership.

### Capacity planning

-   Load test search, map viewport, property detail, login, lead
    creation and messaging.
-   Test burst traffic from campaigns.
-   Establish database connection and worker concurrency limits.
-   Add read replicas, dedicated search or separate services only when
    measurements justify them.
-   Review storage, bandwidth and map/API costs monthly.

------------------------------------------------------------------------

## 15. Analytics and success metrics

### Marketplace metrics

-   Search-to-property-detail rate.
-   Search zero-result rate.
-   Detail-to-enquiry conversion.
-   Enquiry-to-viewing conversion.
-   Saved-search alert engagement.
-   Returning customer rate.
-   Time to first useful result.
-   Listing freshness and duplicate rate.
-   Customer report rate and resolution time.

### Professional metrics

-   Median first-response time.
-   Lead contact rate.
-   Qualified lead rate.
-   Viewing conversion.
-   Lead-to-deal conversion where reliably reported.
-   Broker/agency retention.
-   Listing completeness and freshness.
-   Lead distribution fairness and SLA compliance.

### Trust metrics

-   Percentage of inventory with meaningful checks.
-   Availability confirmation age.
-   Duplicate and misleading listing rate.
-   Moderation response time.
-   User-reported issue resolution.
-   Verification appeal outcomes.

### Business metrics

-   Active customers and professionals.
-   Revenue per paying agency/developer.
-   Subscription conversion and churn.
-   Customer acquisition cost and payback.
-   Gross margin by product line.
-   Cost per qualified enquiry.
-   Support cost per active account.

Instrument events with a documented taxonomy. Avoid collecting sensitive
data that is not necessary for the metric.

------------------------------------------------------------------------

## 16. Quality assurance and release gates

### Automated testing

-   Unit tests for domain rules and validation.
-   Component tests for critical UI.
-   API integration tests.
-   Database migration and constraint tests.
-   PostgreSQL RLS tests using realistic user/agency roles.
-   End-to-end tests for the ten core journeys.
-   Flutter unit, widget and integration tests.
-   Localization tests for Arabic RTL and English LTR.
-   Accessibility checks.
-   Performance budgets and load tests.
-   AI evaluation suites for factuality, Arabic quality, privacy and
    prompt injection.

### Release environments

-   Local development
-   CI test environment
-   Shared staging with production-like configuration
-   Production

Never use production customer data in test environments unless properly
anonymized and approved.

### Production launch gate

Do not launch broadly until all are true:

-   Critical customer and broker journeys pass end-to-end tests.
-   RLS and tenant-isolation tests pass.
-   No unresolved critical/high security findings.
-   Backup restore has been tested.
-   Monitoring, alerting and incident ownership are active.
-   Support and moderation processes are staffed.
-   Legal policies, consent and country-specific disclosures are
    reviewed.
-   Payment and messaging integrations have been tested with real
    provider sandboxes and approved production credentials.
-   App store/privacy disclosures are accurate.
-   Accessibility and Arabic/English localization have been reviewed.
-   Load tests demonstrate capacity for the planned launch.
-   Rollback and feature-flag procedures are documented.

------------------------------------------------------------------------

## 17. Delivery roadmap

Prioritize a trustworthy core marketplace and CRM before expanding into
regulated or operationally complex services.

### Phase 0 --- Discovery and validation

-   Interview buyers, renters, owners, brokers, agencies and developers.
-   Map Egypt-specific property data and listing workflows.
-   Validate willingness to pay and lead quality expectations.
-   Confirm legal model, data sources and provider contracts.
-   Define MVP geography, inventory source and launch partner cohort.
-   Create clickable prototypes and test them with users.
-   Establish product analytics and baseline success measures.

**Exit criteria:** validated primary personas, MVP scope, pricing
hypotheses, data-source plan, legal risks register and tested core
prototypes.

### Phase 1 --- Secure platform foundation

-   Monorepo, environments and CI/CD.
-   Database schema and migrations.
-   Authentication, RBAC, RLS and agency tenancy.
-   Country/location taxonomy.
-   Audit logs and secure storage.
-   Design system and Arabic/English foundations.
-   Monitoring, backups and staging.

**Exit criteria:** tested tenant isolation, repeatable deployments,
backup/restore evidence and core data model.

### Phase 2 --- Marketplace MVP

-   Home, search, filters, map/list.
-   Property detail and media.
-   Broker/agency/developer profiles.
-   Favorites and comparison.
-   Enquiry and contact flows.
-   Listing submission and moderation.
-   Basic saved searches and alerts.
-   SEO, sitemap and structured data.

**Exit criteria:** customers can reliably discover, evaluate and enquire
about real, moderated inventory.

### Phase 3 --- AqarLink Pro CRM

-   Lead inbox, assignment and pipeline.
-   Tasks, reminders and appointments.
-   Inventory manager and bulk import.
-   Team roles and agency workspace.
-   Performance dashboards and audit trails.
-   Broker verification and profile quality.

**Exit criteria:** pilot agencies manage daily leads and listings in
AqarLink with measurable response-time improvement.

### Phase 4 --- Mobile and realtime

-   Flutter customer app.
-   Push notifications and deep links.
-   Chat and selective realtime.
-   Offline-friendly favorites and drafts.
-   Broker mobile workflows based on validated demand.

**Exit criteria:** stable mobile release, crash monitoring and parity
for essential customer journeys.

### Phase 5 --- Trust and intelligence

-   Availability reconfirmation.
-   Duplicate detection improvements.
-   Broker reputation and quality scoring.
-   Area asking-price analytics.
-   Price history and price-drop alerts.
-   Transparent valuation pilot where data quality supports it.
-   Natural-language AI search and broker assistance.

**Exit criteria:** measured improvements in listing freshness, search
conversion and broker productivity; valuation quality validated before
public expansion.

### Phase 6 --- Community and advanced discovery

-   Shared shortlists and co-buyers.
-   Commute-time search.
-   Compound reviews and Q&A.
-   360 tours and advanced floor plans.
-   AI-assisted comparison and viewing preparation.

**Exit criteria:** moderation capacity, user adoption and measurable
engagement without trust deterioration.

### Phase 7 --- Living, finance and investment

-   Rental property management.
-   Financing partner discovery and referrals.
-   Auctions and developer events.
-   Advanced investment tools.
-   Fractional ownership or payment/escrow only after separate legal and
    operational approval.

**Exit criteria:** licensed/approved partners, documented legal model,
risk controls, support processes and positive unit economics.

### Regional expansion

Launch each new country only after a country readiness review covering
inventory, language, address taxonomy, legal obligations, data
transfers, payments, customer support, provider availability and local
partnerships.

------------------------------------------------------------------------

## 18. Prioritization framework

Use a scoring model rather than adding features because competitors have
them.

Score each initiative on:

-   Customer value
-   Trust impact
-   Revenue potential
-   Strategic differentiation
-   Evidence of demand
-   Delivery effort
-   Operational burden
-   Legal/regulatory risk
-   Data readiness

### Recommended priority

**P0 --- Required for credible launch** - Reliable inventory and
moderation - Search, filters, maps and property detail - Enquiries and
broker profiles - Broker/agency CRM fundamentals - Authentication,
tenancy, RLS and audit - Arabic/English RTL/LTR - Listing freshness and
report workflow - Analytics, monitoring, backups and support operations

**P1 --- Differentiation after core stability** - Saved searches and
price alerts - Verified availability - Lead assignment and performance
analytics - Area price-per-m² insights with clear methodology - Shared
shortlists - Broker reputation with fair criteria - AI natural-language
search and listing assistance

**P2 --- Advanced ecosystem** - Property valuation once data coverage is
sufficient - Commute-time search - Compound community and reviews - 360
tours and advanced media - Rental management - Financing partner
marketplace - Auctions and developer events

**P3 --- Regulated or high-complexity bets** - Fractional ownership -
Escrow and transaction payments - Lending or underwriting - Official
transaction-data products - Automated legal/contract services

------------------------------------------------------------------------

## 19. Key risks and mitigations

  -----------------------------------------------------------------------
  Risk                    Why it matters          Mitigation
  ----------------------- ----------------------- -----------------------
  Low-quality or stale    Destroys customer trust Verification levels,
  inventory                                       reconfirmation,
                                                  moderation and expiry

  Insufficient            Makes valuations        Separate asking vs sold
  transaction data        misleading              data; show coverage and
                                                  confidence; suppress
                                                  weak estimates

  Marketplace cold start  Search results feel     Launch in a focused
                          empty                   geography with anchor
                                                  agencies/developers and
                                                  quality inventory

  Broker adoption         CRM remains unused      Co-design with brokers,
  friction                                        fast onboarding,
                                                  imports and measurable
                                                  value

  Lead spam or low intent Professionals churn     Consent, validation,
                                                  duplicate detection,
                                                  transparent lead rules
                                                  and feedback

  Multi-tenant data leak  Severe privacy/security RLS, grants, automated
                          incident                isolation tests and
                                                  independent security
                                                  review

  Map provider            Service interruption or Contracted provider,
  restrictions/cost       unexpected spend        usage controls, caching
                                                  and fallback

  AI hallucinations       Misleading property     Grounded retrieval,
                          claims                  human approval,
                                                  evaluation and clear
                                                  labels

  Regulatory complexity   Fines or forced feature Country legal review
                          shutdown                and staged launch of
                                                  regulated services

  Feature overload        Delayed launch and weak P0/P1/P2 sequencing and
                          quality                 evidence-based roadmap

  Vendor dependency       Operational fragility   Exportable data,
                                                  abstraction boundaries,
                                                  backups and exit plans
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 20. Required operating playbooks

Before public launch, write and rehearse:

-   Listing moderation and appeals.
-   Broker/agency/developer verification.
-   Fraud, scam and impersonation response.
-   Customer support escalation.
-   Data breach and security incident response.
-   Backup restore and disaster recovery.
-   Payment/refund disputes if payments are enabled.
-   AI output incident and rollback.
-   Third-party provider outage.
-   Content takedown and legal request handling.
-   Staff access review and offboarding.
-   Data export/deletion requests.
-   Mobile release and emergency rollback.

Every playbook needs an owner, escalation path, severity levels,
response targets and evidence of rehearsal.

------------------------------------------------------------------------

## 21. Definition of done

A feature is not done merely because the screen works.

A production feature must have:

-   Approved user story and acceptance criteria.
-   UX for loading, empty, error, offline and permission states.
-   Server-side validation and authorization.
-   Database constraints and migrations where needed.
-   Automated tests, including access-control tests.
-   Arabic and English localization.
-   Accessibility review.
-   Analytics events and success metric.
-   Logs and operational alerts where appropriate.
-   Privacy/data-retention review.
-   Documentation and support notes.
-   Feature flag/rollback plan for material risk.
-   Product owner sign-off.

------------------------------------------------------------------------

## 22. Immediate next actions

1.  Appoint a product owner and technical owner.
2.  Confirm the initial Egypt launch geography and property categories.
3.  Recruit a small design-partner group of brokers/agencies and
    developers.
4.  Validate the listing acquisition and verification process.
5.  Finalize MVP journeys and prototype them.
6.  Review legal requirements and data-source permissions.
7.  Convert the logical data model into reviewed migrations and RLS
    policies.
8.  Build the secure foundation before loading real customer data.
9.  Launch a controlled pilot with quality inventory.
10. Use measured customer and broker outcomes to decide the next phase.

------------------------------------------------------------------------

## 23. Product promise

AqarLink should become the place where people can confidently discover
property, understand the market, connect with accountable professionals
and manage the next steps of their property journey.

The competitive advantage should not be a long feature checklist. It
should be the combination of:

-   More trustworthy and fresher inventory.
-   Better Arabic-first search and location understanding.
-   A genuinely useful broker and agency operating system.
-   Transparent market intelligence.
-   A seamless customer experience across web and mobile.
-   Strong privacy, security and regional compliance.
-   Disciplined execution and measurable service quality.

**Build the trust foundation first. Then build the intelligence and
ecosystem on top of it.**
