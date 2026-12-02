---
name: release-checklist
description: Prepare or review a FinzFlow staging or production release, migration, payment cutover, or rollback.
---

1. Check the active phase, owner-approved release scope, passing CI, and required checks in `docs/WORKFLOW.md`.
2. Verify the deploy environment uses the intended configuration. Check authorization and conversion with synthetic inputs and a mocked Gemini client in tests and CI.
3. Review migration and recovery evidence, and applicability of policy, data-handling, and visual checks. For an approved billing release, include sandbox lifecycle and live catalog and domain verification.
4. Record blockers, rollback steps, and verification evidence. Deploy or change external account settings only when authorized.
