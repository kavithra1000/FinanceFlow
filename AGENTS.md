# Repository Guidelines

## Scope and structure

FinzFlow converts bank statement PDFs to editable spreadsheets. Use `src/app`
for routes, `src/components` for UI, `src/services` and `src/utils` for conversion,
and `prisma` for the database schema. Keep each PR focused and reversible.
Preserve the landing page design and change its copy only when approved.

## Development and verification

Run `npm ci` to install from the lockfile and generate the Prisma client. Run
`npm run dev` for local development. Before completing a change, run
`npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`. Run relevant
smoke checks for the affected path and report any check you could not verify.

## Statements and providers

Use synthetic fixtures and a mocked Gemini client in tests and CI. Tests and
CI must never call the live Gemini API. Keep credentials server-side. Never log
statement contents, filenames, credentials, or raw provider payloads. Keep
these out of test outputs and screenshots as well.

## Workflow and pull requests

Follow [the implementation workflow](docs/WORKFLOW.md) and
[the pull request template](.github/pull_request_template.md). Plan non-trivial
work before editing and use one task per branch. Use Conventional Commits and
document verification, rollout, and rollback as applicable.

Use the repo skills in `.agents/skills/` for parser changes, test work, approved
Paddle webhook changes, and release reviews.
