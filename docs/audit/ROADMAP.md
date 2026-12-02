# FinzFlow roadmap to production

**Approved sequence, updated 2026-12-02.** Phase A is configuration for an unpublished app with no real users. Product scope remains open until the planning session. Findings and copy replacements are in [AUDIT.md](AUDIT.md). Preserve the landing page design and animation. Apply only approved copy and link changes there. Treat the limits and service levels below as proposed until they are tested and approved.

## First decision and release gates

1. **Containment.** If the public service currently accepts real statements, confirm the active Gemini project and data controls immediately. Disable real-document conversion if they are unknown or unsuitable. Keep new purchases off. Use synthetic data in development, preview builds, and sandbox demos.
2. **Private conversion beta.** Start with digital, unencrypted, single-currency statements in a declared set of tested layouts. Propose one PDF per request, 3 MiB and 20 pages maximum, with an output cap and end-to-end deadline. Measure overhead on the actual host before setting public limits. Defer scanned or mixed layouts until verified. Require an approved provider and disclosure, a patched stack, safe export, quota correctness, and fixture acceptance.
3. **Paid release.** Require private beta acceptance, successful Paddle sandbox lifecycle and reconciliation, verified catalog and policies, working support, an approved checkout domain, operational alerts and rollback controls. Record the signed-off launch envelope before enabling purchases.
4. **Expansion.** Increase file size, scan coverage, or batch limits only after verified customer demand, unit economics, and processing/deletion performance. Build storage and a worker only if the bounded synchronous workflow cannot meet the product need.

## Target architecture

### Limited launch

- **Web and permissions.** Retain Next.js, Clerk, Tailwind 4, PostgreSQL and Prisma. Enforce authentication at each workspace/API boundary. Keep the landing page public and use the existing layout. Read conversion entitlements and remaining usage from Postgres. Provider calls, database, webhook verification and secrets belong to server-only modules. Use separate development, staging and production services. Pin one supported Node version across developer machines, CI and deployment.
- **Ingestion and processing.** Verify configured ingress limits before reading request data. Authenticate, limit account/IP and concurrent work, validate content and file contract, and reserve quota before expensive parsing. Use opaque request/file IDs. Keep bytes in bounded request memory, isolate untrusted parser work with a deadline and resource limits, preserve page/row boundaries, and remove identity/account fields where feasible before sending approved data to Gemini. Prefer a deterministic parser for verified layouts. Treat Gemini as a bounded fallback. Keep prompts and output within configured limits, validate output with a shared runtime schema, and use one explicit model configuration per environment.
- **Financial integrity.** Define stable row IDs, file and page provenance, ISO dates only when known, signed minor units with currency and an explicit debit/credit convention, and nullable balances. Distinguish no activity, unsupported documents, partial extraction, and failures. Verify coverage and reconcile totals and balances when the source supports it. A mismatch produces a review warning or a failed outcome according to an explicit policy. Preserve legitimate repeated transactions. Keep preview and export consistent, identify edited values, and emit spreadsheet-safe text.
- **Export and retention.** Keep results in browser memory for review and prefer bounded, local XLSX/CSV/JSON generation if supported by the chosen writer. While a server export remains, enforce auth, an allowlisted schema, no-store, and strict request/response caps. Clear in-memory references when users discard files or sign out. This workflow requires no server document bucket for launch. Maintain an inventory for platform and Gemini traces, provider retention, account/billing/usage retention, and support requests.
- **Persistence and operations.** Add checked-in migrations, pooled PostgreSQL, and a bounded retention/recovery policy for operational metadata. Store usage reservations and settlement, verified payment state, and event identifiers separately from document content. Monitor request duration, page-count buckets, model failure codes, quota denials, payment status lag, and error rates without logging statement text, filenames, raw model errors, portal URLs, or customer payloads. Set retention and restrict log/DB access. Use feature switches for conversion, checkout, and optional visual fallback.

### Larger documents and background jobs

