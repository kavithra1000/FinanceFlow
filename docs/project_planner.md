# 🚀 FinanceFlow — Project Master Planner & Roadmap

> **Mission**: Transform FinanceFlow into a production-ready, revenue-generating SaaS that converts PDF bank statements into structured Excel/CSV files with 99%+ accuracy, zero serverless timeouts, and seamless monetization.

---

## 📊 Phase Progress Overview

- [ ] **Phase 1: Critical Showstoppers (Immediate Revenue & Data Fixes)** *(0/6 Complete)*
- [ ] **Phase 2: Project Architecture Skill & Code Quality Standards** *(0/3 Complete)*
- [ ] **Phase 3: Object Storage Integration (Bypass Vercel 4.5MB Limit)** *(0/4 Complete)*
- [ ] **Phase 4: Asynchronous Job Processing & Queue** *(0/4 Complete)*
- [ ] **Phase 5: Financial Data Integrity & Accuracy Engine** *(0/4 Complete)*
- [ ] **Phase 6: Subscription, Billing & Quota Management** *(0/4 Complete)*
- [ ] **Phase 7: Launch Readiness, SEO & Growth** *(0/4 Complete)*

---

## 🔴 Phase 1: Critical Showstoppers (Immediate Revenue & Data Fixes)
*Objective: Eliminate severe data loss bugs, enable payments, and fix UI crash points.*

- [ ] **Task 1.1: Fix Catastrophic Data Loss in Text Cleaner**
  - **File**: [`src/utils/clean-text.ts`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/utils/clean-text.ts)
  - **Issue**: Drops legitimate recurring transactions appearing >2 times (e.g. daily coffee, weekly groceries, recurring payroll) and strips descriptions containing keywords like "bank", "account", "transfer".
  - **Acceptance Criteria**: Only filter true statement boilerplate headers/footers; never drop recurring transaction lines based on frequency.

- [ ] **Task 1.2: Fix Lemon Squeezy Checkout Endpoint & Environment Variables**
  - **Files**: [`src/app/api/checkout/route.ts`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/app/api/checkout/route.ts), [`.env.local`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/.env.local)
  - **Issue**: Endpoint URL is invalid (`/v1/checkout_sessions` does not exist); env variable names mismatch between code (`LEMON_SQUEEZY_MONTHLY_VARIANT_ID`) and `.env.local` (`NEXT_PUBLIC_...`).
  - **Acceptance Criteria**: Align env variable keys and update route to use Lemon Squeezy's official `/v1/checkouts` JSON:API payload format. Checkout redirects successfully.

- [ ] **Task 1.3: Secure Checkout Route with Server-Side Auth**
  - **File**: [`src/app/api/checkout/route.ts`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/app/api/checkout/route.ts)
  - **Issue**: Route currently accepts `userId` from the unverified JSON body, allowing identity spoofing.
  - **Acceptance Criteria**: Extract authenticated `userId` directly from Clerk's `auth()` helper.

- [ ] **Task 1.4: Fix Client-Side Error Handling in File Upload**
  - **File**: [`src/components/doc/FileUpload.tsx`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/components/doc/FileUpload.tsx)
  - **Issue**: Code ignores `!response.ok` on fetch failure (e.g. 403 quota reached, 500 error), opening an empty modal or breaking UI.
  - **Acceptance Criteria**: Check `response.ok`; display explicit toast or error banner with server error message.

- [ ] **Task 1.5: Fix Memory Leak in PDF Thumbnail Canvas**
  - **File**: [`src/components/doc/PdfThumbnail.tsx`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/components/doc/PdfThumbnail.tsx)
  - **Issue**: Creates Object URLs with `URL.createObjectURL(file)` without revoking them on unmount.
  - **Acceptance Criteria**: Add `URL.revokeObjectURL(url)` in `useEffect` cleanup return.

- [ ] **Task 1.6: Fix Auth Directory Name Typo**
  - **Directory**: [`src/app/(auth)/sign-up/[[...sing-up]]`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/app/(auth)/sign-up/[[...sing-up]])
  - **Issue**: Typo in folder name `[[...sing-up]]` instead of `[[...sign-up]]`.
  - **Acceptance Criteria**: Rename folder to `[[...sign-up]]`.

---

