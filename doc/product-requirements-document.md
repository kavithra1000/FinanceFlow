# Product Requirements Document (PRD)

## Project: FinzFlow (AI Bank Statement Converter)
- **Document Version**: 1.0.0
- **Status**: Active / In Development
- **Owner**: Product & Engineering Team
- **Target Release**: Q1 2027

---

## 1. Executive Summary

### 1.1 Product Overview
**FinzFlow** is a specialized SaaS application that leverages Generative AI and OCR to automatically parse, structure, and convert digital and scanned PDF bank statements into clean, structured Excel (`.xlsx`), CSV, and accounting-ready spreadsheets in seconds.

### 1.2 Problem Statement
- **Time Sink**: Bookkeepers, accountants, and business owners spend 2 to 4 hours per statement manually transcribing transactions from PDF tables into spreadsheets or accounting software.
- **Messy & Fragmented Data**: Every bank formats its statements differently (split-line descriptions, non-standard date formats, erratic column arrangements, merged debit/credit columns).
- **OCR Failure on Scanned Statements**: Traditional PDF parsers fail on scanned, rotated, or image-only statements, producing corrupted or unaligned data.
- **Security & Privacy Hesitation**: Users fear uploading sensitive financial data to untrusted tools or granting third-party tools open bank credentials.

### 1.3 Solution & Unique Value Proposition
FinzFlow eliminates manual statement processing with:
- **Zero Bank Credentials Needed**: Users simply upload PDF files without sharing banking logins.
- **Multimodal AI & OCR**: Accurately processes both native digital PDFs and low-resolution scanned documents across 50+ bank formats.
- **Interactive In-Browser Review & Correction**: Users review, edit, sort, and reconcile transactions directly in an interactive grid before exporting.
- **Instant Clean Exports**: 1-click export to formatted Excel with auto-sized columns, debit/credit color indicators, and UTF-8 CSVs.
- **Speed & ROI**: Reduces a 2–4 hour manual task down to ~30 seconds per statement (>90% time savings).

---

## 2. Target User Personas

| Persona | Role | Pain Point | Core Jobs to be Done |
|---|---|---|---|
| **Alex the Accountant** | CPA / Firm Bookkeeper | Spends days during tax season transcribing dozens of multi-page statements from different banks. | Batch convert 10+ statements at once; export clean CSVs for QuickBooks/Xero; eliminate typing errors. |
| **Samantha the Solopreneur** | Freelancer / Small Business Owner | Keeps books manually or shares spreadsheets with an external accountant at month-end. | Quick 1-off conversions; no credit card required to test; simple drag-and-drop interface. |
| **David the Financial Analyst** | Financial Auditor / Wealth Manager | Analyzes historical cash flows from legacy scanned paper statements. | Robust OCR that extracts dates, transaction descriptions, amounts, and running balances without data loss. |

---

## 3. Product Scope & Functional Requirements

### 3.1 Marketing & Public Experience

#### FR-1: Landing Page (`/`)
- **Hero & Live Demo**: High-impact value proposition, interactive before-and-after conversion simulation (Source PDF preview vs. Clean Excel output), animated platform metrics (`12,480+` processed, `99.3%` accuracy).
- **How It Works**: 3-step visualization (Upload → AI Extracts → Download Excel).
- **Features Grid**: Highlights OCR, smart column detection, multi-bank support, secure processing, speed, and multi-format export.
- **Benefits & Time Savings**: Direct comparison (Manual: 2–4 hours vs. FinzFlow: ~30s; 90%+ time saved).
- **Trust & Compliance**: Explicit assurances on zero credential requirements, automatic file deletion, and end-to-end encryption.
- **Global Header & Navigation**: Sticky floating navigation with links to Home, Pricing, Contact, and Sign Up.
- **Global Footer**: Comprehensive site navigation, legal links (Privacy, Terms, Security, Cookies), social links, and copyright.

#### FR-2: Pricing Page (`/price`)
- **Billing Interval Toggle**: Interactive switch between **Monthly** and **Yearly** billing (20% discount on yearly).
- **Free Tier Card**:
  - Price: `$0`
  - Features: 1 conversion per day, basic table extraction, secure processing, no credit card required.
  - Action: CTA leading to free app workspace.
- **Pro Tier Card (Most Popular)**:
  - Price: `$9/month` or `$79/year`
  - Features: Unlimited conversions, large files supported, high-accuracy extraction, priority processing.
  - Action: Secure checkout integration via Lemon Squeezy; detects active subscriber status for logged-in users with a "Manage Subscription" portal link.

#### FR-3: Contact & Support Page (`/contact`)
- Contact form (Name, Email, Subject, Message) for pre-sales inquiries, custom bank format requests, and customer support.

#### FR-4: Legal & Compliance Pages
- Dedicated pages for Privacy Policy (`/privacy`), Terms of Service (`/terms`), Security Standards (`/security`), and Cookie Policy (`/cookies`).

---

### 3.2 User Authentication & Session Management

#### FR-5: Authentication (Powered by Clerk)
- Sign-in (`/sign-in`) and Sign-up (`/sign-up`) workflows.
- Social OAuth (Google, GitHub, etc.) and email magic links/passwords.
- Route protection: `/doc` workspace and user operations guarded by authentication middleware.
- Metadata storage: Clerk `publicMetadata` stores user tier (`isPro: boolean`) and Lemon Squeezy Customer Portal URL.

---

### 3.3 Core Document Converter Workspace (`/doc`)

#### FR-6: File Ingestion & Drag-and-Drop
- Multi-file drag-and-drop upload zone supporting `.pdf` files.
- File size validation and supported page-count checks.
- Visual thumbnail rendering (`PdfThumbnail`) for immediate upload confirmation.
- File list management: display filename, file size, status, and remove action.

