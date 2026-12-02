---
name: write-tests
description: Add or update FinzFlow regression tests for service behavior, conversion, auth, export, and approved user journeys.
---

1. Identify the expected behavior and choose the smallest layer that can prove it.
2. Add a Vitest regression using synthetic fixtures and the Gemini mock in `tests/setup.ts`. Provide explicit mock responses. Keep real credentials and live Gemini calls out of tests and CI.
3. Check the successful result and relevant failures at the changed boundary. Use a disposable database if the test needs persistence.
4. Run the test and required project checks. Record any limitations or smoke checks in the PR.