## 🟡 Phase 2: Project Architecture Skill & Code Quality Standards
*Objective: Formalize development rules, eliminate dependency bloat, and unify TypeScript schemas.*

- [ ] **Task 2.1: Create Dedicated Project Architecture Skill**
  - **Target**: `.agents/skills/financeflow-architecture/SKILL.md`
  - **Acceptance Criteria**: Document standard architectural patterns, coding conventions, Next.js 16 rules, and fintech precision rules for all future agent tasks.

- [ ] **Task 2.2: Deduplicate and Clean Dependencies**
  - **File**: [`package.json`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/package.json)
  - **Issue**: Redundant `@google/genai` + `@google/generative-ai`; redundant `pdf-parse` + `pdfjs-dist` + `unpdf`.
  - **Acceptance Criteria**: Standardize on `@google/genai` (official SDK) and `unpdf` (native ESM serverless-safe); uninstall unused packages.

- [ ] **Task 2.3: Unify Type Definitions into a Single Source of Truth**
  - **Files**: [`src/types/transaction.ts`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/types/transaction.ts), [`src/stores/useResultStore.ts`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/stores/useResultStore.ts)
  - **Acceptance Criteria**: Consolidate `TransactionRow`, `ResultSummary`, and `FailedFile` into `src/types/transaction.ts` and import across stores and APIs.

---

## 🟠 Phase 3: Object Storage Integration (Bypass Vercel 4.5MB Limit)
*Objective: Allow users to upload 50MB+ statements directly to cloud storage without crashing serverless routes.*

- [ ] **Task 3.1: Configure Cloudflare R2 / S3 Client**
  - **Files**: `src/lib/storage.ts`, `.env.local`
  - **Acceptance Criteria**: Implement signed URL generator using `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner` configured for Cloudflare R2.

- [ ] **Task 3.2: Create Pre-Signed Upload Endpoint**
  - **File**: `src/app/api/upload/presigned-url/route.ts`
  - **Acceptance Criteria**: Authenticated endpoint that generates a short-lived PUT URL for the client with file type and size validation.

- [ ] **Task 3.3: Direct-to-Storage Client Upload Flow**
  - **File**: [`src/components/doc/FileUpload.tsx`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/components/doc/FileUpload.tsx)
  - **Acceptance Criteria**: Browser uploads PDF directly to R2 using the pre-signed URL with upload progress percentage.

- [ ] **Task 3.4: Automated Privacy & Data Deletion Lifecycle**
  - **File**: `src/lib/storage.ts`
  - **Acceptance Criteria**: File is deleted immediately after parsing is completed, or set with an R2 24-hour auto-expire bucket lifecycle rule.

---

## 🔵 Phase 4: Asynchronous Job Processing & Queue Architecture
*Objective: Eliminate 15s/60s Vercel timeouts and enable background multi-page processing.*

- [ ] **Task 4.1: Integrate Serverless Job Queue (Inngest)**
  - **Files**: `src/inngest/client.ts`, `src/app/api/inngest/route.ts`
  - **Acceptance Criteria**: Set up Inngest client and Next.js route handler for managing durable background workflows.

- [ ] **Task 4.2: Implement Background Statement Parsing Function**
  - **File**: `src/inngest/functions/parse-statement.ts`
  - **Acceptance Criteria**: Background function fetches file from R2, parses text with `unpdf`, chunks pages if necessary, and calls Gemini with step-level retries.

- [ ] **Task 4.3: Real-Time Conversion Progress UI**
  - **Files**: `src/app/api/jobs/[id]/route.ts`, [`src/components/doc/FileUpload.tsx`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/components/doc/FileUpload.tsx)
  - **Acceptance Criteria**: Client polls job status or receives progress events ("Uploading...", "Extracting text...", "Parsing transactions...", "Completed").

- [ ] **Task 4.4: Gemini API Resilience & Rate Limit Backoff**
  - **File**: [`src/services/ai-service.ts`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/services/ai-service.ts)
  - **Acceptance Criteria**: Robust exponential backoff for 429 quota limits, with fallback to lighter models if needed.

---

## 🟣 Phase 5: Financial Data Integrity & Accuracy Engine
*Objective: Provide accounting-grade accuracy that bookkeepers and finance pros can trust.*

