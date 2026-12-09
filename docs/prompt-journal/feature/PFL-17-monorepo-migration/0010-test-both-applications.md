# Prompt 0010 — Test Both Applications

**Date:** 2026-12-09  
**Branch:** feature/PFL-17-monorepo-migration  
**Status:** Completed

## Original Prompt

Implement meaningful automated tests for both applications in the monorepo.

Frontend:

- Reuse the existing Vitest setup.
- Test contact form validation, submission payload, successful submissions, API errors, rate-limit responses, and API endpoint configuration.
- Mock network requests so tests never contact production.

Backend:

- Test environment configuration, CORS, contact endpoint validation, successful submissions, database errors, and all three rate limits.
- Include PostgreSQL integration tests using an isolated local test database. Reuse the existing development schema where appropriate.
- Ensure tests cannot accidentally access production or delete local development data.

General requirements:

- Keep both applications independently testable through their own npm scripts and through Nx.
- Remove `--passWithNoTests` now that actual tests will exist.
- Introduce only necessary testing dependencies.
- Do not modify existing application functionality, appearance, accessibility, or behavior. If production code changes are necessary for testability, report the proposed changes before implementing them.
- Avoid unnecessary abstractions and tests that only verify implementation details.

Run all tests, builds, TypeScript checks, and lint checks. Report the test scenarios, results, dependencies introduced, and any limitations.

Record this implementation as Prompt 0010 in the existing prompt journal directory.

Do not commit or push.

## Codex Actions

Added frontend Vitest coverage for the contact form and backend Node test
coverage for configuration and the HTTP API. Added the API npm and Nx test
targets, removed the frontend no-tests bypass, and documented how to run both
suites.

## Files Changed

- Created `apps/webapp/src/app/pages/main-page/sections/contact-section/contact-form.test.tsx`
  and `apps/api/test/api.test.cjs`.
- Updated `apps/webapp/package.json`, `apps/api/package.json`,
  `apps/api/project.json`, and `README.md`.

## Decisions

- Reuse React, Vitest, jsdom, and the existing PostgreSQL driver. Use Node's
  test runner for the API. No npm dependencies were added.
- Test the compiled API through its normal entry point with an explicit test
  environment and an isolated working directory. Each PostgreSQL run uses a
  fresh local Docker container, generated credentials, a loopback port,
  anonymous storage, and the development schema.
- Stub frontend fetch before rendering so submission tests make no network
  calls. Keep production code unchanged.

## Verification

- Standalone npm and Nx tests passed. Eight frontend cases cover validation,
  payload and URL, success and reset, API errors, rate-limit feedback, and
  missing or invalid endpoint configuration. Nineteen API cases cover
  configuration defaults, file precedence, invalid values, TLS settings,
  allowed and denied preflights, validation, stored fields, database errors,
  and the 60-second IP, 15-minute IP, and 12-hour email limits.
- Standalone and Nx builds passed for both apps. Frontend TypeScript and
  ESLint passed via npm and Nx. The API TypeScript check passed. The API has
  no ESLint configuration or lint target.
- Prettier and Git whitespace checks passed. Docker listed no remaining API
  test containers after the Nx run. Nx printed the existing Node color
  environment notice.

## Outcome

Both suites run independently and via Nx. The API integration suite requires
local Docker with Linux containers. TLS settings are covered by configuration
tests. The PostgreSQL integration uses loopback without TLS and does not
validate production certificates or infrastructure. No production application
code, database, or local development data was changed.
