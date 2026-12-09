# Prompt 0004 — Configure Contact API URL

**Date:** 2026-12-08  
**Branch:** feature/PFL-17-monorepo-migration  
**Status:** Completed

## Original Prompt

Replace the hardcoded AWS App Runner endpoint in the active contact form with a configurable `VITE_API_BASE_URL` environment variable.

- Construct the existing `/api/contact` endpoint from the environment variable, handling trailing slashes correctly.
- Add `apps/webapp/.env.example` with `http://localhost:5000` as the local development URL.
- Handle missing or invalid configuration gracefully without crashing the website or falling back to a hardcoded AWS URL.
- Ensure actual environment files are ignored by Git while `.env.example` remains tracked.
- Verify environment variable loading through both standalone and Nx-orchestrated frontend builds.
- Update the README with environment setup instructions.

Preserve existing contact form functionality, request payload, validation, submission limits, and UI. Leave deprecated components untouched.



Do not modify the backend, AWS configuration, or dependencies. Do not send requests to the production API.



Report changes and verification results. Do not commit or push.

## Codex Actions

- Located the active form and inspected frontend build configuration.
- Replaced the hardcoded URL with a validated, normalized Vite environment value.
- Added the environment example, app-local Git ignore rules, and README setup instructions.

## Files Changed

- Modified `apps/webapp/src/app/pages/main-page/sections/contact-section/contact-form.tsx`, `apps/webapp/.gitignore`, and `README.md`.
- Added `apps/webapp/.env.example`.

## Decisions

- Verify with local URLs and no production API requests.
- Accept absolute HTTP(S) base URLs and preserve optional base paths. Trim trailing slashes before adding the contact route.
- Reuse the existing error alert and skip the request if configuration is unusable. Keep the existing request body, validation, and server response handling.
- Let Vite load frontend environment files from the app root in both workflows.

## Verification

- Standalone and Nx builds passed in a temporary verification mode after approved retries outside the sandbox. Inspected both bundles and confirmed the app-local verification URL was embedded and the hardcoded AWS URL was absent.
- A stubbed form submission check covered missing and malformed settings, trailing slash normalization, the POST payload, email validation, and a simulated rate-limit response. All requests were intercepted by the stub.
- Nx lint passed with 13 existing warnings and zero errors. Git ignore checks confirmed real frontend env files are excluded and the example is visible to Git. `git diff --check` passed.
- Removed the temporary verification env file. The generated bundles contain the local verification URL.

## Outcome

- The active contact form uses the configured API base URL. The deprecated form, backend, AWS configuration, and dependency files were left untouched. No production API requests, commits, or pushes were made.
