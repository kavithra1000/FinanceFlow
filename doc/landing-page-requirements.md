# Landing Page Content & Data Specification

> **Product**: FinzFlow  
> **Purpose**: Pure data & content checklist for redesigning the landing page. All layout, styling, visual hierarchy, and component design decisions are left entirely to the designer / AI design agent.

---

## 1. Brand Overview
- **Brand Name**: FinzFlow
- **Primary Color Palette**: Emerald Green / Slate / White
- **Logo Asset**: `/logo.png`
- **Product Summary**: AI tool converting bank statement PDFs (scanned and digital) into clean Excel/CSV spreadsheets.

---

## 2. Section 1: Navigation Bar
- **Brand**:
  - Logo (`/logo.png`)
  - Text: `FinzFlow`
  - Link: `/`
- **Navigation Links**:
  - `Home` → `/`
  - `Pricing` → `/price`
  - `Contact` → `/contact`
- **Call-to-Action**:
  - Button Text: `Sign Up`
  - Link: `/doc`

---

## 3. Section 2: Hero & Product Showcase
- **Top Badge / Tagline**:
  - `AI-Powered · Works with scanned PDFs`
- **Main Headline**:
  - `Bank PDFs → Excel in seconds.`
- **Subheading**:
  - `AI-powered tool that works with both scanned and digital bank statements. Instantly turn unstructured PDFs into clean, accurate spreadsheets.`
- **Primary CTA**:
  - Button Text: `Get Started - it's free`
  - Destination Link: `/doc`
- **Trust Reassurance Points**:
  - `No bank card required`
  - `Secure file processing`

### Live Demo / Product Preview Data:
- **Performance Highlights**:
  - `4.2 seconds` — Average parse time
  - `99.3% accuracy` — Across 50+ bank formats
- **Sample File Name**:
  - `bankstatement_jan2024.pdf → output.xlsx`
- **Sample Source PDF Data**:
  - Bank: `Chase Bank`
  - Account: `Account ending in ••••4821`
  - Statement Period: `Jan 1–31, 2024`
  - Sample Transactions:
    - Jan 03 | NETFLIX.COM MONTHLY | -$15.49
    - Jan 04 | DIRECT DEPOSIT - ACME INC | +$3,200.00
    - Jan 05 | WHOLE FOODS MARKET | -$67.32
    - Jan 06 | STRIPE PAYOUT | +$840.00
    - Jan 07 | AMZN MKTP US | -$29.99
  - Action Button: `Extract to Excel`
- **Sample Excel Output Data**:
  - Table Columns: `Date`, `Description`, `Amount`, `Balance`
  - Table Rows:
    - Jan 03 | NETFLIX.COM | -$15.49 | $4,218.21
    - Jan 04 | ACME INC PAYROLL | +$3,200.00 | $7,418.21
    - Jan 05 | WHOLE FOODS MKT | -$67.32 | $7,350.89
    - Jan 06 | STRIPE PAYOUT | +$840.00 | $8,190.89
    - Jan 07 | AMZN MKTP US | -$29.99 | $8,160.90
  - File Info: `5 of 147 rows shown` | `output.xlsx · 22 KB`
  - Secondary Action: `Download output.xlsx`

### Platform Metrics:
- `12,480+` — Statements processed
- `99%` — Extraction accuracy
- `50+` — Bank formats supported

### Supported Banks List:
- Label: `Works with:`
- Banks: `Chase`, `Bank of America`, `Wells Fargo`, `Citi`, `HSBC`, `Barclays`, `TD Bank`, `+ more`

---

## 4. Section 3: How It Works
- **Section Title**: `How it works`
- **Section Subtitle**: `Convert bank statements to Excel in three simple steps`
- **Steps**:
  1. **Upload Bank Statement**: `Upload your bank statement PDF — scanned or digital. Multiple banks supported.`
  2. **AI Extracts Data**: `Our AI reads, understands, and structures transactions accurately.`
  3. **Download Excel**: `Get a clean, ready-to-use Excel sheet in seconds.`

---

## 5. Section 4: Features
- **Section Title**: `Everything you need for clean financial data`
- **Section Subtitle**: `Built for accuracy, speed, and peace of mind`
- **Items**:
  1. **OCR for Scanned PDFs**: `Accurately reads scanned and image-based bank statements.`
  2. **Smart Column Detection**: `Automatically detects dates, descriptions, debits, and credits.`
  3. **Multi-Bank Support**: `Works with statements from different banks and layouts.`
  4. **Secure Processing**: `Files are encrypted and removed automatically after processing.`
  5. **Fast Conversion**: `Convert statements to Excel in seconds, not hours.`
  6. **Excel & CSV Export**: `Download structured data in Excel or CSV format.`

---

## 6. Section 5: Benefits & Comparison
- **Badge / Category**: `Benefits`
- **Section Title**: `Why choose FinzFlow?`
- **Section Subtitle**: `FinzFlow removes the pain from processing bank statements — accurate results with zero manual work.`
- **Key Value Points**:
  - **Save hours of work**: `No manual copy-paste or spreadsheet cleanup.`
  - **Accurate extraction**: `AI-powered parsing for clean, structured data.`
  - **Ready for accounting**: `Exports that work instantly with Excel.`
  - **Simple by design**: `Upload → Convert → Download. Nothing else.`
- **Side-by-Side Comparison Data**:
  - **Manual processing**: `2–4 hours`
  - **With FinzFlow**: `~30 seconds`
  - **Key Metric Highlight**: `90%+` — Time saved per statement

---

## 7. Section 6: Trust & Security
- **Section Title**: `Security You Can Trust`
- **Section Subtitle**: `FinzFlow is built with privacy-first principles. Your bank statements are processed securely and never stored.`
- **Security Points**:
  1. **No Bank Credentials**: `We never ask for logins, passwords, or account access.`
  2. **Automatic Deletion**: `Files are deleted immediately after conversion.`
  3. **Encrypted Processing**: `End-to-end encryption for uploads and downloads.`

---

## 8. Section 7: Final Call to Action (CTA)
- **Headline**: `Turn bank statement PDFs into Excel in seconds`
- **Subheading**: `Upload your statement and get a clean, structured spreadsheet — no manual work, no setup.`
- **CTA Button**: `Upload your statement` (Link: `/doc`)
- **Note / Microcopy**: `Free to try · No payment required`

---

## 9. Section 8: Footer
- **Brand Information**:
  - Logo (`/logo.png`)
  - Name: `FinzFlow`
  - Bio: `The ultimate AI-powered bank statement converter. Turn complex PDFs into accurate spreadsheets in seconds. Precision banking made simple for businesses and individuals worldwide.`
  - Social Links: Twitter, Facebook, LinkedIn, GitHub
- **Navigation Columns**:
  - **Product**:
    - `Home` (`/`)
    - `Pricing` (`/price`)
    - `Converter` (`/doc`)
    - `Features` (`/#features`)
    - `Contact` (`/contact`)
  - **Resources**:
    - `Documentation`
    - `Help Center`
    - `API Reference`
    - `Blog`
  - **Legal**:
    - `Privacy Policy` (`/privacy`)
    - `Terms of Service` (`/terms`)
    - `Cookie Policy` (`/cookies`)
    - `Security` (`/security`)
- **Bottom Bar**:
  - Copyright: `© 2026 FinzFlow Inc. All rights reserved. | Made with ♥ globally.`
  - Links: `Status`, `Privacy` (`/privacy`), `Terms` (`/terms`)
