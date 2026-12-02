# FinzFlow

FinzFlow converts bank statement PDFs into editable spreadsheets.

## Local development

Use the Node version in `.nvmrc` and install dependencies with `npm ci`.
Copy `.env.example` to `.env.local` and fill in the Clerk development keys,
PostgreSQL connection URL, and Gemini development key. Keep those values local.
Use synthetic statements with the free-tier development key.

Run `npm run env:check` to check variable names and `npm run dev` to start
the app at `http://localhost:3000`. The test suite mocks Gemini and requires
no live Gemini credentials.

## Checks

Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`.
CI runs these checks, an npm dependency audit that reports all severities and
fails on critical findings, and a redacted Git history secret scan.
Husky checks staged files before a commit. Use `npm run format -- <path>`
or `npm run format:check -- <path>` for specific files.

Legacy Lemon Squeezy checkout and its webhook are disabled by default. Keep
`ENABLE_LEMON_SQUEEZY=false` during foundation work.

See the [implementation workflow](docs/WORKFLOW.md) for contributing and the
[audit roadmap](docs/audit/ROADMAP.md) for phase sequencing.