#### FR-7: AI Extraction Pipeline
- Ingestion of PDF buffers into OCR and document parsing engines (`unpdf`, `pdf-parse`, `pdfjs-dist`).
- Google Gemini generative multimodal AI with strict JSON Schema output guarantees:
  - Statement Metadata: Bank Name, Account Number (masked), Statement Period (Start/End Date), Currency.
  - Transaction Items: `Date`, `Description`, `Amount` (positive for credits, negative for debits), and `Balance`.
- Progress and error reporting states: Idle → Extracting (animated progress) → Complete / Error.

#### FR-8: Interactive Data Review & Inline Editing
- In-browser modal/table (`ResultModal`, `TransactionTable`) displayed before downloading.
- Inline editable fields: Users can correct transaction dates, descriptions, and amounts.
- Row actions: Add row, delete misread row, sort by date/amount.
- Math Reconciliation Check: Real-time verification calculating whether `Opening Balance + Total Credits - Total Debits = Closing Balance`.

#### FR-9: Export & Download Engine
- **Excel (`.xlsx`)**: Generates styled spreadsheets with column header formatting, custom column widths, and tabular number formatting.
- **CSV (`.csv`)**: Clean comma-separated values encoded with UTF-8 BOM to prevent symbol corruption in Microsoft Excel.
- **JSON (`.json`)**: Raw structured JSON for developer integrations.

---

### 3.4 Billing, Subscriptions & Limits

#### FR-10: Usage Quota & Enforcement
- Database tracking via PostgreSQL `UserUsage` table linked to Clerk `userId`.
- Free plan quota limit (e.g., 1 daily statement or 5 total free conversions).
- Graceful upgrade prompt modal when free users exceed quota.

#### FR-11: Lemon Squeezy Subscription Pipeline
- Secure checkout session creation (`/api/checkout`) with custom data binding logged-in `userId`.
- Webhook receiver (`/api/webhook`) handling:
  - `subscription_created` & `subscription_updated`: Sets `isPro: true` in user metadata.
  - `subscription_cancelled` & `subscription_expired`: Reverts `isPro: false`.
- Customer Portal: Direct link for users to update credit cards, view invoices, or cancel subscriptions.

---

## 4. Technical Architecture

### 4.1 System Diagram

```mermaid
flowchart TD
    Client["Client (Next.js 16 App Router)"]
    Clerk["Clerk Auth & User Management"]
    API["Next.js Route Handlers (/api)"]
    Gemini["Google Gemini AI (Structured JSON)"]
    DB["PostgreSQL (Prisma v7)"]
    LS["Lemon Squeezy (Billing & Webhooks)"]
    Export["XLSX / CSV Generation Engine"]

    Client -->|Auth & Session| Clerk
    Client -->|Upload PDF / Trigger Convert| API
    API -->|Verify Limits| DB
    API -->|Extract & Structure| Gemini
    API -->|Return Transactions| Client
    Client -->|Review & Edit Data| Client
    Client -->|Request Export| Export
    Client -->|Subscribe to Pro| LS
    LS -->|Webhooks: Update Subscriptions| API
    API -->|Sync Pro Status| Clerk
```

### 4.2 Technology Stack
- **Framework**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4, Lucide Icons, React Icons
- **State Management**: Zustand
- **Database & ORM**: PostgreSQL, Prisma ORM v7 with `@prisma/adapter-pg`
- **Authentication**: Clerk (`@clerk/nextjs`)
- **AI / LLM Engine**: Google Gemini API (`@google/genai` / `@google/generative-ai`) with `responseJsonSchema`
- **PDF Extraction**: `pdfjs-dist`, `pdf-parse`, `unpdf`
- **Spreadsheet Generation**: `xlsx` (SheetJS)
- **Payments & Subscriptions**: Lemon Squeezy API & Webhooks

---

## 5. Non-Functional Requirements

### 5.1 Performance & Latency
- Single statement processing time target: `< 10 seconds` for statements up to 5 pages.
- Client-side upload responsiveness with immediate visual thumbnail feedback.
- Lightweight page load: Landing page Lighthouse Performance score `> 90`.

### 5.2 Security & Data Privacy
- **Zero Long-Term Document Storage**: Uploaded PDF files are held in memory during the conversion session and not persisted to permanent cloud storage.
- **Transport Security**: HTTPS / TLS 1.3 encryption across all client-server and API communication.
- **Access Control**: Strict route protection via Next.js proxy/middleware ensuring unauthorized users cannot invoke parsing endpoints.

### 5.3 Reliability & Error Handling
- Meaningful error alerts if an uploaded file is corrupted, password-protected, or unreadable.
- Graceful degradation when AI rate limits are approached.

---

## 6. Product Roadmap & Milestones

### Phase 1: MVP Hardening & Core Fixes (Current Sprint)
- [ ] Complete landing page, pricing page, and converter UI components.
- [ ] Fix Lemon Squeezy checkout endpoint and webhook sync.
- [ ] Remove aggressive regex filters in text cleaning to eliminate transaction dropping.
- [ ] Enhance error handling in `/api/convert` and `FileUpload.tsx`.

### Phase 2: Accounting Enhancements (Q2 2027)
- [ ] Password-protected PDF support (prompt user for password on upload).
- [ ] Automatic Mathematical Balance Reconciliation indicator.
- [ ] 1-Click QuickBooks (`.qbo`) and Xero format export presets.

### Phase 3: Enterprise & Scaling (Q3 2027)
- [ ] Bulk multi-file folder uploads with parallel job queueing.
- [ ] Team / Multi-seat organization accounts.
- [ ] REST API access for external accounting software integrations.