- [ ] **Task 5.1: Mathematical Reconciliation Check**
  - **File**: `src/services/reconciliation.ts`
  - **Acceptance Criteria**: Verify equation `Opening Balance + Total Credits - Total Debits === Closing Balance`. Flag any row discrepancies with visual warnings.

- [ ] **Task 5.2: Multi-Page Statement Continuity**
  - **File**: [`src/services/batch-processor.ts`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/services/batch-processor.ts)
  - **Acceptance Criteria**: Accurately stitch transactions flowing across multiple pages without duplicating table headers or losing running balances.

- [ ] **Task 5.3: Balance Column in Result Preview**
  - **File**: [`src/components/doc/TransactionTable.tsx`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/components/doc/TransactionTable.tsx)
  - **Acceptance Criteria**: Add the `Balance` column to the table preview so users can inspect running balances alongside Debit and Credit.

- [ ] **Task 5.4: Password-Protected PDF Detection**
  - **Files**: [`src/utils/pdf-tools.ts`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/utils/pdf-tools.ts), [`src/components/doc/FileUpload.tsx`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/components/doc/FileUpload.tsx)
  - **Acceptance Criteria**: Detect encrypted PDFs and prompt user for the password before attempting parsing.

---

## 🟢 Phase 6: Subscription, Billing & Quota Management
*Objective: Build an airtight billing loop where subscribers get upgraded instantly and quota resets accurately.*

- [ ] **Task 6.1: Database Schema Expansion (Subscription & Monthly Usage)**
  - **File**: [`prisma/schema.prisma`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/prisma/schema.prisma)
  - **Acceptance Criteria**: Add `Subscription` table (`status`, `lemonSqueezyId`, `renewsAt`, `customerId`) and add `periodStart`/`periodEnd` reset logic to `UserUsage`.

- [ ] **Task 6.2: Idempotent Webhook Handler**
  - **File**: [`src/app/api/webhook/lemonsqueezy/route.ts`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/app/api/webhook/lemonsqueezy/route.ts)
  - **Acceptance Criteria**: Verify webhook signature, store `eventId` to prevent duplicate execution, update both Postgres and Clerk metadata.

- [ ] **Task 6.3: Customer Billing Portal Integration**
  - **File**: [`src/components/price/ProPlan.tsx`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/components/price/ProPlan.tsx)
  - **Acceptance Criteria**: Active Pro subscribers clicking "Manage Subscription" are routed directly to Lemon Squeezy's self-service customer portal.

- [ ] **Task 6.4: Connect Navigation Links & Clean Auth Redirects**
  - **Files**: [`src/components/landing/Header.tsx`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/components/landing/Header.tsx), [`src/components/doc/Header.tsx`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/components/doc/Header.tsx)
  - **Acceptance Criteria**: Fix all dead buttons ("Subscribe ✨" -> `/price`, "Sign Up" buttons link to `/sign-up`, mobile hamburger links working).

---

## ⚪ Phase 7: Launch Readiness, SEO & Growth
*Objective: High-converting landing page, real support channels, and programmatic SEO for organic traffic.*

- [ ] **Task 7.1: Unify Brand Identity**
  - **Files**: Across components, legal pages, metadata
  - **Acceptance Criteria**: Unify naming to `FinanceFlow` (or `FinzFlow`) consistently across logo, metadata, copy, and support email addresses.

- [ ] **Task 7.2: Working Contact Form (Resend Integration)**
  - **Files**: [`src/components/contact/ContactSection.tsx`](file:///C:/Users/USER/Desktop/Project/saas/FinanceFlow/src/components/contact/ContactSection.tsx), `src/app/api/contact/route.ts`
  - **Acceptance Criteria**: Replace mock `setTimeout` with a real API route using Resend to deliver support requests to your team inbox.

- [ ] **Task 7.3: Programmatic SEO for Top Banks**
  - **Files**: `src/app/banks/[slug]/page.tsx`, `src/data/banks.json`
  - **Acceptance Criteria**: Dynamic landing pages for top 50 banks (*"Convert Chase Statements to Excel"*, *"Bank of America PDF to CSV"*) to capture organic search traffic.

- [ ] **Task 7.4: End-to-End Real World Validation**
  - **Acceptance Criteria**: Validate end-to-end flow with real sample bank statements from at least 5 different banks.
