---
name: add-bank-parser
description: Add or change extraction for an approved bank statement layout when a synthetic or authorized redacted fixture is available.
---

1. Confirm the planned layout, currency, date and debit/credit conventions in the task scope.
2. Use synthetic fixtures or approved redacted samples. Include cross-page rows, legitimate repeated transactions, missing fields, and closing balances where applicable.
3. Preserve the shared transaction contract. Surface ambiguous values and incomplete pages to the caller.
4. Add the smallest golden regression that checks extracted rows and the affected export. Run the required checks in the repository workflow. Document supported layouts and limits.