If needed, upload directly to private object storage with short-lived, owner-bound grants, server-verified byte limits and file metadata, and per-object access controls. Finalize idempotently and enqueue only opaque job and object IDs. A separate worker validates and processes with limited parallelism, a deadline, retry budget, and a terminal failure state. Authenticated status and result routes verify ownership. Use short-lived download grants, if needed. Delete staging objects for success, failure, cancellation and expiration, and verify a lifecycle policy catches stranded objects. Observe queue delay, deletion completion and storage age before advertising any retention period. Keep document contents out of job metadata, billing, analytics and backups unless a separately approved policy explicitly requires storage. [Vercel Functions Limits](https://vercel.com/docs/functions/limitations).

## Approved implementation order

1. **Phase A — Project configuration.** Work on `chore/foundation`. This is the only implementation phase authorized now. Keep the landing design visually unchanged. Use a mocked Gemini client in tests and CI, and leave the existing Lemon Squeezy integration present and disabled.
2. **Product planning session.** Decide launch scope, supported inputs, conversion and billing policies, and privacy commitments with the owner.
3. **Phase B — Safety.** Contain sensitive data exposure, bound uploads and provider work, and secure exports.
4. **Phase C — Core quality.** Improve conversion integrity, usability, and usage accounting against the agreed product scope.
5. **PR 9 — Policies and copy.** Publish policies and copy based on verified behavior. Preserve the landing design.
6. **Phase D — Paddle.** Implement production billing last. Keep live checkout off until its release gates pass.

### Phase A commit sequence

| Scope | Deliverable | Verification |
| --- | --- | --- |
| Bootstrap checks | Establish the minimum lint, typecheck, mocked tests and reproducible build so checks can pass from the first commit. | Lint, typecheck, tests, and build all pass. |
| Contributor instructions | Update root `AGENTS.md` with actual commands, mocked Gemini, and sensitive-log rules. | Check documented scripts, scope, and links. |
| Implementation workflow | Add `docs/WORKFLOW.md` and `.github/pull_request_template.md`. | Cover planning, branch and commit rules, checks, CI failures, review, and when to ask the owner. |
| Framework and workspace auth | Upgrade the supported patched Next.js and React pairing. Check workspace authorization on the server. | Verify the security advisory and signed-out behavior. |
| Remaining tooling | Pin Node, add env validation, CI, Dependabot and secret scanning, and disable legacy billing. | Clean install, lint, typecheck, mocked tests, and build. |
| Formatting and hooks | Add Prettier, lint-staged and Husky. Isolate any broad formatting. | Verify staged-file and CI checks. |
| Scoped theme | Enable light, dark and system modes on workspace and pricing. | Compare before/after landing screenshots and verify scoped theme and first paint. |
| Shared skills | Track only the four approved `.agents/skills` directories. | Check manifests against current Codex guidance. |

### Deferred PRs

The scope and acceptance criteria below are candidates for the product planning session.

#### Phase B — Safety

| PR | Goal | Work | Acceptance criteria | Main risk |
| --- | --- | --- | --- | --- |
| 1 | Contain sensitive exposure (C1, H4, H7). | Default production real uploads and new checkout off with separate switches. Remove sensitive conversion logging and raw errors. Add no-store and a pre-upload processing notice for the controlled beta. | Default production requests are rejected before body parsing or vendor calls. Tests or targeted checks confirm no filenames, payloads, provider error details, or private keys in output. Approved environments can enable conversion without enabling billing. | Users may lose access temporarily. Confirm which environment receives live requests. |
| 5 | Bound conversion inputs (C3, H3, H9). | Enforce multipart/byte/page/count limits, allow only supported PDFs, cap global and per-user work, and return stable errors. Align UI with measured ingress. | Synthetic over-limit, invalid, empty, locked, and timed-out inputs return expected errors. Gemini is never called for rejected inputs. Boundary-size tests pass on staging ingress. | Host limits apply before app code. Configure upstream limits as well. |
| 7 | Make export safe and consistent (H6). | Bound and authorize existing export, or move safe serialization to the browser if it meets the test matrix. Fix allowed columns, text-cell handling and numeric precision. | XLSX, CSV and JSON match reviewed canonical data. Formula-like text stays literal in spreadsheet tests. Unauthorized or malformed requests to any remaining server exporter are rejected. | CSV readers differ in behavior. Verify the published support matrix. |


#### Phase C — Core quality

| PR | Goal | Work | Acceptance criteria | Main risk |
| --- | --- | --- | --- | --- |
| 4 | Establish database and atomic usage (H5). | Baseline existing usage schema, add tracked migration and reservation/settlement with unique request keys. Separate use counts from request rate caps. | A staging migration works against existing and empty DBs. Parallel requests cannot exceed allocation, replay charges once, and failed work releases its reservation. | Calibrate legacy usage carryover and stale reservation handling before rollout. |
| 6 | Validate extraction and model use (C1, H1, H2, H9). | Add the canonical schema and page provenance, validate Gemini output, isolate provider calls with deadlines and a retry budget, and test one allowed digital format with reconciliation. | Provider settings are documented and approved. Golden fixtures compare every amount/date and row count for advertised layouts. Low confidence or omitted pages produce partial/failure, and provider failures return typed errors. | Some layouts will fail the initial validation and remain unsupported. |
| 8 | Make workspace beta usable (M1–M3). | Add accessible preview/review, durable error states, true file counts, discard/clear, retry guidance, and bounded previews. Bundle or disable the third-party thumbnail worker. Add a Playwright workflow. | Keyboard users can select, convert, inspect, export, and dismiss results. Playwright covers a successful synthetic conversion, a partial/failure response and clearing sensitive state. | Scope the PR to beta-required workspace paths. Defer theme. |
| 17 | Verify the next high-demand bank layout (H1, H9). | Add one parser or layout increment with representative synthetic or approved redacted fixtures. | The new layout has golden rows, a public compatibility statement, and measured cost and latency within approved bounds. | OCR or bank template variability can widen scope. Keep unsupported inputs explicit. |


#### PR 9 — Policies and copy

| PR | Goal | Work | Acceptance criteria | Main risk |
| --- | --- | --- | --- | --- |
| 9 | Publish decision-backed policies and copy (H10, M7, M8). | Correct existing terms, privacy, security and cookies. Add a linked refund page and a working, tested support channel. Update existing landing text and pricing to match verified limits. | Terms name the real operator. Policy links and contact work logged out over HTTPS. Public pricing matches the chosen plan. Uploaded data notice matches provider behavior. Landing visual structure passes side-by-side review. | Requires owner/legal approval and verified vendor settings before publishing. |


#### Phase D — Paddle

| PR | Goal | Work | Acceptance criteria | Main risk |
| --- | --- | --- | --- | --- |
| 10 | Accept Paddle events in sandbox (C2, H7). | Migrate minimal billing tables and a durable inbox, verify sandbox signatures, and persist deduplicated events. Keep checkout disabled. | Signature failures make no DB writes. Duplicate events persist once and legitimate events are acknowledged within Paddle’s deadline. A failed commit gets a retry. | Sandbox and live credentials/destinations must stay separate. |
| 11 | Synchronize billing and credits. | Implement subscription projection, account binding, ordering and reconciliation. Add adjustment handling and connect the entitlement checks to reserved usage behind a flag. | Simulator tests cover new, renewed, overdue, paused, scheduled cancel, canceled, refunded, duplicate, and reordered events. Reconcile missing events. Credits never double-grant or double-consume. | Owner must approve policy for refunds, grace, allowance cadence, and any legacy subscribers. |
| 12 | Enable sandbox checkout and portal. | Create server-bound transactions and on-demand portal sessions. Connect pricing UI and show pending confirmation until DB state updates. | Sandbox purchase through portal/cancel works end-to-end, including failure and abandonment. Cross-account access is denied. Catalog prices and displayed renewal terms match. | Delayed webhooks can cause a pending UI state. Leave recovery guidance. |
| 13 | Cut over safely and release. | Confirm approved domain/account, reconcile any legacy payers, disable old checkout/integration and revoke retired credentials after safe cutover. Record staged smoke, health baselines, runbooks and rollback. | Live configuration is isolated, one authorized internal payment and its refund are verified where permitted, no double billing or missing entitlement is observed, and rollback preserves webhook processing. | Provider approval or legacy migration timing can delay launch. Keep paid acquisition off until ready. |

## Tooling and verification

| Area | Proposed setup |
| --- | --- |
| Lint and format | Retain `eslint.config.mjs`, Next Core Web Vitals and TypeScript rules. Fix the two errors and three warnings before turning on `eslint . --max-warnings 0`. Ignore generated Prisma and build output. Add Prettier with `format` and `format:check`, a `.prettierignore`, and eslint-config-prettier if rules conflict. Keep any repository-wide formatting in a dedicated PR. |
| Types and runtime validation | Preserve `strict: true`. Add `typecheck` with `tsc --noEmit` and type generation as required by Next. Introduce a runtime validator such as Zod for request/env boundaries, model output and event payloads. Add stricter TypeScript options individually after baseline assessment. |
| Unit and integration | Vitest `*.test.ts` near isolated parser/quota/serializer code, and `*.test.tsx` with Testing Library for UI behavior. Use synthetic PDF/row fixtures and a fake model. Use a disposable Postgres integration DB for transactions, migrations, concurrency and webhook idempotency. Propose a focused 85% branch threshold for new validation, quota and billing modules once real baselines exist. Require explicit branch cases for money and access paths from the first change. |
| End to end | Playwright specs under `tests/e2e/*.spec.ts`. Use a test Clerk tenant or controlled auth fixture, synthetic PDFs, and deterministic model and provider mocks for PRs. Test signed-out redirects, upload, partial failure, edit/export, and the paid confirmation path. Run provider sandbox lifecycle on a trusted staging workflow with isolated secrets. Mask statements and credentials in traces and screenshots. |
| Pre-commit | Husky and lint-staged for staged lint/format checks. Keep full lint, typechecks, tests and build in CI. Hooks complement required checks. |
| GitHub Actions | Add `.github/workflows/ci.yml` on pull requests and protected `main`. Pin third-party actions to reviewed commit SHAs. Use minimum permissions, lockfile-based caching and `npm ci`, then lint, format, generated types, typecheck, unit/integration, and build. Run a smoke Playwright job against the built app. Never expose production secrets to PR jobs. Use restricted environments for preview/sandbox deploys and require the PR checks. |
| Dependencies and secrets | Add `.github/dependabot.yml` for npm and GitHub Actions. Enable alerts/security updates and GitHub secret scanning/push protection where available. Use a CI scanner with safe redacted output and a full-history baseline, including custom patterns where needed. Scan dependency advisories and document any accepted reachability exceptions. Rotate confirmed exposures rather than only deleting files. |
| Theme | Extend Tailwind 4 tokens already defined in `globals.css`. Scope the existing `next-themes` provider to the authenticated workspace, default to system, and support light/dark/system choice. Use semantic tokens, a deliberate Clerk theme handoff, and matched first paint. Test contrast, focus indicators, reduced motion, and absence of landing visual drift. |

Official setup references. [Next.js test guide](https://nextjs.org/docs/app/guides/testing) · [GitHub Dependabot configuration](https://docs.github.com/en/code-security/concepts/supply-chain-security/about-the-dependabot-yml-file) · [GitHub repository security](https://docs.github.com/en/code-security/getting-started/quickstart-for-securing-your-repository) · [Tailwind dark mode](https://tailwindcss.com/docs/dark-mode).

## Paddle Billing integration

### Checkout and catalog

Use **Paddle Billing**, with separate sandbox/live catalog, client-side token, API key, and webhook destination secret. Proposed server names are `PADDLE_ENV`, `PADDLE_API_KEY`, `PADDLE_WEBHOOK_SECRET`, `PADDLE_PRO_MONTHLY_PRICE_ID`, and `PADDLE_PRO_ANNUAL_PRICE_ID`. Expose only the client-side token under `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` and the non-secret mode as needed. Validate mode and ID configuration early. Live domains and the default payment link must be configured for the approved hosts. [Paddle go-live checklist](https://developer.paddle.com/build/go-live-checklist/) · [Checkout domains](https://developer.paddle.com/api-reference/checkout-domains/).

- The authenticated checkout POST accepts only a plan key and an idempotency/request token. Resolve Clerk ID and account server-side, reject cross-origin session abuse, rate-limit creation, and select an allowlisted price/quantity. For a new account create a DB checkout intent with a unique opaque ID and trusted customer mapping. Use an automatically collected server-created transaction and attach the intent reference in `custom_data`. Persist the transaction ID and expected plan. Reuse open intents safely and reconcile uncertain provider responses before creating another transaction. For existing subscribers route upgrades through an explicit policy and the portal when supported.
- Open Paddle.js checkout with the server-created `transactionId`, or use the provider-returned checkout URL. A client completion event or a success redirect can show “Payment received. Confirming your plan…” and trigger status polling. Access comes only from verified server-side billing state. Do not allow browser-supplied user IDs, email addresses, price IDs, or metadata to grant or transfer access. [Create a transaction](https://developer.paddle.com/api-reference/transactions/create-transaction/) · [Paddle.js checkout](https://developer.paddle.com/paddle-js/methods/paddle-checkout-open/).

### Webhooks and ownership

- Use a dedicated Node webhook route. Read the raw body once, apply a bounded size limit, verify `Paddle-Signature` with the official Node SDK and destination secret before parsing, and retain timestamp validation. Reject missing, invalid, expired or malformed input with an appropriate 4xx. Use synchronized clocks and redact signatures and body data. Separate live and sandbox verification.
- Within a short DB transaction, insert an inbox row with a unique `(environment, event_id)`, event type, `occurred_at`, object IDs and the minimal fields required to project access. Respond successfully after durable acceptance, within Paddle’s five-second window. Duplicate accepts are safe. Return a retryable failure when acceptance cannot commit. Use a worker with retry/dead-letter handling and periodic Paddle reconciliation.
- Apply state updates and mark the event processed in one transaction. Verify that the event belongs to the persisted checkout/customer/price mapping. Quarantine missing or conflicting links for controlled reconciliation, including events that arrive before the checkout transaction linkage completes. Compare `occurred_at` per entity and defer ambiguous ordering to an authoritative provider fetch. Treat `notification_id` as a delivery reference. Never link on email alone or trust arbitrary webhook custom data as ownership proof. Signatures and event dedupe solve distinct problems. [Paddle signature verification](https://developer.paddle.com/webhooks/about/signature-verification/) · [Webhook delivery](https://developer.paddle.com/webhooks/about/how-webhooks-work/) · [Subscription provisioning](https://developer.paddle.com/build/subscriptions/provision-access-webhooks/).

### PostgreSQL state, subscriptions, and credits

| Record | Proposed integrity rule |
| --- | --- |
| `BillingCustomer` | Unique link between app user and Paddle customer per environment. Keep opaque IDs, limit PII, and maintain evidence of migration or reconciliation. |
| `CheckoutIntent` and `BillingSubscription` | Unique provider transaction and subscription IDs per environment. Store the allowed plan/price, current status, billing window, effective scheduled change, and source event time or provider snapshot version. |
| `BillingEvent` | Durable, unique provider event key; minimal payload projection, processing state, retry count and timestamps. Set a documented retention policy for detailed fields and retain dedupe keys across the replay window. |
| `UsageWindow` and `CreditLedger` | One quota allocation per user/plan window with unique source keys for renewal or one-off purchase and each conversion reservation/settlement. Use atomic balance checks and updates. Store reserve, consume, release, and adjustment events. Prevent concurrent overdrafts and double grants. |

Use `subscription.created` and `subscription.updated` to project access. An active subscription grants the approved allowance. Honor scheduled cancellation up to its effective time. Paused or canceled subscriptions receive no new paid capacity. For `past_due`, the proposed policy retains access to remaining already-granted capacity during a bounded grace period with a portal prompt, without minting new paid credits. Confirm grace, trials and annual quota cadence with the owner.

Use `transaction.completed` as paid evidence for one-off credits if offered, and for any recurring grant tied to payment. Make recurring grants unique to the approved billing or entitlement window and prevent double grants from initial checkout, renewal and subscription events. Process adjustment events for approved refunds, chargebacks and reversals, referencing the original transaction and deduplicating by adjustment ID/action. Pending/rejected refunds do not settle a reversal. Account for partial refunds and already-consumed credits with an explicit policy and manual review for mismatches. Keep one-off sales disabled for the first launch unless their policy is approved and tested. [Paddle subscription state](https://developer.paddle.com/build/subscriptions/provision-access-webhooks/) · [Completed transactions](https://developer.paddle.com/webhooks/transactions/transaction-completed/) · [Adjustment events](https://developer.paddle.com/webhooks/adjustments/adjustment-created/).

### Customer portal, cutover, and approval

- From an authenticated account, look up the user’s mapped customer ID and create a portal session server-side on request. Redirect to the returned portal link for invoices, payment updates and cancellation. Avoid caching URLs, logging them, or storing them in Clerk metadata. Use the webhook projection to show status, cancellation effective date, and a retry-ready billing message. [Paddle customer portal session](https://developer.paddle.com/api-reference/customer-portals/create-customer-portal-session/).
- Inventory existing Lemon Squeezy subscriptions, renewals, credits, receipts, and outstanding refunds. If none exist, remove the legacy checkout and webhook as part of cutover. If some exist, agree with Paddle and the owner on migration and communication, retain necessary billing records, and preserve existing access through an explicit temporary mapping. Avoid duplicate charges during overlap. Retire `src/app/api/webhook/lemonsqueezy/route.ts`, legacy `src/app/api/checkout/route.ts` implementation, legacy provider copy, variant and store settings, and Clerk authority for `isPro`, `subscriptionId` and `customerPortalUrl` after migration. Disable legacy webhook delivery and revoke retired credentials when no longer required. Audit stale Stripe env names separately. [Lemon Squeezy current API and shutdown notice](https://docs.lemonsqueezy.com/api/checkouts/create-checkout).
- Before submitting to Paddle, verify a live HTTPS site, clear product and deliverables, catalog-aligned pricing, public Terms, Privacy, and Refund policies linked from site navigation, a legal operator name in the terms, and a real contact method reachable from the homepage. Use the existing footer/help surfaces without redesign. Keep product support and Paddle payment support distinct. Align the published refund/cancellation treatment with Paddle buyer terms, local requirements, and owner approval. Verify live account, business eligibility, approved domain/subdomains and default payment link before production purchases. [Paddle domain review](https://www.paddle.com/help/start/account-verification/what-is-domain-verification) · [Paddle go-live checklist](https://developer.paddle.com/build/go-live-checklist/) · [Paddle buyer refund policy](https://www.paddle.com/legal/refund-policy).

## Proposed repository guidance and skills

Codex discovers repository instructions in `AGENTS.md` along the root-to-working-directory chain. `AGENTS.override.md` takes priority within its directory. More specific instructions are loaded later. Use plain Markdown and keep the current root guide as the foundation. Repository skills live under `.agents/skills/<name>/SKILL.md`, with YAML front matter containing `name` and `description` and a Markdown instruction body. Use explicit invocation such as `$add-bank-parser` or a description that matches when the workflow should be selected. Optional references or scripts can be added when they are useful. The repo currently ignores `.agents/` and has locally installed skills. During implementation, allowlist only the team-authored skill directories and leave downloaded skills ignored. [Codex AGENTS.md guidance](https://learn.chatgpt.com/docs/agent-configuration/agents-md) · [Codex skill structure and locations](https://learn.chatgpt.com/docs/build-skills#where-to-save-skills).

### Draft root AGENTS.md

The commands and paths below describe the planned contributor contract. Add future commands to the actual guide as their scripts land.

~~~markdown
# Repository Guidelines

## Scope and structure

FinzFlow converts bank statement PDFs to editable spreadsheets. Use src/app
for routes, src/components for UI, src/services and src/utils for conversion,
and prisma for database schema and migrations. Preserve the landing design.
Edit landing copy only as approved. Keep each PR focused and reversible.

## Development and verification

Use the pinned Node version and npm ci. Run npm run dev for local development.
Before a PR run npm run lint, npm run typecheck, npm test, and npm run build.
Run npm run test:e2e for changed user journeys. Document checks and failures in
the PR. Use Conventional Commits such as fix(conversion): validate row amounts.

## Documents and billing

Use synthetic or expressly approved redacted fixtures. Keep provider and DB
credentials server-side. Exclude statement contents, filenames, credentials,
and raw provider payloads from logs, fixtures, and screenshots. Preserve
per-file status, page provenance, and numeric precision through export.
Authenticate protected boundaries and validate input before side effects.
Treat verified, idempotently processed Paddle events and DB state as billing
authority. Use sandbox events and test credentials in development.

## Pull requests and agent workflows

Describe the user-visible behavior, evidence, and migration or rollback needs.
Link relevant issues and include redacted screenshots for visual changes.
Use the repo skills for bank parsers, tests, Paddle webhooks, and releases.
~~~

### Draft SKILL.md files

Each example below is proposed content for the named file. Keep these instruction-only until a repeated task calls for a deterministic helper.

**`.agents/skills/add-bank-parser/SKILL.md`**

~~~markdown
---
name: add-bank-parser
description: Add or change extraction for a specific bank statement layout when a synthetic or approved redacted example is available.
---

Identify the exact bank layout, currency, date and sign conventions. Add fixtures
for page boundaries, legitimate duplicate transactions, and balance checks.
Use the shared row schema and report ambiguity instead of inventing values.
Run parser, normalization, and export tests. Document tested coverage and limits.
~~~

**`.agents/skills/write-tests/SKILL.md`**

~~~markdown
---
name: write-tests
description: Add regression tests for conversion, exports, auth, usage quotas, billing, or a changed FinzFlow user journey.
---

Identify the business contract and reproduce the defect with an isolated test.
Use Vitest for logic and DB integration and Playwright for browser journeys.
Use synthetic fixtures, fake vendor responses, and disposable databases.
Check success and relevant failure paths, then report the commands and results.
~~~

**`.agents/skills/paddle-webhook/SKILL.md`**

~~~markdown
---
name: paddle-webhook
description: Change a Paddle Billing webhook, event projection, subscription entitlement, or credit ledger.
---

Check current Paddle Billing docs and the subscribed sandbox event types.
Keep raw-body signature verification ahead of JSON parsing. Verify app ownership,
dedupe by event ID, handle out-of-order events, and apply DB changes atomically.
Test invalid signatures, duplicates, reordering, retry, and the affected lifecycle.
Describe sandbox verification and reconciliation steps. Keep customer data out of logs.
~~~

**`.agents/skills/release-checklist/SKILL.md`**

~~~markdown
---
name: release-checklist
description: Prepare or review a FinzFlow staging or production release, migration, payment cutover, or rollback.
---

Review CI, migration and restore evidence, data handling and deletion checks,
approved policies, and synthetic conversion smoke results. For billing, verify
sandbox lifecycle, live catalog and domain approval, and rollback controls.
Record release blockers and named owners. Deploy or change billing only when
the user's release request authorizes that action.
~~~

## Questions for the product planning session

1. The app is unpublished and development uses free-tier Gemini with synthetic data. Which hosting and approved Gemini data setup will be used before any real statements are accepted?
2. There are no real users. Which Paddle account, legal operator, and checkout domain should be used when Phase D begins?
3. Who is the legal operator, which customer markets are in scope, and what support and privacy inbox will be monitored? Who approves refund, cancellation, and data retention policy?
4. Which bank layouts, locales, currencies, scanned files, and encrypted PDFs are needed at launch? Can we get synthetic or approved redacted samples and expected rows to verify the launch baseline?
5. What is the launch pricing and allowance unit: successful PDFs, pages, or another measure? Confirm renewal/reset cadence, annual allowances, failed/partial conversions, grace and refunds, plus the acceptable cost and latency per conversion.
