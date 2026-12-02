# Implementation workflow

## Plan and branch

1. Read `AGENTS.md` and inspect the relevant code, tests, and current branch.
2. For non-trivial work, record the goal, scope, proposed changes, acceptance checks, and any dependencies before editing. Keep the plan proportional to the work.
3. Use one task per branch, with a name such as `chore/foundation` or `fix/export-dates`. Keep each commit reviewable. Use Conventional Commits, for example `fix(conversion): preserve statement dates`.

## Verify before finishing

Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`. Each commit must leave these checks passing. Run relevant smoke checks for behavior that the test suite does not cover. Capture before and after screenshots for visual changes or when a task requires proving a page is unchanged.

Use synthetic fixtures and a mocked Gemini client for every test and CI job. Keep statement contents, filenames, credentials, and raw provider payloads out of logs, test outputs and screenshots.

## Pull requests and CI failures

Use the [pull request template](../.github/pull_request_template.md). State what changed and why, how to verify it, and any rollout, migration, or rollback considerations. Link a related issue when available. Report check results and include screenshots for visible changes.

If CI fails, inspect the failing job and reproduce the command with the pinned Node version and lockfile. Fix the cause in scope and rerun the checks. Only rerun an unchanged job when there is evidence of a transient failure. Report an unresolved baseline or environment failure with the job, command, and error. Keep the PR open until the required checks are green or the owner decides how to proceed.

## When to stop and ask

Ask the owner when a requirement is ambiguous enough to change the outcome, a fix needs a scope or product decision, an irreversible action is required, or progress needs credentials, external account settings, or approval that is unavailable. Explain the decision or blocker and continue independent work when possible. Resolve routine, reversible implementation choices in the branch.
